// Balance experiment: win rates between the archetype decks (Skeletons, Demons) and a generic starter deck.
// Usage: npx tsx scripts/archetype-duels.ts [gamesPerPair]
import { playDuel } from "../src/core/ai";
import { validateDeck } from "../src/core/deckrules";
import { newGame } from "../src/core/engine";
import type { CardDef } from "../src/core/types";
import * as A from "../src/data/archetypes";
import * as B from "../src/data/beasts";
import * as R from "../src/data/ronins";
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

// Ronins: duelists who want to stand alone. The general varies (the player picks one); the rest is shared.
const ronins = (general: CardDef): CardDef[] => [
  general, R.BOKUDEN, R.MUNENORI, R.OKITA, R.ITTOSAI,
  ...[R.RN_VAGABOND, R.RN_DUELIST, R.RN_SWORDSMAN, R.RN_BLADE, R.RN_SHADOW, R.RN_MASTER, R.RN_LEGEND, R.RO_DUEL, R.RO_BLADE_SWAP, R.RO_FOCUS, R.RO_RESOLVE, R.RO_TEMPLE].flatMap((c) => times(c, 3)),
];

// Beasts: volume and pack effects.
const beasts: CardDef[] = [
  B.BIG_BAD_WOLF, B.FOOL_RABBIT, B.SHARKONADO, B.CYCLOPS, B.TRICLOPS,
  ...[B.BUNNY, B.PUP, B.JACKAL, B.GREY_WOLF, B.DOE, B.SHE_WOLF, B.BEAR, B.PANTHER, B.PACK_LEADER, B.TIGER, B.HOWL, B.LITTER].flatMap((c) => times(c, 3)),
];

const all: Record<string, CardDef[]> = {
  Squelettes: skeletons,
  Démons: demons,
  "Samouraïs (Tomoe)": samurai,
  "Ronins (Musashi)": ronins(R.MUSASHI),
  "Ronins (Kojiro)": ronins(R.KOJIRO),
  "Ronins (Himura)": ronins(R.HIMURA),
  "Bêtes (Loup)": beasts,
  "Olga (Nobunaga)": olga,
};
// Optional filter: npx tsx scripts/archetype-duels.ts 150 Ronins   (only the decks whose name contains "Ronins" plus the others as opponents)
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
