import type { CardDef } from "../core/types";
import * as A from "./archetypes";
import * as B from "./beasts";
import * as R from "./ronins";
import * as S from "./samurai";

/**
 * Starter decks and Olga's deck (docs/design/gameplay/21-decks-de-depart.md).
 * A starter deck = the General + 39 common cards (13 cards x 3 copies): no colonel, no lieutenant.
 * One source of truth: the game and the balance simulation (`npm run sim:archetypes`) both read this file.
 */

const triple = (cards: CardDef[]): CardDef[] => cards.flatMap((c) => [c, c, c]);
const byId = (list: CardDef[], ...ids: string[]): CardDef[] => ids.map((id) => list.find((c) => c.id === id)!);

export interface Starter {
  general: CardDef;
  /** Archetype shown to the player. */
  archetype: string;
  /** The set this archetype belongs to (docs/design/economie/15-tiers-sets-acquisition.md). */
  set: string;
  deck: CardDef[];
}

/** The five Generals offered by Olga, in the order of the casket. */
export const STARTERS: Starter[] = [
  {
    general: S.TOMOE,
    archetype: "Samouraïs",
    set: "Himiko's protector",
    deck: [S.TOMOE, ...triple([S.ASHIGARU, S.RONIN_ERRANT, S.CLAN_GUARD, S.HORSEMAN, S.SOHEI, S.STANDARD_BEARER, S.ELITE_HORSEMAN, S.ARMS_MASTER, S.ARQUEBUSIER, S.ASHIGARU_ARCHER, S.DOJO, S.WAR_CRY, S.RALLY])],
  },
  {
    general: A.XOL_TOL_OK,
    archetype: "Squelettes",
    set: "Earth invader",
    deck: [A.XOL_TOL_OK, ...triple([A.SK_GUARDIAN, A.SK_MAGE, A.SK_WARRIOR, A.SK_ARCHER, A.SK_LANCER, A.SK_ARMY, A.BONE_TOWER_SK, A.BONE_TOWER, ...byId(A.SKELETON_SPELLS, "sk-scythe", "sk-sacrifice", "sk-glean", "sk-shard", "sk-mist")])],
  },
  {
    general: A.SYLFUR,
    archetype: "Démons",
    set: "Earth invader",
    deck: [A.SYLFUR, ...triple([A.DM_IMP, A.DM_DOG, A.DM_SPAWN, A.DM_MINOR, A.DM_CULTIST, A.DM_BUTCHER, A.DM_BRUTE, A.DM_SUMMONER, A.DM_SPLIT, ...byId(A.DEMON_BUILDINGS, "dm-altar"), ...byId(A.DEMON_SPELLS, "dm-pact", "dm-condemn", "dm-furnace-spell")])],
  },
  {
    general: R.HIMURA,
    archetype: "Ronins",
    set: "Himiko's protector",
    deck: [R.HIMURA, ...triple([R.RN_VAGABOND, R.RN_DUELIST, R.RN_SWORDSMAN, R.RN_YOJIMBO, R.RN_BLADE, R.RN_SHADOW, R.RN_MASTER, R.RN_LEGEND, R.RO_DUEL, R.RO_BLADE_SWAP, R.RO_FOCUS, R.RO_RESOLVE, R.RO_TEMPLE])],
  },
  {
    general: B.BIG_BAD_WOLF,
    archetype: "Bêtes",
    set: "Beast and creature",
    deck: [B.BIG_BAD_WOLF, ...triple([B.BUNNY, B.PUP, B.JACKAL, B.HYENA, B.GREY_WOLF, B.DOE, B.SHE_WOLF, B.BEAR, B.PANTHER, B.PACK_LEADER, B.TIGER, B.HOWL, B.LITTER])],
  },
];

export const STARTER_GENERAL_IDS: string[] = STARTERS.map((s) => s.general.id);

/** The starter deck built around a General, or undefined if it is not one of the five. */
export const starterDeckOf = (generalId: string): CardDef[] | undefined => STARTERS.find((s) => s.general.id === generalId)?.deck.slice();

/** Olga: Nobunaga and brute force (tier A cards, much stronger than any starter deck; she is the only one to have Nobunaga). */
export const OLGA_DECK: CardDef[] = [
  S.NOBUNAGA, S.IEYASU, S.KENSHIN, S.TAKEKO, S.KOMATSUHIME, S.GINCHIYO, S.MASAMUNE,
  ...triple([S.SHOGUN_GUARD, S.SEKIGAHARA, S.BANNER_GUARD, S.SHOGUN_MASTER, S.SHOGUN_RIDER, S.SHOGUN_ERRANT, S.CUIRASSIER, S.STANDARD_BEARER, S.SHOGUN_ASHIGARU, S.DOJO, S.WAR_CRY]),
];
