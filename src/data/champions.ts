import type { CardDef, Effect, Keywords, Personality } from "../core/types";
import * as S from "./samurai";

/**
 * Decks and cards of the league champions (docs/design/26-storyboard-ligue-et-organisations.md, 28-decks-des-champions.md).
 * A champion's deck is the base deck of its archetype plus a few cards of its own. Names are validated by Romain.
 */

const SA = ["samurai"];

function unit(id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, extra: Partial<CardDef> & { kw?: Keywords } = {}): CardDef {
  const { kw, ...rest } = extra;
  return { id, name, cost, attack, hp, personality, race: "human", types: SA, ...(kw ? { keywords: kw } : {}), ...rest };
}
const spell = (id: string, name: string, cost: number, spec: CardDef["spell"]): CardDef => ({ id, name, cost, attack: 0, hp: 0, personality: "none", kind: "spell", types: SA, spell: spec });
const building = (id: string, name: string, cost: number, hp: number, effects: Effect[]): CardDef => ({ id, name, cost, attack: 0, hp, personality: "none", kind: "building", types: SA, effects });

// ---------------------------------------------------------------- Lucious Confu (Confucius): healing samurai
/** Koshi, the General: the weakest ally grows a little every turn, always (not only while he is in play). */
export const KOSHI = unit("gen-koshi", "Kōshi, le maître des rites", 5, 30, 75, "none", {
  rank: "general",
  effects: [{ on: "turnEnd", do: [{ kind: "buff", to: "weakestAlly", hp: 5 }] }],
});
export const YAN_HUI = unit("sa-yan-hui", "Yan Hui, le disciple modèle", 2, 20, 26, "faithful", {
  rank: "lieutenant",
  kw: { bushido: true },
  effects: [{ on: "death", do: [{ kind: "buff", to: "ownGeneral", hp: 10 }, { kind: "heal", to: "ownGeneral", amount: { pct: 50, of: "targetMaxHp" } }] }],
});
export const ZENGZI = unit("sa-zengzi", "Zengzi, gardien des rites", 3, 24, 40, "guardian", {
  rank: "lieutenant",
  effects: [{ on: "passive", do: [{ kind: "aura", to: "adjacent", hp: 5 }] }],
});
export const MENCIUS = unit("sa-mencius", "Mencius, le bon naturel", 4, 26, 48, "defensive", {
  rank: "colonel",
  effects: [{ on: "allyHealed", do: [{ kind: "buff", to: "healed", attack: 5 }] }],
});
export const NOVICE = unit("sa-novice", "Novice du dojo", 1, 12, 16, "faithful", {
  effects: [{ on: "death", do: [{ kind: "heal", to: "mostWoundedAlly", amount: 10 }] }],
});
export const OLD_MASTER = unit("sa-old-master", "Vieux maître d'armes", 2, 24, 26, "brave", {
  kw: { bushido: true },
  effects: [{ on: "death", do: [{ kind: "heal", to: "ownKing", amount: 25 }] }],
});
export const APOTHECARY = unit("sa-apothecary", "Moine apothicaire", 3, 22, 36, "guardian", {
  effects: [{ on: "death", do: [{ kind: "heal", to: "allies", amount: 8 }] }],
});
/** One ally, the most wounded one, is healed 5 every turn: lots of value over time. */
export const TEAHOUSE = building("sa-teahouse", "Maison de thé", 2, 15, [{ on: "turnStart", do: [{ kind: "heal", to: "mostWoundedAlly", amount: 5 }] }]);
export const ANALECTS = spell("sa-analects", "Les Entretiens", 2, { target: "allyUnit", do: [{ kind: "buff", to: "chosen", attack: 8, hp: 10 }, { kind: "draw", count: 2 }] });
export const TEA_CEREMONY = spell("sa-tea-ceremony", "Cérémonie du thé", 1, { target: "allyUnit", do: [{ kind: "heal", to: "chosen", amount: 15 }, { kind: "heal", to: "ownKing", amount: 15 }] });

export const CHAMPION_CARDS: CardDef[] = [KOSHI, YAN_HUI, ZENGZI, MENCIUS, NOVICE, OLD_MASTER, APOTHECARY, TEAHOUSE, ANALECTS, TEA_CEREMONY];

const copies = (n: number, ...cards: CardDef[]): CardDef[] => cards.flatMap((c) => Array<CardDef>(n).fill(c));

/** Lucious Confu: Koshi, the healing samurai. The base cards come from Tomoe's starter deck. */
export const CONFU_DECK: CardDef[] = [
  KOSHI,
  ...copies(2, YAN_HUI, ZENGZI, MENCIUS),
  ...copies(3, NOVICE, OLD_MASTER, APOTHECARY, TEAHOUSE, TEA_CEREMONY),
  ...copies(2, ANALECTS),
  ...copies(3, S.ASHIGARU, S.CLAN_GUARD, S.SOHEI, S.HORSEMAN),
  ...copies(2, S.STANDARD_BEARER, S.RONIN_ERRANT),
];
