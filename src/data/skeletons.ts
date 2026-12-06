import type { CardDef, Effect, Keywords, Personality } from "../core/types";
import { SK_GUARDIAN, SK_MAGE, SK_WARRIOR } from "./archetypes";

/**
 * Skeleton cards added after Xol Tol Ok's starter (docs/design/35-squelettes-plan.md): in the collection, in no deck yet.
 * Stats follow the skeleton scale: weak for their cost, strong through numbers and effects.
 */

const SK = ["skeleton"];
const SK_MAGE_TYPES = ["skeleton", "mage"];

function skel(id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, extra: Partial<CardDef> & { kw?: Keywords } = {}): CardDef {
  const { kw, ...rest } = extra;
  return { id, name, cost, attack, hp, personality, types: SK, ...(kw ? { keywords: kw } : {}), ...rest };
}
const spell = (id: string, name: string, cost: number, spec: CardDef["spell"]): CardDef => ({ id, name, cost, attack: 0, hp: 0, personality: "none", kind: "spell", types: SK, spell: spec });
const building = (id: string, name: string, cost: number, hp: number, effects: Effect[]): CardDef => ({ id, name, cost, attack: 0, hp, personality: "none", kind: "building", types: SK, effects });

const skeletonFilter = { type: "skeleton" } as const;

// ------------------------------------------------------------------ lot 1: tier D
export const GRINNING_SKULL = skel("sk-grinning-skull", "Crâne rieur", 1, 10, 6, "berserk");
export const SK_FOOTMAN = skel("sk-footman", "Squelette fantassin", 2, 18, 14, "faithful");
export const SK_SAPPER = skel("sk-sapper", "Squelette sapeur", 2, 8, 22, "defensive");
export const SK_LOOTER = skel("sk-looter", "Squelette pilleur", 2, 22, 8, "vengeful");
export const SK_HALBERDIER = skel("sk-halberdier", "Squelette hallebardier", 3, 20, 24, "brave");
export const RIB_SHARDS = spell("sk-rib-shards", "Éclats de côtes", 2, { do: [{ kind: "damage", to: "enemies", amount: 5 }] });
export const GRAVE_DIGGING = spell("sk-grave-digging", "Fouille des tombes", 1, { do: [{ kind: "draw", count: 1 }] });
export const CHARNEL = building("sk-charnel", "Charnier", 2, 12, [{ on: "turnStart", do: [{ kind: "heal", to: "ownKing", amount: 5 }] }]);

// ------------------------------------------------------------------ lot 1: tier C, not ranked
export const GRAVEYARD_ACOLYTE = skel("sk-acolyte", "Acolyte du cimetière", 1, 8, 10, "faithful", {
  types: SK_MAGE_TYPES,
  effects: [{ on: "spell", do: [{ kind: "heal", to: "ownKing", amount: 10 }] }],
});
export const BATTLE_MAGE = skel("sk-battle-mage", "Mage de bataille squelette", 3, 22, 22, "strategist", {
  types: SK_MAGE_TYPES,
  effects: [{ on: "spell", do: [{ kind: "damage", to: "facing", amount: 10 }] }],
});
export const TENACIOUS_SKELETON = skel("sk-tenacious", "Squelette tenace", 2, 14, 16, "defensive", { kw: { revive: 1 } });
export const CHARNEL_GUARD = skel("sk-charnel-guard", "Gardien du charnier", 3, 16, 28, "guardian", { effects: [{ on: "death", do: [{ kind: "summon", card: SK_GUARDIAN }] }] });
export const SK_MARTYR = skel("sk-martyr", "Squelette martyr", 1, 12, 6, "coward", { effects: [{ on: "death", do: [{ kind: "damage", to: "enemyKing", amount: 15 }] }] });
export const BONE_CALL = spell("sk-bone-call", "Appel des os", 3, { do: [{ kind: "summon", card: SK_WARRIOR, count: 3 }] });
export const BONE_PACT = spell("sk-bone-pact", "Pacte d'os", 1, { target: "allyUnit", filter: skeletonFilter, do: [{ kind: "destroy", to: "chosen" }, { kind: "draw", count: 2 }] });
export const BONE_STORM = spell("sk-bone-storm", "Tempête d'os", 3, { do: [{ kind: "damage", to: "enemies", amount: 12 }] });
export const OSSUARY = building("sk-ossuary", "Ossuaire", 3, 20, [{ on: "allyDeath", oncePerTurn: true, subject: skeletonFilter, do: [{ kind: "draw", count: 1 }] }]);
export const MAGE_CHAPEL = building("sk-mage-chapel", "Chapelle des mages", 3, 15, [{ on: "turnStart", if: [{ of: { of: "slotFree" }, op: "==", value: 1 }], do: [{ kind: "summon", card: SK_MAGE, onSlot: true }] }]);

// ------------------------------------------------------------------ lot 1: tier C, ranked
export const DOR_GUL = skel("sk-dor-gul", "Dor Gul, le sergent d'os", 2, 20, 20, "brave", { rank: "lieutenant", effects: [{ on: "play", do: [{ kind: "summon", card: SK_WARRIOR, count: 2 }] }] });
export const MAL_EK = skel("sk-mal-ek", "Mal Ek, l'archiviste de cendres", 2, 12, 24, "strategist", {
  rank: "lieutenant",
  types: SK_MAGE_TYPES,
  effects: [{ on: "spell", oncePerTurn: true, do: [{ kind: "draw", count: 1 }] }],
});
export const TUK_REM = skel("sk-tuk-rem", "Tuk Rem, le fossoyeur", 3, 24, 30, "faithful", {
  rank: "lieutenant",
  effects: [{ on: "allyDeath", subject: skeletonFilter, do: [{ kind: "buff", to: "self", attack: 5 }] }],
});
export const VOR_ZAN = skel("sk-vor-zan", "Vor Zan, le briseur", 3, 30, 26, "berserk", { rank: "lieutenant", effects: [{ on: "damaged", do: [{ kind: "summon", card: SK_WARRIOR }] }] });
export const ASH_UL = skel("sk-ash-ul", "Ash Ul, le revenant", 3, 24, 30, "defensive", { rank: "lieutenant", kw: { revive: 1 } });
export const GOR_TAL = skel("sk-gor-tal", "Gor Tal, le seigneur des os", 4, 24, 50, "strategist", { rank: "colonel", effects: [{ on: "turnStart", do: [{ kind: "summon", card: SK_WARRIOR }] }] });

// ------------------------------------------------------------------ tier B
/** Proposed as C, moved to B by Romain: one Squelette mage per turn in which the owner casts a spell. */
export const ULM_KAR = skel("sk-ulm-kar", "Ulm Kar, le premier mage mort", 5, 30, 50, "strategist", {
  rank: "colonel",
  types: SK_MAGE_TYPES,
  effects: [{ on: "spell", oncePerTurn: true, do: [{ kind: "summon", card: SK_MAGE }] }],
});

export const SKELETON_EXTRA_CARDS: CardDef[] = [
  GRINNING_SKULL, SK_FOOTMAN, SK_SAPPER, SK_LOOTER, SK_HALBERDIER, RIB_SHARDS, GRAVE_DIGGING, CHARNEL,
  GRAVEYARD_ACOLYTE, BATTLE_MAGE, TENACIOUS_SKELETON, CHARNEL_GUARD, SK_MARTYR, BONE_CALL, BONE_PACT, BONE_STORM, OSSUARY, MAGE_CHAPEL,
  DOR_GUL, MAL_EK, TUK_REM, VOR_ZAN, ASH_UL, GOR_TAL, ULM_KAR,
];
