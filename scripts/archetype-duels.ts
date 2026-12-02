// Balance experiment: win rates between the archetype decks (Skeletons, Demons) and a generic starter deck.
// Usage: npx tsx scripts/archetype-duels.ts [gamesPerPair]
import { playDuel } from "../src/core/ai";
import { validateDeck } from "../src/core/deckrules";
import { newGame } from "../src/core/engine";
import type { CardDef } from "../src/core/types";
import * as A from "../src/data/archetypes";
import * as S from "../src/data/samurai";

const N = Number(process.argv[2] ?? 300);
const times = (card: CardDef, n: number) => Array.from({ length: n }, () => card);
const byId = (list: CardDef[], id: string) => list.find((c) => c.id === id)!;

const skeletons: CardDef[] = [
  A.XOL_TOL_OK, A.SWOT, A.XIMO, A.NOB, A.NAB, A.NIB,
  ...[A.SK_GUARDIAN, A.SK_MAGE, A.SK_WARRIOR, A.SK_ARCHER, A.SK_ARMY, A.BONE_TOWER_SK, A.BONE_TOWER].flatMap((c) => times(c, 3)),
  ...["sk-scythe", "sk-sacrifice", "sk-bolt", "sk-ritual"].flatMap((id) => times(byId(A.SKELETON_SPELLS, id), 3)),
  byId(A.SKELETON_SPELLS, "sk-reap"),
];

const demons: CardDef[] = [
  A.SYLFUR, A.DM_CAT, A.DM_KEEPER, A.DM_MIKA, A.DM_SITA, A.DM_PITA,
  ...[A.DM_IMP, A.DM_DOG, A.DM_MINOR, A.DM_CULTIST, A.DM_BUTCHER, A.DM_BRUTE].flatMap((c) => times(c, 3)),
  ...A.DEMON_BUILDINGS.slice(0, 1).flatMap((c) => times(c, 3)),
  ...["dm-pact", "dm-condemn", "dm-furnace-spell"].flatMap((id) => times(byId(A.DEMON_SPELLS, id), 3)),
  ...times(A.DM_SUMMONER, 2),
  ...times(A.DM_SPAWN, 2),
];

const samurai: CardDef[] = [
  S.TOMOE, S.IEYASU, S.SHINGEN, S.TAKEKO, S.KOMATSUHIME, S.GINCHIYO,
  ...[S.ASHIGARU, S.RONIN_ERRANT, S.CLAN_GUARD, S.HORSEMAN, S.SOHEI, S.STANDARD_BEARER, S.ELITE_HORSEMAN, S.ARMS_MASTER, S.ARQUEBUSIER, S.ASHIGARU_ARCHER, S.DOJO].flatMap((c) => times(c, 3)),
  S.WAR_CRY,
  ...times(S.RALLY, 2),
];

// Olga: Nobunaga and brute force (tier A cards).
const olga: CardDef[] = [
  S.NOBUNAGA, S.IEYASU, S.KENSHIN, S.TAKEKO, S.KOMATSUHIME, S.GINCHIYO, S.MASAMUNE,
  ...[S.SHOGUN_GUARD, S.SEKIGAHARA, S.BANNER_GUARD, S.SHOGUN_MASTER, S.SHOGUN_RIDER, S.SHOGUN_ERRANT, S.CUIRASSIER, S.STANDARD_BEARER, S.SHOGUN_ASHIGARU, S.DOJO, S.WAR_CRY].flatMap((c) => times(c, 3)),
];

const decks: Record<string, CardDef[]> = { Squelettes: skeletons, Démons: demons, "Samouraïs (Tomoe)": samurai, "Olga (Nobunaga)": olga };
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
for (const a of names) {
  const row = names.map((b) => {
    if (a === b) return "-".padStart(16);
    const r = winRate(decks[a], decks[b]);
    return `${(100 * r.a).toFixed(0)}% [${r.rounds.toFixed(0)}]`.padStart(16);
  });
  console.log(a.padEnd(20) + row.join(""));
}
