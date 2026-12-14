import type { CardDef, Effect, Keywords, Personality } from "../core/types";

/**
 * Small animals (docs/design/gameplay/38-petits-plan.md): many cheap cards (0-2 energy), swarms of insects and rats,
 * shelters (trees and bushes that take the blows for the small creature on their slot), metamorphoses and evolution.
 * Disney / Kung Fu Panda winks, without copying names.
 */

const SM = ["beast", "small"];
const INSECT = ["beast", "small", "insect"];
const RAT = ["beast", "small", "rat"];

function small(id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, extra: Partial<CardDef> & { kw?: Keywords; types?: string[] } = {}): CardDef {
  const { kw, types, ...rest } = extra;
  return { id, name, cost, attack, hp, personality, race: "beast", types: types ?? SM, ...(kw ? { keywords: kw } : {}), ...rest };
}
const insect = (id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, extra: Partial<CardDef> & { kw?: Keywords } = {}): CardDef =>
  small(id, name, cost, attack, hp, personality, { ...extra, types: INSECT, effects: [...(extra.effects ?? []), INSECT_SWARM] });

/** Insects: if another insect is already there when this one is placed, two copies join it (their own play effects fire too). */
export const INSECT_SWARM: Effect = {
  on: "play",
  if: [{ of: { of: "allyUnits", filter: { type: "insect" }, others: true }, op: ">=", value: 1 }],
  do: [{ kind: "summonCopies", count: 2 }],
};
/** Rats: if two other rats are on the board when one is placed, two copies join it (their play effects fire too). */
export const RAT_SWARM: Effect = {
  on: "play",
  if: [{ of: { of: "allyUnits", filter: { type: "rat" }, others: true }, op: ">=", value: 2 }],
  do: [{ kind: "summonCopies", count: 2 }],
};

const building = (id: string, name: string, cost: number, hp: number, effects: Effect[]): CardDef => ({ id, name, cost, attack: 0, hp, personality: "none", kind: "building", race: "beast", types: SM, effects });

// ------------------------------------------------------------------ tokens
export const FROG = small("sm-frog", "Grenouille", 1, 14, 12, "brave", { token: true });
export const TRIPLET_TOKEN = small("sm-triplet-token", "Triplé de campagnol", 1, 5, 5, "brave", { token: true });
export const BUTTERFLY = small("sm-butterfly", "Papillon", 2, 22, 14, "assassin", { token: true, types: INSECT, kw: { haste: true } });
export const BEE_TOKEN = small("sm-bee-token", "Abeille", 0, 6, 3, "brave", { token: true, types: INSECT, kw: { haste: true, poison: 2 } });

// ------------------------------------------------------------------ tier D (top of the D range unless the card swarms)
export const WORKER_ANT = insect("sm-ant", "Fourmi ouvrière", 0, 5, 5, "none");
export const MOSQUITO = insect("sm-mosquito", "Moustique", 0, 5, 5, "coward", { kw: { poison: 1 } });
export const TADPOLE = small("sm-tadpole", "Têtard", 0, 2, 5, "none", { effects: [{ on: "turnStart", do: [{ kind: "transform", card: FROG, afterTurns: 2, hpPct: 100 }] }] });
export const VOLE = small("sm-vole", "Campagnol", 1, 10, 10, "brave");
export const HAMSTER = small("sm-hamster", "Hamster", 1, 4, 16, "defensive");
export const SNAIL = small("sm-snail", "Escargot", 1, 3, 17, "guardian");
export const SPARROW = small("sm-sparrow", "Moineau", 1, 13, 7, "assassin", { kw: { haste: true } });
export const CRICKET = insect("sm-cricket", "Criquet", 1, 9, 6, "brave", { kw: { haste: true } });
export const LADYBUG = insect("sm-ladybug", "Coccinelle", 1, 7, 8, "none", { effects: [{ on: "death", do: [{ kind: "heal", to: "ownKing", amount: 5 }] }] });
export const WORKER_BEE = insect("sm-worker-bee", "Abeille ouvrière", 1, 8, 7, "brave", { effects: [{ on: "death", do: [{ kind: "damage", to: "source", amount: 5 }] }] });
export const MOLE = small("sm-mole", "Taupe", 2, 24, 16, "assassin");
export const TORTOISE = small("sm-tortoise", "Tortue", 2, 6, 34, "defensive");
export const BAT = small("sm-bat", "Chauve-souris", 2, 18, 14, "assassin", { kw: { lifesteal: true } });
export const BADGER = small("sm-badger", "Blaireau", 3, 28, 30, "brave");

// ------------------------------------------------------------------ tier C
/** Shelters: the small creature on the same slot cannot be hurt; the building loses 5 HP per blow instead. */
export const APPLE_TREE = building("sm-apple-tree", "Pommier", 2, 24, [
  { on: "passive", do: [{ kind: "shelter", damage: 5 }] },
  { on: "turnStart", do: [{ kind: "buff", to: "slotUnit", where: { type: "small" }, attack: 3, hp: 3 }] },
]);
export const THORN_BUSH = building("sm-thorn-bush", "Buisson d'épines", 1, 18, [
  { on: "passive", do: [{ kind: "shelter", damage: 5, thorns: 8 }] },
  { on: "slotAttacked", do: [{ kind: "damage", to: "source", amount: 8 }] },
]);
export const CATERPILLAR = insect("sm-caterpillar", "Chenille", 1, 8, 8, "none", { effects: [{ on: "turnStart", do: [{ kind: "transform", card: BUTTERFLY, afterTurns: 2, hpPct: 100 }] }] });
export const VOLE_TRIPLETS = small("sm-vole-triplets", "Triplés de campagnol", 1, 7, 7, "brave", { effects: [{ on: "play", do: [{ kind: "summon", card: TRIPLET_TOKEN, count: 2 }] }] });
export const HUNGRY_PANDA = small("sm-panda", "Panda gourmand", 2, 18, 20, "none", { kw: { multihit: 2 } });
export const MANTIS = insect("sm-mantis", "Mante religieuse", 2, 22, 16, "assassin", { effects: [{ on: "kill", do: [{ kind: "buff", to: "self", attack: 6 }] }] });
export const CHEF_RAT = small("sm-chef-rat", "Petit chef rat", 1, 10, 10, "none", { types: RAT, effects: [{ on: "play", do: [{ kind: "draw", count: 1 }] }, RAT_SWARM] });
export const PROVIDENT_SQUIRREL = small("sm-squirrel", "Écureuil prévoyant", 1, 12, 10, "coward", { effects: [{ on: "death", do: [{ kind: "draw", count: 1 }] }] });
export const HEDGEHOG = small("sm-hedgehog", "Hérisson", 2, 16, 24, "defensive", { effects: [{ on: "attacked", do: [{ kind: "damage", to: "source", amount: 6 }] }] });
export const RED_MASTER = small("sm-red-master", "Petit maître roux", 3, 28, 36, "brave", {
  rank: "lieutenant",
  effects: [{ on: "passive", do: [{ kind: "aura", to: "allies", where: { type: "small", maxCost: 1 }, attack: 5 }] }],
});
export const DETECTIVE_MOUSE = small("sm-detective", "Souris détective", 3, 26, 38, "brave", {
  rank: "colonel",
  effects: [{ on: "turnStart", do: [{ kind: "fetch", filter: { type: "small" } }] }],
});
export const BEE_QUEEN = small("sm-bee-queen", "Reine des abeilles", 4, 20, 38, "brave", {
  rank: "colonel",
  types: INSECT,
  effects: [{ on: "turnStart", do: [{ kind: "summon", card: BEE_TOKEN }] }],
});

// ------------------------------------------------------------------ general (tier A)
/** Romain's idea: three cards of the same cost make one of them evolve. */
export const SAGE_TORTOISE = small("gen-sage-tortoise", "Sage Tortue millénaire", 4, 28, 70, "none", {
  rank: "general",
  effects: [{ on: "turnStart", do: [{ kind: "evolve", filter: { type: "small" } }] }],
});

// ------------------------------------------------------------------ tier B (25 to 30 points per energy, often with a passive)
export const TERMITE_TOKEN = small("sm-termite-token", "Termite", 1, 7, 7, "none", { token: true, types: INSECT });
export const PARTNER_TOKEN = small("sm-partner-token", "Partenaire", 2, 12, 12, "brave", { token: true });
export const WORM_TOKEN = small("sm-worm-token", "Ver", 1, 5, 5, "none", { token: true });
export const HOLLOW_OAK = building("sm-hollow-oak", "Chêne creux", 3, 40, [{ on: "passive", do: [{ kind: "shelter", damage: 5, adjacent: true }] }]);
export const TERMITE_MOUND = building("sm-termite-mound", "Termitière", 3, 30, [{ on: "turnStart", do: [{ kind: "summon", card: TERMITE_TOKEN }] }]);
export const OPOSSUM = small("sm-opossum", "Opossum", 2, 24, 28, "coward", { kw: { revive: 1 } });
/** Symbiosis: a small animal that lifts the other lines too (predators and herbivores next to it). */
export const OXPECKER = small("sm-oxpecker", "Pique-bœuf", 2, 26, 26, "brave", {
  effects: [{ on: "play", do: [{ kind: "buff", to: "adjacent", where: { types: ["predator", "herbivore"] }, attack: 10, hp: 10 }] }],
});
export const RESCUERS = small("sm-rescuers", "Les Sauveteurs", 2, 26, 26, "brave", { effects: [{ on: "play", do: [{ kind: "summon", card: PARTNER_TOKEN }] }] });
export const EARTHWORM = small("sm-earthworm", "Ver de terre", 1, 14, 14, "none", { effects: [{ on: "death", do: [{ kind: "summon", card: WORM_TOKEN, count: 2 }] }] });
export const MASTER_PANDA = small("sm-master-panda", "Maître panda", 3, 22, 36, "brave", { rank: "lieutenant", kw: { multihit: 3 } });
export const RAT_KING = small("sm-rat-king", "Roi des rats", 4, 48, 56, "brave", {
  rank: "colonel",
  types: RAT,
  effects: [
    { on: "passive", do: [{ kind: "aura", to: "allies", where: { type: "rat" }, attack: 8 }] },
    { on: "allyPlay", subject: { type: "rat" }, oncePerTurn: true, do: [{ kind: "draw", count: 1 }] },
  ],
});
export const HIVE_CALL = small("sm-hive-call", "Appel de la ruche", 3, 0, 0, "none", { kind: "spell", spell: { do: [{ kind: "summon", card: BEE_TOKEN, count: 3 }] } });
/** The tree general: his buildings are his strength. */
export const GROVE_KEEPER = small("gen-grove-keeper", "Gardien du bosquet", 5, 40, 100, "none", {
  rank: "general",
  effects: [
    { on: "play", do: [{ kind: "createInHand", card: APPLE_TREE }, { kind: "createInHand", card: THORN_BUSH }] },
    { on: "turnStart", do: [{ kind: "heal", to: "ownBuildings", amount: 4 }, { kind: "createInHand", card: THORN_BUSH }] },
  ],
});

// ------------------------------------------------------------------ tier A (about 30 points per energy; multihit cards count every hit, +10-20 % allowed)
export const MOTHER_ANT = small("gen-mother-ant", "Mère fourmilière", 5, 50, 110, "none", {
  rank: "general",
  types: INSECT,
  effects: [
    // From the deck: every insect gets +2/+2 per insect in play. On the board: a free Ant in hand each turn (to be sacrificed or played).
    { on: "passive", zone: "deck", do: [{ kind: "aura", to: "allies", where: { type: "insect" }, attack: { per: 2, of: { of: "allyUnits", filter: { type: "insect" } } }, hp: { per: 2, of: { of: "allyUnits", filter: { type: "insect" } } } }] },
    { on: "turnStart", do: [{ kind: "createInHand", card: WORKER_ANT }] },
  ],
});
export const GIANT_WEB = building("sm-giant-web", "Toile géante", 3, 40, [
  { on: "enemyPlayFacing", do: [{ kind: "poison", to: "facing", amount: 10 }, { kind: "scaleAttack", to: "facing", pct: -50 }] },
]);
export const WEAVER_SPIDER = small("sm-weaver", "Araignée tisseuse", 4, 34, 62, "assassin", { kw: { poison: 8, multihit: 2 } });
export const CRANE_MASTER = small("sm-crane-master", "Maître grue", 3, 44, 42, "brave", {
  rank: "lieutenant",
  kw: { haste: true },
  effects: [{ on: "attacked", oncePerTurn: true, do: [{ kind: "evade" }] }],
});
export const CHOSEN_PANDA = small("sm-chosen-panda", "Panda élu", 5, 20, 75, "brave", {
  rank: "colonel",
  kw: { multihit: 4 },
  effects: [{ on: "kill", do: [{ kind: "buff", to: "self", attack: 10, hp: 10 }] }],
});
export const HUMMINGBIRD = small("sm-hummingbird", "Colibri", 2, 14, 24, "coward", { kw: { haste: true, multihit: 3 } });
/** Tier S: Romain's call ("excellent, rather S"). */
export const GREAT_MIGRATION = small("sm-migration", "Grande migration", 4, 0, 0, "none", { kind: "spell", spell: { do: [{ kind: "evolve", filter: { type: "small" }, all: true }] } });

// ------------------------------------------------------------------ tier S (35+ points per energy; Romain validates each one)
export const PIED_PIPER = small("gen-pied-piper", "Le Joueur de flûte", 6, 60, 150, "none", {
  rank: "general",
  types: RAT,
  effects: [{ on: "passive", zone: "deck", do: [{ kind: "echo", on: "play", where: { type: "rat" } }] }],
});
export const SAND_WORM = small("sm-sand-worm", "Ver des sables", 6, 45, 125, "brave", { kw: { ghostly: true, multihit: 2 } });
export const WORLD_TREE = building("sm-world-tree", "L'Arbre-monde", 5, 90, [
  { on: "passive", do: [{ kind: "shelter", damage: 3, all: true }] },
  { on: "turnStart", do: [{ kind: "buff", to: "allies", where: { type: "small" }, attack: 2, hp: 2 }, { kind: "heal", to: "self", amount: 6 }] },
]);

export const SMALL_CARDS: CardDef[] = [
  PIED_PIPER, SAND_WORM, WORLD_TREE,
  MOTHER_ANT, GIANT_WEB, WEAVER_SPIDER, CRANE_MASTER, CHOSEN_PANDA, HUMMINGBIRD, GREAT_MIGRATION,
  SAGE_TORTOISE, GROVE_KEEPER, HOLLOW_OAK, TERMITE_MOUND, OPOSSUM, OXPECKER, RESCUERS, EARTHWORM, MASTER_PANDA, RAT_KING, HIVE_CALL,
  WORKER_ANT, MOSQUITO, TADPOLE, VOLE, HAMSTER, SNAIL, SPARROW, CRICKET, LADYBUG, WORKER_BEE, MOLE, TORTOISE, BAT, BADGER,
  APPLE_TREE, THORN_BUSH, CATERPILLAR, VOLE_TRIPLETS, HUNGRY_PANDA, MANTIS, CHEF_RAT, PROVIDENT_SQUIRREL, HEDGEHOG, RED_MASTER, DETECTIVE_MOUSE, BEE_QUEEN,
];
