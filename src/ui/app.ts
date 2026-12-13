import { poseAI } from "../core/ai";
import { BOARD_SIZE, KING_START_HP, actionPhase, beginTurn, canOrder, endTurn, giveOrder, isDeploying, newGame, offer, orderTargets, playCard, playFree, predictTarget, previewTargets, spellSecondTargets, spellTargets } from "../core/engine";
import type { CardDef, Choice, GameEvent, GameState } from "../core/types";
import { cardMatchesFilter } from "../core/effects";
import { BOTTOM_COLORS, BOTTOM_NAMES, HAIR_COLORS, HAIR_COLOR_NAMES, ACCENT_COLORS, HAIR_NAMES, HAIR_STYLES, PLAYER_ITEMS, SKINS, SKIN_NAMES, TOP_COLORS, defaultLook, type BottomStyle, type Look } from "../core/look";
import { STARTERS } from "../data/starters";
import { TUTORIAL_STEPS, type TutoWait } from "./tutorial";
import { characterFrame } from "./art/chars";
import { loadArtSheets } from "./art/sheets";
import { applyEvent } from "../core/replay";
import { arrow, clearArrows } from "./fx";
import { grantCards } from "./inventorystore";
import { MAPS, seededDeck, starterDeck } from "../data/world";
import { cardHtml } from "./card";
import { currentDeck, deckbuilderClick, deckbuilderSeen, deckbuilderFilter, deckbuilderHtml, duelBlockers, setDeck } from "./deckbuilder";
import { playCinematic } from "./cinematic";
import { markDefeated, mountWorld, placeAt, sceneDuelResult, teleportTo, unmountWorld, worldState } from "./overworld";
import { CHAMPIONS, CHAMPION_DECKS, duelistName, disciplesOf, STATUS_TEXT, TICKET_PRICE, championStatus, CITIES, cityOfMap, deriveFlags, inbox, stations, unreadCount } from "../data/league";
import { H_EURO } from "./currency";
import { playMusic, sfx, type Track } from "./audio";
import { options, optionsHtml, optionsInput, saveOptions } from "./options";
import { NEW_GAME_FLAG, exportSave, hasSave, importSave, startNewGame } from "./savefile";
import { saveStory, story } from "./storystore";
import { openMachine, openMasterShop, openShop, packsOpen } from "./packs";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

let root: HTMLElement;
let game: GameState;
let selected: number | null = null;
/** Slot of the Strategist the player is giving an order to (waiting for a target click), if any. */
let ordering: number | null = null;
/** Free-placement mode (granted by an effect): the next card placed costs nothing. */
let freeMode = false;
let busy = false;
let message = "";
let modal: { title: string; cards: CardDef[] } | null = null;
let screen: "title" | "intro" | "name" | "world" | "deck" | "duel" = "title";
let optionsOpen = false;
/** The phone (Esc menu): which app is open. */
let phoneApp: "home" | "league" | "messages" | "transport" = "home";
/** Shown on the result screen after a defeat against a duelist of the world. */
let defeatNote = "";
/** The card-choice overlay of the starting scene (null when closed). */
let chooser: { resume: () => void } | null = null;
/** While the attacks of a turn are replayed: the board as it was before them, updated hit by hit (null = the real state). */
let shown: GameState | null = null;
const view = (): GameState => shown ?? game;
/** The guided tutorial of the first duel: which step is shown (null = none). */
let tuto: { i: number } | null = null;
const INTRO_KEY = "himiko.intro.v1";
let stopIntro: (() => void) | null = null;
let menuOpen = false;
/** Id of the trainer being fought (null for a practice duel). */
let currentTrainer: string | null = null;
let resultHandled = false;
let worldOn = false;

/** Opponent deck of the practice duel (and the demo deck handed to a new player): 40 cards drawn once from the collection. */
const ENEMY_DECK = seededDeck("default");

const HUMAN = 0;

export function startGame(el: HTMLElement): void {
  // the target arrows are measured on the page: redraw them when it moves
  window.addEventListener("resize", () => drawPreviewArrows());
  window.addEventListener("scroll", () => drawPreviewArrows(), true);
  // PNG sheets in public/art/world/ (if any) replace the code-drawn art; the drawn art is used meanwhile.
  void loadArtSheets(import.meta.env.BASE_URL);
  root = el;
  root.onclick = onClick;
  root.onmouseover = onHover;
  root.onmouseleave = clearPreview;
  root.oninput = onFilter;
  root.onchange = onFilter;
  window.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (screen === "name" || creator)) return submitName();
    if (e.key === "Escape" && optionsOpen) {
      optionsOpen = false;
      return render();
    }
    if (e.key === "Escape" && screen !== "intro" && screen !== "name" && screen !== "title" && !chooser) {
      if (screen === "deck" && !menuOpen) {
        // Back to the previous place: the world, with the Esc menu open (which offers to save)
        screen = "world";
        menuOpen = true;
      } else menuOpen = !menuOpen;
      if (menuOpen) phoneApp = "home";
      render();
    }
  });
  const fresh = sessionStorage.getItem(NEW_GAME_FLAG) === "1";
  sessionStorage.removeItem(NEW_GAME_FLAG);
  root.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).closest("button")) sfx("click");
  });
  if (fresh) screen = "intro";
  else if (location.hash === "#nointro") {
    screen = "world";
    // Developer shortcut: skip the story, with the AI's random deck.
    if (!story.name) story.name = "Toi";
    if (currentDeck().length === 0) {
      grantCards(seededDeck("default"));
      setDeck(seededDeck("default"));
    }
  }
  else if (location.hash === "#act1") {
    // Developer shortcut: the start of act 1 (after Olga, the mother and Reo), a starter deck, some money.
    screen = "world";
    story.name ||= "Toi";
    Object.assign(story.flags, { adventure: true, wakeSeen: true, tutorialDone: true, olgaMet: true, olgaTidy: true, olgaDone: true, momGift: true, momCheck: true, olgaChecked: true, reportDone: true, duelsWon: 2, reoMet: true, leagueKnown: true });
    story.money = Math.max(story.money, 800);
    if (currentDeck().length === 0) {
      grantCards(starterDeck("gen-tomoe"));
      setDeck(starterDeck("gen-tomoe"));
    }
    placeAt("downtown", 14, 6, "down");
    saveStory();
  }
  render(); // opens on the intro the first time, then on the world
}

/** Schematic map of the tram network (not a geographic one): visited cities are lit and can be travelled to, the others are greyed out. */
const TRAM_POS: Record<string, [number, number]> = { start: [17, 24], thermal: [50, 24], sea: [83, 24], casino: [17, 76], country: [83, 76] };
const TRAM_LINKS: [string, string][] = [["start", "thermal"], ["thermal", "sea"], ["sea", "country"], ["start", "casino"]];
function tramMapHtml(): string {
  const here = cityOfMap(worldState().map)?.id;
  const reach = new Map(stations(story.flags, worldState().map).map((s) => [s.city.id, s]));
  const seen = (id: string) => !!story.flags[`st_${id}`];
  const lines = TRAM_LINKS.map(([p, q]) => `<line x1="${TRAM_POS[p][0]}" y1="${TRAM_POS[p][1]}" x2="${TRAM_POS[q][0]}" y2="${TRAM_POS[q][1]}" class="${seen(p) && seen(q) ? "on" : "off"}"/>`).join("");
  const nodes = CITIES.map((c) => {
    const [x, y] = TRAM_POS[c.id];
    const pos = `style="left:${x}%;top:${y}%"`;
    if (!seen(c.id)) return `<div class="tnode unseen" ${pos} title="Pas encore découverte"><b>???</b><small>à découvrir</small></div>`;
    if (c.id === here) return `<div class="tnode here" ${pos}><b>${c.short}</b><small>📍 Tu es ici</small></div>`;
    const st = reach.get(c.id);
    const poor = !!st && !st.free && story.money < TICKET_PRICE;
    const can = screen === "world" && !!st && !poor;
    return `<button class="tnode" ${pos} data-act="tram" data-city="${c.id}" ${can ? "" : "disabled"} title="${poor ? "Pas assez d'argent pour le billet." : c.name}"><b>${c.short}</b><small>${st?.free ? "gratuit" : `${TICKET_PRICE}${H_EURO}`}</small></button>`;
  }).join("");
  return `<div class="tmap"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${nodes}</div><p class="muted">Les villes découvertes à pied s'allument. Bats le champion d'une ville : sa ligne devient gratuite.</p>`;
}

/** The creator is open over the intro cinematic (Mum's first line): its box, and how to give the finished look back to the cinematic. */
let creator: { box: HTMLElement; resume: (look: Look) => void } | null = null;
/** The player was created during the cinematic: the story can start as soon as it ends. */
let introCreated = false;

function playIntro(): void {
  root.innerHTML = '<div id="stage"></div>';
  creator = null;
  introCreated = false;
  stopIntro = playCinematic(root.querySelector<HTMLElement>("#stage")!, () => {
    stopIntro = null;
    creator = null;
    try {
      localStorage.setItem(INTRO_KEY, "1");
    } catch {
      /* ignore */
    }
    if (introCreated) {
      introCreated = false;
      return startAdventure(story.name);
    }
    screen = story.name ? "world" : "name";
    render();
  }, (box, resume) => {
    creator = { box, resume };
    drawCreator();
  });
}

/** (Re)draws the character creator inside the cinematic. */
function drawCreator(): void {
  if (!creator) return;
  creator.box.innerHTML = nameScreenHtml();
  const input = creator.box.querySelector<HTMLInputElement>("#namein");
  input?.focus();
  input?.setSelectionRange(input.value.length, input.value.length);
  startPreview();
}

/** Name entry and character creation, right after the cinematic. */
const draft: { name: string; look: Look } = { name: "", look: defaultLook("m") };
let previewTimer = 0;
let previewTick = 0;
let previewFacing = 0;

const swatches = (key: keyof Look, colors: string[], names?: string[]): string =>
  `<div class="swatches">${colors.map((c, i) => `<button class="sw${draft.look[key] === i ? " on" : ""}" style="background:${c}" data-look="${key}" data-v="${i}" title="${names?.[i] ?? ""}"></button>`).join("")}</div>`;

function nameScreenHtml(): string {
  const l = draft.look;
  return `<div class="namebox creator"><h2>Qui es-tu ?</h2>
    <div class="creator-body">
      <div class="preview" data-look="turn" title="Clique pour faire tourner ton personnage"><canvas id="previewcv" width="32" height="48"></canvas></div>
      <div class="controls">
        <div class="row"><span>Je suis</span>
          <button class="${l.sex === "m" ? "on" : ""}" data-look="sex" data-v="m">♂ Un garçon</button>
          <button class="${l.sex === "f" ? "on" : ""}" data-look="sex" data-v="f">♀ Une fille</button></div>
        <div class="row"><span>Coupe</span>
          <button data-look="hair" data-d="-1">◀</button><b>${HAIR_NAMES[l.hair]}</b><button data-look="hair" data-d="1">▶</button></div>
        <div class="row"><span>Cheveux</span>${swatches("hairColor", HAIR_COLORS, HAIR_COLOR_NAMES)}</div>
        <div class="row"><span>Peau</span>${swatches("skin", SKINS, SKIN_NAMES)}</div>
        <div class="row"><span>Haut</span>${swatches("top", TOP_COLORS)}</div>
        <div class="row"><span>Objets</span>${PLAYER_ITEMS.map((i) => `<button class="${hasItem(i.key) ? "on" : ""}" data-look="item" data-v="${i.key}">${i.label}</button>`).join("")}</div>
        ${PLAYER_ITEMS.some((i) => i.colored && hasItem(i.key)) ? `<div class="row"><span>Couleur</span><div class="swatches">${ACCENT_COLORS.map((c) => `<button class="sw${PLAYER_ITEMS.some((i) => i.colored && itemColor(i.key) === c) ? " on" : ""}" style="background:${c}" data-look="accent" data-v="${c}"></button>`).join("")}</div></div>` : ""}
        <div class="row"><span>Bas</span>${BOTTOM_NAMES.map((n, i) => `<button class="${l.bottomStyle === i ? "on" : ""}" data-look="bottomStyle" data-v="${i}">${n}</button>`).join("")}</div>
        <div class="row"><span></span>${swatches("bottom", BOTTOM_COLORS)}</div>
      </div>
    </div>
    <input id="namein" maxlength="14" placeholder="Ton prénom" value="${draft.name.replace(/"/g, "&quot;")}" autofocus>
    <button class="primary" data-act="name-ok">Valider</button></div>`;
}

const itemColor = (key: string): string | undefined => (draft.look.extras ?? []).find((e) => e.startsWith(key + ":"))?.split(":")[1];
const hasItem = (key: string): boolean => (draft.look.extras ?? []).some((e) => e.split(":")[0] === key);

function toggleItem(key: string): void {
  const list = (draft.look.extras ?? []).filter((e) => e.split(":")[0] !== key);
  if (!hasItem(key)) list.push(key);
  draft.look.extras = list;
}

/** One colour for the coloured items (cap, bow, elastics, backpack). */
function setAccent(color: string): void {
  draft.look.extras = (draft.look.extras ?? []).map((e) => {
    const k = e.split(":")[0];
    return PLAYER_ITEMS.some((i) => i.key === k && i.colored) ? `${k}:${color}` : e;
  });
}

/** Updates the character being created after a click on one of the creator's buttons. */
function editLook(el: HTMLElement): void {
  const key = el.dataset.look as keyof Look;
  if (key === ("item" as string)) toggleItem(el.dataset.v ?? "");
  else if (key === ("accent" as string)) setAccent(el.dataset.v ?? "");
  else if (key === ("turn" as string)) previewFacing = (previewFacing + 1) % 4;
  else if (key === "sex") draft.look = { ...defaultLook(el.dataset.v === "f" ? "f" : "m"), extras: draft.look.extras };
  else if (key === "hair") draft.look.hair = (draft.look.hair + Number(el.dataset.d) + HAIR_STYLES) % HAIR_STYLES;
  else if (key === "bottomStyle") draft.look.bottomStyle = Number(el.dataset.v) as BottomStyle;
  else (draft.look[key] as number) = Number(el.dataset.v);
  if (creator) return drawCreator();
  render();
}

/** The little walking preview of the character being created. */
function startPreview(): void {
  const draw = () => {
    const cv = root.querySelector<HTMLCanvasElement>("#previewcv");
    if ((screen !== "name" && !creator) || !cv) {
      clearInterval(previewTimer);
      previewTimer = 0;
      return;
    }
    const frame = characterFrame(draft.look, (["down", "left", "up", "right"] as const)[previewFacing], [0, 1, 0, 2][previewTick++ % 4]);
    cv.getContext("2d")!.putImageData(new ImageData(new Uint8ClampedArray(frame.data), frame.w, frame.h), 0, 0);
  };
  draw();
  if (!previewTimer) previewTimer = window.setInterval(draw, 260);
}

function submitName(): void {
  const v = (root.querySelector<HTMLInputElement>("#namein")?.value ?? "").trim();
  if (!v) return;
  story.look = { ...draft.look };
  if (creator) {
    // created during the cinematic: the player appears on the sofa, the story starts when the cinematic ends
    story.name = v;
    introCreated = true;
    const { resume } = creator;
    creator = null;
    clearInterval(previewTimer);
    previewTimer = 0;
    return resume({ ...draft.look });
  }
  startAdventure(v);
}

/** The story begins: at home, with the neighbour to visit. */
function startAdventure(name: string): void {
  story.name = name;
  story.objective = "Aller voir le vieil homme, au bout du chemin.";
  story.flags.adventure = true;
  saveStory();
  placeAt("home", 5, 6, "up");
  screen = "world";
  render();
}

function chooserHtml(): string {
  if (!chooser) return "";
  return `<div class="overlay"><div class="menu chooser"><h2>Choisis ton Général</h2>
    <div class="gallery">${STARTERS.map((s, k) => `<div class="handcard" data-general="${s.general.id}" data-k="${k}">${cardHtml(s.general)}<div class="muted">${s.archetype}</div></div>`).join("")}</div></div></div>`;
}

function onFilter(e: Event): void {
  const el = e.target as HTMLInputElement | HTMLSelectElement;
  if (el.id === "importfile") {
    const f = (el as HTMLInputElement).files?.[0];
    if (f) void importSave(f).then((err) => err && alert(err));
    return;
  }
  if (el.id === "namein") {
    draft.name = (el as HTMLInputElement).value;
    return;
  }
  if (el.dataset.opt) {
    optionsInput(el as HTMLInputElement);
    if (el.dataset.opt === "admin") render(); // the deck-building shows other cards
    const b = el.parentElement?.querySelector("b");
    if (b && el instanceof HTMLInputElement && el.type === "range") b.textContent = el.value;
    return;
  }
  if (screen !== "deck" || !deckbuilderFilter(el)) return;
  const key = el.dataset.filter;
  const caret = el instanceof HTMLInputElement ? el.selectionStart : null;
  render();
  const again = root.querySelector<HTMLInputElement>(`[data-filter="${key}"]`);
  if (again && key === "text") {
    again.focus();
    if (caret !== null) again.setSelectionRange(caret, caret);
  }
}

const menuHtml = (): string => baseMenuHtml() + (optionsOpen ? optionsHtml() : "");

/** What a click on "Continuer" leads to, depending on how far the player got. */
function continueGame(): void {
  let seen = false;
  try {
    seen = localStorage.getItem(INTRO_KEY) === "1";
  } catch {
    /* ignore */
  }
  screen = !seen ? "intro" : story.name ? "world" : "name";
  render();
}

function titleHtml(): string {
  const can = hasSave() || localStorage.getItem(INTRO_KEY) === "1";
  return `<div class="titlescreen"><h1>Himiko's Garden</h1><p class="muted">un jeu de cartes</p>
    <button class="primary" data-act="title-continue" ${can ? "" : "disabled"}>▶ Continuer</button>
    <button data-act="title-new">✨ Nouvelle partie</button>
    <button data-act="options-open">⚙ Options</button></div>${optionsOpen ? optionsHtml() : ""}`;
}

function baseMenuHtml(): string {
  if (!menuOpen) return "";
  deriveFlags(story.flags);
  const blockers = duelBlockers();
  const unread = unreadCount(story.flags);
  const head = `<h2>📱 Téléphone</h2>${story.name ? `<p class="muted">${story.name} · <span class="money">${story.money}${H_EURO}</span>${story.objective ? `<br>🎯 ${story.objective}` : ""}</p>` : ""}`;
  const back = '<button data-act="phone-home">◀ Retour</button>';
  let body: string;
  if (phoneApp === "league") {
    const known = !!story.flags.leagueKnown;
    body = known
      ? `<h3>🏆 Ligue de départements</h3><div class="phone-list">${CHAMPIONS.map((c) => {
          const st = championStatus(c.id, story.flags);
          const city = cityOfMap(worldState().map)?.id === c.city ? " (ici)" : "";
          const done = disciplesOf(c.id).filter((d) => story.flags[`beat_${d.id}`]).length;
          return `<div class="phone-item ${st}"><b>${c.name}</b> · ${c.archetype}<br><span class="muted">${STATUS_TEXT[st]}${city} · disciples : ${done}/2</span></div>`;
        }).join("")}</div>`
      : '<h3>🏆 Ligue</h3><p class="muted">Pas encore de connexion à la ligue. Parle d\'abord de la suite avec ton ami.</p>';
    body += back;
  } else if (phoneApp === "messages") {
    const list = inbox(story.flags).slice().reverse();
    body = `<h3>✉ Messages</h3><div class="phone-list">${list.length ? list.map((m) => `<div class="phone-item"><b>${m.from}</b><br>${m.text(story.flags).split("H€").join(H_EURO)}</div>`).join("") : '<p class="muted">Aucun message pour le moment.</p>'}</div>${back}`;
  } else if (phoneApp === "transport") {
    body = `<h3>🚆 Transport</h3>${screen !== "world" ? '<p class="muted">Le tram ne se prend que dans le monde.</p>' : ""}${tramMapHtml()}${back}`;
  } else {
    body = `<div class="phone-apps">
      <button data-act="phone-league">🏆 Ligue</button>
      <button data-act="phone-messages">✉ Messages${unread ? ` <span class="badge">${unread}</span>` : ""}</button>
      <button data-act="phone-transport">🚆 Transport</button>
      <button data-act="menu-deck">🃏 Cartes</button>
    </div>
    <button data-act="menu-resume">Reprendre</button>
    <button data-act="save-export" title="Télécharge ta sauvegarde (fichier à garder ou à importer plus tard)">💾 Sauvegarder (exporter)</button>
    ${screen === "world" ? "" : '<button data-act="menu-world">🗺️ Retour au monde</button>'}
    <button data-act="menu-duel" ${blockers.length ? "disabled" : ""} title="${blockers.join(" ")}">⚔ Duel d'essai</button>
    <button data-act="options-open">⚙ Options</button>
    <button data-act="menu-title">🏠 Écran titre</button>
    <button data-act="menu-reset" class="danger" title="Efface la sauvegarde (monde, deck, intro) et recommence depuis le début">🔄 Réinitialiser le jeu</button>`;
  }
  return `<div class="overlay" data-act="menu-bg"><div class="menu phone">${head}${body}</div></div>`;
}

/** Starts a duel with the player's deck against `enemyDeck`; `trainer` is the character fought (null = practice). */
function newDuel(enemyDeck: CardDef[] = ENEMY_DECK, trainer: string | null = null): void {
  const h = { rngState: (Date.now() & 0xffffffff) >>> 0 };
  game = newGame([currentDeck(), enemyDeck.slice()], h.rngState + 1);
  currentTrainer = trainer;
  resultHandled = false;
  screen = "duel";
  menuOpen = false;
  selected = null;
  ordering = null;
  freeMode = false;
  modal = null;
  busy = false;
  beginTurn(game); // the human plays first
  message = "À toi : pose des cartes, ou sacrifie-en une pour gagner de l'énergie.";
  // The very first duel (against Olga) comes with a guided tutorial.
  tuto = trainer === "olga" && !story.flags.tutorialDone ? { i: 0 } : null;
  if (tuto) ensureCheapCard();
  render();
}

// ------------------------------------------------------------------ rendering

/** Highlighted targets: for a selected targeted spell, or for the Strategist being ordered. */
/** Duel spells: the friendly card already picked, while the player now picks the enemy one. */
let duelFirst: Choice | null = null;

function validTargets(): Choice[] {
  if (ordering !== null) {
    const u = game.players[HUMAN].board[ordering];
    return u ? orderTargets(game, HUMAN, u) : [];
  }
  const c = selected !== null ? game.players[HUMAN].hand[selected] : undefined;
  if (c && c.kind === "spell" && duelFirst) return spellSecondTargets(game, HUMAN, c);
  return c && c.kind === "spell" ? spellTargets(game, HUMAN, c) : [];
}

/** Enemy slots / king currently marked by one of the player's Strategist orders. */
function orderMarks(): { slots: Set<number>; king: boolean } {
  const slots = new Set<number>();
  let king = false;
  const foe = game.players[1];
  for (const u of game.players[HUMAN].board) {
    const o = u?.order;
    if (!o) continue;
    if (o.kind === "king") king = true;
    else {
      const uids = o.kind === "unit" ? foe.board.map((x) => x?.uid) : foe.buildings.map((b) => b?.uid);
      const i = uids.indexOf(o.uid);
      if (i >= 0) slots.add(i);
    }
  }
  return { slots, king };
}

/** Which target a click means. On a slot with both a card and a building, the legal one wins (the banner forces the building). */
function pickChoice(t: HTMLElement, legal: Choice[]): Choice | undefined {
  const anySlot = t.closest<HTMLElement>(".slot");
  const kingEl = t.closest<HTMLElement>(".king");
  if (!anySlot && !kingEl) return undefined;
  const side = Number((anySlot ?? kingEl)!.dataset.side) as 0 | 1;
  const slotNo = Number(anySlot?.dataset.slot);
  const candidates: Choice[] = kingEl
    ? [{ kind: "king", side }]
    : t.closest(".bld")
      ? [{ kind: "building", side, slot: slotNo }]
      : [{ kind: "unit", side, slot: slotNo }, { kind: "building", side, slot: slotNo }];
  const same = (a: Choice, b: Choice) => a.kind === b.kind && a.side === b.side && (a.kind === "king" || (b.kind !== "king" && a.slot === b.slot));
  return candidates.find((c) => legal.some((l) => same(l, c))) ?? candidates[0];
}

function boardHtml(side: 0 | 1): string {
  const p = view().players[side];
  const valid = validTargets();
  const marks = side === 1 ? orderMarks() : null;
  let cells = "";
  for (let i = 0; i < BOARD_SIZE; i++) {
    const u = p.board[i];
    const centre = i >= 2 && i <= 4 ? " centre" : "";
    const wait = u && isDeploying(p, u) ? " deploying" : "";
    const ok = valid.some((t) => t.kind === "unit" && t.side === side && t.slot === i) ? " valid" : "";
    const b = p.buildings[i];
    const bOk = valid.some((t) => t.kind === "building" && t.side === side && t.slot === i) ? " valid" : "";
    const bld = b ? `<div class="bld${bOk}" data-bld="1" title="${b.def.name} : ${b.def.text ?? ""}">🏯 ${b.def.name} ♥${b.hp}</div>` : "";
    const marked = marks?.slots.has(i) ? " ordered" : "";
    const ordersNow = side === HUMAN && ordering === i ? " ordering" : "";
    cells += `<div class="slot${centre}${wait}${ok}${marked}${ordersNow}" data-side="${side}" data-slot="${i}">${u ? cardHtml(u.def, u.hp, u.attack, u.maxHp) : ""}${bld}${wait ? '<span class="zzz" data-tip="Vient d\'être posée : elle agit au tour suivant (sauf effet passif).">💤</span>' : ""}${centre ? '<span class="cmark" data-tip="Case centrale : une carte sans cible en face frappe d\'abord les cartes du centre (centre, puis gauche, puis droite), puis le Roi.">🛡️</span>' : ""}</div>`;
  }
  return `<div class="board">${cells}</div>`;
}

function kingHtml(side: 0 | 1): string {
  const p = view().players[side];
  const pct = Math.min(100, Math.max(0, Math.round((100 * p.kingHp) / KING_START_HP)));
  const who = side === HUMAN ? "👑 Toi" : "👹 Adversaire";
  const ok = validTargets().some((t) => t.kind === "king" && t.side === side) ? " valid" : "";
  const marked = side === 1 && orderMarks().king ? " ordered" : "";
  return `<div class="king${ok}${marked}" data-side="${side}" data-king="1">
    <b>${who}</b>
    <div class="bar"><div style="width:${pct}%"></div></div>
    <span data-tip="Points de vie du Roi. À 0, la partie est perdue.">♥ ${Math.max(0, p.kingHp)}</span>
    <span data-tip="Énergie disponible / énergie maximale. Le maximum augmente de façon permanente à chaque carte sacrifiée.">⚡ ${p.energy}/${p.maxEnergy}</span>
    <span data-tip="Cartes en main.">🃏 ${p.hand.length}</span>
    <span class="chip" data-tip="Cartes restantes dans la pioche.">📚 ${p.deck.length}</span>
    <span class="chip link" data-pile="grave${side}" data-tip="Cimetière : clique pour voir les cartes.">⚰️ ${p.graveyard.length}</span>
  </div>`;
}

/** The world keeps its canvas between renders: only the menu layer on top is redrawn. */
function renderWorld(): void {
  if (!worldOn || !root.querySelector("#stage")) {
    root.innerHTML = '<div id="stage"></div><div id="layer"></div>';
    mountWorld(root.querySelector<HTMLElement>("#stage")!, {
      duel(npcId) {
        const blockers = duelBlockers();
        if (blockers.length) return `Ton deck n'est pas valide (${blockers[0]}) Ouvre le PC ou le menu (Échap) pour le corriger.`;
        const npc = Object.values(MAPS).flatMap((m) => m.npcs).find((n) => n.id === npcId);
        message = `⚔ Duel contre ${npc?.name ?? "l'adversaire"} !`;
        newDuel(seededDeck(npcId), npcId);
        return null;
      },
      openDeck() {
        screen = "deck";
        render();
      },
      openMachine: () => openMachine(),
      openShop: (id) => openShop(id),
      paused: () => menuOpen || !!chooser || packsOpen(),
      prompt(kind, arg, resume) {
        if (kind === "general") {
          chooser = { resume };
          render();
          return null;
        }
        if (kind === "duel") {
          const blockers = duelBlockers();
          if (blockers.length) return blockers[0];
          message = `⚔ Duel contre ${arg === "olga" || !arg ? "Olga" : (duelistName(arg) ?? (arg.startsWith("tourn:") ? "un participant du tournoi" : "l'adversaire"))} !`;
          newDuel(seededDeck(arg ?? "olga"), arg ?? "olga");
          return null;
        }
        if (kind === "shop" && arg?.startsWith("champ:")) {
          openMasterShop(arg.slice(5), resume);
          return null;
        }
        return null;
      },
    });
    worldOn = true;
  }
  root.querySelector("#layer")!.innerHTML = menuHtml() + chooserHtml();
}

function trackFor(): Track {
  return screen === "name" ? "title" : screen;
}

function render(): void {
  playMusic(trackFor());
  root.classList.toggle("duelwide", screen === "duel");
  if (screen !== "duel") hidePreview();
  if (screen === "title") {
    if (worldOn) {
      unmountWorld();
      worldOn = false;
    }
    root.innerHTML = titleHtml();
    return;
  }
  if (screen === "intro") {
    if (!stopIntro) playIntro();
    return;
  }
  if (screen === "name") {
    root.innerHTML = nameScreenHtml();
    const input = root.querySelector<HTMLInputElement>("#namein");
    input?.focus();
    input?.setSelectionRange(input.value.length, input.value.length);
    startPreview();
    return;
  }
  if (screen !== "world" && worldOn) {
    unmountWorld();
    worldOn = false;
  }
  if (screen === "world") return renderWorld();
  if (screen === "deck") {
    const scroll = root.querySelector(".collection")?.scrollTop ?? 0;
    root.innerHTML = deckbuilderHtml() + menuHtml();
    const col = root.querySelector(".collection");
    if (col) col.scrollTop = scroll;
    return;
  }
  const me = game.players[HUMAN];
  const myTurn = game.current === HUMAN && !busy && game.winner === null;
  const hand = me.hand
    .map((c, i) => {
      const eligible = freeMode && c.kind !== "spell" && me.freePlays.some((f) => cardMatchesFilter(c, f));
      const dim = (freeMode ? !eligible : c.cost > me.energy) ? " dim" : "";
      const sel = selected === i ? " selected" : "";
      return `<div class="handcard${dim}${sel}" data-hand="${i}">${cardHtml(c)}</div>`;
    })
    .join("");
  const canOffer = myTurn && selected !== null && !me.offered;
  // the result (sound, overlay, scene) comes only once the last blow has been shown, the king's fall included
  const over = game.winner !== null && !shown;
  if (over && !resultHandled) {
    resultHandled = true;
    if (tuto) {
      tuto = null;
      story.flags.tutorialDone = true;
      saveStory();
    }
    sfx(game.winner === HUMAN ? "win" : "lose");
    defeatNote = "";
    if (currentTrainer && (currentTrainer === "olga" || CHAMPION_DECKS[currentTrainer] || currentTrainer.startsWith("tourn:"))) {
      sceneDuelResult(game.winner === HUMAN); // scripted duel: the scene goes on (and handles the defeat)
      if (game.winner !== HUMAN) {
        // After a lost story duel (Olga, champions, tournaments) the game goes straight back to the world.
        const duel = game;
        window.setTimeout(() => {
          if (game === duel && screen !== "world") {
            screen = "world";
            menuOpen = false;
            modal = null;
            render();
          }
        }, 2200);
      }
    }
    else if (game.winner === HUMAN && currentTrainer) defeatNote = markDefeated(currentTrainer) ?? "";
    else if (game.winner !== HUMAN && currentTrainer) {
      const lostMoney = Math.ceil(story.money * 0.15);
      story.money -= lostMoney;
      story.flags.freePackAt = 0; // a defeat gives the free pack back (docs/design/40)
      saveStory();
      placeAt("hamlet", 4, 5, "down");
      defeatNote = `Tu perds ${lostMoney}${H_EURO} et tu rentres chez toi.`;
    }
  }
  const result = game.winner === HUMAN ? "🏆 Victoire !" : game.winner === "draw" ? "🤝 Égalité" : "💀 Défaite";

  root.innerHTML = `
    <header><h1>Himiko's Garden <small>prototype</small></h1>
      <button data-act="speed">Vitesse ×${options.speed}</button></header>
    ${tutoHtml()}
    ${kingHtml(1)}
    ${boardHtml(1)}
    <div class="vs">⚔ VS ⚔</div>
    ${boardHtml(0)}
    ${kingHtml(0)}
    <div class="msg">${message}</div>
    <div class="actions duelbar">
      <div class="energybig" data-tip="Énergie disponible ce tour. Pour en gagner, sacrifie une carte de ta main (une fois par tour)."><span>⚡</span><b>${me.energy}</b><small>/ ${me.maxEnergy}</small></div>
      <div class="midbtns">
        ${myTurn && me.freePlays.length ? `<button data-act="free" class="${freeMode ? "primary" : ""}">🎁 Pose gratuite ×${me.freePlays.length}${freeMode ? " (active)" : ""}</button>` : ""}
        <button data-act="arrows" title="Montre ou cache les flèches « qui frappera qui » (les tiennes et celles de l'adversaire)">🎯 Intentions : ${options.hideArrows ? "cachées" : "visibles"}</button>
        <button data-act="offer" ${canOffer ? "" : "disabled"}>🔥 Sacrifier la carte (+1⚡)${me.offered ? " — déjà fait ce tour" : ""}</button>
        <button data-act="speed">Vitesse ×${options.speed}</button>
        ${import.meta.env.DEV ? '<button data-act="dev-win" title="Outil de développement (absent du jeu publié)">⚡ Gagner (dev)</button>' : ""}
      </div>
      <button data-act="end" class="primary endturn" ${myTurn ? "" : "disabled"}>Fin du tour ▶</button>
    </div>
    <div class="hint" id="hint"></div>
    <div class="bottom">
      <div class="pile grave" data-pile="grave0" title="Cimetière (clique pour voir)">
        <div class="pilecard">⚰️</div><span>Cimetière · ${me.graveyard.length}</span></div>
      <div class="hand">${hand}</div>
      <div class="pile deck" data-pile="deck0" title="Ta pioche (clique pour voir le contenu)">
        <div class="pilecard back">📚</div><span>Pioche · ${me.deck.length}</span></div>
    </div>
    ${modal ? modalHtml() : ""}
    ${over ? `<div class="overlay"><div><h2>${result}</h2>${currentTrainer ? `<p class="muted">${game.winner === HUMAN ? "Tu as battu ce dresseur." : "Tu peux le défier de nouveau."}${defeatNote ? `<br>${defeatNote}` : ""}</p>` : ""}<button data-act="menu-world" class="primary">🗺️ Retour au monde</button> ${currentTrainer ? "" : '<button data-act="again">Rejouer</button>'}</div></div>` : ""}
    ${menuHtml()}`;
  applyTutoLight();
  drawPreviewArrows();
  showSelectedPreview();
}

function modalHtml(): string {
  const body = modal!.cards.length
    ? modal!.cards.map((c) => `<div class="handcard">${cardHtml(c)}</div>`).join("")
    : '<p class="muted">Vide.</p>';
  return `<div class="overlay modal" data-act="close"><div class="modalbox">
    <h3>${modal!.title} <small>(${modal!.cards.length})</small></h3><div class="gallery">${body}</div>
    <p class="muted">Clique n'importe où pour fermer.</p></div></div>`;
}

function openPile(pile: string): void {
  const side = Number(pile.slice(-1)) as 0 | 1;
  const p = game.players[side];
  if (pile.startsWith("grave")) {
    modal = {
      title: side === HUMAN ? "Ton cimetière" : "Cimetière adverse",
      cards: p.graveyard.slice().reverse(),
    };
  } else {
    // Contents only, sorted: the draw order stays hidden.
    modal = {
      title: "Ta pioche (ordre caché)",
      cards: p.deck.slice().sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name)),
    };
  }
  render();
}

// ---- big card preview (hand and board cards are small: hovering or selecting one shows it full size)
let prevBox: HTMLDivElement | null = null;
function hidePreview(): void {
  if (prevBox) prevBox.style.display = "none";
}
function placePreview(html: string, anchor: HTMLElement, mode: "above" | "side"): void {
  prevBox ??= Object.assign(document.createElement("div"), { id: "cardprev" });
  if (!prevBox.isConnected) document.body.appendChild(prevBox);
  prevBox.innerHTML = html;
  prevBox.style.display = "block";
  const w = prevBox.offsetWidth;
  const h = prevBox.offsetHeight;
  const r = anchor.getBoundingClientRect();
  let left: number;
  let top: number;
  if (mode === "above") {
    left = r.left + r.width / 2 - w / 2;
    top = r.top - h - 10;
    if (top < 8) top = r.bottom + 10;
  } else {
    left = r.right + 12;
    if (left + w > window.innerWidth - 8) left = r.left - w - 12;
    top = r.top + r.height / 2 - h / 2;
  }
  prevBox.style.left = `${Math.min(Math.max(8, left), window.innerWidth - w - 8)}px`;
  prevBox.style.top = `${Math.min(Math.max(8, top), window.innerHeight - h - 8)}px`;
}
function previewFromTarget(t: HTMLElement): void {
  // a card is selected: nothing may hide the board, so no preview of the selected card nor of the board cards (hand cards only, briefly)
  if (selected !== null) {
    const h = t.closest<HTMLElement>(".handcard[data-hand]");
    if (!h || Number(h.dataset.hand) === selected) return hidePreview();
  }
  const hand = t.closest<HTMLElement>(".handcard[data-hand]");
  if (hand) {
    const c = game.players[HUMAN].hand[Number(hand.dataset.hand)];
    if (c) return placePreview(cardHtml(c), hand, "above");
  }
  const slot = t.closest<HTMLElement>(".slot[data-slot]");
  if (slot && selected === null && slot.querySelector(".card")) {
    const u = view().players[Number(slot.dataset.side)].board[Number(slot.dataset.slot)];
    if (u) return placePreview(cardHtml(u.def, u.hp, u.attack, u.maxHp), slot, "side");
  }
  showSelectedPreview();
}
/** After a click or a re-render the big card goes away: it shows only while hovering (and never hides the board while a card is selected). */
function showSelectedPreview(): void {
  hidePreview();
}

function clearPreview(): void {
  root.querySelectorAll(".target").forEach((el) => el.classList.remove("target"));
  const hint = root.querySelector<HTMLElement>("#hint");
  if (hint) hint.textContent = "";
}

/** Hovering an empty slot with a card selected shows who it would attack. */
function onHover(e: MouseEvent): void {
  if (screen === "duel") previewFromTarget(e.target as HTMLElement);
  if (screen === "deck") {
    deckbuilderSeen(e.target as HTMLElement);
    // the cards of the deck (right panel) are listed small: hovering one shows it large, to help choose what to remove
    const row = (e.target as HTMLElement).closest<HTMLElement>(".decklist [data-remove]");
    const def = row && currentDeck().find((c) => c.id === row.dataset.remove);
    if (row && def) placePreview(cardHtml(def), row, "side");
    else hidePreview();
  }
  clearPreview();
  if (selected === null || busy || game.current !== HUMAN || game.winner !== null) return;
  const slotEl = (e.target as HTMLElement).closest<HTMLElement>('.slot[data-side="0"]');
  if (!slotEl || slotEl.querySelector(".card")) return;
  const slot = Number(slotEl.dataset.slot);
  const def = game.players[HUMAN].hand[selected];
  if (!def || (def.kind && def.kind !== "creature")) return;
  const { targets, note } = previewTargets(game, HUMAN, slot, def);
  for (const t of targets) {
    const el =
      t.kind === "king"
        ? root.querySelector('.king[data-side="1"]')
        : root.querySelector(`.slot[data-side="1"][data-slot="${t.slot}"]`);
    el?.classList.add("target");
  }
  let who = "";
  if (targets.length === 1) {
    const t0 = targets[0];
    who = t0.kind === "king" ? "frappera le Roi adverse" : `frappera ${t0.kind === "building" ? t0.building.def.name : t0.unit.def.name}`;
  }
  const hint = root.querySelector<HTMLElement>("#hint");
  if (hint) hint.textContent = `🎯 ${def.name} : ${note ?? (who || "n'attaquera pas")} · ${def.keywords?.haste ? "agira dès ce tour" : "agira au prochain tour"}`;
}

// ---------------------------------------------------------------- interaction

function onClick(e: MouseEvent): void {
  const t = e.target as HTMLElement;
  const act = t.closest<HTMLElement>("[data-act]")?.dataset.act;
  if (act === "menu-bg" && t.classList.contains("overlay")) {
    menuOpen = false;
    return render();
  }
  if (act === "arrows") {
    options.hideArrows = !options.hideArrows;
    saveOptions();
    return render();
  }
  if (act === "tuto-next") return tutoNext();
  if (act === "tuto-skip") return tutoFinish();
  if (act === "name-ok") return submitName();
  const lookEl = t.closest<HTMLElement>("[data-look]");
  if (lookEl && (screen === "name" || creator)) return editLook(lookEl);
  const pick = t.closest<HTMLElement>("[data-general]")?.dataset.general;
  if (pick && chooser) {
    const starter = starterDeck(pick);
    grantCards(starter); // the starter deck is the player's first collection
    setDeck(starter);
    saveStory();
    const resume = chooser.resume;
    chooser = null;
    render();
    resume();
    return;
  }
  if (act === "phone-home") {
    phoneApp = "home";
    return render();
  }
  if (act === "phone-league" || act === "phone-messages" || act === "phone-transport") {
    phoneApp = act.slice(6) as typeof phoneApp;
    if (phoneApp === "messages") {
      for (const m of inbox(story.flags)) story.flags[`read_${m.id}`] = true;
      saveStory();
    }
    return render();
  }
  if (act === "tram") {
    const city = stations(story.flags, worldState().map).find((x) => x.city.id === t.closest<HTMLElement>("[data-act]")?.dataset.city);
    if (!city || (!city.free && story.money < TICKET_PRICE)) return;
    if (!city.free) story.money -= TICKET_PRICE;
    const at = city.city.station;
    teleportTo(at.map, at.x, at.y, at.dir);
    menuOpen = false;
    return render();
  }
  if (act === "menu-resume") {
    menuOpen = false;
    return render();
  }
  if (act === "menu-deck") {
    screen = "deck";
    menuOpen = false;
    modal = null;
    return render();
  }
  if (act === "menu-reset" || act === "title-new") {
    if (hasSave() && !confirm("Tout effacer (progression, decks, intro) et recommencer depuis le début ? (Les options sont gardées.)")) return;
    return startNewGame();
  }
  if (act === "title-continue") return continueGame();
  if (act === "menu-title") {
    screen = "title";
    menuOpen = false;
    modal = null;
    return render();
  }
  if (act === "options-open") {
    optionsOpen = true;
    return render();
  }
  if (act === "options-close" || (act === "options-bg" && t.classList.contains("overlay"))) {
    optionsOpen = false;
    return render();
  }
  if (act === "save-export") return exportSave();
  if (act === "save-import") return root.querySelector<HTMLInputElement>("#importfile")?.click();
  if (act === "menu-world") {
    screen = "world";
    menuOpen = false;
    modal = null;
    return render();
  }
  if (act === "menu-duel") return duelBlockers().length ? undefined : newDuel();
  if (screen === "world") return;
  if (menuOpen) return;
  if (screen === "deck") {
    const r = deckbuilderClick(t);
    if (r === "duel") return newDuel();
    if (r === "render") {
      const keep = root.querySelector(".collection")?.scrollTop ?? 0;
      render();
      const col = root.querySelector(".collection");
      if (col) col.scrollTop = keep;
    }
    return;
  }
  if (act === "again") return newDuel();
  if (modal) {
    modal = null;
    return render();
  }
  const pile = t.closest<HTMLElement>("[data-pile]")?.dataset.pile;
  if (pile) return openPile(pile);
  if (act === "speed") {
    options.speed = options.speed === 1 ? 2 : 1;
    saveOptions();
    return render();
  }
  if (busy || game.current !== HUMAN || game.winner !== null) return;
  const me = game.players[HUMAN];

  if (act === "offer" && selected !== null && !me.offered) {
    const c = me.hand[selected];
    offer(game, selected);
    tutoEvent("offer");
    message = `Offrande : ${c.name} est sacrifiée (+${c.offering ?? 1}⚡ permanent).`;
    selected = null;
    return render();
  }
  if (act === "end") return void endPlayerTurn();
  if (act === "dev-win" && import.meta.env.DEV && game.winner === null) {
    // Development shortcut for scripts/playthrough.mjs: the opponent's king falls.
    game.players[1].kingHp = 0;
    game.winner = HUMAN;
    return render();
  }
  if (act === "free") {
    freeMode = !freeMode;
    selected = null;
    message = freeMode ? "🎁 Choisis une carte éligible de ta main, puis une case : elle est posée gratuitement." : "Pose gratuite désactivée.";
    return render();
  }

  const handEl = t.closest<HTMLElement>("[data-hand]");
  if (handEl) {
    const i = Number(handEl.dataset.hand);
    selected = selected === i ? null : i;
    ordering = null;
    duelFirst = null;
    return render();
  }
  if (ordering !== null) {
    // The player picked a Strategist and now clicks its target (any enemy card, building or the king); a click elsewhere cancels.
    const strat = me.board[ordering];
    const choice = strat ? pickChoice(t, orderTargets(game, HUMAN, strat)) : undefined;
    try {
      if (!strat || !choice || choice.side !== 1) throw new Error("cancel");
      giveOrder(game, ordering, choice);
      message = `🎯 ${strat.def.name} suivra cet ordre jusqu'à ce que la cible disparaisse.`;
    } catch {
      message = "Ordre annulé.";
    }
    ordering = null;
    return render();
  }
  const anySlot = t.closest<HTMLElement>(".slot");
  const kingEl = t.closest<HTMLElement>(".king");
  const picked = selected !== null ? me.hand[selected] : undefined;
  if (picked && picked.kind === "spell" && (anySlot || kingEl)) {
    // Spells are played on the board: on their target, or anywhere when they need none (avoids mis-clicks).
    const duel = picked.spell?.target === "duel";
    const choice = pickChoice(t, duelFirst ? spellSecondTargets(game, HUMAN, picked) : spellTargets(game, HUMAN, picked));
    try {
      if (duel && !duelFirst) {
        if (!choice || !spellTargets(game, HUMAN, picked).some((l) => l.kind === choice.kind && l.side === choice.side && l.kind !== "king" && l.slot === (choice as { slot: number }).slot)) throw new Error("bad");
        duelFirst = choice;
        message = "⚔ Maintenant, choisis l'ennemi à défier (surbrillance).";
        return render();
      }
      withEffects(() => playCard(game, selected!, 0, duelFirst ?? choice, duel ? choice : undefined));
      message = `${picked.name} est lancé${picked.spell?.target ? "" : " (effet immédiat)"}.`;
      selected = null;
      duelFirst = null;
    } catch (err) {
      const m = (err as Error).message;
      message = `⚠️ ${m === "Not enough energy" ? "Pas assez d'énergie." : "Cible invalide : clique sur une cible en surbrillance."}`;
    }
    return render();
  }
  const slotEl = t.closest<HTMLElement>('.slot[data-side="0"]');
  if (slotEl && selected === null) {
    // No card selected: clicking one of our Strategists lets the player choose its target.
    const strat = me.board[Number(slotEl.dataset.slot)];
    if (strat && canOrder(strat)) {
      ordering = Number(slotEl.dataset.slot);
      message = `🧠 Choisis la cible de ${strat.def.name} : une carte, un bâtiment ou le Roi adverse (surbrillance bleue).`;
      return render();
    }
  }
  if (slotEl && selected !== null) {
    try {
      const c = me.hand[selected];
      if (freeMode) {
        playFree(game, selected, Number(slotEl.dataset.slot));
        if (!me.freePlays.length) freeMode = false;
      } else withEffects(() => playCard(game, selected!, Number(slotEl.dataset.slot)));
      message = c.kind === "building" ? `${c.name} est posé : actif tout de suite.` : `${c.name} est posée. ${c.keywords?.haste ? "Elle agit dès ce tour (Célérité)." : "Elle agira au prochain tour."}`;
      selected = null;
      tutoEvent("place");
    } catch (err) {
      const m = (err as Error).message;
      message = `⚠️ ${m === "Not enough energy" ? "Pas assez d'énergie." : m === "No free placement for this card" ? "Cette carte n'est pas éligible à la pose gratuite." : "Case indisponible."}`;
    }
    render();
  }
}

const speedFactor = () => (options.speed === 2 ? 0.62 : 1);
const wait = (ms: number) => sleep(ms * speedFactor());
const slotEl = (side: number, slot: number) => root.querySelector<HTMLElement>(`.slot[data-side="${side}"][data-slot="${slot}"]`);
const kingEl = (side: number) => root.querySelector<HTMLElement>(`.king[data-side="${side}"]`);

/** Floating number over an element (damage, healing, skull). */
function floatText(el: Element | null, text: string, color = "#ff5a5a"): void {
  if (!el) return;
  const f = document.createElement("span");
  f.className = "float";
  f.style.color = color;
  f.textContent = text;
  el.appendChild(f);
}

/** The attacker that has just bumped into its target and still has to come back to its place. */
let returning: { side: number; slot: number; x: number; y: number } | null = null;

/** Brings the attacker back (called right after the screen was redrawn for the impact). */
function settleAttacker(): void {
  const r = returning;
  returning = null;
  if (!r) return;
  slotEl(r.side, r.slot)?.animate([{ transform: `translate(${r.x}px, ${r.y}px) scale(1.14)` }, { transform: "none" }], { duration: 220 * speedFactor(), easing: "ease-out" });
}

/** The attacking card lifts, goes to its target and bumps into it (the king, if that is the target). */
async function bump(fromEl: HTMLElement, toEl: HTMLElement, side: number, slot: number): Promise<void> {
  const a = fromEl.getBoundingClientRect();
  const t = toEl.getBoundingClientRect();
  const x = (t.left + t.width / 2 - a.left - a.width / 2) * 0.82;
  const y = (t.top + t.height / 2 - a.top - a.height / 2) * 0.82;
  fromEl.style.position = "relative";
  fromEl.style.zIndex = "8";
  const anim = fromEl.animate(
    [
      { transform: "none" },
      { transform: "translate(0, -10px) scale(1.14)", offset: 0.3 },
      { transform: `translate(${x}px, ${y}px) scale(1.14)` },
    ],
    { duration: 500 * speedFactor(), easing: "ease-in", fill: "forwards" },
  );
  await anim.finished;
  returning = { side, slot, x, y };
}

/** An orb flies from a card (or the king) to its target when an effect fires. */
async function flyOrb(fromEl: Element, toEl: Element, kind: "damage" | "heal", wait_ = true): Promise<void> {
  const a = fromEl.getBoundingClientRect();
  const b = toEl.getBoundingClientRect();
  const sx = a.left + a.width / 2;
  const sy = a.top + a.height / 2;
  const ex = b.left + b.width / 2;
  const ey = b.top + b.height / 2;
  const orb = document.createElement("div");
  orb.className = `orb orb-${kind}`;
  document.body.appendChild(orb);
  const anim = orb.animate(
    [
      { transform: `translate(${sx}px, ${sy}px) scale(.5)`, opacity: 0.8 },
      { transform: `translate(${(sx + ex) / 2}px, ${(sy + ey) / 2 - 34}px) scale(1.15)`, offset: 0.5, opacity: 1 },
      { transform: `translate(${ex}px, ${ey}px) scale(.8)`, opacity: 1 },
    ],
    { duration: 440 * speedFactor(), easing: "ease-in" },
  );
  const done = anim.finished.then(() => orb.remove());
  if (wait_) await done;
}

/** Does the event show something worth replaying? (a plain placement of a card does not) */
const isVisual = (ev: GameEvent): boolean => ev.type === "projectile" || ev.type === "damaged" || ev.type === "kingHit" || ev.type === "died" || ev.type === "healed" || ev.type === "attack";

/** Shows `events` one by one, on `before` (the board as it was). At the end the real state takes over. */
async function runReplay(before: GameState, events: GameEvent[]): Promise<void> {
  shown = before;
  for (const ev of events) await replayEvent(ev);
  settleAttacker();
  shown = null;
  clearArrows();
}

/** Runs the active player's attacks, then shows them blow by blow (see runReplay). */
async function playActionPhase(): Promise<void> {
  render();
  const before = structuredClone(game);
  const from = game.trace.length;
  actionPhase(game);
  await runReplay(before, game.trace.slice(from));
}

/**
 * A move of the player (a card, a spell) whose effects are worth seeing (an orb from a Skeleton Mage...): it is applied at
 * once, then replayed on a copy of the board of before. The screen redraws itself as soon as the replay is over.
 */
function withEffects(act: () => void): void {
  const before = structuredClone(game);
  const from = game.trace.length;
  act();
  const events = game.trace.slice(from);
  if (!events.some(isVisual)) return;
  shown = before;
  busy = true;
  void runReplay(before, events).then(() => {
    busy = false;
    render();
  });
}

/** One event of the replay. */
async function replayEvent(ev: GameEvent): Promise<void> {
  const b = shown!;
  switch (ev.type) {
    case "attack": {
      const foe = ev.side === 0 ? 1 : 0;
      settleAttacker();
      const attacker = b.players[ev.side].board[ev.slot];
      const targetName = ev.target === "king" ? "le Roi" : ev.building ? (b.players[foe].buildings[ev.target]?.def.name ?? "un bâtiment") : (b.players[foe].board[ev.target]?.def.name ?? "une carte");
      message = `⚔ <b>${attacker?.def.name ?? "?"}</b> attaque <b>${targetName}</b>`;
      render();
      const fromEl = slotEl(ev.side, ev.slot);
      const toEl = ev.target === "king" ? kingEl(foe) : slotEl(foe, ev.target);
      if (fromEl && toEl) await bump(fromEl, toEl, ev.side, ev.slot);
      return;
    }
    case "projectile": {
      const fromEl = ev.fromSlot === "king" ? kingEl(ev.side) : slotEl(ev.side, ev.fromSlot);
      const toEl = ev.toSlot === "king" ? kingEl(ev.toSide) : slotEl(ev.toSide, ev.toSlot);
      if (fromEl && toEl) {
        if (ev.burst) {
          void flyOrb(fromEl, toEl, ev.kind, false);
          await wait(70); // several at once: they leave one after the other
        } else await flyOrb(fromEl, toEl, ev.kind);
      }
      return;
    }
    case "spell":
      message = `✨ <b>${ev.card.name}</b>`;
      render();
      await wait(360);
      return;
    case "damaged": {
      applyEvent(b, ev, game);
      render();
      settleAttacker();
      const el = slotEl(ev.side, ev.slot);
      el?.classList.add("hit");
      floatText(el, `-${ev.amount}`);
      await wait(420);
      return;
    }
    case "kingHit": {
      applyEvent(b, ev, game);
      render();
      settleAttacker();
      const el = kingEl(ev.side);
      el?.classList.add("hit");
      floatText(el, `-${ev.amount}`);
      await wait(480);
      if (b.players[ev.side].kingHp <= 0) {
        // the killing blow: the king falls before the result shows
        el?.classList.add("kingdead");
        floatText(el, "☠", "#ffffff");
        sfx("hit");
        await wait(900);
      }
      return;
    }
    case "healed": {
      applyEvent(b, ev, game);
      render();
      floatText(slotEl(ev.side, ev.slot), `+${ev.amount}`, "#6fe39a");
      await wait(300);
      return;
    }
    case "died": {
      const el = slotEl(ev.side, ev.slot);
      floatText(el, "☠", "#ffffff");
      el?.classList.add("dying");
      await wait(320);
      applyEvent(b, ev, game);
      render();
      return;
    }
    case "played":
      applyEvent(b, ev, game);
      render();
      await wait(260);
      return;
    case "buildingDestroyed":
      applyEvent(b, ev, game);
      render();
      await wait(260);
      return;
    default:
      return;
  }
}

/**
 * The intentions: an arrow from every card that will act to what it will hit, if nothing changes. Blue for the player's cards
 * (this turn's end), red for the opponent's (their next turn). Hidden while things move, and with the option "hide".
 */
function drawPreviewArrows(): void {
  clearArrows();
  if (screen !== "duel" || shown || options.hideArrows || busy || game.current !== HUMAN || game.winner !== null) return;
  for (const side of [HUMAN, 1] as const) {
    for (let slot = 0; slot < BOARD_SIZE; slot++) {
      const { target } = predictTarget(game, side, slot, side !== HUMAN);
      if (!target) continue;
      const from = slotEl(side, slot);
      const to = target.kind === "king" ? kingEl(side === HUMAN ? 1 : 0) : slotEl(side === HUMAN ? 1 : 0, target.slot);
      if (from && to) arrow(from, to, side === HUMAN ? { color: "#5aa8d8", width: 2, dash: "7 5", opacity: 0.9 } : { color: "#e8587a", width: 2, dash: "7 5", opacity: 0.75 });
    }
  }
}

// ------------------------------------------------------------------ tutorial of the first duel

/** Makes sure the tutorial player can still place a card after the first sacrifice: two creatures costing 1 in hand. */
function ensureCheapCard(): void {
  const p = game.players[HUMAN];
  const cheap = (c: CardDef) => (!c.kind || c.kind === "creature") && c.cost <= 1;
  while (p.hand.filter(cheap).length < 2) {
    const k = p.deck.findIndex(cheap);
    const swap = p.hand.findIndex((c) => !cheap(c));
    if (k < 0 || swap < 0) return;
    const [card] = p.deck.splice(k, 1);
    p.deck.push(p.hand[swap]);
    p.hand[swap] = card;
  }
}

function tutoHtml(): string {
  if (!tuto) return "";
  const s = TUTORIAL_STEPS[tuto.i];
  const last = tuto.i === TUTORIAL_STEPS.length - 1;
  return `<div class="tuto"><div class="tutohead"><b>🎓 ${s.title}</b><small>${tuto.i + 1}/${TUTORIAL_STEPS.length}</small></div><p>${s.text}</p>
    <div class="tutoactions">${s.wait ? '<i class="muted">À toi de jouer pour continuer…</i>' : `<button class="primary" data-act="tuto-next">${last ? "Terminer" : "Suivant ▶"}</button>`}
    <button data-act="tuto-skip">Passer le tutoriel</button></div></div>`;
}

/** Lights up the parts of the screen the current step is about. */
function applyTutoLight(): void {
  if (!tuto) return;
  const all = (sel: string) => [...root.querySelectorAll(sel)];
  const parts: Record<string, () => Element[]> = {
    kings: () => all(".king"),
    boards: () => all(".board"),
    myBoard: () => all(".board").slice(1),
    hand: () => all(".hand"),
    offer: () => all('[data-act="offer"]'),
    end: () => all('[data-act="end"]'),
  };
  for (const l of TUTORIAL_STEPS[tuto.i].light) for (const el of parts[l]()) el.classList.add("tuto-hl");
}

function tutoNext(): void {
  if (!tuto) return;
  if (tuto.i >= TUTORIAL_STEPS.length - 1) return tutoFinish();
  tuto.i++;
  render();
}

function tutoFinish(): void {
  tuto = null;
  story.flags.tutorialDone = true;
  saveStory();
  render();
}

/** The player did something the tutorial may be waiting for. */
function tutoEvent(ev: TutoWait): void {
  if (!tuto) return;
  const step = TUTORIAL_STEPS[tuto.i];
  if (step.wait === ev || (ev === "end" && step.wait === "place")) tuto.i++;
}

async function endPlayerTurn(): Promise<void> {
  tutoEvent("end");
  busy = true;
  selected = null;
  ordering = null;
  duelFirst = null;
  freeMode = false;
  message = "Tes cartes passent à l'attaque…";
  render();
  await playActionPhase();
  if (game.winner === null) endTurn(game);
  if (game.winner === null) {
    // Opponent turn
    const beforePose = structuredClone(game);
    beginTurn(game);
    poseAI(game);
    message = "L'adversaire pose ses cartes…";
    if (game.trace.some(isVisual)) await runReplay(beforePose, game.trace.slice());
    render();
    await sleep(900 / options.speed);
    message = "L'adversaire attaque !";
    await playActionPhase();
    if (game.winner === null) endTurn(game);
  }
  if (game.winner === null) {
    beginTurn(game);
    message = game.players[HUMAN].fatigued ? "Pioche vide : −10 PV pour ton Roi ! À toi de jouer." : "À toi de jouer.";
  }
  tutoEvent("turn");
  busy = false;
  render();
}
