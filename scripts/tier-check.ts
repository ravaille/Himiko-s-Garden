// Stat points per energy (ATK + HP) of the champions' cards, with their tier. Usage: npx tsx scripts/tier-check.ts
import { tierOf } from "../src/core/tiers";
import { CHAMPION_CARDS } from "../src/data/champions";
import { COLLECTION } from "../src/data/collection";
import { STARTERS } from "../src/data/starters";

const ppe = (c: { attack: number; hp: number; cost: number }): number => (c.attack + c.hp) / c.cost;
const tierWithOverrides = (id: string) => tierOf(COLLECTION.find((c) => c.id === id)!);
console.log("Cartes des champions (unités) :");
for (const c of CHAMPION_CARDS.filter((c) => !c.kind || c.kind === "creature")) console.log(`  ${c.name.padEnd(38)} coût ${c.cost}  ${c.attack}/${c.hp}  ${ppe(c).toFixed(1).padStart(5)} pts/énergie  tier ${tierWithOverrides(c.id)}  ${c.rank ?? ""}`);
console.log("\nRéférence : cartes des decks de départ (unités), pts/énergie min - max par tier :");
const byTier: Record<string, number[]> = {};
for (const s of STARTERS) for (const c of s.deck) if ((!c.kind || c.kind === "creature") && c.rank !== "general") (byTier[tierWithOverrides(c.id)] ??= []).push(ppe(c));
for (const [t, v] of Object.entries(byTier)) console.log(`  tier ${t}: ${Math.min(...v).toFixed(1)} - ${Math.max(...v).toFixed(1)} (${v.length} cartes)`);
console.log("\nGénéraux de départ :");
for (const s of STARTERS) console.log(`  ${s.general.name.padEnd(34)} coût ${s.general.cost}  ${s.general.attack}/${s.general.hp}  ${ppe(s.general).toFixed(1)} pts/énergie  tier ${tierWithOverrides(s.general.id)}`);
const over = STARTERS.flatMap((s) => s.deck).filter((c) => (!c.kind || c.kind === "creature") && c.rank !== "general" && ppe(c) > 20);
const uniq = [...new Map(over.map((c) => [c.id, c])).values()];
console.log(`\nCartes de départ (tier D) au-dessus de 20 pts/énergie : ${uniq.length} différentes`);
for (const c of uniq) console.log(`  ${c.name.padEnd(30)} ${c.cost} ${c.attack}/${c.hp} ${ppe(c).toFixed(1)}`);
