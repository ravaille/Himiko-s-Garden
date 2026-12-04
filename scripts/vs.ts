// Win rates of the league champions' decks. Usage: npx tsx scripts/vs.ts <games>
import { playDuel } from "../src/core/ai";
import { validateDeck } from "../src/core/deckrules";
import { newGame } from "../src/core/engine";
import type { CardDef } from "../src/core/types";
import { ALPHA_DECK, CONFU_DECK, CRATE_DECK, XENO_DECK, HIPPO_DECK, LYN_DECK, MIKE_DECK, PLUTO_DECK, XELA_DECK, GALL_DECK, LEVIA_DECK, LILI_DECK, HENRI_DECK, THEO_DECK, ALEX_DECK } from "../src/data/champions";
import { starterDeckOf } from "../src/data/starters";

const N = Number(process.argv[2] ?? 400);
function rate(a: CardDef[], b: CardDef[]): string {
  let w = 0;
  for (let i = 0; i < N; i++) {
    const first = i % 2 === 0;
    const r = playDuel(newGame(first ? [a, b] : [b, a], 9000 + i));
    if (r.winner === (first ? 0 : 1)) w++;
  }
  return `${((100 * w) / N).toFixed(0)}%`;
}
const tomoe = starterDeckOf("gen-tomoe")!;
const himura = starterDeckOf("gen-himura")!;
console.log(`Full Crate: ${CRATE_DECK.length} cartes ${validateDeck(CRATE_DECK).map((i) => i.message).join(" | ")}`);
console.log(`Full Crate contre le deck d'Himura (cible 60-70 %) : ${rate(CRATE_DECK, himura)}`);
for (const [n, d] of [["Xéno Alphonse", XENO_DECK], ["Alpha Bee", ALPHA_DECK]] as const) console.log(`${n} : ${d.length} cartes ${validateDeck(d).map((i) => i.message).join(" | ")} ; contre Himura ${rate(d, himura)} ; contre Full Crate ${rate(d, CRATE_DECK)}`);
const wolf = starterDeckOf("gen-wolf")!;
for (const [n, d] of [["Pluto (Gronus)", PLUTO_DECK], ["Mike (Sauriso)", MIKE_DECK], ["Xela (Lupa)", XELA_DECK]] as const) console.log(`${n} : ${d.length} cartes ${validateDeck(d).map((i) => i.message).join(" | ")} ; contre le Loup ${rate(d, wolf)} ; contre Pluto ${rate(d, PLUTO_DECK)} ; contre Mike ${rate(d, MIKE_DECK)}`);
const sylfur = starterDeckOf("gen-sylfur")!;
for (const [n, d] of [["Gall Ill laid (Héliodor)", GALL_DECK], ["Levia (Abyssia)", LEVIA_DECK], ["Lili", LILI_DECK]] as const) console.log(`${n} : ${d.length} cartes ${validateDeck(d).map((i) => i.message).join(" | ")} ; contre Sylfur ${rate(d, sylfur)} ; contre Gall ${rate(d, GALL_DECK)} ; contre Levia ${rate(d, LEVIA_DECK)}`);
for (const [n, d] of [["Henri tôtes (Stagirite)", HENRI_DECK], ["Théo raste (Shinobu)", THEO_DECK], ["Alex mandre", ALEX_DECK]] as const) console.log(`${n} : ${d.length} cartes ${validateDeck(d).map((i) => i.message).join(" | ")} ; contre Tomoe ${rate(d, tomoe)} ; contre Henri ${rate(d, HENRI_DECK)}`);
console.log("");
const decks: [string, CardDef[]][] = [["Confu (Kōshi)", CONFU_DECK], ["Hippo gras", HIPPO_DECK], ["Lyn Cena", LYN_DECK]];
for (const [name, d] of decks) {
  const issues = validateDeck(d);
  console.log(`${name}: ${d.length} cartes${issues.length ? ` — PROBLÈMES : ${issues.map((i) => i.message).join(" | ")}` : ""}`);
}
console.log(`\n${N} duels par ligne. Victoires contre le deck de Tomoe (cible 60-70 % pour Confu, moins pour ses élèves) :`);
for (const [name, d] of decks) console.log(`  ${name.padEnd(16)} ${rate(d, tomoe)}`);
console.log("Entre eux (la ligne bat la colonne) :");
for (const [an, a] of decks) console.log(`  ${an.padEnd(16)} ${decks.map(([bn, b]) => (an === bn ? "-" : `${bn.split(" ")[0]} ${rate(a, b)}`)).join("   ")}`);
