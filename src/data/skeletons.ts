import type { CardDef, Effect, Keywords, Personality } from "../core/types";
import { BONE_TOWER, SK_GUARDIAN, SK_MAGE, SK_WARRIOR } from "./archetypes";

/**
 * Skeleton cards added after Xol Tol Ok's starter (docs/design/gameplay/35-squelettes-plan.md): in the collection, in no deck yet.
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

// ------------------------------------------------------------------ lot 2: tier B
export const RECALL_OF_THE_DEAD = spell("sk-recall", "Rappel des morts", 3, { do: [{ kind: "reviveFromGraveyard", filter: skeletonFilter, count: 2 }] });
/** The "4 energy: a Mage, draw 2, the Mages gain Lifesteal this turn" card of doc 16. */
export const BANQUET_OF_THE_DEAD = spell("sk-banquet", "Banquet des morts", 4, {
  do: [{ kind: "summon", card: SK_MAGE }, { kind: "draw", count: 2 }, { kind: "grantLifestealTurn", to: "allies", where: { type: "mage" } }],
});
export const BONE_WHIRLWIND = spell("sk-whirlwind", "Tourbillon d'os", 4, { do: [{ kind: "damage", to: "enemies", amount: 20 }, { kind: "draw", count: 1 }] });
export const BONE_ALTAR = building("sk-altar", "Autel d'os", 2, 25, [{ on: "allyDeath", subject: skeletonFilter, do: [{ kind: "damage", to: "randomEnemyAny", amount: 10 }] }]);
export const BONE_KNIGHT = skel("sk-bone-knight", "Chevalier d'os", 4, 36, 44, "brave", { kw: { revive: 1 } });
export const GRAVE_RIDER = skel("sk-grave-rider", "Cavalier de la tombe", 3, 30, 35, "brave", { kw: { haste: true } });
export const NOVICE_NECROMANCER = skel("sk-novice-necromancer", "Nécromancien novice", 2, 16, 24, "strategist", {
  types: SK_MAGE_TYPES,
  effects: [{ on: "play", do: [{ kind: "reviveFromGraveyard", filter: { ...skeletonFilter, maxCost: 2 } }] }],
});
/** General: every card its owner draws calls a Squelette guerrier (draw effects become a swarm engine). */
export const ROK_ZUL = skel("gen-rok-zul", "Rok Zul, le roi des os", 5, 30, 85, "strategist", {
  rank: "general",
  effects: [{ on: "draw", do: [{ kind: "summon", card: SK_WARRIOR }] }],
});
export const SIL_NOR = skel("sk-sil-nor", "Sil Nor, l'élève de Xol", 2, 18, 26, "strategist", {
  rank: "lieutenant",
  effects: [{ on: "spell", do: [{ kind: "buff", to: "allies", where: { type: "mage" }, attack: 3 }] }],
});
export const MOR_KAI = skel("sk-mor-kai", "Mor Kai, le chevalier déchu", 3, 10, 10, "brave", {
  rank: "lieutenant",
  kw: { revive: 3 },
  effects: [{ on: "death", do: [{ kind: "draw", count: 1 }] }],
});
export const HEK_DOR = skel("sk-hek-dor", "Hek Dor, le maçon d'os", 2, 20, 28, "defensive", {
  rank: "lieutenant",
  effects: [{ on: "play", do: [{ kind: "createInHand", card: BONE_TOWER }, { kind: "createInHand", card: BONE_TOWER }] }],
});
export const IXA_MOR = skel("sk-ixa-mor", "Ixa Mor, la reine des liches", 5, 28, 60, "strategist", {
  rank: "colonel",
  types: SK_MAGE_TYPES,
  effects: [{ on: "spell", oncePerTurn: true, do: [{ kind: "reviveFromGraveyard", filter: skeletonFilter }] }],
});
export const DAK_MOL = skel("sk-dak-mol", "Dak Mol, le maître des cryptes", 4, 24, 58, "defensive", {
  rank: "colonel",
  effects: [{ on: "passive", do: [{ kind: "aura", to: "allies", where: skeletonFilter, hp: { per: 10, of: { of: "allyBuildings" } } }] }],
});
export const VEL_TUR = skel("sk-vel-tur", "Vel Tur, la faucheuse", 4, 30, 48, "vengeful", {
  rank: "colonel",
  effects: [{ on: "enemyDeath", oncePerTurn: true, do: [{ kind: "summon", card: SK_WARRIOR }] }],
});

// ------------------------------------------------------------------ lot 3: tier A (and Mara Ul in S)
export const BONE_GRIMOIRE = building("sk-grimoire", "Grimoire des os", 3, 30, [{ on: "spell", oncePerTurn: true, do: [{ kind: "draw", count: 1 }] }]);
export const SKELETON_TIDE = spell("sk-tide", "Marée de squelettes", 5, { do: [{ kind: "summon", card: SK_WARRIOR, count: 4 }, { kind: "draw", count: 2 }] });
export const MASS_NECROMANCY = spell("sk-mass-necromancy", "Nécromancie de masse", 5, { do: [{ kind: "reviveFromGraveyard", filter: skeletonFilter, count: 4 }] });
export const GASHADOKURO = skel("sk-gashadokuro", "Gashadokuro, le géant des os", 6, 50, 100, "brave", {
  kw: { piercing: true },
  effects: [{ on: "allyDeath", subject: skeletonFilter, do: [{ kind: "buff", to: "self", attack: 10, hp: 10 }] }],
});
export const BONE_COPYIST = skel("sk-copyist", "Copiste des os", 2, 20, 24, "faithful", { effects: [{ on: "draw", do: [{ kind: "buff", to: "self", attack: 3, hp: 3 }] }] });
export const IZANAMI = skel("gen-izanami", "Izanami, la reine du Yomi", 6, 40, 100, "defensive", {
  rank: "general",
  effects: [{ on: "turnStart", do: [{ kind: "reviveFromGraveyard", filter: skeletonFilter }] }],
});
export const ONO_KUR = skel("sk-ono-kur", "Ono Kur, le bibliothécaire", 3, 30, 34, "strategist", {
  rank: "lieutenant",
  effects: [{ on: "draw", do: [{ kind: "damage", to: "randomEnemyAny", amount: 5 }] }],
});
/** General: from the deck, every skeleton that costs 2 or less has Haste. */
export const ZHEN_KOR = skel("gen-zhen-kor", "Zhen Kor, le grand stratège", 5, 30, 85, "strategist", {
  rank: "general",
  effects: [{ on: "passive", zone: "deck", do: [{ kind: "grantKeyword", to: "allies", where: { ...skeletonFilter, maxCost: 2 }, keyword: "haste" }] }],
});
/** Rank S (Romain: "very strong"): the "when you cast a spell" effects of her mages happen twice. */
export const MARA_UL = skel("sk-mara-ul", "Mara Ul, la mère des mages", 5, 30, 60, "strategist", {
  rank: "colonel",
  types: SK_MAGE_TYPES,
  effects: [{ on: "passive", do: [{ kind: "echo", on: "spell", where: { type: "mage" } }] }],
});

// ------------------------------------------------------------------ lot 4: tier S (and two A officers)
/** General S, also a Demon card: from the deck, every skeleton or demon of its owner sends 10 damage at a random enemy and draws a card when it dies. */
export const ENMA = skel("gen-enma", "Enma, le juge des squelettes", 6, 45, 110, "defensive", {
  rank: "general",
  effects: [
    {
      on: "passive",
      zone: "deck",
      do: [{ kind: "grantEffect", where: { types: ["skeleton", "demon"] }, effect: { on: "death", do: [{ kind: "damage", to: "randomEnemyAny", amount: 10 }, { kind: "draw", count: 1 }] } }],
    },
  ],
});
export const ENMA_CALL = spell("sk-enma-call", "L'appel d'Enma", 6, {
  do: [{ kind: "reviveFromGraveyard", filter: skeletonFilter, count: 7 }, { kind: "buff", to: "allies", where: skeletonFilter, attack: 10, hp: 10 }],
});
export const RESTLESS_SKELETON = skel("sk-restless", "Squelette sans repos", 2, 32, 32, "brave", { kw: { revive: 3 } });
export const BONE_CATHEDRAL = building("sk-cathedral", "Cathédrale d'os", 4, 35, [{ on: "turnStart", do: [{ kind: "summon", card: SK_MAGE }, { kind: "draw", count: 1 }] }]);
export const GUI_ROK = skel("sk-gui-rok", "Gui Rok, le chasseur d'âmes", 2, 28, 26, "vengeful", { rank: "lieutenant", effects: [{ on: "enemyDeath", do: [{ kind: "draw", count: 1 }] }] });
export const HOL_ZAN = skel("sk-hol-zan", "Hol Zan, l'oracle des tombes", 4, 28, 54, "defensive", { rank: "colonel", effects: [{ on: "draw", do: [{ kind: "heal", to: "ownKing", amount: 5 }] }] });

export const SKELETON_EXTRA_CARDS: CardDef[] = [
  GRINNING_SKULL, SK_FOOTMAN, SK_SAPPER, SK_LOOTER, SK_HALBERDIER, RIB_SHARDS, GRAVE_DIGGING, CHARNEL,
  GRAVEYARD_ACOLYTE, BATTLE_MAGE, TENACIOUS_SKELETON, CHARNEL_GUARD, SK_MARTYR, BONE_CALL, BONE_PACT, BONE_STORM, OSSUARY, MAGE_CHAPEL,
  DOR_GUL, MAL_EK, TUK_REM, VOR_ZAN, ASH_UL, GOR_TAL, ULM_KAR,
  RECALL_OF_THE_DEAD, BANQUET_OF_THE_DEAD, BONE_WHIRLWIND, BONE_ALTAR, BONE_KNIGHT, GRAVE_RIDER, NOVICE_NECROMANCER,
  ROK_ZUL, SIL_NOR, MOR_KAI, HEK_DOR, IXA_MOR, DAK_MOL, VEL_TUR,
  BONE_GRIMOIRE, SKELETON_TIDE, MASS_NECROMANCY, GASHADOKURO, BONE_COPYIST, IZANAMI, ONO_KUR, ZHEN_KOR, MARA_UL,
  ENMA, ENMA_CALL, RESTLESS_SKELETON, BONE_CATHEDRAL, GUI_ROK, HOL_ZAN,
];
