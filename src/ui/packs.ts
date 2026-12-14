import { BUY_PRICE, PACK_PRICE, SELL_PRICE, freePackWait, nextFreePackAt, openPack, packOdds, shopSeed, shopStock, type ShopItem } from "../core/booster";
import { maxCopies } from "../core/deckrules";
import { ownedCount } from "../core/inventory";
import { TIER_LABEL, tierIndex, tierOf } from "../core/tiers";
import type { CardDef } from "../core/types";
import { OPEN_SETS, archetypesOfSet, cardsOfSet, isOpen, setsOf, type SetName } from "../data/boosters";
import { COLLECTION } from "../data/collection";
import { CHAMPIONS, importantBeaten, masterCards, shopSetOf } from "../data/league";
import { SETS } from "../data/sets";
import { cardHtml } from "./card";
import { money } from "./currency";
import { currentDeck } from "./deckbuilder";
import { grantCards, inventory, removeCard } from "./inventorystore";
import { PERSONALITY, RACE, keywordLabels } from "./labels";
import { options, saveOptions } from "./options";
import { markSeen } from "./seenstore";
import { saveStory, story } from "./storystore";

/**
 * Pack machine and shop screens (docs/design/economie/40-boosters-et-boutique.md): a full-screen overlay with its own events.
 * Covers of the sets, reveal of the five cards (by hand or automatic), "new" markers, a card viewer, shops and the champions' master cards.
 */

type Shop = { v: "shop"; shopId: string; title: string; tab: "buy" | "sell"; set?: SetName; master?: CardDef[]; excessOnly: boolean };
type View = { v: "machine" } | { v: "reveal"; set: SetName; cards: CardDef[]; isNew: boolean[]; shown: boolean[]; done: boolean[] } | Shop;

let root: HTMLElement | null = null;
let view: View = { v: "machine" };
let note = "";
let inspect: CardDef | null = null;
let timer: number | undefined;
let autoTimers: number[] = [];
let onCloseCb: (() => void) | undefined;

export const packsOpen = (): boolean => root !== null;

const COVER: Record<string, { a: string; b: string; icon: string }> = {
  "Himiko's protector": { a: "#a8322d", b: "#e0a93b", icon: "⛩️" },
  "Earth invader": { a: "#4b2a7a", b: "#2f9d6b", icon: "💀" },
  "Beast and creature": { a: "#2f7d3a", b: "#a67c3d", icon: "🐺" },
  "Folklore Folks": { a: "#555", b: "#777", icon: "👻" },
  "Magic Academy": { a: "#555", b: "#777", icon: "📖" },
  "Modern phantasy": { a: "#555", b: "#777", icon: "🤖" },
};

function ensureRoot(): HTMLElement {
  if (root) return root;
  root = document.createElement("div");
  root.id = "packs";
  root.addEventListener("click", onClick);
  root.addEventListener("change", onChange);
  document.body.appendChild(root);
  window.addEventListener("keydown", onKey, true);
  timer = window.setInterval(tick, 1000);
  return root;
}

function clearAuto(): void {
  for (const t of autoTimers) window.clearTimeout(t);
  autoTimers = [];
}

export function closePacks(): void {
  if (!root) return;
  clearAuto();
  window.removeEventListener("keydown", onKey, true);
  window.clearInterval(timer);
  root.remove();
  root = null;
  inspect = null;
  note = "";
  const cb = onCloseCb;
  onCloseCb = undefined;
  cb?.();
}

function onKey(e: KeyboardEvent): void {
  if (e.key !== "Escape") return;
  e.stopImmediatePropagation();
  e.preventDefault();
  if (inspect) inspect = null;
  else if (view.v === "reveal") {
    clearAuto();
    view = { v: "machine" };
  } else return closePacks();
  render();
}

/** The vending machine: free pack and packs by set. */
export function openMachine(onClose?: () => void): void {
  onCloseCb = onClose;
  view = { v: "machine" };
  note = "";
  ensureRoot();
  render();
}

/** The shop of a map: it sells the set of its city's champion. */
export function openShop(map: string, onClose?: () => void): void {
  onCloseCb = onClose;
  view = { v: "shop", shopId: map, title: "Boutique", tab: "buy", set: shopSetOf(map), excessOnly: false };
  note = "";
  ensureRoot();
  render();
}

/** A champion's master cards, at the normal shop price (no limit on copies, no selling here). */
export function openMasterShop(championId: string, onClose?: () => void): void {
  const champ = CHAMPIONS.find((c) => c.id === championId);
  onCloseCb = onClose;
  view = { v: "shop", shopId: `champ:${championId}`, title: `Cartes maîtresses de ${champ?.name ?? "?"}`, tab: "buy", master: champ ? masterCards(champ) : [], excessOnly: false };
  note = "";
  ensureRoot();
  render();
}

// ------------------------------------------------------------------ helpers
const FREE_FLAG = "freePackAt";
const freeWait = (): number => freePackWait(story.flags[FREE_FLAG] as number | undefined, Date.now());
const fmtWait = (ms: number): string => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, "0")}`;

function cover(set: SetName): string {
  const c = COVER[set];
  const arch = archetypesOfSet(set).join(" · ");
  const count = cardsOfSet(set, COLLECTION).length;
  if (!isOpen(set)) return `<div class="pack locked" aria-disabled="true"><div class="pk-icon">🔒</div><div class="pk-name">${set}</div><div class="pk-arch">${arch}</div><div class="pk-lock">TO BE ADDED LATER</div></div>`;
  return `<button class="pack" data-buy="${set}" style="--pa:${c.a};--pb:${c.b}" ${story.money < PACK_PRICE ? "disabled" : ""}>
    <div class="pk-icon">${c.icon}</div><div class="pk-name">${set}</div><div class="pk-arch">${arch}</div>
    <div class="pk-count">${count} cartes</div><div class="pk-price">${money(PACK_PRICE)}</div></button>`;
}

const wrapCard = (c: CardDef, extra = ""): string => `<div class="handcard rvcard ${extra}" data-inspect="${c.id}">${cardHtml(c)}</div>`;

function inspectHtml(c: CardDef): string {
  const p = PERSONALITY[c.personality];
  const kws = keywordLabels(c.keywords);
  const sets = setsOf(c).join(", ") || "-";
  const kind = c.kind === "spell" ? "Sort" : c.kind === "building" ? "Bâtiment" : "Créature";
  const n = ownedCount(inventory(), c.id);
  return `<div class="inspect" data-act="close-inspect"><div class="inspect-box">
    <div class="inspect-card">${cardHtml(c)}</div>
    <div class="inspect-info">
      <h3>${c.name}</h3>
      <dl>
        <dt>Rareté</dt><dd><span class="tier tier-${tierOf(c)} inline">${tierOf(c)}</span> ${TIER_LABEL[tierOf(c)]}</dd>
        <dt>Type</dt><dd>${kind}${c.rank ? ` · ${{ general: "Général", colonel: "Colonel", lieutenant: "Lieutenant" }[c.rank]}` : ""}</dd>
        <dt>Coût</dt><dd>${c.cost}${c.costAs !== undefined ? ` (compte comme ${c.costAs})` : ""} ⚡</dd>
        ${c.kind ? "" : `<dt>Attaque / PV</dt><dd>⚔ ${c.attack} · ♥ ${c.hp}</dd><dt>Personnalité</dt><dd>${p.icon} ${p.label} : ${p.help}</dd>`}
        ${c.race ? `<dt>Race</dt><dd>${RACE[c.race] ?? c.race}</dd>` : ""}
        ${c.types?.length ? `<dt>Types</dt><dd>${c.types.join(", ")}</dd>` : ""}
        ${kws.length ? `<dt>Mots-clés</dt><dd>${kws.join(" · ")}</dd>` : ""}
        <dt>Set</dt><dd>${sets}</dd>
        <dt>Collection</dt><dd>${n ? `Tu en possèdes ${n} (maximum ${maxCopies(c.rank)} par deck).` : "Tu ne la possèdes pas encore."}</dd>
      </dl>
      <p class="muted">Clique n'importe où pour fermer.</p>
    </div></div></div>`;
}

// ------------------------------------------------------------------ screens
const autoBox = (): string => `<label class="autobox"><input type="checkbox" data-auto="1" ${options.autoReveal ? "checked" : ""}> Mode turbo : révéler les cartes automatiquement et vite</label>`;

function machineHtml(): string {
  const wait = freeWait();
  const free = wait === 0
    ? `<button class="freepack" data-free="1">🎁 Booster gratuit : prêt ! (set tiré au hasard)</button>`
    : `<button class="freepack" disabled>🎁 Booster gratuit dans <b id="freewait">${fmtWait(wait)}</b></button>`;
  return `<div class="packs-head"><h2>Machine à boosters</h2><div>${money(story.money)}</div></div>
    <p class="muted">Un booster = 5 cartes du set choisi, ${money(PACK_PRICE)}. Les chances de belles cartes montent avec chaque dresseur important vaincu.</p>
    ${free}${autoBox()}
    <div class="packs-row">${SETS.map(cover).join("")}</div>
    <p class="notice">${note}</p>
    <button data-act="leave">Quitter</button>`;
}

function revealHtml(v: Extract<View, { v: "reveal" }>): string {
  const all = v.shown.every(Boolean);
  const cards = v.cards.map((c, i) => {
    const t = tierOf(c);
    if (!v.shown[i]) return `<div class="rv-slot"><button class="rv-back" data-flip="${i}" aria-label="Retourner la carte"><span>✦</span></button></div>`;
    const settled = v.done[i] ? " settled" : ""; // the flip plays once: later renders (turbo, clicks) must not replay it
    v.done[i] = true;
    return `<div class="rv-slot rv-slot-${t}"><div class="rv-front rv-${t}${settled}">${wrapCard(c)}${v.isNew[i] ? '<div class="new-badge">NOUVEAU</div>' : ""}<div class="rv-rarity">${TIER_LABEL[t]}</div></div></div>`;
  });
  return `<div class="packs-head"><h2>${v.set}</h2><div>${money(story.money)}</div></div>
    <div class="rv-row${options.autoReveal ? " turbo" : ""}">${cards.join("")}</div>
    <p class="muted">${all ? "Clique sur une carte pour l'observer." : "Clique sur une carte pour la retourner."}</p>
    ${autoBox()}
    <div class="rv-actions">${all ? '<button data-act="again">Continuer</button>' : '<button data-act="flip-all">Tout retourner</button>'}</div>`;
}

function shopItems(v: Shop): ShopItem[] {
  if (v.master) return v.master.map((card) => ({ card, price: BUY_PRICE[tierOf(card)] }));
  return shopStock(cardsOfSet(v.set ?? OPEN_SETS[0], COLLECTION), { rngState: shopSeed(v.shopId, Date.now()) });
}
const soldKey = (v: Shop, i: number): string => `shopSold_${shopSeed(v.shopId, Date.now())}_${i}`;

/** Copies the player may sell: not the ones of the active deck, or, in "excess only" mode, only what goes past the deck limit. */
function sellable(c: CardDef, v: Shop, inDeck: Map<string, number>): number {
  const owned = ownedCount(inventory(), c.id);
  return v.excessOnly ? Math.max(0, owned - maxCopies(c.rank)) : Math.max(0, owned - (inDeck.get(c.id) ?? 0));
}

function shopHtml(v: Shop): string {
  const tabs = v.master ? "" : `<div class="tabs"><button data-tab="buy" class="${v.tab === "buy" ? "sel" : ""}">Acheter</button><button data-tab="sell" class="${v.tab === "sell" ? "sel" : ""}">Vendre</button></div>`;
  let body = "";
  if (v.tab === "buy") {
    const items = shopItems(v);
    body = `<p class="muted">${v.master ? "Ses cartes de prédilection, au prix normal de la boutique (autant d'exemplaires que tu veux)." : `Cette boutique vend le set ${v.set}. Le stock change toutes les 20 minutes ; la revente vaut un quart du prix ou moins.`}</p><div class="shop-grid">${items
      .map((it, i) => {
        const sold = !v.master && !!story.flags[soldKey(v, i)];
        const cant = story.money < it.price;
        return `<div class="shop-item${sold ? " sold" : ""}">${wrapCard(it.card)}<div class="muted">${ownedCount(inventory(), it.card.id)} possédée(s)</div><button data-bu="${i}" ${sold || cant ? "disabled" : ""}>${sold ? "Vendu" : `Acheter ${money(it.price)}`}</button></div>`;
      })
      .join("")}</div>`;
  } else {
    const inDeck = new Map<string, number>();
    for (const c of currentDeck()) inDeck.set(c.id, (inDeck.get(c.id) ?? 0) + 1);
    const rows = COLLECTION.filter((c) => !c.token && sellable(c, v, inDeck) > 0).sort((a, b) => tierIndex(tierOf(b)) - tierIndex(tierOf(a)) || a.name.localeCompare(b.name));
    const total = rows.reduce((n, c) => n + sellable(c, v, inDeck) * SELL_PRICE[tierOf(c)], 0);
    body = `<label class="autobox"><input type="checkbox" data-excess="1" ${v.excessOnly ? "checked" : ""}> Seulement les exemplaires en trop (au-delà de la limite du deck : 3 par carte, 2 pour un gradé, 1 pour un Général)</label>
      ${v.excessOnly ? "" : '<p class="muted">Sans cette case, tu peux vendre tout exemplaire qui n\'est pas dans ton deck actif.</p>'}
      <button data-act="sell-excess" ${rows.length && v.excessOnly ? "" : "disabled"}>Vendre tous les doublons ${v.excessOnly && rows.length ? money(total) : ""}</button>
      <div class="shop-grid">${
        rows.length
          ? rows.map((c) => `<div class="shop-item">${wrapCard(c)}<div class="muted">×${sellable(c, v, inDeck)} à vendre</div><button data-sell="${c.id}">Vendre ${money(SELL_PRICE[tierOf(c)])}</button></div>`).join("")
          : "<p>Rien à vendre.</p>"
      }</div>`;
  }
  return `<div class="packs-head"><h2>${v.title}</h2><div>${money(story.money)}</div></div>${tabs}${body}<p class="notice">${note}</p><button data-act="leave">Quitter</button>`;
}

function render(): void {
  if (!root) return;
  const v = view;
  root.innerHTML = `<div class="packs-box">${v.v === "machine" ? machineHtml() : v.v === "reveal" ? revealHtml(v) : shopHtml(v)}</div>${inspect ? inspectHtml(inspect) : ""}`;
}

function tick(): void {
  if (!root || view.v !== "machine") return;
  const w = freeWait();
  const el = root.querySelector("#freewait");
  if (w === 0 && el) render();
  else if (el) el.textContent = fmtWait(w);
}

// ------------------------------------------------------------------ actions
/** Draws the pack with the odds of the current stage of the story, grants the cards and shows five hidden backs. */
function openAndGrant(set: SetName): void {
  const pool = cardsOfSet(set, COLLECTION);
  const cards = openPack(pool, { rngState: (Date.now() ^ (Math.random() * 0xffffffff)) >>> 0 }, packOdds(importantBeaten(story.flags)));
  const seen = new Set<string>();
  const isNew = cards.map((c) => {
    const first = ownedCount(inventory(), c.id) === 0 && !seen.has(c.id);
    seen.add(c.id);
    return first;
  });
  grantCards(cards);
  view = { v: "reveal", set, cards, isNew, shown: cards.map(() => false), done: cards.map(() => false) };
  if (options.autoReveal) autoFlip();
}

/** Turns the five cards over, one after the other, quickly. */
function autoFlip(): void {
  clearAuto();
  const v = view;
  if (v.v !== "reveal") return;
  v.shown.forEach((_, i) => {
    autoTimers.push(
      window.setTimeout(() => {
        if (view === v) {
          v.shown[i] = true;
          markSeen(v.cards[i].id);
          render();
        }
      }, 175 + i * 160),
    );
  });
}

function onChange(e: Event): void {
  const t = e.target as HTMLInputElement;
  if (t.dataset.auto) {
    options.autoReveal = t.checked;
    saveOptions();
    if (t.checked && view.v === "reveal") autoFlip();
    return render();
  }
  if (t.dataset.excess && view.v === "shop") {
    view.excessOnly = t.checked;
    return render();
  }
}

function onClick(e: MouseEvent): void {
  const t = e.target as HTMLElement;
  if (t.closest("input, label")) return;
  if (inspect) {
    inspect = null;
    return render();
  }
  const insp = t.closest<HTMLElement>("[data-inspect]")?.dataset.inspect;
  if (insp && view.v !== "machine") {
    inspect = COLLECTION.find((c) => c.id === insp) ?? null;
    return render();
  }
  const act = t.closest<HTMLElement>("[data-act]")?.dataset.act;
  if (act === "leave") return closePacks();
  if (act === "again") {
    clearAuto();
    view = { v: "machine" };
    return render();
  }
  if (act === "flip-all" && view.v === "reveal") {
    clearAuto();
    view.shown = view.shown.map(() => true);
    for (const c of view.cards) markSeen(c.id);
    return render();
  }
  if (act === "sell-excess" && view.v === "shop") {
    const inDeck = new Map<string, number>();
    let n = 0;
    let gain = 0;
    for (const c of COLLECTION) {
      if (c.token) continue;
      for (let k = sellable(c, view, inDeck); k > 0; k--) {
        removeCard(c.id);
        gain += SELL_PRICE[tierOf(c)];
        n++;
      }
    }
    story.money += gain;
    saveStory();
    note = n ? `${n} carte(s) vendue(s) pour ${gain} H#.` : "Aucun doublon à vendre.";
    return render();
  }
  const flip = t.closest<HTMLElement>("[data-flip]")?.dataset.flip;
  if (flip !== undefined && view.v === "reveal") {
    view.shown[Number(flip)] = true;
    markSeen(view.cards[Number(flip)].id);
    return render();
  }
  const buy = t.closest<HTMLElement>("[data-buy]")?.dataset.buy as SetName | undefined;
  if (buy && view.v === "machine") {
    if (!isOpen(buy)) return;
    if (story.money < PACK_PRICE) {
      note = "Pas assez de Heuros.";
      return render();
    }
    story.money -= PACK_PRICE;
    saveStory();
    openAndGrant(buy);
    return render();
  }
  if (t.closest("[data-free]") && view.v === "machine") {
    if (freeWait() > 0) return;
    story.flags[FREE_FLAG] = nextFreePackAt(Date.now());
    saveStory();
    openAndGrant(OPEN_SETS[Math.floor(Math.random() * OPEN_SETS.length)]);
    return render();
  }
  const tab = t.closest<HTMLElement>("[data-tab]")?.dataset.tab as "buy" | "sell" | undefined;
  if (tab && view.v === "shop") {
    view.tab = tab;
    note = "";
    return render();
  }
  const bu = t.closest<HTMLElement>("[data-bu]")?.dataset.bu;
  if (bu !== undefined && view.v === "shop") {
    const i = Number(bu);
    const it = shopItems(view)[i];
    if (!it || (!view.master && story.flags[soldKey(view, i)])) return;
    if (story.money < it.price) {
      note = "Pas assez de Heuros.";
      return render();
    }
    story.money -= it.price;
    if (!view.master) story.flags[soldKey(view, i)] = true;
    grantCards([it.card]);
    saveStory();
    note = `${it.card.name} rejoint ta collection.`;
    return render();
  }
  const sell = t.closest<HTMLElement>("[data-sell]")?.dataset.sell;
  if (sell && view.v === "shop") {
    const c = COLLECTION.find((x) => x.id === sell);
    if (!c) return;
    removeCard(c.id);
    story.money += SELL_PRICE[tierOf(c)];
    saveStory();
    note = `${c.name} vendue.`;
    return render();
  }
}
