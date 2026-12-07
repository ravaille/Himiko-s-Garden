import type { CardDef, Effect, Personality } from "../core/types";

/**
 * Predators (docs/design/37-betes-plan.md): hunters that eat their weaker allies, ambush, scavenge and lead the pack.
 * The "eat" action is only one of the line's tools: speed, dodging, traps, card draw and healing give it variety.
 */

const PRED = ["beast", "predator"];
const predator = (id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, extra: Partial<CardDef> = {}): CardDef =>
  ({ id, name, cost, attack, hp, personality, race: "beast", types: PRED, ...extra });

// ------------------------------------------------------------------ tier C
/** Eats the weakest cheaper ally and absorbs all its stats. */
export const HUNGRY_SHE_WOLF = predator("pr-hungry-wolf", "Louve affamée", 2, 12, 10, "brave", { effects: [{ on: "play", do: [{ kind: "eat", gain: ["stats"] }] }] });
export const CUNNING_FOX = predator("pr-fox", "Renard rusé", 2, 14, 10, "assassin", { effects: [{ on: "attacked", oncePerTurn: true, do: [{ kind: "evade" }] }] });
/** Scavenger: every unit that dies, friend or foe, feeds it. */
const feast: Effect[] = [
  { on: "allyDeath", do: [{ kind: "buff", to: "self", attack: 3, hp: 3 }] },
  { on: "enemyDeath", do: [{ kind: "buff", to: "self", attack: 3, hp: 3 }] },
];
export const VULTURE = predator("pr-vulture", "Vautour", 2, 12, 12, "coward", { effects: feast });
export const LYNX = predator("pr-lynx", "Lynx", 3, 26, 16, "assassin", { keywords: { haste: true } });
export const WOLF_TRAP = predator("pr-wolf-trap", "Piège à loup", 2, 0, 12, "none", {
  kind: "building",
  effects: [{ on: "slotAttacked", do: [{ kind: "damage", to: "source", amount: 12 }] }],
});
export const PACK_FEAST = predator("pr-feast", "Festin de la meute", 2, 0, 0, "none", {
  kind: "spell",
  spell: { do: [{ kind: "buff", to: "allies", where: { type: "predator" }, attack: { per: 5, of: { of: "allyUnits", filter: { maxCost: 1 } } } }] },
});
// officers
export const PACK_HUNTER = predator("pr-pack-hunter", "Chasseur de la meute", 3, 20, 22, "brave", {
  rank: "lieutenant",
  effects: [{ on: "allyPlay", subject: { type: "predator" }, oncePerTurn: true, do: [{ kind: "draw", count: 1 }] }],
});
/** Replaces the Alpha Scout (Romain: "bwof"): tracks a predator down in the deck. */
export const STEPPE_TRACKER = predator("pr-tracker", "Pisteur des steppes", 4, 30, 36, "brave", {
  rank: "colonel",
  effects: [{ on: "play", do: [{ kind: "fetch", filter: { type: "predator" } }] }],
});
export const SNOW_SHE_WOLF = predator("pr-snow-wolf", "Louve des neiges", 4, 24, 48, "defensive", {
  rank: "colonel",
  effects: [{ on: "turnStart", do: [{ kind: "heal", to: "mostWoundedAlly", amount: 10 }] }],
});

export const PREDATOR_CARDS: CardDef[] = [HUNGRY_SHE_WOLF, CUNNING_FOX, VULTURE, LYNX, WOLF_TRAP, PACK_FEAST, PACK_HUNTER, STEPPE_TRACKER, SNOW_SHE_WOLF];
