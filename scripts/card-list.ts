// Every card of the game, by archetype, to avoid duplicates. Usage: npx tsx scripts/card-list.ts > docs/generated/LISTE-DES-CARTES.md
import { tierOf } from "../src/core/tiers";
import { COLLECTION } from "../src/data/collection";
import { ARCHETYPES, archetypeOf } from "../src/data/sets";

const cards = COLLECTION.filter((c) => !c.token);
const norm = (n: string) => n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const names = new Map<string, number>();
for (const c of cards) names.set(norm(c.name), (names.get(norm(c.name)) ?? 0) + 1);
const rank = (r?: string) => (r === "general" ? "Général" : r === "colonel" ? "Colonel" : r === "lieutenant" ? "Lieutenant" : "");
const line = (c: (typeof cards)[number]) =>
  `${c.name} (${c.cost}, ${c.kind === "spell" ? "sort" : c.kind === "building" ? `bât. ${c.hp}` : `${c.attack}/${c.hp}`}, ${tierOf(c)}${c.rank ? `, ${rank(c.rank)}` : ""})${(names.get(norm(c.name)) ?? 0) > 1 ? " ⚠ nom en double" : ""}`;

console.log("# Liste de toutes les cartes (hors jetons)\n");
console.log("> Généré par `npx tsx scripts/card-list.ts`. Sert à vérifier qu'un nom n'existe pas déjà. Format : nom (coût, ATQ/PV, tier, grade).\n");
console.log(`Total : ${cards.length} cartes.\n`);
const labels = [...ARCHETYPES.map((a) => a.label), "Sans archétype"];
for (const l of labels) {
  const cs = cards.filter((c) => (archetypeOf(c)?.label ?? "Sans archétype") === l);
  if (!cs.length) continue;
  console.log(`## ${l} (${cs.length})\n`);
  for (const c of cs.sort((a, b) => (a.rank ? 0 : 1) - (b.rank ? 0 : 1) || a.cost - b.cost || a.name.localeCompare(b.name))) console.log(`- ${line(c)}`);
  console.log("");
}
