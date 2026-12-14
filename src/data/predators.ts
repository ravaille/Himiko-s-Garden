import type { CardDef, Effect, Personality } from "../core/types";

/**
 * Predators (docs/design/gameplay/37-betes-plan.md): hunters that eat their weaker allies, ambush, scavenge and lead the pack.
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

// ------------------------------------------------------------------ tier B
// Baits: they bring the tokens the predators eat.
export const KIDLET_TOKEN = predator("pr-kid-token", "Chevreau", 0, 4, 5, "none", { token: true, types: ["beast", "small"] });
export const CARRION_TOKEN = predator("pr-carrion-token", "Charogne", 0, 5, 5, "none", { token: true, types: ["beast", "small"] });
export const PIRANHA_TOKEN = predator("pr-piranha-token", "Piranha", 0, 4, 3, "brave", { token: true, keywords: { haste: true } });
export const TETHERED_GOAT = predator("pr-goat", "Chèvre attachée", 2, 6, 16, "coward", { effects: [{ on: "play", do: [{ kind: "summon", card: KIDLET_TOKEN, count: 3 }] }] });
export const SMOKING_CARCASS = predator("pr-carcass", "Carcasse fumante", 3, 0, 20, "none", {
  kind: "building",
  effects: [
    { on: "play", do: [{ kind: "summon", card: CARRION_TOKEN, count: 2 }] },
    { on: "turnStart", do: [{ kind: "summon", card: CARRION_TOKEN }] },
  ],
});
export const PIRANHA_SHOAL = predator("pr-piranhas", "Banc de piranhas", 2, 0, 0, "none", { kind: "spell", spell: { do: [{ kind: "summon", card: PIRANHA_TOKEN, count: 5 }] } });
// Eaters: the B rank eats for Haste.
export const SAVANNA_LION = predator("pr-lion", "Lion de la savane", 4, 34, 30, "brave", {
  rank: "lieutenant",
  effects: [{ on: "play", do: [{ kind: "eat", gain: ["stats", "haste"] }] }],
});
export const ORCA = predator("pr-orca", "Orque", 5, 36, 42, "brave", { rank: "colonel", effects: [{ on: "turnStart", do: [{ kind: "eat", gain: ["stats"] }] }] });
export const FOOD_CHAIN = predator("pr-food-chain", "Chaîne alimentaire", 3, 0, 0, "none", {
  kind: "spell",
  spell: { do: [{ kind: "eat", to: "allies", where: { type: "predator" }, gain: ["stats"] }] },
});
// Wild novelties.
export const AMBUSH_CROCODILE = predator("pr-crocodile", "Crocodile embusqué", 3, 26, 26, "defensive", {
  effects: [{ on: "enemyPlayFacing", do: [{ kind: "damage", to: "facing", amount: 20 }] }],
});
export const GOLDEN_EAGLE = predator("pr-eagle", "Aigle royal", 4, 30, 26, "assassin", {
  keywords: { haste: true },
  effects: [{ on: "play", do: [{ kind: "damage", to: "strongestEnemy", amount: 15 }] }],
});
export const CHAMELEON = predator("pr-chameleon", "Caméléon", 3, 10, 10, "assassin", { effects: [{ on: "play", do: [{ kind: "mimic", of: "facing" }] }] });
/** Romain: reversed, everything that attacks it is poisoned. */
export const BLACK_MAMBA = predator("pr-mamba", "Mamba noir", 3, 20, 18, "assassin", { effects: [{ on: "attacked", do: [{ kind: "poison", to: "source", amount: 8 }] }] });

// ------------------------------------------------------------------ tier A (no eating of enemies; "eat" gives Multihit = 1 + the eaten cost)
export const GAZELLE_TOKEN = predator("pr-gazelle-token", "Gazelle", 0, 6, 6, "coward", { token: true, types: ["beast", "herbivore"] });
export const SABERTOOTH = predator("pr-sabertooth", "Tigre à dents de sabre", 5, 48, 40, "brave", {
  rank: "lieutenant",
  effects: [{ on: "play", do: [{ kind: "eat", gain: ["stats", "multihit"] }] }],
});
export const GREAT_WHITE = predator("pr-great-white", "Requin blanc", 5, 52, 46, "assassin", {
  keywords: { lifesteal: true },
  effects: [{ on: "kill", do: [{ kind: "extraAttack" }] }],
});
export const FENRIR = predator("gen-fenrir", "Fenrir", 6, 56, 90, "brave", {
  rank: "general",
  effects: [
    { on: "turnStart", do: [{ kind: "eat", gain: ["stats", "multihit"] }] },
    { on: "passive", do: [{ kind: "aura", to: "allies", where: { type: "predator" }, attack: 6 }] },
  ],
});
export const ANACONDA = predator("pr-anaconda", "Anaconda", 4, 34, 44, "brave", {
  rank: "colonel",
  effects: [{ on: "hit", do: [{ kind: "scaleAttack", to: "damaged", pct: -40 }] }],
});
export const WATERING_HOLE = predator("pr-waterhole", "Point d'eau", 3, 0, 30, "none", {
  kind: "building",
  effects: [{ on: "turnStart", do: [{ kind: "summon", card: GAZELLE_TOKEN, count: 2 }] }],
});
export const HUNTING_PACK = predator("pr-hunt", "Meute en chasse", 3, 0, 0, "none", {
  kind: "spell",
  spell: { do: [{ kind: "extraAttack", to: "allies", where: { type: "predator" } }] },
});

// ------------------------------------------------------------------ tier S (the S rank may eat enemies)
/** Romain: the two passives together were too strong; only the hunt remains (less all-purpose than Haste). */
export const LION_KING = predator("gen-lion-king", "Roi lion", 7, 70, 110, "brave", {
  rank: "general",
  effects: [{ on: "allyPlay", subject: { type: "predator" }, do: [{ kind: "devourPlaced", maxCost: 2, ratio: 2 }] }],
});
export const LEVIATHAN_SEA = predator("pr-leviathan", "Léviathan des mers", 8, 90, 130, "brave", {
  rank: "colonel",
  effects: [{ on: "turnStart", do: [{ kind: "eat", gain: ["stats"], from: "enemy", hpBelowAttack: true }] }],
});
export const NATURE_HUNGER = predator("pr-hunger", "Faim de la nature", 4, 0, 0, "none", {
  kind: "spell",
  spell: { do: [{ kind: "eat", to: "allies", where: { type: "predator" }, gain: ["stats", "multihit"], from: "any" }] },
});
export const AWAKE_BEAR = predator("pr-awake-bear", "Ours éveillé", 4, 110, 160, "brave", { token: true, keywords: { multihit: 2 } });
export const WINTER_BEAR = predator("pr-winter-bear", "Ours de l'hiver", 4, 20, 80, "defensive", {
  effects: [{ on: "turnStart", do: [{ kind: "transform", card: AWAKE_BEAR, afterTurns: 3, hpPct: 100 }] }],
});

export const PREDATOR_CARDS: CardDef[] = [
  LION_KING, LEVIATHAN_SEA, NATURE_HUNGER, WINTER_BEAR,
  SABERTOOTH, GREAT_WHITE, FENRIR, ANACONDA, WATERING_HOLE, HUNTING_PACK,
  TETHERED_GOAT, SMOKING_CARCASS, PIRANHA_SHOAL, SAVANNA_LION, ORCA, FOOD_CHAIN, AMBUSH_CROCODILE, GOLDEN_EAGLE, CHAMELEON, BLACK_MAMBA,HUNGRY_SHE_WOLF, CUNNING_FOX, VULTURE, LYNX, WOLF_TRAP, PACK_FEAST, PACK_HUNTER, STEPPE_TRACKER, SNOW_SHE_WOLF];
