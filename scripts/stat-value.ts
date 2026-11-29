// Balance experiment: is 1 ATK worth 1 HP? Which attack/HP split wins most, and who benefits from going first?
// Decks of 40 neutral creatures, each with a budget of `ppe` stat points per energy, split with `atkShare` attack.
// Usage: npx tsx scripts/stat-value.ts [gamesPerPair]
import { playDuel } from "../src/core/ai";
import { newGame } from "../src/core/engine";
import type { CardDef } from "../src/core/types";

const N = Number(process.argv[2] ?? 300);
const COSTS = [...Array(6).fill(1), ...Array(8).fill(2), ...Array(10).fill(3), ...Array(8).fill(4), ...Array(5).fill(5), ...Array(3).fill(6)];

function deck(atkShare: number, ppe: number): CardDef[] {
  return COSTS.map((cost, i) => {
    const budget = Math.round(ppe * cost);
    const attack = Math.max(1, Math.round(budget * atkShare));
    return { id: `t${i}`, name: `t${i}`, cost, attack, hp: Math.max(1, budget - attack), personality: "none" as const };
  });
}

/** Win rate of deck A against deck B over N games, alternating who plays first. */
function winRate(a: CardDef[], b: CardDef[], n = N): number {
  let wins = 0;
  for (let i = 0; i < n; i++) {
    const aFirst = i % 2 === 0;
    const r = playDuel(newGame(aFirst ? [a, b] : [b, a], 1000 + i));
    if (r.winner === (aFirst ? 0 : 1)) wins++;
  }
  return wins / n;
}

const shares = [0.2, 0.35, 0.5, 0.65, 0.8];
console.log(`\n== Matrice (victoires de la ligne contre la colonne, ppe=20, ${N} duels par case) ==`);
console.log("atk%".padEnd(6) + shares.map((s) => `${s * 100}%`.padStart(7)).join(""));
for (const a of shares) {
  console.log(`${a * 100}%`.padEnd(6) + shares.map((b) => (a === b ? "   -   " : `${(100 * winRate(deck(a, 20), deck(b, 20))).toFixed(0)}%`.padStart(7))).join(""));
}

// first player advantage in a mirror
let first = 0;
for (let i = 0; i < N * 4; i++) if (playDuel(newGame([deck(0.5, 20), deck(0.5, 20)], 5000 + i)).winner === 0) first++;
console.log(`\nAvantage du premier joueur (miroir 50/50) : ${((100 * first) / (N * 4)).toFixed(1)}%`);

// exchange rate: how many total points per energy does a split need to equal the 50/50 deck at 20?
console.log("\n== Points par énergie nécessaires pour égaler un deck 50/50 à 20 pts ==");
for (const share of shares) {
  let lo = 8;
  let hi = 40;
  for (let k = 0; k < 7; k++) {
    const mid = (lo + hi) / 2;
    if (winRate(deck(share, mid), deck(0.5, 20), Math.max(200, N)) < 0.5) lo = mid;
    else hi = mid;
  }
  console.log(`${share * 100}% d'attaque : ~${((lo + hi) / 2).toFixed(1)} pts/énergie`);
}
