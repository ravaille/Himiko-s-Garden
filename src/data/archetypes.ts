import type { CardDef, Effect, Personality } from "../core/types";

/**
 * Archetype cards designed by Romain (docs/design/gameplay/16-archetype-squelettes.md, 17-archetype-demons.md).
 * Stats marked "~" in the design docs are provisional: they are meant to be tuned by simulation (docs/design/gameplay/BALANCE.md).
 * Tokens are real cards too (summoned copies), so everything here is a normal card unless `token: true`.
 */

function card(id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, extra: Partial<CardDef> = {}): CardDef {
  return { id, name, cost, attack, hp, personality, ...extra };
}

const spell = (id: string, name: string, cost: number, types: string[], spec: CardDef["spell"], extra: Partial<CardDef> = {}): CardDef =>
  card(id, name, cost, 0, 0, "none", { kind: "spell", types, spell: spec, ...extra });

const building = (id: string, name: string, cost: number, hp: number, types: string[], effects: Effect[]): CardDef =>
  card(id, name, cost, 0, hp, "none", { kind: "building", types, effects });

// ------------------------------------------------------------------ skeletons (Xol Tol Ok)

const SK = ["skeleton"];

export const BONE_FETCH: CardDef = spell("sk-bone-fetch", "Bone Fetch", 0, [], { do: [{ kind: "draw", count: 1 }] }, { token: true });

export const SK_GUARDIAN = card("sk-guardian", "Squelette gardien", 1, 4, 12, "guardian", { types: SK });
export const SK_MAGE = card("sk-mage", "Squelette mage", 1, 8, 4, "brave", {
  types: [...SK, "mage"],
  effects: [{ on: "spell", do: [{ kind: "damage", to: "randomEnemyAny", amount: 10 }] }],
});
export const SK_WARRIOR = card("sk-warrior", "Squelette guerrier", 2, 8, 12, "brave", { types: SK });
export const SK_ARCHER = card("sk-archer", "Archer squelette", 2, 23, 7, "coward", { types: SK });
export const SK_LANCER = card("sk-lancer", "Squelette lancier", 3, 12, 16, "brave", { types: SK });
export const SK_ARMY = card("sk-army", "Armée squelettique", 4, 28, 37, "brave", { types: SK, absorbs: { type: "skeleton" } });

const RELIQUARY: CardDef = card("sk-reliquary", "Reliquaire", 1, 5, 5, "coward", { token: true, types: ["relic"] });

export const XIMO: CardDef = card("sk-ximo", "Ximo le Liche", 5, 30, 40, "brave", {
  rank: "colonel",
  types: [...SK, "mage"],
  effects: [{ on: "death", do: [{ kind: "summon", card: RELIQUARY }] }],
});
// Survive 2 of your turns and Ximo comes back with half of his HP.
RELIQUARY.effects = [{ on: "turnStart", do: [{ kind: "transform", card: XIMO, afterTurns: 2, hpPct: 50 }] }];

export const SWOT = card("sk-swot", "Swot Lok Do, le stratège squelettique", 4, 10, 20, "strategist", {
  rank: "colonel",
  types: SK,
  effects: [{ on: "passive", do: [{ kind: "aura", to: "allies", where: { type: "skeleton" }, attack: 10, hp: 5 }] }],
});

export const XOL_TOL_OK = card("gen-xol-tol-ok", "Xol Tol Ok, le nécromancien", 5, 30, 80, "brave", {
  rank: "general",
  types: ["necromancer"],
  effects: [
    // With 4 skeletons on the board, every effect of the mages happens twice.
    { on: "passive", if: [{ of: { of: "allyUnits", filter: { type: "skeleton" } }, op: ">=", value: 4 }], do: [{ kind: "echo", where: { type: "mage" } }] },
    // Each turn: a Mage first, then a Guardian, then a Mage...
    { on: "turnStart", do: [{ kind: "summon", card: SK_MAGE, cycle: [SK_MAGE, SK_GUARDIAN] }] },
  ],
});

export const NOB = card("sk-nob", "NOB, le champion squelettique", 4, 35, 45, "finisher", {
  rank: "lieutenant",
  types: SK,
  effects: [{ on: "kill", do: [{ kind: "heal", to: "self", amount: 25 }] }],
});
export const NAB = card("sk-nab", "NAB, grand maître assassin", 3, 40, 20, "finisherKing", {
  rank: "lieutenant",
  types: SK,
  effects: [{ on: "kill", do: [{ kind: "damage", to: "randomEnemyAny", amount: 10 }] }],
});
export const NIB = card("sk-nib", "NIB, le liche mineur", 3, 25, 35, "brave", {
  rank: "lieutenant",
  types: [...SK, "mage"],
  effects: [{ on: "kill", do: [{ kind: "summon", card: SK_MAGE }] }],
});

export const BONE_TOWER_SK = building("sk-tower", "Tour squelettique", 3, 5, SK, [
  // A skeleton already stands on this slot: it grows. Checked first so a fresh token does not grow the turn it appears.
  { on: "turnStart", if: [{ of: { of: "slotUnit", filter: { type: "skeleton" } }, op: ">=", value: 1 }], do: [{ kind: "buff", to: "slotUnit", attack: 5, hp: 10 }] },
  { on: "turnStart", if: [{ of: { of: "slotFree" }, op: "==", value: 1 }], do: [{ kind: "summon", card: SK_WARRIOR, onSlot: true }] },
]);
export const BONE_TOWER = building("sk-bone-tower", "Tour d'os", 2, 10, SK, [{ on: "turnStart", do: [{ kind: "createInHand", card: BONE_FETCH }] }]);

const skeletonTarget = { target: "anyUnit", filter: { type: "skeleton" } } as const;

export const SKELETON_SPELLS: CardDef[] = [
  spell("sk-scythe", "Faux nécrotique", 1, SK, { target: "enemyAny", do: [{ kind: "damage", to: "chosen", amount: 12 }] }),
  spell("sk-bolt", "Éclair nécrotique", 1, SK, { target: "enemyAny", do: [{ kind: "damage", to: "chosen", amount: { per: 5, of: { of: "allyUnits", filter: { type: "skeleton" } } } }] }),
  spell("sk-sacrifice", "Sacrifice d'os", 2, SK, { ...skeletonTarget, do: [{ kind: "destroy", to: "chosen" }, { kind: "draw", count: 3 }] }),
  spell("sk-ritual", "Rituel d'os", 1, SK, { ...skeletonTarget, do: [{ kind: "destroy", to: "chosen" }, { kind: "draw", count: 3 }] }),
  // Common versions (starter deck): weaker copies of cards Romain kept out of the starter (Éclair nécrotique, Moisson funèbre, zone damage).
  spell("sk-shard", "Éclat d'os", 1, SK, { target: "enemyAny", do: [{ kind: "damage", to: "chosen", amount: { per: 3, of: { of: "allyUnits", filter: { type: "skeleton" } } } }] }),
  spell("sk-glean", "Glanage", 3, SK, { target: "enemyUnit", do: [{ kind: "damage", to: "chosen", amount: 25 }, { kind: "summon", card: SK_MAGE }] }),
  spell("sk-mist", "Brume d'os", 4, SK, { do: [{ kind: "damage", to: "enemies", amount: 10 }] }),
  // Uncommon: stronger, not part of the starter deck.
  spell("sk-reap", "Moisson funèbre", 3, SK, { target: "enemyUnit", do: [{ kind: "destroy", to: "chosen" }, { kind: "summon", card: SK_MAGE }] }),
  spell("sk-shroud", "Linceul d'os", 5, SK, { do: [{ kind: "damage", to: "enemies", amount: 20 }] }),
];

/** Every skeleton card, for the collection. */
export const SKELETON_CARDS: CardDef[] = [
  XOL_TOL_OK, SWOT, XIMO, NOB, NAB, NIB,
  SK_GUARDIAN, SK_MAGE, SK_WARRIOR, SK_ARCHER, SK_LANCER, SK_ARMY,
  BONE_TOWER_SK, BONE_TOWER, ...SKELETON_SPELLS,
];

// ------------------------------------------------------------------ demons (Sylfur)

const DM = ["demon"];
const demon = (id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, extra: Partial<CardDef> = {}) =>
  card(id, name, cost, attack, hp, personality, { race: "demon", types: DM, ...extra });

/** Unstable concoction: dies -> 5 damage to a random enemy (king included); killed by a card -> that card loses 5 HP. */
const CONCOCTION: Effect = {
  on: "death",
  do: [{ kind: "damage", to: "randomEnemyAny", amount: 5 }, { kind: "damage", to: "source", amount: 5 }],
};

export const DM_IMP = demon("dm-imp", "Diablotin", 1, 11, 6, "brave");
export const DM_DOG = demon("dm-dog", "Chien démon", 1, 8, 6, "brave", { keywords: { haste: true } });
export const DM_SPAWN = demon("dm-spawn", "Rejeton démon", 1, 9, 9, "brave");
export const DM_MINOR = demon("dm-minor", "Démon mineur", 2, 17, 17, "brave");
export const DM_CULTIST = demon("dm-cultist", "Cultiste fanatique", 1, 9, 9, "brave", {
  effects: [{ on: "allyDeath", do: [{ kind: "buff", to: "self", attack: 5 }] }],
});
export const DM_BUTCHER = demon("dm-butcher", "Bouchère du clan", 2, 9, 9, "brave", {
  effects: [{ on: "play", if: [{ of: { of: "adjacentUnits" }, op: ">=", value: 1 }], do: [{ kind: "destroy", to: "adjacentOne" }, { kind: "draw", count: 1 }] }],
});
export const DM_SUMMONER = demon("dm-summoner", "Démon invocateur dément", 6, 17, 50, "brave", {
  effects: [{ on: "turnStart", do: [{ kind: "summon", card: DM_DOG }] }],
});
// Small common version of the splitting demons (Brute, Colosse): dies into a single Rejeton.
export const DM_SPLIT = demon("dm-split", "Démon fendu", 2, 9, 9, "brave", {
  effects: [{ on: "death", do: [{ kind: "summon", card: DM_SPAWN }] }],
});
export const DM_BRUTE = demon("dm-brute", "Brute fendue", 4, 21, 37, "brave", {
  effects: [{ on: "death", do: [{ kind: "summon", card: DM_SPAWN, count: 2 }] }],
});
export const DM_COLOSSUS = demon("dm-colossus", "Colosse éclaté", 6, 25, 50, "brave", {
  effects: [{ on: "death", do: [{ kind: "summon", card: DM_SPAWN, count: 4 }] }],
});
export const DM_DEVOURER = demon("dm-devourer", "Dévoreur", 3, 15, 15, "brave", { effects: [{ on: "play", do: [{ kind: "devour" }] }] });
export const DM_COLLECTOR = demon("dm-collector", "Collecteur d'âmes", 3, 20, 30, "brave", {
  effects: [{ on: "allyDeath", do: [{ kind: "buff", to: "self", attack: 5, hp: 5 }] }],
});

export const DM_SITA = demon("dm-sita", "Sita, l'organisatrice", 2, 10, 15, "none", { rank: "lieutenant", effects: [{ on: "death", do: [{ kind: "draw", count: 2 }] }] });
export const DM_PITA = demon("dm-pita", "Pita, l'artificier", 3, 15, 20, "none", { rank: "lieutenant", effects: [{ on: "play", do: [{ kind: "triggerDeath", to: "adjacent" }] }] });
export const DM_MIKA = demon("dm-mika", "Mika, le kamikaze", 5, 40, 20, "brave", {
  rank: "lieutenant",
  effects: [
    { on: "death", do: [{ kind: "damage", to: "enemies", amount: 10 }] },
    { on: "kill", do: [{ kind: "triggerDeath", to: "self" }] },
  ],
});
export const DM_CAT = demon("dm-cat", "Chat démon de Sylfur", 3, 10, 10, "brave", { rank: "colonel", keywords: { revive: 8 } });
export const DM_KEEPER = demon("dm-keeper", "Gardien du cimetière", 4, 10, 50, "none", { rank: "colonel", effects: [{ on: "passive", do: [{ kind: "echo", on: "death" }] }] });
export const SYLFUR = demon("gen-sylfur", "Sylfur, le démon alchimiste", 4, 15, 40, "defensive", {
  rank: "general",
  effects: [{ on: "passive", zone: "deck", do: [{ kind: "grantEffect", where: { type: "demon" }, effect: CONCOCTION }] }],
});

const dmBuilding = (id: string, name: string, cost: number, hp: number, effects: Effect[]) => building(id, name, cost, hp, DM, effects);
const dmSpell = (id: string, name: string, cost: number, spec: CardDef["spell"]) => spell(id, name, cost, DM, spec);

export const DEMON_BUILDINGS: CardDef[] = [
  dmBuilding("dm-altar", "Autel de sang", 2, 10, [{ on: "allyDeath", do: [{ kind: "heal", to: "ownKing", amount: 10 }] }]),
  dmBuilding("dm-furnace", "Four infernal", 3, 10, [{ on: "allyDeath", subject: { type: "demon" }, oncePerTurn: true, do: [{ kind: "summon", card: DM_IMP }] }]),
];

export const DEMON_SPELLS: CardDef[] = [
  dmSpell("dm-pact", "Pacte du sacrifice", 1, { target: "allyUnit", do: [{ kind: "destroy", to: "chosen" }, { kind: "draw", count: 2 }] }),
  dmSpell("dm-condemn", "Condamnation", 4, { target: "anyUnit", do: [{ kind: "destroy", to: "chosen" }] }),
  dmSpell("dm-furnace-spell", "Fournaise", 4, { do: [{ kind: "triggerDeath", to: "allies" }] }),
  // Stronger cards of the archetype, not part of the starter deck.
  dmSpell("dm-offering", "Offrande", 2, { target: "allyUnit", do: [{ kind: "destroy", to: "chosen" }, { kind: "buff", to: "randomAlly", attack: 10, hp: 10 }] }),
  dmSpell("dm-resonance", "Résonance", 3, { target: "allyUnit", do: [{ kind: "triggerDeath", to: "chosen" }, { kind: "triggerDeath", to: "chosen" }] }),
  dmSpell("dm-market", "Marché infernal", 3, { do: [{ kind: "destroy", to: "randomAlly" }, { kind: "destroy", to: "randomAlly" }, { kind: "draw", count: 3 }] }),
  dmSpell("dm-apocalypse", "Apocalypse", 6, { do: [{ kind: "destroy", to: "enemies" }, { kind: "destroy", to: "allies" }] }),
];

/** Every demon card, for the collection. */
export const DEMON_CARDS: CardDef[] = [
  SYLFUR, DM_CAT, DM_KEEPER, DM_MIKA, DM_SITA, DM_PITA,
  DM_IMP, DM_DOG, DM_SPAWN, DM_MINOR, DM_CULTIST, DM_BUTCHER, DM_SUMMONER, DM_BRUTE, DM_SPLIT, DM_COLOSSUS, DM_DEVOURER, DM_COLLECTOR,
  ...DEMON_BUILDINGS, ...DEMON_SPELLS,
];

