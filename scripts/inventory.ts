// Card inventory by archetype (Romain's overview table). Usage: npx tsx scripts/inventory.ts > docs/INVENTAIRE-CARTES.md
import type { CardDef, Tier } from "../src/core/types";
import { effectLines } from "../src/ui/labels";
import { tierOf, TIER_ORDER } from "../src/core/tiers";
import { COLLECTION } from "../src/data/collection";
import * as C from "../src/data/champions";
import { ARCHETYPES, archetypeOf, archetypesOf } from "../src/data/sets";
import { OLGA_DECK, STARTERS } from "../src/data/starters";

const decks: Record<string, CardDef[]> = { Olga: OLGA_DECK };
for (const s of STARTERS) decks[`dépt:${s.general.name}`] = s.deck;
for (const [k, v] of Object.entries(C)) if (k.endsWith("_DECK") && Array.isArray(v)) decks[k.replace("_DECK", "")] = v as CardDef[];
const inDeck = new Set<string>();
for (const d of Object.values(decks)) for (const c of d) inDeck.add(c.id);
const decksOf = (id: string) => Object.entries(decks).filter(([, d]) => d.some((c) => c.id === id)).map(([n]) => n);

type Arch = { label: string; set: string; test: (c: CardDef) => boolean };
const has = (c: CardDef, ...t: string[]) => t.some((x) => c.types?.includes(x));
const inArch = (label: string) => (c: CardDef) => archetypesOf(c).some((a) => a.label === label);
const setOf = (label: string) => ARCHETYPES.find((a) => a.label === label)!.set;
const ARCHS: Arch[] = [];
for (const a of ARCHETYPES) {
  if (a.label === "Bêtes") {
    const wolf = (c: CardDef) => has(c, "wolf");
    const mouse = (c: CardDef) => has(c, "mouse");
    const rabbit = (c: CardDef) => has(c, "rabbit") || ["be-bunny", "be-rabbit", "be-doe"].includes(c.id);
    const beast = inArch("Bêtes");
    ARCHS.push({ label: "Loups", set: a.set, test: (c) => beast(c) && wolf(c) });
    ARCHS.push({ label: "Souris", set: a.set, test: (c) => beast(c) && mouse(c) });
    ARCHS.push({ label: "Lapins", set: a.set, test: (c) => beast(c) && rabbit(c) });
    ARCHS.push({ label: "Bêtes (autres, sans lignée)", set: a.set, test: (c) => beast(c) && !wolf(c) && !mouse(c) && !rabbit(c) });
  } else ARCHS.push({ label: a.label, set: a.set, test: inArch(a.label) });
}
ARCHS.push({ label: "Sans archétype (reste de test)", set: "-", test: (c) => !archetypeOf(c) });


const cards = COLLECTION.filter((c) => !c.token);
const fmt = (cs: CardDef[]) => {
  const n = TIER_ORDER.map((t) => [t, cs.filter((c) => tierOf(c) === t).length] as [Tier, number]).filter(([, k]) => k);
  return n.length ? n.map(([t, k]) => `${k}${t}`).join(" ") : "-";
};
const fmtRep = (cs: CardDef[]) => TIER_ORDER.map((t) => `${t} ${cs.filter((c) => tierOf(c) === t).length}`).join(", ");

console.log("# Inventaire des cartes par archétype\n");
console.log("> Généré par `npx tsx scripts/inventory.ts` (cartes de la collection, jetons exclus). Tiers : D commune, C peu commune, B rare, A légendaire, S mythique. « Hors decks » = carte absente de tous les decks (de départ, d'Olga, de champions).\n");
const ds = (cs: CardDef[]) => TIER_ORDER.map((t) => cs.filter((c) => tierOf(c) === t).length).join("/");
const gr = (c: CardDef) => !!c.rank;
const H = "D/C/B/A/S";
console.log(`Colonnes ${H} = nombre de cartes de chaque tier. Gradés = lieutenants, colonels et généraux.\n`);
console.log(`| Set | Archétype | Cartes | Total ${H} | Non gradés ${H} | Gradés ${H} | Hors decks ${H} |\n|---|---|---|---|---|---|---|`);
const row = (set: string, label: string, cs: CardDef[]) =>
  console.log(`| ${set} | ${label} | ${cs.length} | ${ds(cs)} | ${ds(cs.filter((c) => !gr(c)))} | ${ds(cs.filter(gr))} | ${ds(cs.filter((c) => !inDeck.has(c.id)))} |`);
for (const a of ARCHS) row(a.set, a.label, cards.filter(a.test));
row("", "**Total**", cards);

const kind = (c: CardDef) => (c.kind === "spell" ? "sort" : c.kind === "building" ? "bâtiment" : "créature");
const rk = (c: CardDef) => ({ general: "Général", colonel: "Colonel", lieutenant: "Lieutenant" } as Record<string, string>)[c.rank ?? ""] ?? "";
function detail(label: string): void {
  const cs = cards.filter((c) => ARCHS.find((a) => a.label === label)!.test(c));
  console.log(`\n## ${label} : liste exhaustive (${cs.length} cartes)\n`);
  console.log("| Carte | Type | Coût | ATQ/PV | Grade | Tier | Effet | Decks |\n|---|---|---|---|---|---|---|---|");
  for (const c of [...cs].sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name))) {
    const d = decksOf(c.id);
    console.log(`| ${c.name} | ${kind(c)} | ${c.cost} | ${c.kind === "spell" ? "-" : c.kind === "building" ? `0/${c.hp}` : `${c.attack}/${c.hp}`} | ${rk(c)} | ${tierOf(c)} | ${effectLines(c).join(" ").replace(/\|/g, "/")} | ${d.length ? d.join(", ") : "**hors decks**"} |`);
  }
}
detail("Samouraïs");
detail("Ninjas");
detail("Squelettes");
detail("Démons");
