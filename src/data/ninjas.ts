import type { CardDef, Effect, Keywords, Personality } from "../core/types";
import { SHURIKEN } from "./champions";

/**
 * Ninja cards added after the first three ninja champions (docs/design/34-ninjas-plan-et-lot-1.md): they are in the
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

export const NINJA_CARDS: CardDef[] = [
  ALLEY_KUNOICHI, ROOF_WATCHER, MAD_NINJA, SHADOW_ARCHER, VILLAGE_GUARD, BLINDING_POWDER,
  CODED_MESSAGE, SMOKE_CLOUD, SHURIKEN_DEPOT, SPIKE_PIT, THROWING_PUPIL, RICOCHET_MASTER, PALACE_SPY, FUMA, CHIYOME,
];
