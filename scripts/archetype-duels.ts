// Balance experiment: win rates between the five starter decks and Olga's deck.
// Usage: npx tsx scripts/archetype-duels.ts [gamesPerPair]
import { playDuel } from "../src/core/ai";
import { validateDeck } from "../src/core/deckrules";
import { newGame } from "../src/core/engine";
import type { CardDef } from "../src/core/types";
import { CONFU_DECK } from "../src/data/champions";
import { OLGA_DECK, starterDeckOf } from "../src/data/starters";

const N = Number(process.argv[2] ?? 300);

// The decks come from src/data/starters.ts (the same ones the game uses).
const deckOf = (id: string): CardDef[] => starterDeckOf(id)!;

const all: Record<string, CardDef[]> = {
  Squelettes: deckOf("gen-xol-tol-ok"),
  Démons: deckOf("gen-sylfur"),
  "Samouraïs (Tomoe)": deckOf("gen-tomoe"),
  "Ronins (Himura)": deckOf("gen-himura"),
  "Bêtes (Loup)": deckOf("gen-wolf"),
  "Olga (Nobunaga)": OLGA_DECK,
  "Confu (Kōshi)": CONFU_DECK,
};
// Optional filter: npx tsx scripts/archetype-duels.ts 150 Ronins   (only the rows whose name contains "Ronins"; the others stay as opponents)
const only = process.argv[3];
const decks = all;
for (const [name, d] of Object.entries(decks)) {
  const issues = validateDeck(d);
  console.log(`${name}: ${d.length} cartes${issues.length ? ` — PROBLÈMES : ${issues.map((i) => i.message).join(" | ")}` : " (legal)"}`);
}

function winRate(a: CardDef[], b: CardDef[], n = N): { a: number; draws: number; rounds: number } {
  let wins = 0;
  let draws = 0;
  let rounds = 0;
  for (let i = 0; i < n; i++) {
    const aFirst = i % 2 === 0;
    const r = playDuel(newGame(aFirst ? [a, b] : [b, a], 9000 + i));
    rounds += r.rounds;
    if (r.winner === "draw") draws++;
    else if (r.winner === (aFirst ? 0 : 1)) wins++;
  }
  return { a: wins / n, draws: draws / n, rounds: rounds / n };
}

const names = Object.keys(decks);
console.log(`\nVictoires de la ligne contre la colonne (${N} duels, positions alternées) — [durée moyenne en tours]`);
for (const a of names.filter((n) => !only || n.includes(only))) {
  const row = names.map((b) => {
    if (a === b) return "-".padStart(16);
    const r = winRate(decks[a], decks[b]);
    return `${(100 * r.a).toFixed(0)}% [${r.rounds.toFixed(0)}]`.padStart(16);
  });
  console.log(a.padEnd(20) + row.join(""));
}
