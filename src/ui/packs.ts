import { PACK_PRICE, SELL_PRICE, freePackWait, nextFreePackAt, openPack, shopSeed, shopStock, type ShopItem } from "../core/booster";
import { ownedCount } from "../core/inventory";
import { TIER_LABEL, tierIndex, tierOf } from "../core/tiers";
import type { CardDef } from "../core/types";
import { OPEN_SETS, archetypesOfSet, cardsOfSet, isOpen, setsOf, type SetName } from "../data/boosters";
import { COLLECTION } from "../data/collection";
import { SETS } from "../data/sets";
import { cardHtml } from "./card";
import { money } from "./currency";
import { currentDeck } from "./deckbuilder";
import { grantCards, inventory, removeCard } from "./inventorystore";
import { PERSONALITY, RACE, keywordLabels } from "./labels";
import { saveStory, story } from "./storystore";

/**
 * Pack machine and shop screens (docs/design/40-boosters-et-boutique.md): a full-screen overlay with its own events.
 * Covers of the sets, reveal animation of the five cards, "new" markers, and a card viewer.
 */

type View = { v: "machine" } | { v: "reveal"; set: SetName; cards: CardDef[]; isNew: boolean[]; shown: boolean[]; free: boolean } | { v: "shop"; shopId: string; tab: "buy" | "sell" };

let root: HTMLElement | null = null;
let view: View = { v: "machine" };
let note = "";
let inspect: CardDef | null = null;
let timer: number | undefined;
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
  document.body.appendChild(root);
  window.addEventListener("keydown", onKey, true);
  timer = window.setInterval(tick, 1000);
  return root;
}

export function closePacks(): void {
  if (!root) return;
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
  else if (view.v === "reveal") view = { v: "machine" };
  else return closePacks();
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

/** A shop: the stock of the 20-minute slot, plus selling. */
export function openShop(shopId: string, onClose?: () => void): void {
  onCloseCb = onClose;
  view = { v: "shop", shopId, tab: "buy" };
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
  const open = isOpen(set);
  const arch = archetypesOfSet(set).join(" · ");
  const count = cardsOfSet(set, COLLECTION).length;
  if (!open) return `<div class="pack locked" aria-disabled="true"><div class="pk-icon">🔒</div><div class="pk-name">${set}</div><div class="pk-arch">${arch}</div><div class="pk-lock">TO BE ADDED LATER</div></div>`;
  return `<button class="pack" data-buy="${set}" style="--pa:${c.a};--pb:${c.b}" ${story.money < PACK_PRICE ? "disabled" : ""}>
    <div class="pk-icon">${c.icon}</div><div class="pk-name">${set}</div><div class="pk-arch">${arch}</div>
    <div class="pk-count">${count} cartes</div><div class="pk-price">${money(PACK_PRICE)}</div></button>`;
}

const wrapCard = (c: CardDef, extra = ""): string => `<div class="handcard rvcard ${extra}" data-inspect="${c.id}">${cardHtml(c)}</div>`;

function ownedLine(c: CardDef): string {
  const n = ownedCount(inventory(), c.id);
  return n ? `Tu en possèdes ${n}.` : "Tu ne la possèdes pas encore.";
}

function inspectHtml(c: CardDef): string {
  const p = PERSONALITY[c.personality];
  const kws = keywordLabels(c.keywords);
  const sets = setsOf(c).join(", ") || "-";
  const kind = c.kind === "spell" ? "Sort" : c.kind === "building" ? "Bâtiment" : "Créature";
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
        <dt>Collection</dt><dd>${ownedLine(c)}</dd>
      </dl>
      <p class="muted">Clique n'importe où pour fermer.</p>
    </div></div></div>`;
}

// ------------------------------------------------------------------ screens
function machineHtml(): string {
  const wait = freeWait();
  const free = wait === 0
    ? `<button class="freepack" data-free="1">🎁 Booster gratuit : prêt ! (set tiré au hasard)</button>`
    : `<button class="freepack" disabled id="freebtn">🎁 Booster gratuit dans <b id="freewait">${fmtWait(wait)}</b></button>`;
  return `<div class="packs-head"><h2>Machine à boosters</h2><div>${money(story.money)}</div></div>
    <p class="muted">Un booster = 5 cartes du set choisi, ${money(PACK_PRICE)}. Deux sets partageant une carte peuvent la donner tous les deux.</p>
    ${free}
    <div class="packs-row">${SETS.map(cover).join("")}</div>
    <p class="notice">${note}</p>
    <button data-act="leave">Quitter</button>`;
}

function revealHtml(v: Extract<View, { v: "reveal" }>): string {
  const all = v.shown.every(Boolean);
  const cards = v.cards.map((c, i) => {
    const t = tierOf(c);
    if (!v.shown[i]) return `<div class="rv-slot"><button class="rv-back rv-${t}-hint" data-flip="${i}" aria-label="Retourner la carte"><span>?</span></button></div>`;
    return `<div class="rv-slot"><div class="rv-front rv-${t}">${wrapCard(c)}${v.isNew[i] ? '<div class="new-badge">NOUVEAU</div>' : ""}<div class="rv-rarity tier-${t}">${TIER_LABEL[t]}</div></div></div>`;
  });
  return `<div class="packs-head"><h2>${v.set}</h2><div>${money(story.money)}</div></div>
    <div class="rv-row">${cards.join("")}</div>
    <p class="muted">${all ? "Clique sur une carte pour l'observer." : "Clique sur une carte pour la retourner."}</p>
    <div class="rv-actions">${all ? "" : '<button data-act="flip-all">Tout retourner</button>'}${all ? '<button data-act="again">Continuer</button>' : ""}</div>`;
}

function shopItems(shopId: string): ShopItem[] {
  const pool = OPEN_SETS.flatMap((s) => cardsOfSet(s, COLLECTION)).filter((c, i, a) => a.indexOf(c) === i);
  return shopStock(pool, { rngState: shopSeed(shopId, Date.now()) });
}
const soldKey = (shopId: string, i: number): string => `shopSold_${shopSeed(shopId, Date.now())}_${i}`;

function shopHtml(v: Extract<View, { v: "shop" }>): string {
  const tabs = `<div class="tabs"><button data-tab="buy" class="${v.tab === "buy" ? "sel" : ""}">Acheter</button><button data-tab="sell" class="${v.tab === "sell" ? "sel" : ""}">Vendre</button></div>`;
  let body = "";
  if (v.tab === "buy") {
    const items = shopItems(v.shopId);
    body = `<p class="muted">Le stock change toutes les 20 minutes. Prix selon la rareté ; la revente vaut un quart ou moins.</p><div class="shop-grid">${items
      .map((it, i) => {
        const sold = !!story.flags[soldKey(v.shopId, i)];
        const cant = story.money < it.price;
        return `<div class="shop-item${sold ? " sold" : ""}">${wrapCard(it.card)}<button data-bu="${i}" ${sold || cant ? "disabled" : ""}>${sold ? "Vendu" : `Acheter ${money(it.price)}`}</button></div>`;
      })
      .join("")}</div>`;
  } else {
    const inDeck = new Map<string, number>();
    for (const c of currentDeck()) inDeck.set(c.id, (inDeck.get(c.id) ?? 0) + 1);
    const rows = COLLECTION.filter((c) => !c.token && ownedCount(inventory(), c.id) - (inDeck.get(c.id) ?? 0) > 0).sort((a, b) => tierIndex(tierOf(b)) - tierIndex(tierOf(a)) || a.name.localeCompare(b.name));
    body = `<p class="muted">Seuls les exemplaires qui ne sont pas dans ton deck actuel peuvent être vendus.</p><div class="shop-grid">${
      rows.length
        ? rows.map((c) => `<div class="shop-item">${wrapCard(c)}<div class="muted">×${ownedCount(inventory(), c.id) - (inDeck.get(c.id) ?? 0)}</div><button data-sell="${c.id}">Vendre ${money(SELL_PRICE[tierOf(c)])}</button></div>`).join("")
        : "<p>Rien à vendre.</p>"
    }</div>`;
  }
  return `<div class="packs-head"><h2>Boutique</h2><div>${money(story.money)}</div></div>${tabs}${body}<p class="notice">${note}</p><button data-act="leave">Quitter</button>`;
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
function openAndGrant(set: SetName, free: boolean): void {
  const pool = cardsOfSet(set, COLLECTION);
  const cards = openPack(pool, { rngState: (Date.now() ^ (Math.random() * 0xffffffff)) >>> 0 }).sort((a, b) => tierIndex(tierOf(a)) - tierIndex(tierOf(b)));
  const seen = new Set<string>();
  const isNew = cards.map((c) => {
    const first = ownedCount(inventory(), c.id) === 0 && !seen.has(c.id);
    seen.add(c.id);
    return first;
  });
  grantCards(cards);
  view = { v: "reveal", set, cards, isNew, shown: cards.map(() => false), free };
}

function onClick(e: MouseEvent): void {
  const t = e.target as HTMLElement;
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
    view = { v: "machine" };
    return render();
  }
  if (act === "flip-all" && view.v === "reveal") {
    view.shown = view.shown.map(() => true);
    return render();
  }
  const flip = t.closest<HTMLElement>("[data-flip]")?.dataset.flip;
  if (flip !== undefined && view.v === "reveal") {
    view.shown[Number(flip)] = true;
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
    openAndGrant(buy, false);
    return render();
  }
  if (t.closest("[data-free]") && view.v === "machine") {
    if (freeWait() > 0) return;
    story.flags[FREE_FLAG] = nextFreePackAt(Date.now());
    saveStory();
    openAndGrant(OPEN_SETS[Math.floor(Math.random() * OPEN_SETS.length)], true);
    return render();
  }
  const tab = t.closest<HTMLElement>("[data-tab]")?.dataset.tab as "buy" | "sell" | undefined;
  if (tab && view.v === "shop") {
    view.tab = tab;
    return render();
  }
  const bu = t.closest<HTMLElement>("[data-bu]")?.dataset.bu;
  if (bu !== undefined && view.v === "shop") {
    const i = Number(bu);
    const it = shopItems(view.shopId)[i];
    if (!it || story.flags[soldKey(view.shopId, i)]) return;
    if (story.money < it.price) {
      note = "Pas assez de Heuros.";
      return render();
    }
    story.money -= it.price;
    story.flags[soldKey(view.shopId, i)] = true;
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
