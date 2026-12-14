import type { CardDef, Effect, Keywords, Personality } from "../core/types";
import { KUNAI, SHURIKEN } from "./champions";

/**
 * Ninja cards added after the first three ninja champions (docs/design/gameplay/34-ninjas-plan-et-lot-1.md): they are in the
 * collection but in no deck yet. The first ninjas (Henri, Theo, Alex) live in champions.ts.
 */

const NI = ["ninja"];

function ninja(id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, extra: Partial<CardDef> & { kw?: Keywords } = {}): CardDef {
  const { kw, ...rest } = extra;
  return { id, name, cost, attack, hp, personality, race: "human", types: NI, ...(kw ? { keywords: kw } : {}), ...rest };
}
const spell = (id: string, name: string, cost: number, spec: CardDef["spell"]): CardDef => ({ id, name, cost, attack: 0, hp: 0, personality: "none", kind: "spell", types: NI, spell: spec });
const building = (id: string, name: string, cost: number, hp: number, effects: Effect[]): CardDef => ({ id, name, cost, attack: 0, hp, personality: "none", kind: "building", types: NI, effects });

const giveShuriken: Effect["do"][number] = { kind: "createInHand", card: SHURIKEN };

// ------------------------------------------------------------------ lot 1: tier D
export const ALLEY_KUNOICHI = ninja("ni-alley-kunoichi", "Kunoichi de ruelle", 2, 20, 16, "assassin");
export const ROOF_WATCHER = ninja("ni-roof-watcher", "Guetteur des toits", 2, 10, 24, "passive");
export const MAD_NINJA = ninja("ni-mad", "Ninja fou", 2, 24, 14, "berserk");
export const SHADOW_ARCHER = ninja("ni-shadow-archer", "Archer de l'ombre", 3, 32, 24, "coward");
export const VILLAGE_GUARD = ninja("ni-village-guard", "Protecteur du village", 3, 16, 40, "guardian");
export const BLINDING_POWDER = spell("ni-blinding-powder", "Poudre aveuglante", 1, { target: "enemyUnit", do: [{ kind: "buff", to: "chosen", attack: -10 }] });

// ------------------------------------------------------------------ lot 1: tier C
export const CODED_MESSAGE = spell("ni-coded-message", "Message codé", 1, { do: [{ kind: "draw", count: 1 }, giveShuriken] });
export const SMOKE_CLOUD = spell("ni-smoke-cloud", "Nuage de fumée", 2, { do: [{ kind: "scaleAttack", to: "enemies", pct: -30 }] });
export const SHURIKEN_DEPOT = building("ni-depot", "Dépôt de shurikens", 2, 15, [{ on: "turnStart", do: [giveShuriken] }]);
export const SPIKE_PIT = building("ni-pit", "Fosse aux pieux", 2, 10, [{ on: "slotAttacked", do: [{ kind: "damage", to: "source", amount: 20 }] }]);
export const THROWING_PUPIL = ninja("ni-pupil", "Élève du lancer", 2, 20, 20, "faithful", { effects: [{ on: "spell", do: [{ kind: "buff", to: "self", attack: 4 }] }] });
export const RICOCHET_MASTER = ninja("ni-ricochet", "Maître des ricochets", 3, 30, 34, "brave", {
  effects: [{ on: "spell", do: [{ kind: "damage", to: "randomEnemyAny", amount: 5 }] }],
});
export const PALACE_SPY = ninja("ni-palace-spy", "Espionne du palais", 3, 34, 28, "assassin", { effects: [{ on: "attack", do: [{ kind: "draw", count: 1 }] }] });
export const FUMA = ninja("ni-fuma", "Fūma Kotarō, le seigneur des ombres", 3, 28, 32, "strategist", {
  rank: "lieutenant",
  effects: [{ on: "spell", oncePerTurn: true, do: [giveShuriken] }],
});
export const CHIYOME = ninja("ni-chiyome", "Mochizuki Chiyome, la maîtresse des kunoichi", 4, 32, 48, "defensive", {
  rank: "colonel",
  effects: [{ on: "spell", do: [{ kind: "draw", count: 1 }] }],
});

// ------------------------------------------------------------------ lot 2: tier B (and the A garrote)
const giveKunai: Effect["do"][number] = { kind: "createInHand", card: KUNAI };
export const DAWN_BLADE = ninja("ni-dawn-blade", "Lame de l'aube", 1, 18, 12, "assassin", { kw: { haste: true } });
export const SECRET_STOCK = spell("ni-secret-stock", "Réserve secrète", 1, { do: [giveKunai, giveKunai] });
/** Tier A: destroys any enemy card for 3 energy. */
export const GARROTE = spell("ni-garrote", "Garrot", 3, { target: "enemyUnit", do: [{ kind: "destroy", to: "chosen" }] });
export const DANCING_THROWER = ninja("ni-dancer", "Lanceuse en danse", 2, 22, 22, "assassin", { effects: [{ on: "attack", do: [giveShuriken] }] });
export const TRAPPER = ninja("ni-trapper", "Poseur de pièges", 3, 26, 32, "defensive", { effects: [{ on: "turnStart", every: 2, do: [{ kind: "createInHand", card: SPIKE_PIT }] }] });
export const SECRET_ARMORY = building("ni-armory", "Armurerie secrète", 3, 25, [{ on: "turnStart", do: [giveKunai] }]);
export const GRAPPLING_HOOK = spell("ni-grapple", "Grappin d'assaut", 2, {
  target: "allyUnit",
  filter: { type: "ninja" },
  do: [{ kind: "buff", to: "chosen", attack: 10 }, { kind: "extraAttack" }],
});
export const GOEMON = ninja("ni-goemon", "Ishikawa Goemon, le voleur légendaire", 2, 24, 26, "brave", {
  rank: "lieutenant",
  kw: { haste: true },
  effects: [{ on: "hit", do: [giveKunai] }],
});
export const SANDAYU = ninja("ni-sandayu", "Momochi Sandayū, le double visage", 4, 30, 50, "strategist", {
  rank: "colonel",
  effects: [{ on: "spell", do: [{ kind: "buff", to: "allies", where: { type: "ninja" }, attack: 3 }] }],
});
/** The General that answers "assassins are weak": from the deck, every assassin throws a 12-damage shuriken at a random enemy card after attacking. */
export const HANZO = ninja("gen-hanzo", "Hattori Hanzō, l'ombre du shogun", 5, 30, 80, "none", {
  rank: "general",
  effects: [
    {
      on: "passive",
      zone: "deck",
      do: [{ kind: "grantEffect", where: { personality: "assassin" }, effect: { on: "attack", do: [{ kind: "damage", to: "randomEnemy", amount: 12 }] } }],
    },
  ],
});

// ------------------------------------------------------------------ lot 3: tier A and S
const toad = (id: string, name: string, attack: number, hp: number, personality: Personality): CardDef => ({ id, name, cost: 0, attack, hp, personality, race: "beast", types: ["toad"] });
/** Tokens summoned by Jiraiya (not in the collection). */
export const TOAD = toad("ni-toad", "Crapaud", 16, 20, "brave");
export const BIG_TOAD = toad("ni-big-toad", "Gros crapaud", 34, 60, "guardian");
/** Tier S General: the toad sage. Still makes a Kunai and a Shuriken each turn; each Shuriken cast calls a toad, each Kunai a big toad. */
export const JIRAIYA = ninja("gen-jiraiya", "Jiraiya, l'ermite aux crapauds", 5, 36, 90, "none", {
  rank: "general",
  effects: [
    { on: "turnStart", do: [giveKunai, giveShuriken] },
    { on: "spell", spellId: SHURIKEN.id, do: [{ kind: "summon", card: TOAD }] },
    { on: "spell", spellId: KUNAI.id, do: [{ kind: "summon", card: BIG_TOAD }] },
  ],
});
export const BLACK_WIDOW = ninja("ni-black-widow", "La Veuve noire", 4, 30, 50, "brave", {
  rank: "colonel",
  kw: { poison: 6 },
  effects: [{ on: "hit", do: [{ kind: "buff", to: "damaged", attack: -10 }] }],
});
/** Tier S: 2 energy, 35/30, haste and dodges the first attack aimed at it each turn. */
export const SASUKE = ninja("ni-sasuke", "Sarutobi Sasuke, le singe de l'ombre", 2, 35, 30, "brave", {
  rank: "lieutenant",
  kw: { haste: true },
  effects: [{ on: "attacked", oncePerTurn: true, do: [{ kind: "evade" }] }],
});
/** Tier A lieutenant: every spell sends 12 damage at a random enemy card or the enemy king. */
export const ALCHEMIST = ninja("ni-alchemist", "Alchimiste des mille poudres", 3, 40, 36, "faithful", {
  rank: "lieutenant",
  effects: [{ on: "spell", do: [{ kind: "damage", to: "randomEnemyAny", amount: 12 }] }],
});
export const SHURIKEN_STORM = spell("ni-shuriken-storm", "Tempête de shuriken", 4, {
  do: [{ kind: "damage", to: "enemies", amount: 25 }, { kind: "damage", to: "enemyKing", amount: 10 }],
});

/** Tier S assassin General: whenever its owner casts a spell it clones itself (the clone is a plain 40/90 assassin that does not clone). */
export const KAGEMARU = ninja("gen-kagemaru", "Kagemaru, le roi de l'ombre", 5, 40, 90, "assassin", {
  rank: "general",
  effects: [{ on: "spell", do: [{ kind: "duplicate" }] }],
});
/** Tier S: 2 energy, hasty assassin; every strike on the king (an assassin always aims at it) gives a Kunai. */
export const YORU = ninja("ni-yoru", "Yoru, l'assassin sans visage", 2, 40, 30, "assassin", { kw: { haste: true }, effects: [{ on: "attack", do: [giveKunai] }] });
/** Tier S spell: every assassin gets +15 attack for good and strikes again. */
export const LONG_KNIVES = spell("ni-long-knives", "La nuit des longs couteaux", 4, {
  do: [
    { kind: "buff", to: "allies", where: { personality: "assassin" }, attack: 15 },
    { kind: "extraAttack", to: "allies", where: { personality: "assassin" } },
  ],
});

export const NINJA_CARDS: CardDef[] = [
  ALLEY_KUNOICHI, ROOF_WATCHER, MAD_NINJA, SHADOW_ARCHER, VILLAGE_GUARD, BLINDING_POWDER,
  CODED_MESSAGE, SMOKE_CLOUD, SHURIKEN_DEPOT, SPIKE_PIT, THROWING_PUPIL, RICOCHET_MASTER, PALACE_SPY, FUMA, CHIYOME,
  DAWN_BLADE, SECRET_STOCK, GARROTE, DANCING_THROWER, TRAPPER, SECRET_ARMORY, GRAPPLING_HOOK, GOEMON, SANDAYU, HANZO,
  JIRAIYA, BLACK_WIDOW, SASUKE, ALCHEMIST, SHURIKEN_STORM,
  KAGEMARU, YORU, LONG_KNIVES,
];
