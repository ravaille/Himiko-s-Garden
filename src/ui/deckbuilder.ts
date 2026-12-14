import { DECK_MAX, DECK_MIN, RANK_LIMIT, activeRule, autoFill, canAdd, maxCopies, validateDeck } from "../core/deckrules";
import type { CardDef, Rank } from "../core/types";
import { TIER_LABEL, TIER_ORDER, tierOf } from "../core/tiers";
import { COLLECTION, cardById } from "../data/collection";
import { ARCHETYPES, SETS, archetypeOf, archetypesOf } from "../data/sets";
import { KIND_LABEL, SORT_LABEL, compareBy, kindOf, matchesQuery, type Kind, type SortKey } from "./cardsearch";
import { ownedCount, ownershipCheck } from "../core/inventory";
import { cardHtml } from "./card";
import { hasInventory, initFromDecks, inventory } from "./inventorystore";
import { options } from "./options";
import { RACE, RANK } from "./labels";
import { archetypeBackground, archetypeNames } from "./archetypecolors";
import { isSeen, markSeen } from "./seenstore";
import { isOpen, type SetName } from "../data/boosters";

/**
 * Deck-building screen (docs/design/gameplay/10-deckbuilding.md). One deck for now (3-5 later).
 * Left: collection with filters, officers registry on top. Right: current deck + validation.
 */

const LEGACY_KEY = "himiko.deck.v1";
const STORAGE_KEY = "himiko.decks.v1";
export const DECK_SLOTS = 5;

interface Store {
  active: number;
  ids: string[][];
  names: string[];
}

function loadStore(): Store {
  const blank = (): Store => ({ active: 0, ids: Array.from({ length: DECK_SLOTS }, () => []), names: Array.from({ length: DECK_SLOTS }, (_, i) => `Deck ${i + 1}`) });
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const s = JSON.parse(raw) as Store;
      if (Array.isArray(s.ids) && s.ids.length === DECK_SLOTS && Array.isArray(s.names)) return { ...s, active: Math.min(Math.max(0, s.active | 0), DECK_SLOTS - 1) };
    }
    const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) ?? "null") as string[] | null;
    const b = blank();
    if (Array.isArray(legacy)) b.ids[0] = legacy; // the single deck of earlier versions becomes deck 1
    return b;
  } catch {
    return blank();
  }
}

let store: Store = loadStore();
// Old saves had every card unlocked: they keep what their decks use.
if (!hasInventory()) initFromDecks(store.ids);
let deck: CardDef[] = loadDeck();
/** The viewer's filters: the text search also reads the rules text of the cards (« vol de vie », « pioche »...). */
const FILTER_DEFAULTS = { text: "", kind: "", rank: "", set: "", archetype: "", tier: "", race: "", cost: "", own: "owned", sort: "cost" };
const filters = { ...FILTER_DEFAULTS };
let notice = "";

function loadDeck(): CardDef[] {
  return (store.ids[store.active] ?? []).map(cardById).filter((c): c is CardDef => !!c);
}

function saveDeck(): void {
  store.ids[store.active] = deck.map((c) => c.id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* storage unavailable: the deck simply won't persist */
  }
}

/** Replaces the deck (used to hand the player a ready-made deck at the very start). */
export function setDeck(cards: CardDef[]): void {
  deck = cards.slice();
  saveDeck();
}

/** The current deck (a copy). */
export function currentDeck(): CardDef[] {
  return deck.slice();
}

/** Problems that forbid starting a duel (empty = ready). No officer is fine; too few cards is not. */
export function duelBlockers(): string[] {
  return validateDeck(deck).map((i) => i.message);
}

const sortCards = compareBy("cost");

/** Does the player have this card? (admin mode: every card is available) */
const owns = (c: CardDef): boolean => ownedCount(inventory(), c.id) > 0;
/** Is the card available to the player? (admin mode: all of them) */
const has = (c: CardDef): boolean => options.admin || owns(c);

/** How many copies may go in the deck: the rank's limit, and what is owned. */
const cap = (c: CardDef): number => (options.admin ? maxCopies(c.rank) : Math.min(maxCopies(c.rank), ownedCount(inventory(), c.id)));

/** Can one more copy of the card go in the deck? Deck rules first, then what is owned. */
function addCheck(c: CardDef): { ok: true } | { ok: false; reason: string } {
  const rules = canAdd(deck, c);
  return rules.ok ? ownershipCheck(deck, c, inventory(), options.admin) : rules;
}

function matches(c: CardDef): boolean {
  // A card the player does not own is only a silhouette (name and rarity: its stats stay a surprise); admin mode owns everything.
  if (!has(c) ? !c.name.toLowerCase().includes(filters.text.trim().toLowerCase()) : !matchesQuery(c, filters.text)) return false;
  if (filters.kind && kindOf(c) !== filters.kind) return false;
  if (filters.rank && (filters.rank === "none" ? !!c.rank : c.rank !== filters.rank)) return false;
  if (filters.set && !archetypesOf(c).some((a) => a.set === filters.set)) return false;
  if (filters.archetype && !archetypeNames(c).includes(filters.archetype)) return false;
  if (filters.tier && tierOf(c) !== filters.tier) return false;
  if (filters.own === "owned" && !has(c)) return false;
  if (filters.own === "missing" && has(c)) return false;
  if (filters.own === "extra" && ownedCount(inventory(), c.id) <= maxCopies(c.rank)) return false;
  if (filters.race && c.race !== filters.race) return false;
  if (filters.cost && (filters.cost === "6" ? c.cost < 6 : c.cost !== Number(filters.cost))) return false;
  return true;
}

function count(id: string): number {
  return deck.filter((c) => c.id === id).length;
}

/** A card the player does not have yet: its colours, its name and its rarity, nothing else. */
function silhouette(c: CardDef): string {
  const t = tierOf(c);
  return `<div class="handcard dbcard silhouette" title="Pas encore obtenue : ${TIER_LABEL[t]}"><div class="card" style="background:${archetypeBackground(c)}"><div class="sil"><div class="tier tier-${t}">${t}</div><div class="sil-name">${c.name}</div><div class="sil-q">?</div><div class="sil-kind">${TIER_LABEL[t]}</div></div></div></div>`;
}

function collectionCard(c: CardDef): string {
  if (!has(c)) return silhouette(c);
  const check = addCheck(c);
  const title = check.ok ? "Ajouter au deck" : check.reason;
  const n = ownedCount(inventory(), c.id);
  const fresh = !options.admin && n > 0 && !isSeen(c.id);
  return `<div class="handcard dbcard${check.ok ? "" : " dim"}" data-add="${c.id}" title="${title}">${cardHtml(c)}<span class="owned" title="Exemplaires possédés">×${n}</span>${fresh ? '<span class="newdot" title="Nouvelle carte">NEW</span>' : ""}<span class="copies" title="Dans le deck / maximum">${count(c.id)}/${cap(c)}</span></div>`;
}

/** Cards of a set the player has, over the cards of the set (tokens left out). */
function progress(set: SetName | null, label?: string): string {
  const cards = COLLECTION.filter((c) => !c.token && (set ? archetypesOf(c).some((a) => a.set === set) : archetypesOf(c).length > 0) && (!label || archetypeNames(c).includes(label)));
  const have = cards.filter((c) => owns(c)).length;
  return `${have}/${cards.length}`;
}

const BEAST_LINES = ["Prédateurs", "Petits", "Herbivores"];
const archetypeLabelsOf = (set: SetName): string[] => ARCHETYPES.filter((a) => a.set === set).flatMap((a) => (a.label === "Bêtes" ? BEAST_LINES : [a.label]));

/** Tabs by set with their progress (locked sets greyed), then the archetypes of the chosen set. */
function setTabsHtml(): string {
  const tab = (value: string, label: string, extra = "", locked = false): string =>
    `<button class="settab${filters.set === value ? " on" : ""}${locked ? " locked" : ""}" data-set="${value}" ${locked ? "disabled" : ""}>${locked ? "🔒 " : ""}${label} <small>${extra}</small></button>`;
  const sets = SETS.map((s) => tab(s, s, progress(s), !isOpen(s)));
  const chips = filters.set
    ? `<div class="archchips">${[`<button class="settab chip${filters.archetype === "" ? " on" : ""}" data-arch="">Tous <small>${progress(filters.set as SetName)}</small></button>`, ...archetypeLabelsOf(filters.set as SetName).map((a) => `<button class="settab chip${filters.archetype === a ? " on" : ""}" data-arch="${a}">${a} <small>${progress(filters.set as SetName, a)}</small></button>`)].join("")}</div>`
    : "";
  return `<div class="settabs">${tab("", "Toutes mes cartes", progress(null))}${sets.join("")}</div>${chips}`;
}

function section(title: string, cards: CardDef[]): string {
  if (!cards.length) return "";
  return `<h3>${title} <small>(${cards.length})</small></h3><div class="gallery dbgrid">${cards.map(collectionCard).join("")}</div>`;
}

function select(id: string, value: string, opts: [string, string][]): string {
  const options = opts.map(([v, l]) => `<option value="${v}"${v === value ? " selected" : ""}>${l}</option>`).join("");
  return `<select data-filter="${id}">${options}</select>`;
}

function collectionHtml(): string {
  const all = COLLECTION.filter(matches).sort(compareBy(filters.sort as SortKey));
  const generals = all.filter((c) => c.rank === "general");
  const officers = all.filter((c) => c.rank === "colonel" || c.rank === "lieutenant");
  const normal = all.filter((c) => !c.rank);
  const ofKind = (k: Kind) => normal.filter((c) => kindOf(c) === k);
  const races = [...new Set(COLLECTION.map((c) => c.race).filter(Boolean))] as (keyof typeof RACE)[];
  const pair = (v: string, l: string): [string, string] => [v, l];
  const kinds = (Object.keys(KIND_LABEL) as Kind[]).map((k) => `${all.filter((c) => kindOf(c) === k).length} ${KIND_LABEL[k].toLowerCase()}s`).join(" · ");
  const tiers = TIER_ORDER.map((t) => [t, all.filter((c) => tierOf(c) === t).length] as const)
    .filter(([, n]) => n > 0)
    .map(([t, n]) => `<span class="tier tier-${t} inline" title="${TIER_LABEL[t]}">${t}</span> ${n}`)
    .join(" ");
  const changed = (Object.keys(FILTER_DEFAULTS) as (keyof typeof FILTER_DEFAULTS)[]).some((k) => filters[k] !== FILTER_DEFAULTS[k]);
  return `${setTabsHtml()}<div class="filters">
      <input data-filter="text" placeholder="Rechercher : nom, effet, mot-clé (vol de vie, pioche…)" value="${filters.text.replace(/"/g, "&quot;")}" class="search">
      ${select("kind", filters.kind, [pair("", "Tous genres"), ...(Object.keys(KIND_LABEL) as Kind[]).map((k) => pair(k, `${KIND_LABEL[k]}s`))])}
      ${select("rank", filters.rank, [pair("", "Tous grades"), pair("general", "Généraux"), pair("colonel", "Colonels"), pair("lieutenant", "Lieutenants"), pair("none", "Sans grade")])}
      ${select("own", filters.own, [pair("owned", "Mes cartes"), pair("", "Toutes (manquantes en silhouette)"), pair("missing", "Celles qui me manquent"), pair("extra", "Doublons à vendre")])}
      ${select("tier", filters.tier, [pair("", "Toutes raretés"), ...TIER_ORDER.map((t) => pair(t, `${TIER_LABEL[t]} (${t})`))])}
      ${select("race", filters.race, [pair("", "Toutes races"), ...races.map((r) => pair(r, RACE[r]))])}
      ${select("cost", filters.cost, [pair("", "Tout coût"), ...[1, 2, 3, 4, 5].map((n) => pair(String(n), `Coût ${n}`)), pair("6", "Coût 6+")])}
      ${select("sort", filters.sort, (Object.keys(SORT_LABEL) as SortKey[]).map((k) => pair(k, `Trier : ${SORT_LABEL[k]}`)))}
      ${changed ? '<button data-act="filters-reset" title="Effacer la recherche et les filtres">✕ Réinitialiser</button>' : ""}
    </div>
    <p class="summary"><b>${all.length}</b> carte${all.length > 1 ? "s" : ""} affichée${all.length > 1 ? "s" : ""} · ${options.admin ? "🛠 mode admin : toutes les cartes" : `<b>${COLLECTION.filter(owns).length}</b> possédée${COLLECTION.filter(owns).length > 1 ? "s" : ""} · ✨ ${COLLECTION.filter((c) => archetypeOf(c) && !owns(c)).length} à découvrir`} · ${kinds} · ${tiers}</p>
    ${section("Généraux (1 par deck, contrainte possible)", generals)}
    ${section("Gradés : Colonels et Lieutenants", officers)}
    ${section("Unités", ofKind("unit"))}
    ${section("Bâtiments", ofKind("building"))}
    ${section("Sorts et équipements", ofKind("spell"))}
    ${all.length ? "" : '<p class="muted">Aucune carte ne correspond.</p>'}`;
}

function deckRow(c: CardDef): string {
  const rk = c.rank ? ` <i class="rk rk-${c.rank}">${RANK[c.rank]}</i>` : "";
  return `<li data-remove="${c.id}" title="Retirer un exemplaire"><b class="c">${c.cost}</b> ${c.name}${rk}<span class="n">×${count(c.id)}</span></li>`;
}

function deckPanelHtml(): string {
  const issues = validateDeck(deck);
  const rule = activeRule(deck);
  const groups: Record<string, CardDef[]> = {};
  for (const c of deck) (groups[c.rank ?? "normal"] ??= []).push(c);
  const rows = (cards: CardDef[] | undefined) =>
    [...new Map((cards ?? []).map((c) => [c.id, c])).values()].sort(sortCards).map(deckRow).join("");
  const curve = [1, 2, 3, 4, 5, 6].map((n) => deck.filter((c) => (n === 6 ? c.cost >= 6 : c.cost === n)).length);
  const peak = Math.max(1, ...curve);
  const officerCount = (r: Rank) => `${deck.filter((c) => c.rank === r).length}/${RANK_LIMIT[r]}`;
  const ok = issues.length === 0;
  const officers = rows(groups.colonel) + rows(groups.lieutenant);
  const tabs = store.names.map((n, i) => `<button data-slot="${i}" class="${i === store.active ? "on" : ""}" title="${n}">${i + 1}</button>`).join("");
  return `<div class="decktabs">${tabs}<button data-act="rename" title="Renommer ce deck">✎</button></div>
    <h2>${store.names[store.active]} <small class="${ok ? "ok" : "bad"}">${deck.length} (${DECK_MIN}-${DECK_MAX})</small></h2>
    ${rule ? '<p class="rule">⚠️ Contrainte du Général active : seules les cartes compatibles peuvent être ajoutées.</p>' : ""}
    <div class="curve">${curve.map((n, i) => `<div><span style="height:${(40 * n) / peak}px"></span><em>${i + 1}${i === 5 ? "+" : ""}</em><u>${n}</u></div>`).join("")}</div>
    <p class="muted">Gradés : Général ${officerCount("general")} · Colonels ${officerCount("colonel")} · Lieutenants ${officerCount("lieutenant")}</p>
    <ul class="decklist">
      ${groups.general ? `<li class="head">Général</li>${rows(groups.general)}` : ""}
      ${officers ? `<li class="head">Gradés</li>${officers}` : ""}
      <li class="head">Cartes</li>${rows(groups.normal) || '<li class="muted">Clique sur des cartes pour les ajouter.</li>'}
    </ul>
    ${ok ? "" : `<ul class="issues">${issues.map((i) => `<li>${i.message}</li>`).join("")}</ul>`}
    ${notice ? `<p class="notice">${notice}</p>` : ""}
    <div class="actions">
      ${options.admin ? '<button data-act="fill" title="Mode admin : complète avec des cartes légales au hasard">🎲 Compléter</button>' : ""}
      <button data-act="clear">🗑 Vider</button>
    </div>`;
}

export function deckbuilderHtml(): string {
  return `<header><h1>Himiko's Garden <small>deck-building</small></h1><span><button data-act="menu-world">🗺️ Retour au monde</button> <span class="muted">Échap : menu</span></span></header>
    <div class="deckbuilder"><section class="collection">${collectionHtml()}</section><aside class="deckpanel">${deckPanelHtml()}</aside></div>`;
}

/** Handles a click inside the builder. Returns "duel" to start a duel, "render" when the view changed. */
export function deckbuilderClick(t: HTMLElement): "duel" | "render" | null {
  const add = t.closest<HTMLElement>("[data-add]")?.dataset.add;
  if (add) {
    markSeen(add);
    const card = cardById(add)!;
    const check = addCheck(card);
    notice = check.ok ? "" : check.reason;
    if (check.ok) deck.push(card);
    saveDeck();
    return "render";
  }
  const slot = t.closest<HTMLElement>("[data-slot]")?.dataset.slot;
  if (slot !== undefined) {
    store.active = Number(slot);
    deck = loadDeck();
    notice = "";
    saveDeck();
    return "render";
  }
  const rem = t.closest<HTMLElement>("[data-remove]")?.dataset.remove;
  if (rem) {
    const i = deck.map((c) => c.id).lastIndexOf(rem);
    if (i >= 0) deck.splice(i, 1);
    notice = "";
    saveDeck();
    return "render";
  }
  const act = t.closest<HTMLElement>("[data-act]")?.dataset.act;
  const setTab = t.closest<HTMLElement>("[data-set]");
  if (setTab && setTab.dataset.set !== undefined) {
    filters.set = setTab.dataset.set;
    filters.archetype = "";
    return "render";
  }
  const archTab = t.closest<HTMLElement>("[data-arch]");
  if (archTab && archTab.dataset.arch !== undefined) {
    filters.archetype = archTab.dataset.arch;
    return "render";
  }
  if (act === "filters-reset") {
    Object.assign(filters, FILTER_DEFAULTS);
    return "render";
  }
  if (act === "rename") {
    const n = prompt("Nom du deck :", store.names[store.active]);
    if (n && n.trim()) store.names[store.active] = n.trim().slice(0, 20);
    saveDeck();
    return "render";
  }
  if (act === "clear") {
    deck = [];
    notice = "";
    saveDeck();
    return "render";
  }
  if (act === "fill") {
    deck = autoFill(deck, COLLECTION, Math.random);
    notice = deck.length < DECK_MIN ? "Pas assez de cartes compatibles pour compléter." : "";
    saveDeck();
    return "render";
  }
  if (act === "duel") return duelBlockers().length === 0 ? "duel" : "render";
  return null;
}

/** Filter inputs. Returns true when the view must be re-rendered. */
export function deckbuilderFilter(el: HTMLInputElement | HTMLSelectElement): boolean {
  const key = el.dataset.filter as keyof typeof filters | undefined;
  if (!key) return false;
  filters[key] = el.value;
  return true;
}

/** Hovering a card of the collection counts as seeing it: its "new" dot goes away. */
export function deckbuilderSeen(el: HTMLElement): void {
  const card = el.closest<HTMLElement>("[data-add]");
  if (!card) return;
  markSeen(card.dataset.add!);
  card.querySelector(".newdot")?.remove();
}
