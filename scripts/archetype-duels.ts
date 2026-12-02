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

// Starter decks (Romain, 2026-12-02): the General and nothing but common cards (no colonel, no lieutenant), 3 copies each.
const triple = (cards: CardDef[]) => cards.flatMap((c) => times(c, 3));
const ids = (list: CardDef[], ...wanted: string[]) => wanted.map((id) => byId(list, id));

const skeletons: CardDef[] = [
  A.XOL_TOL_OK,
  ...triple([A.SK_GUARDIAN, A.SK_MAGE, A.SK_WARRIOR, A.SK_ARCHER, A.SK_ARMY, A.BONE_TOWER_SK, A.BONE_TOWER, ...ids(A.SKELETON_SPELLS, "sk-scythe", "sk-sacrifice", "sk-bolt", "sk-ritual", "sk-glean", "sk-mist")]),
];

const demons: CardDef[] = [
  A.SYLFUR,
  ...triple([A.DM_IMP, A.DM_DOG, A.DM_SPAWN, A.DM_MINOR, A.DM_CULTIST, A.DM_BUTCHER, A.DM_BRUTE, A.DM_SUMMONER, byId(A.DEMON_BUILDINGS, "dm-altar"), ...ids(A.DEMON_SPELLS, "dm-pact", "dm-condemn", "dm-furnace-spell", "dm-offering")]),
];

const samurai: CardDef[] = [
  S.TOMOE,
  ...triple([S.ASHIGARU, S.RONIN_ERRANT, S.CLAN_GUARD, S.HORSEMAN, S.SOHEI, S.STANDARD_BEARER, S.ELITE_HORSEMAN, S.ARMS_MASTER, S.ARQUEBUSIER, S.ASHIGARU_ARCHER, S.DOJO, S.WAR_CRY, S.RALLY]),
];

// Olga: Nobunaga and brute force (tier A cards).
const olga: CardDef[] = [
  S.NOBUNAGA, S.IEYASU, S.KENSHIN, S.TAKEKO, S.KOMATSUHIME, S.GINCHIYO, S.MASAMUNE,
  ...[S.SHOGUN_GUARD, S.SEKIGAHARA, S.BANNER_GUARD, S.SHOGUN_MASTER, S.SHOGUN_RIDER, S.SHOGUN_ERRANT, S.CUIRASSIER, S.STANDARD_BEARER, S.SHOGUN_ASHIGARU, S.DOJO, S.WAR_CRY].flatMap((c) => times(c, 3)),
];

// Ronins: duelists who want to stand alone. The general varies (the player picks one); the rest is shared.
const ronins = (general: CardDef): CardDef[] => [
  general,
  ...triple([R.RN_VAGABOND, R.RN_DUELIST, R.RN_SWORDSMAN, R.RN_YOJIMBO, R.RN_BLADE, R.RN_SHADOW, R.RN_MASTER, R.RN_LEGEND, R.RO_DUEL, R.RO_BLADE_SWAP, R.RO_FOCUS, R.RO_RESOLVE, R.RO_TEMPLE]),
];

// Beasts: volume and pack effects (the Wolf is the last General Olga offers).
const beasts: CardDef[] = [
  B.BIG_BAD_WOLF,
  ...triple([B.BUNNY, B.PUP, B.JACKAL, B.HYENA, B.GREY_WOLF, B.DOE, B.SHE_WOLF, B.BEAR, B.PANTHER, B.PACK_LEADER, B.TIGER, B.HOWL, B.LITTER]),
];

const all: Record<string, CardDef[]> = {
  Squelettes: skeletons,
  Démons: demons,
  "Samouraïs (Tomoe)": samurai,
  "Ronins (Himura)": ronins(R.HIMURA), // only Himura is a starter general (Musashi and Kojiro are not starters)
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
