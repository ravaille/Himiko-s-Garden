// Card inventory by archetype (Romain's overview table). Usage: npx tsx scripts/inventory.ts > docs/INVENTAIRE-CARTES.md
import type { CardDef, Tier } from "../src/core/types";
import { tierOf, TIER_ORDER } from "../src/core/tiers";
import { COLLECTION } from "../src/data/collection";
import * as C from "../src/data/champions";
import { ARCHETYPES, archetypeOf } from "../src/data/sets";
import { OLGA_DECK, STARTERS } from "../src/data/starters";

const decks: Record<string, CardDef[]> = { Olga: OLGA_DECK };
for (const s of STARTERS) decks[`dépt:${s.general.name}`] = s.deck;
for (const [k, v] of Object.entries(C)) if (k.endsWith("_DECK") && Array.isArray(v)) decks[k.replace("_DECK", "")] = v as CardDef[];
const inDeck = new Set<string>();
for (const d of Object.values(decks)) for (const c of d) inDeck.add(c.id);
const decksOf = (id: string) => Object.entries(decks).filter(([, d]) => d.some((c) => c.id === id)).map(([n]) => n);

type Arch = { label: string; set: string; test: (c: CardDef) => boolean };
const has = (c: CardDef, ...t: string[]) => t.some((x) => c.types?.includes(x));
const inArch = (label: string) => (c: CardDef) => archetypeOf(c)?.label === label;
const setOf = (label: string) => ARCHETYPES.find((a) => a.label === label)!.set;
const ARCHS: Arch[] = [];
for (const a of ARCHETYPES) {
  if (a.label === "Bêtes") {
    ARCHS.push({ label: "Loups", set: a.set, test: (c) => inArch("Bêtes")(c) && has(c, "wolf") });
    ARCHS.push({ label: "Souris", set: a.set, test: (c) => inArch("Bêtes")(c) && has(c, "mouse") });
    ARCHS.push({ label: "Lapins", set: a.set, test: (c) => inArch("Bêtes")(c) && has(c, "rabbit") || ["be-bunny", "be-rabbit", "be-doe"].includes(c.id) });
    ARCHS.push({ label: "Bêtes (autres, sans lignée)", set: a.set, test: inArch("Bêtes") });
  } else ARCHS.push({ label: a.label, set: a.set, test: inArch(a.label) });
}
ARCHS.push({ label: "Guerriers (hors samouraïs et ronins)", set: "à placer", test: () => false });
ARCHS.push({ label: "Tsukumogami (bâtiments et unités)", set: "à placer", test: () => false });
ARCHS.push({ label: "Sans archétype (reste de test)", set: "-", test: () => true });
const archOf = (c: CardDef) => ARCHS.find((a) => a.test(c))!;
void setOf;

const cards = COLLECTION.filter((c) => !c.token);
const fmt = (cs: CardDef[]) => {
  const n = TIER_ORDER.map((t) => [t, cs.filter((c) => tierOf(c) === t).length] as [Tier, number]).filter(([, k]) => k);
  return n.length ? n.map(([t, k]) => `${k}${t}`).join(" ") : "-";
};
const fmtRep = (cs: CardDef[]) => TIER_ORDER.map((t) => `${t} ${cs.filter((c) => tierOf(c) === t).length}`).join(", ");

console.log("# Inventaire des cartes par archétype\n");
console.log("> Généré par `npx tsx scripts/inventory.ts` (cartes de la collection, jetons exclus). Tiers : D commune, C peu commune, B rare, A légendaire, S mythique. « Hors decks » = carte absente de tous les decks (de départ, d'Olga, de champions).\n");
console.log("| Set | Archétype | Cartes | Répartition | Lieutenants | Colonels | Généraux | Hors decks |\n|---|---|---|---|---|---|---|---|");
for (const a of ARCHS) {
  const cs = cards.filter((c) => archOf(c) === a);
  const r = (k: string) => fmt(cs.filter((c) => c.rank === k));
  console.log(`| ${a.set} | ${a.label} | ${cs.length} | ${fmtRep(cs)} | ${r("lieutenant")} | ${r("colonel")} | ${r("general")} | ${fmt(cs.filter((c) => !inDeck.has(c.id)))} |`);
}
console.log(`| | **Total** | ${cards.length} | ${fmtRep(cards)} | ${fmt(cards.filter((c) => c.rank === "lieutenant"))} | ${fmt(cards.filter((c) => c.rank === "colonel"))} | ${fmt(cards.filter((c) => c.rank === "general"))} | ${fmt(cards.filter((c) => !inDeck.has(c.id)))} |`);

const nin = cards.filter((c) => archOf(c).label === "Ninjas");
const kind = (c: CardDef) => (c.kind === "spell" ? "sort" : c.kind === "building" ? "bâtiment" : "créature");
const rk = (c: CardDef) => ({ general: "Général", colonel: "Colonel", lieutenant: "Lieutenant" } as Record<string, string>)[c.rank ?? ""] ?? "";
console.log(`\n## Ninjas : liste exhaustive (${nin.length} cartes)\n`);
console.log("| Carte | Type | Coût | ATQ/PV | Grade | Tier | Decks |\n|---|---|---|---|---|---|---|");
for (const c of [...nin].sort((a, b) => (a.cost - b.cost) || a.name.localeCompare(b.name))) {
  const d = decksOf(c.id);
  console.log(`| ${c.name} | ${kind(c)} | ${c.cost} | ${c.kind === "spell" ? "-" : c.kind === "building" ? `0/${c.hp}` : `${c.attack}/${c.hp}`} | ${rk(c)} | ${tierOf(c)} | ${d.length ? d.join(", ") : "**hors decks**"} |`);
}
