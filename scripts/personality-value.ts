// Balance experiment: how strong is each personality (AI behaviour) compared with Neutral, at equal stats?
// Decks of 40 creatures (50/50 attack/HP), all of one personality (or half of it), against all-Neutral decks.
// Usage: npx tsx scripts/personality-value.ts [gamesPerCase]
import { playDuel } from "../src/core/ai";
import { newGame } from "../src/core/engine";
import type { CardDef, Personality } from "../src/core/types";

const N = Number(process.argv[2] ?? 600);
const COSTS = [...Array(6).fill(1), ...Array(8).fill(2), ...Array(10).fill(3), ...Array(8).fill(4), ...Array(5).fill(5), ...Array(3).fill(6)];
const PERSONALITIES: Personality[] = ["none", "brave", "coward", "guardian", "assassin", "vengeful", "berserk", "faithful", "defensive", "passive", "demolisher"];

/** `share` = fraction of the deck with personality `p` (the rest is Neutral). */
function deck(p: Personality, ppe: number, share = 1): CardDef[] {
  return COSTS.map((cost, i) => {
    const budget = Math.round(ppe * cost);
    const attack = Math.round(budget / 2);
    const mine = i % Math.round(1 / share) === 0 || share === 1;
    return { id: `t${i}`, name: `t${i}`, cost, attack, hp: budget - attack, personality: mine ? p : ("none" as const) };
  });
}

function winRate(a: CardDef[], b: CardDef[], n = N): number {
  let wins = 0;
  for (let i = 0; i < n; i++) {
    const aFirst = i % 2 === 0;
    const r = playDuel(newGame(aFirst ? [a, b] : [b, a], 7000 + i));
    if (r.winner === (aFirst ? 0 : 1)) wins++;
  }
  return wins / n;
}

const pct = (x: number) => `${(100 * x).toFixed(0)}%`;
console.log(`\n== Chaque personnalité contre Neutre (50/50, 20 pts/énergie, ${N} duels) ==`);
console.log("perso".padEnd(12) + "deck entier".padStart(12) + "moitié du deck".padStart(16) + "  pts/énergie pour égaler Neutre");
for (const p of PERSONALITIES.filter((x) => x !== "none")) {
  const full = winRate(deck(p, 20), deck("none", 20));
  const half = winRate(deck(p, 20, 0.5), deck("none", 20));
  let lo = 8;
  let hi = 80;
  for (let k = 0; k < 8; k++) {
    const mid = (lo + hi) / 2;
    if (winRate(deck(p, mid), deck("none", 20), Math.max(300, N / 2)) < 0.5) lo = mid;
    else hi = mid;
  }
  const need = (lo + hi) / 2;
  console.log(p.padEnd(12) + pct(full).padStart(12) + pct(half).padStart(16) + `  ${need >= 79 ? ">80" : need.toFixed(1)}`);
}

console.log("\n== Duels entre personnalités (ligne contre colonne, decks entiers, 20 pts) ==");
console.log("".padEnd(11) + PERSONALITIES.map((p) => p.slice(0, 6).padStart(7)).join(""));
for (const a of PERSONALITIES) {
  console.log(a.padEnd(11) + PERSONALITIES.map((b) => (a === b ? "     - " : pct(winRate(deck(a, 20), deck(b, 20), Math.max(200, N / 3))).padStart(7))).join(""));
}
