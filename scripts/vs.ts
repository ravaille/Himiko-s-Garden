// Win rate of one deck against the base deck of the same archetype. Usage: npx tsx scripts/vs.ts <games>
import { playDuel } from "../src/core/ai";
import { newGame } from "../src/core/engine";
import type { CardDef } from "../src/core/types";
import { CONFU_DECK } from "../src/data/champions";
import { starterDeckOf } from "../src/data/starters";

const N = Number(process.argv[2] ?? 400);
function rate(a: CardDef[], b: CardDef[]): number {
  let w = 0;
  for (let i = 0; i < N; i++) {
    const first = i % 2 === 0;
    const r = playDuel(newGame(first ? [a, b] : [b, a], 9000 + i));
    if (r.winner === (first ? 0 : 1)) w++;
  }
  return (100 * w) / N;
}
console.log(`Confu vs Tomoe: ${rate(CONFU_DECK, starterDeckOf("gen-tomoe")!).toFixed(0)}%`);
