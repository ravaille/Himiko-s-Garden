import type { Amount, CardDef, Effect, Keywords, Personality } from "../core/types";
import * as R from "./ronins";
import * as A from "./archetypes";
import * as B from "./beasts";
import * as S from "./samurai";
import { RAT_SWARM } from "./smalls";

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

// ---------------------------------------------------------------- Lucius Confu (Confucius): healing samurai
/** Koshi, the General: the weakest ally grows a little every turn, always (not only while he is in play). */
export const KOSHI = unit("gen-koshi", "Kōshi, le maître des rites", 5, 34, 90, "none", {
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
export const TEA_CEREMONY = spell("sa-tea-ceremony", "Cérémonie du thé", 1, { target: "allyUnit", do: [{ kind: "heal", to: "chosen", amount: 15 }, { kind: "heal", to: "ownKing", amount: 12 }] });

// ---------------------------------------------------------------- Hippo gras (Hippocrate): Confu's right hand, spells and tea
/** Ipokura, the General: every spell cast makes the weakest ally 4 HP bigger. */
export const IPOKURA = unit("gen-ipokura", "Maître Ipokura, le médecin du dojo", 5, 36, 95, "none", {
  rank: "general",
  effects: [{ on: "spell", do: [{ kind: "buff", to: "weakestAlly", hp: 4 }] }],
});
export const HERBALIST = unit("sa-herbalist", "Herboriste du dojo", 2, 24, 32, "faithful", {
  effects: [{ on: "spell", do: [{ kind: "heal", to: "self", amount: 4 }] }],
});
export const FIELD_NURSE = unit("sa-field-nurse", "Infirmier de campagne", 3, 24, 40, "guardian", {
  effects: [{ on: "death", do: [{ kind: "heal", to: "mostWoundedAlly", amount: 12 }] }],
});
export const HERBS = spell("sa-herbs", "Herbes médicinales", 1, { target: "allyUnit", do: [{ kind: "heal", to: "chosen", amount: 12 }, { kind: "draw", count: 1 }] });
export const OATH = spell("sa-oath", "Serment du médecin", 2, { do: [{ kind: "heal", to: "allies", amount: 6 }] });

// ---------------------------------------------------------------- Lyn Cena (Ibn Sina + John Cena): Confu's student, aggressive, no General
export const JOHN_RED = unit("sa-john-red", "John, le rouge", 5, 26, 40, "brave", {
  rank: "colonel",
  kw: { bushido: true },
  effects: [{ on: "passive", do: [{ kind: "aura", to: "adjacent", where: { type: "samurai" }, attack: 5 }] }],
});
export const TURBULENT = unit("sa-turbulent", "Élève turbulent", 2, 16, 14, "brave", { kw: { haste: true } });
export const BAMBOO = spell("sa-bamboo", "Coup de bambou", 2, { target: "enemyUnit", do: [{ kind: "damage", to: "chosen", amount: 12 }] });

// ---------------------------------------------------------------- Full Crate (Socrates): Ronins that wear the enemy's attack down
const RO = ["ronin"];
const ronin = (id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, extra: Partial<CardDef> & { kw?: Keywords } = {}): CardDef => {
  const { kw, ...rest } = extra;
  return { id, name, cost, attack, hp, personality, race: "human", types: RO, ...(kw ? { keywords: kw } : {}), ...rest };
};
const isolated = (atk: number): Effect => ({ on: "passive", if: [{ of: { of: "adjacentUnits" }, op: "==", value: 0 }], do: [{ kind: "aura", to: "self", attack: atk }] });
const roSpell = (id: string, name: string, cost: number, spec: CardDef["spell"]): CardDef => ({ id, name, cost, attack: 0, hp: 0, personality: "none", kind: "spell", types: RO, spell: spec });

/** Sakura, the General (the gadfly): whenever one of her ronins is hurt, whoever hit it loses 4 attack for good. */
export const SAKURA = ronin("gen-sakura", "Sakura, sage illustre", 5, 40, 105, "defensive", {
  rank: "general",
  effects: [{ on: "allyDamaged", subject: { type: "ronin" }, do: [{ kind: "buff", to: "source", attack: -4 }] }],
});
/** Xianthon (colonel): while he is in play, whoever hurts any of his allies takes 10 damage ("cold water"). */
export const XIANTHON = ronin("ro-xianthon", "Xianthon, l'époux impitoyable", 4, 36, 66, "vengeful", {
  rank: "colonel",
  effects: [{ on: "allyDamaged", do: [{ kind: "damage", to: "source", amount: 10 }] }],
});
/** The sophist steals 2 attack from every card he hurts (twice per attack). */
export const SOPHIST = ronin("ro-sophist", "Sophiste rusé", 3, 28, 34, "brave", {
  kw: { multihit: 2 },
  effects: [isolated(6), { on: "hit", do: [{ kind: "buff", to: "damaged", attack: -2 }, { kind: "buff", to: "self", attack: 2 }] }],
});
export const QUESTIONER = ronin("ro-questioner", "Le questionneur", 2, 22, 26, "defensive", {
  effects: [isolated(6), { on: "attacked", do: [{ kind: "buff", to: "source", attack: -4 }] }],
});
export const REFUTATION = roSpell("ro-refutation", "Réfutation", 2, { do: [{ kind: "buff", to: "enemies", attack: -5 }] });
export const SERENE_CONDEMNED = roSpell("ro-condemned", "Le condamné serein", 2, { do: [{ kind: "buff", to: "allies", where: { type: "ronin" }, attack: 5 }] });
export const AGORA: CardDef = {
  id: "ro-agora", name: "L'Agora", cost: 2, attack: 0, hp: 15, personality: "none", kind: "building", types: RO,
  effects: [{ on: "turnStart", do: [{ kind: "buff", to: "strongestEnemy", attack: -3 }] }],
};

// ---------------------------------------------------------------- Xeno Alphonse (Xenophon): Full Crate's right hand, ronins that finish off
/** Kusenofon, the General: his ronins finish off any card they can kill; otherwise they target as usual. */
export const KUSENOFON = ronin("gen-kusenofon", "Kusenofon, le stratège des Dix-Mille", 5, 30, 95, "none", {
  rank: "general",
  effects: [{ on: "passive", do: [{ kind: "grantFinisher", to: "allies", where: { type: "ronin" } }, { kind: "grantKeyword", to: "allies", where: { type: "ronin" }, keyword: "piercing" }] }],
});
export const MERCENARY = ronin("ro-mercenary", "Mercenaire des Dix-Mille", 3, 26, 22, "brave", { kw: { bushido: true }, effects: [isolated(8)] });
export const HOPLITE = ronin("ro-hoplite", "Hoplite de l'Anabase", 2, 18, 20, "brave", {
  effects: [isolated(8), { on: "kill", do: [{ kind: "buff", to: "self", hp: 3 }] }],
});
export const MARCH = roSpell("ro-march", "Marche vers la mer", 2, {
  target: "allyUnit",
  filter: { type: "ronin" },
  do: [{ kind: "buff", to: "chosen", attack: 8 }, { kind: "extraAttack" }],
});

// ---------------------------------------------------------------- Alpha Bee (Alcibiades): Full Crate's student, aggressive, no General
export const ALCIBIADES = ronin("ro-alcibiades", "Alcibiade, le transfuge", 5, 24, 28, "brave", {
  rank: "colonel",
  kw: { haste: true },
  effects: [{ on: "kill", do: [{ kind: "buff", to: "self", attack: 5 }] }],
});
export const FIERY_DISCIPLE = ronin("ro-fiery-disciple", "Disciple fougueux", 2, 10, 8, "brave", { kw: { haste: true }, effects: [isolated(6)] });
export const SPEECH = roSpell("ro-speech", "Discours enflammé", 2, { do: [{ kind: "buff", to: "allies", where: { type: "ronin" }, attack: 2 }] });


// ------------------------------------------------------------------ Pluto: the wolf pack (Beasts)
const PR = ["beast", "predator"];
const SM = ["beast", "small"];
const HE = ["beast", "herbivore"];
const WO = ["beast", "predator"];
const MO = ["beast", "small"];
const wolfPack = { type: "predator" };
const mousePack = { type: "small" };
const beastUnit = (id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, types: string[], extra: Partial<CardDef> & { kw?: Keywords } = {}): CardDef =>
  unit(id, name, cost, attack, hp, personality, { race: "beast", types, ...extra });
const perWolf = (n: number, others = false): Amount => ({ per: n, of: { of: "allyUnits", filter: wolfPack, others } });
const perMouse = (n: number, others = false): Amount => ({ per: n, of: { of: "allyUnits", filter: mousePack, others } });

export const GRONUS = beastUnit("gen-gronus", "Gronus, l'alpha de la caverne", 5, 44, 120, "brave", WO, {
  rank: "general",
  effects: [{ on: "passive", do: [{ kind: "aura", to: "allies", where: wolfPack, attack: perWolf(3) }] }],
});
export const WOLF_SHADOW = beastUnit("be-wolf-shadow", "Ombre de loup", 1, 9, 9, "brave", WO, {
  effects: [{ on: "passive", do: [{ kind: "aura", to: "self", attack: perWolf(5, true) }] }],
});
export const CAVE_HOWLER = beastUnit("be-cave-howler", "Hurleur des cavernes", 3, 20, 26, "brave", WO, {
  rank: "lieutenant",
  effects: [
    { on: "play", do: [{ kind: "buff", to: "allies", where: wolfPack, attack: 5 }] },
    { on: "allyPlay", subject: wolfPack, do: [{ kind: "buff", to: "allies", where: wolfPack, attack: 5 }] },
  ],
});
const spellOf = (id: string, name: string, cost: number, types: string[], spec: CardDef["spell"]): CardDef => ({ id, name, cost, attack: 0, hp: 0, personality: "none", kind: "spell", types, spell: spec });
export const CAVE_WOLF = beastUnit("be-cave-wolf", "Loup des cavernes", 2, 10, 8, "brave", WO, {
  effects: [{ on: "play", do: [{ kind: "summon", card: B.PUP_TOKEN }] }],
});
// Draw engine for a deck of cheap beasts: each wolf calls a bigger one into the hand.
export const SCOUT_PUP = beastUnit("be-scout-pup", "Louveteau éclaireur", 1, 5, 4, "brave", WO, {
  effects: [{ on: "play", do: [{ kind: "fetch", filter: { type: "predator", minCost: 2, maxCost: 2 } }] }],
});
export const TRACKER_WOLF = beastUnit("be-tracker-wolf", "Loup traqueur", 2, 7, 6, "brave", WO, {
  effects: [{ on: "play", do: [{ kind: "fetch", filter: { type: "predator", minCost: 3, maxCost: 3 } }] }],
});
export const MAMA_WOLF = beastUnit("be-mama-wolf", "Mama louve", 3, 10, 12, "brave", WO, {
  effects: [{ on: "allyPlay", subject: { type: "predator", maxCost: 1 }, do: [{ kind: "draw", count: 1 }] }],
});
export const OLD_CAVE_WOLF = beastUnit("be-old-cave-wolf", "Vieux loup des cavernes", 4, 20, 30, "brave", WO, {
  rank: "colonel",
  effects: [{ on: "turnStart", every: 2, do: [{ kind: "summon", card: B.PUP_TOKEN }] }],
});
export const PACK_CALL = spellOf("be-pack-call", "Appel de la meute", 1, PR, { do: [{ kind: "summon", card: B.PUP_TOKEN }, { kind: "draw", count: 1 }] });
export const CAVE_ALLEGORY = spellOf("be-cave-allegory", "Allégorie de la caverne", 2, PR, { do: [{ kind: "buff", to: "allies", where: wolfPack, attack: perWolf(6) }] });

// Mike's right hand: a human with mouse ears whose deck is mice with poison.
export const SAURISO = beastUnit("gen-sauriso", "Sauriso, chef de meute", 5, 30, 80, "brave", MO, {
  race: "human",
  rank: "general",
  effects: [{ on: "passive", do: [{ kind: "aura", to: "allies", where: mousePack, attack: perMouse(2) }] }],
});
export const MOUSELING = beastUnit("be-mouseling", "Souriceau", 0, 5, 4, "none", MO, { token: true, kw: { poison: 2 } });
export const LAB_MOUSE = beastUnit("be-lab-mouse", "Souris de laboratoire", 1, 5, 6, "none", MO, { kw: { poison: 2 } });
export const SEWER_MOUSE = beastUnit("be-sewer-mouse", "Souris des égouts", 2, 9, 10, "brave", MO, { kw: { poison: 3 } });
export const SEWER_QUEEN = beastUnit("be-sewer-queen", "Reine des égouts", 4, 16, 30, "brave", MO, {
  rank: "colonel", kw: { poison: 4 },
  effects: [{ on: "turnStart", every: 2, do: [{ kind: "summon", card: MOUSELING }] }],
});
export const INFESTATION = spellOf("be-infestation", "Invasion de souris", 2, SM, { do: [{ kind: "summon", card: MOUSELING, count: 2 }] });
export const PLAGUE_RAT = beastUnit("be-plague-rat", "Rat pestiféré", 3, 12, 22, "brave", ["beast", "small", "rat"], { rank: "lieutenant", kw: { poison: 6 }, effects: [RAT_SWARM] });

// Xela's first appearance: fast and aggressive, with a General of her own.
export const LUPA = beastUnit("gen-lupa", "Lupa, la louve rouge", 5, 30, 75, "brave", WO, {
  rank: "general",
  effects: [{ on: "passive", do: [{ kind: "grantKeyword", to: "allies", where: { race: "beast", maxCost: 2 }, keyword: "haste" }] }],
});
export const RAGING_PUP = beastUnit("be-raging-pup", "Louveteau enragé", 1, 8, 5, "brave", WO, { kw: { haste: true } });
export const RUSH = spellOf("be-rush", "Ruée", 2, HE, { target: "allyUnit", do: [{ kind: "buff", to: "chosen", attack: 4 }, { kind: "extraAttack" }] });
export const YOUNG_FANG = beastUnit("be-young-fang", "Jeune croc", 2, 14, 9, "brave", WO);
export const RED_PUP = beastUnit("be-red-pup", "Louvette rouge", 3, 18, 14, "brave", WO, {
  rank: "colonel", kw: { haste: true },
  effects: [{ on: "kill", do: [{ kind: "buff", to: "self", attack: 5 }] }],
});


// ------------------------------------------------------------------ Gall Ill laid: the alchemist astronomer (Demons)
const DMN = ["demon"];
const demonPack = { type: "demon" };
const fullDemon = { type: "demon", fullHp: true };
const demonUnit = (id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, extra: Partial<CardDef> & { kw?: Keywords } = {}): CardDef =>
  unit(id, name, cost, attack, hp, personality, { race: "demon", types: DMN, ...extra });
const demonSpell = (id: string, name: string, cost: number, spec: CardDef["spell"]): CardDef => ({ id, name, cost, attack: 0, hp: 0, personality: "none", kind: "spell", types: DMN, spell: spec });
const fullHeal: Amount = { pct: 100, of: "targetMaxHp" };

export const HELIODOR = demonUnit("gen-heliodor", "Héliodor, l'astronome alchimiste", 5, 38, 105, "brave", {
  rank: "general",
  effects: [{ on: "passive", do: [
    { kind: "aura", to: "allies", where: fullDemon, attack: 10 },
    { kind: "aura", to: "allies", where: demonPack, hp: 5 },
  ] }],
});
export const APPRENTICE_ALCHEMIST = demonUnit("dm-apprentice", "Apprenti alchimiste", 1, 8, 9, "brave", { effects: [{ on: "death", do: [{ kind: "draw", count: 1 }] }] });
export const HOMUNCULUS = demonUnit("dm-homunculus", "Homoncule", 2, 10, 10, "brave", { effects: [{ on: "death", do: [{ kind: "summon", card: A.DM_IMP, count: 2 }] }] });
export const LAST_BREATH = demonUnit("dm-last-breath", "Alchimiste du dernier souffle", 3, 16, 22, "brave", {
  rank: "lieutenant",
  effects: [{ on: "death", do: [{ kind: "heal", to: "ownGeneral", amount: fullHeal }, { kind: "heal", to: "allies", amount: 10 }] }],
});
export const GREAT_WORK = demonUnit("dm-great-work", "Le Grand Œuvre", 4, 28, 40, "brave", {
  rank: "colonel",
  effects: [{ on: "turnStart", do: [{ kind: "buff", to: "fullHpAlly", where: demonPack, attack: 6, hp: 6 }] }],
});
export const ATHANOR = {
  id: "dm-athanor", name: "Four d'athanor", cost: 1, attack: 0, hp: 12, personality: "none", kind: "building", types: DMN,
  effects: [{ on: "turnStart", do: [{ kind: "buff", to: "fullHpAlly", where: demonPack, attack: 5 }] }],
} as CardDef;
export const MERCURY_STONE = demonSpell("dm-mercury", "Pierre de mercure", 2, {
  target: "allyUnit",
  do: [{ kind: "buff", to: "chosen", hp: 20 }, { kind: "heal", to: "chosen", amount: fullHeal }, { kind: "draw", count: 1 }],
});
export const SULPHUR_BATH = demonSpell("dm-sulphur-bath", "Bain de soufre", 2, { do: [{ kind: "heal", to: "allies", amount: 15 }] });

// Levia, Gall's right hand: whenever a demon is healed, a little imp shows up.
export const ABYSSIA = demonUnit("gen-abyssia", "Abyssia, la marée d'ombre", 5, 22, 60, "brave", {
  rank: "general",
  effects: [{ on: "allyHealed", subject: demonPack, oncePerTurn: true, do: [{ kind: "summon", card: A.DM_IMP }] }],
});

// Lili, the weakest student: healing and death effects, nothing sharp.
export const LILI_NURSE = demonUnit("dm-lili-nurse", "Infirmière des ombres", 4, 12, 24, "brave", {
  rank: "colonel",
  effects: [{ on: "turnStart", do: [{ kind: "heal", to: "mostWoundedAlly", amount: 5 }] }],
});
export const VOLATILE_VIAL = demonUnit("dm-vial", "Fiole instable", 1, 8, 8, "brave", {
  effects: [{ on: "death", do: [{ kind: "damage", to: "randomEnemyAny", amount: 8 }, { kind: "heal", to: "ownKing", amount: 6 }] }],
});


// ------------------------------------------------------------------ Henri tôtes: the thrower (Ninjas)
const NI = ["ninja"];
const ninja = (id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, extra: Partial<CardDef> & { kw?: Keywords } = {}): CardDef =>
  unit(id, name, cost, attack, hp, personality, { types: NI, ...extra });
const throwCard = (id: string, name: string, cost: number, spec: CardDef["spell"]): CardDef => ({ id, name, cost, attack: 0, hp: 0, personality: "none", kind: "spell", types: NI, spell: spec });

// Thrown weapons: cheap spells aimed at a target of the player's choice (enemy card, building or the King).
export const SHURIKEN = throwCard("ni-shuriken", "Shuriken", 0, { target: "enemyAny", do: [{ kind: "damage", to: "chosen", amount: 7 }] });
export const KUNAI = throwCard("ni-kunai", "Kunai", 1, { target: "enemyAny", do: [{ kind: "damage", to: "chosen", amount: 15 }] });
export const SHURIKEN_VOLLEY = throwCard("ni-shuriken-volley", "Volée de shurikens", 2, { do: [{ kind: "damage", to: "enemies", amount: 10 }] });
export const KUNAI_RAIN = throwCard("ni-kunai-rain", "Pluie de kunaïs", 3, { target: "enemyAny", do: [{ kind: "damage", to: "chosen", amount: 40 }] });

export const STAGIRITE = ninja("gen-stagirite", "Stagirite, le maître du lancé", 5, 38, 100, "none", {
  rank: "general",
  effects: [
    // From potential to act: every ninja grows each turn while it lives.
    { on: "turnStart", do: [{ kind: "buff", to: "allies", where: { type: "ninja" }, attack: 2 }] },
    // Master of throwing: every spell thrown chips the enemy King.
    { on: "spell", do: [{ kind: "damage", to: "enemyKing", amount: 3 }] },
  ],
});
export const NINJA_APPRENTICE = ninja("ni-apprentice", "Ninja apprenti", 1, 8, 6, "brave", { kw: { haste: true }, effects: [{ on: "play", do: [{ kind: "createInHand", card: SHURIKEN }] }] });
export const SHADOW_THROWER = ninja("ni-thrower", "Lanceur de l'ombre", 2, 13, 14, "none", { effects: [{ on: "play", do: [{ kind: "createInHand", card: KUNAI }] }] });
export const INFILTRATOR = ninja("ni-infiltrator", "Infiltré", 2, 14, 12, "brave", { kw: { haste: true }, effects: [{ on: "play", do: [{ kind: "damage", to: "enemyKing", amount: 5 }] }] });
export const GENIN = ninja("ni-genin", "Genin fébrile", 1, 9, 6, "brave", { kw: { haste: true } });
export const VENOM_KUNOICHI = ninja("ni-venom-kunoichi", "Kunoichi empoisonneuse", 2, 14, 14, "brave", { kw: { poison: 2 } });
export const SMOKE_BOMBER = ninja("ni-smoke-bomber", "Artificier de fumée", 3, 16, 20, "none", { effects: [{ on: "play", do: [{ kind: "damage", to: "facing", amount: 20 }] }] });
export const KUNAI_MASTER = ninja("ni-kunai-master", "Maître du kunaï", 3, 18, 22, "none", {
  rank: "lieutenant",
  effects: [{ on: "turnStart", every: 2, do: [{ kind: "createInHand", card: KUNAI }] }],
});
export const SHADOW_ASSASSIN = ninja("ni-shadow-assassin", "Assassin tapi dans l'ombre", 4, 14, 30, "brave", {
  rank: "colonel",
  effects: [
    { on: "turnStart", do: [{ kind: "buff", to: "self", attack: 3 }] },
    { on: "attacked", oncePerTurn: true, do: [{ kind: "evade" }] },
  ],
});

// Theo raste, Henri's right hand: the same throws, one chip on the King per spell.
export const SHINOBU = ninja("gen-shinobu", "Shinobu, le lanceur discret", 5, 32, 90, "none", {
  rank: "general",
  effects: [{ on: "spell", do: [{ kind: "damage", to: "enemyKing", amount: 5 }] }],
});
// Alex mandre, the student: apprentices and a hasty cadet.
export const IMPATIENT_CADET = ninja("ni-cadet", "Cadet impatient", 3, 16, 12, "brave", {
  rank: "colonel", kw: { haste: true },
  effects: [{ on: "play", do: [{ kind: "createInHand", card: SHURIKEN }, { kind: "createInHand", card: SHURIKEN }] }],
});

export const CHAMPION_CARDS: CardDef[] = [
  KOSHI, YAN_HUI, ZENGZI, MENCIUS, NOVICE, OLD_MASTER, APOTHECARY, TEAHOUSE, ANALECTS, TEA_CEREMONY,
  IPOKURA, HERBALIST, FIELD_NURSE, HERBS, OATH,
  JOHN_RED, TURBULENT, BAMBOO,
  SAKURA, XIANTHON, SOPHIST, QUESTIONER, REFUTATION, SERENE_CONDEMNED, AGORA,
  KUSENOFON, MERCENARY, HOPLITE, MARCH, ALCIBIADES, FIERY_DISCIPLE, SPEECH,
  GRONUS, WOLF_SHADOW, CAVE_HOWLER, CAVE_ALLEGORY, CAVE_WOLF, OLD_CAVE_WOLF, PACK_CALL, SCOUT_PUP, TRACKER_WOLF, MAMA_WOLF,
  SAURISO, LAB_MOUSE, SEWER_MOUSE, PLAGUE_RAT, MOUSELING, SEWER_QUEEN, INFESTATION,
  LUPA, YOUNG_FANG, RED_PUP, RAGING_PUP, RUSH,
  HELIODOR, APPRENTICE_ALCHEMIST, HOMUNCULUS, LAST_BREATH, GREAT_WORK, ATHANOR, MERCURY_STONE, SULPHUR_BATH, ABYSSIA, LILI_NURSE, VOLATILE_VIAL,
  SHURIKEN, KUNAI, SHURIKEN_VOLLEY, KUNAI_RAIN, STAGIRITE, NINJA_APPRENTICE, SHADOW_THROWER, INFILTRATOR, GENIN, VENOM_KUNOICHI, SMOKE_BOMBER, KUNAI_MASTER, SHADOW_ASSASSIN, SHINOBU, IMPATIENT_CADET,
];

const ofId = (list: CardDef[], ...ids: string[]): CardDef[] => ids.map((id) => list.find((c) => c.id === id)!);
const copies = (n: number, ...cards: CardDef[]): CardDef[] => cards.flatMap((c) => Array<CardDef>(n).fill(c));

/** Lucius Confu: Koshi, the healing samurai. The base cards come from Tomoe's starter deck. */
export const CONFU_DECK: CardDef[] = [
  KOSHI,
  ...copies(2, YAN_HUI, ZENGZI, MENCIUS),
  ...copies(3, NOVICE, OLD_MASTER, APOTHECARY, TEAHOUSE, TEA_CEREMONY),
  ...copies(2, ANALECTS),
  ...copies(3, S.ASHIGARU, S.CLAN_GUARD, S.SOHEI, S.HORSEMAN),
  ...copies(2, S.STANDARD_BEARER, S.RONIN_ERRANT),
];

/** Hippo gras, Confu's right hand: spells and tea, weaker than his master. */
export const HIPPO_DECK: CardDef[] = [
  IPOKURA,
  ...copies(3, HERBALIST, FIELD_NURSE, HERBS, OATH, TEAHOUSE, TEA_CEREMONY),
  ...copies(2, ANALECTS),
  ...copies(3, S.ASHIGARU, S.CLAN_GUARD, S.SOHEI, S.HORSEMAN, S.RONIN_ERRANT),
  ...copies(2, S.STANDARD_BEARER, S.ASHIGARU_ARCHER),
];

/** Lyn Cena, Confu's student: aggressive, built on the colonel, no General and no tea. */
export const LYN_DECK: CardDef[] = [
  ...copies(2, JOHN_RED),
  ...copies(3, TURBULENT, BAMBOO, S.ASHIGARU, S.RONIN_ERRANT, S.HORSEMAN, S.ELITE_HORSEMAN, S.ARQUEBUSIER, S.WAR_CRY, S.DOJO, S.ASHIGARU_ARCHER, S.STANDARD_BEARER),
  ...copies(3, S.CLAN_GUARD),
  ...copies(2, S.SOHEI),
];

/** Full Crate: Ronins that erode the enemy's attack. The base cards come from Himura's starter deck. */
export const CRATE_DECK: CardDef[] = [
  SAKURA,
  ...copies(2, XIANTHON),
  ...copies(3, SOPHIST, QUESTIONER, REFUTATION, AGORA, R.RN_VAGABOND, R.RN_DUELIST, R.RN_SWORDSMAN, R.RN_YOJIMBO, R.RN_BLADE, R.RN_SHADOW, R.RO_FOCUS),
  ...copies(2, SERENE_CONDEMNED, R.RN_MASTER),
];

/** Xeno Alphonse, Full Crate's right hand: ronins that finish off, weaker than his master. */
export const XENO_DECK: CardDef[] = [
  KUSENOFON,
  ...copies(3, MERCENARY, HOPLITE, MARCH, R.RN_VAGABOND, R.RN_DUELIST, R.RN_SWORDSMAN, R.RN_YOJIMBO, R.RN_BLADE, R.RN_SHADOW, R.RO_FOCUS, R.RO_DUEL),
  ...copies(2, R.RN_MASTER, R.RN_LEGEND),
  ...copies(2, R.RO_RESOLVE),
];

/** Alpha Bee, Full Crate's student: aggressive, built on Alcibiades, no General and none of the wearing-down cards. */
export const ALPHA_DECK: CardDef[] = [
  ...copies(2, ALCIBIADES),
  ...copies(3, FIERY_DISCIPLE, SPEECH, R.RN_VAGABOND, R.RN_DUELIST, R.RN_SWORDSMAN, R.RN_YOJIMBO, R.RN_BLADE, R.RN_SHADOW, R.RO_FOCUS, R.RO_DUEL, R.RO_RESOLVE),
  ...copies(2, R.RN_MASTER),
  ...copies(3, R.RO_TEMPLE),
];

/** Pluto: Gronus and the wolf pack. The base cards come from the Beast starter deck. */
export const PLUTO_DECK: CardDef[] = [
  GRONUS,
  ...copies(2, CAVE_HOWLER, CAVE_ALLEGORY, OLD_CAVE_WOLF),
  ...copies(3, WOLF_SHADOW, CAVE_WOLF, B.PUP, B.GREY_WOLF, B.SHE_WOLF, B.HOWL, B.LITTER, B.TIGER, B.HYENA),
  ...copies(2, SCOUT_PUP, TRACKER_WOLF, MAMA_WOLF),
];

/** Mike, Pluto's right hand: Sauriso and the poisonous mice, weaker than his master. */
export const MIKE_DECK: CardDef[] = [
  SAURISO,
  ...copies(2, PLAGUE_RAT),
  ...copies(2, SEWER_QUEEN),
  ...copies(3, LAB_MOUSE, SEWER_MOUSE, INFESTATION, B.PUP, B.GREY_WOLF, B.SHE_WOLF, B.JACKAL, B.PANTHER, B.PACK_LEADER, B.HOWL, B.LITTER),
  ...copies(2, B.HYENA),
];

/** Xela (Pluto's student, the rival's first appearance): fast beasts, the only student with a General. */
export const XELA_DECK: CardDef[] = [
  LUPA,
  ...copies(2, RED_PUP),
  ...copies(3, YOUNG_FANG, B.PUP, B.JACKAL, B.HYENA, B.GREY_WOLF, B.PANTHER, B.TIGER, B.BEAR, B.HOWL, B.LITTER),
  ...copies(3, RUSH, RAGING_PUP),
  ...copies(1, B.SHE_WOLF),
];

/** Gall Ill laid: Heliodor and the demons that like full HP. The base cards come from Sylfur's starter deck. */
export const GALL_DECK: CardDef[] = [
  HELIODOR,
  ...copies(2, GREAT_WORK, LAST_BREATH, MERCURY_STONE),
  ...copies(3, APPRENTICE_ALCHEMIST, HOMUNCULUS, ATHANOR, SULPHUR_BATH, A.DM_MINOR, A.DM_SPAWN, A.DM_CULTIST, A.DM_BRUTE, A.DM_SUMMONER, ...ofId(A.DEMON_BUILDINGS, "dm-altar"), ...ofId(A.DEMON_SPELLS, "dm-condemn")),
];

/** Levia, Gall's right hand: Abyssia, fewer healing cards, weaker. */
export const LEVIA_DECK: CardDef[] = [
  ABYSSIA,
  ...copies(1, LAST_BREATH),
  ...copies(3, APPRENTICE_ALCHEMIST, HOMUNCULUS, SULPHUR_BATH, A.DM_MINOR, A.DM_SPAWN, A.DM_CULTIST, A.DM_BRUTE, A.DM_SUMMONER, A.DM_SPLIT, A.DM_BUTCHER),
  ...copies(3, ...ofId(A.DEMON_BUILDINGS, "dm-altar"), ...ofId(A.DEMON_SPELLS, "dm-condemn")),
  ...copies(2, MERCURY_STONE),
];

/** Lili, Gall's student: healing and death effects, no General, deliberately one of the weakest students. */
export const LILI_DECK: CardDef[] = [
  ...copies(2, LILI_NURSE),
  ...copies(3, VOLATILE_VIAL, APPRENTICE_ALCHEMIST, SULPHUR_BATH, A.DM_MINOR, A.DM_SPAWN, A.DM_CULTIST, A.DM_BUTCHER, A.DM_SUMMONER, A.DM_SPLIT, ...ofId(A.DEMON_BUILDINGS, "dm-altar"), ...ofId(A.DEMON_SPELLS, "dm-pact")),
  ...copies(3, HOMUNCULUS),
  ...copies(2, A.DM_BRUTE),
];

/** Henri totes: Stagirite and the thrown weapons, compared with Tomoe's samurai deck. */
export const HENRI_DECK: CardDef[] = [
  STAGIRITE,
  ...copies(2, SHADOW_ASSASSIN, KUNAI_MASTER),
  ...copies(1, KUNAI_RAIN),
  ...copies(3, NINJA_APPRENTICE, SHADOW_THROWER, INFILTRATOR, GENIN, VENOM_KUNOICHI, SMOKE_BOMBER, SHURIKEN, KUNAI, S.ASHIGARU, S.CLAN_GUARD, S.SOHEI),
  ...copies(1, SHURIKEN_VOLLEY),
];

/** Theo raste, Henri's right hand: Shinobu, weaker. */
export const THEO_DECK: CardDef[] = [
  SHINOBU,
  ...copies(1, KUNAI_MASTER),
  ...copies(3, NINJA_APPRENTICE, SHADOW_THROWER, INFILTRATOR, GENIN, VENOM_KUNOICHI, SMOKE_BOMBER, SHURIKEN, KUNAI, S.ASHIGARU, S.CLAN_GUARD, S.SOHEI, S.HORSEMAN),
  ...copies(2, S.RONIN_ERRANT),
];

/** Alex mandre, Henri's student: apprentices and the Impatient cadet, no General. */
export const ALEX_DECK: CardDef[] = [
  ...copies(2, IMPATIENT_CADET),
  ...copies(3, NINJA_APPRENTICE, SHADOW_THROWER, INFILTRATOR, GENIN, VENOM_KUNOICHI, SHURIKEN, KUNAI, S.ASHIGARU, S.CLAN_GUARD, S.SOHEI, S.HORSEMAN, S.RONIN_ERRANT),
  ...copies(2, S.STANDARD_BEARER),
];
