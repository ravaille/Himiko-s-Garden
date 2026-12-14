import type { CardDef, Effect, Personality } from "../core/types";
import { DM_IMP } from "./archetypes";

/**
 * Demon cards added after Sylfur's starter (docs/design/gameplay/36-demons-plan.md): in the collection, in no deck yet.
 * The seven-sin Generals are end-game cards (tiers A and S): each effect refers to its sin.
 */

const DM = ["demon"];
const demonFilter = { type: "demon" } as const;

function demon(id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, extra: Partial<CardDef> = {}): CardDef {
  return { id, name, cost, attack, hp, personality, race: "demon", types: DM, ...extra };
}
const general = (id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, effects: Effect[]): CardDef =>
  demon(id, name, cost, attack, hp, personality, { rank: "general", effects });

// ------------------------------------------------------------------ the seven sins (pride, wrath, gluttony, greed, envy, sloth; lust = Asmodée, already in the collection)

/** Pride: while the king is above 75 % his demons are stronger (+15 ATK, +20 HP), but pride does not heal. */
export const LUCIFER = general("gen-lucifer", "Lucifer, l'étoile déchue", 7, 60, 120, "brave", [
  { on: "passive", zone: "deck", if: [{ of: { of: "ownKingPct" }, op: ">", value: 75 }], do: [{ kind: "aura", to: "allies", where: demonFilter, attack: 15, hp: 20 }] },
  { on: "passive", zone: "deck", do: [{ kind: "noKingHeal" }] },
]);
/** Wrath: every time the king is hit, the demons grow for good and Satan strikes again. */
export const SATAN = general("gen-satan", "Satan, l'incendie", 6, 60, 80, "berserk", [
  { on: "kingHit", do: [{ kind: "buff", to: "self", attack: 10 }, { kind: "buff", to: "allies", where: demonFilter, attack: 10 }, { kind: "extraAttack" }] },
]);
/** Gluttony: he eats his neighbours. */
export const BELZEBUTH = general("gen-belzebuth", "Belzébuth, le seigneur des mouches", 6, 40, 90, "brave", [{ on: "turnStart", do: [{ kind: "devour" }] }]);
/** Greed: every demon that dies pays him one energy. */
export const MAMMON = general("gen-mammon", "Mammon, le trésorier", 5, 30, 90, "strategist", [
  { on: "allyDeath", subject: demonFilter, do: [{ kind: "energy", amount: 1 }] },
]);
/** Envy: every enemy death makes him stronger. */
export const LEVIATHAN = general("gen-leviathan", "Léviathan, le serpent jaloux", 6, 40, 100, "vengeful", [
  { on: "enemyDeath", do: [{ kind: "buff", to: "self", attack: 8, hp: 8 }] },
]);
/** Sloth: he saps the will of every enemy card, turn after turn. */
export const BELIAL = general("gen-belial", "Bélial, le dormeur", 5, 25, 110, "passive", [
  { on: "turnStart", do: [{ kind: "scaleAttack", to: "enemies", pct: -20 }] },
]);

// ------------------------------------------------------------------ the discard line (Romain: the opponent must discard every turn)
/** On the board: the opponent discards a card at the start of each of your turns. From the deck: each discard of the opponent hurts their king. */
export const KIKTH = general("gen-kikth", "Kikth, la dévoreuse de cartes", 6, 40, 90, "assassin", [
  { on: "turnStart", do: [{ kind: "discard", count: 1 }] },
  { on: "enemyDiscard", zone: "deck", do: [{ kind: "damage", to: "enemyKing", amount: 8 }] },
]);

// ------------------------------------------------------------------ lot C (docs/design/gameplay/36-demons-plan.md §7): discard, death and sacrifice, draw
const spell = (id: string, name: string, cost: number, spec: CardDef["spell"]): CardDef => ({ id, name, cost, attack: 0, hp: 0, personality: "none", kind: "spell", race: "demon", types: DM, spell: spec });
const building = (id: string, name: string, cost: number, hp: number, effects: Effect[]): CardDef => ({ id, name, cost, attack: 0, hp, personality: "none", kind: "building", race: "demon", types: DM, effects });

// Discard line
export const DREAM_THIEF = demon("dm-dream-thief", "Voleur de songes", 2, 14, 12, "assassin", { effects: [{ on: "play", do: [{ kind: "discard", count: 1 }] }] });
/** Tier A (Romain: too cheap and too strong for C). */
export const PICKPOCKET = demon("dm-pickpocket", "Lutin pickpocket", 1, 12, 10, "vengeful", { effects: [{ on: "hit", oncePerTurn: true, do: [{ kind: "discard", count: 1 }] }] });
export const ARCHIVE_CERBERUS = demon("dm-cerberus", "Cerbère des archives", 3, 30, 34, "guardian", { effects: [{ on: "enemyDiscard", do: [{ kind: "buff", to: "self", attack: 5, hp: 5 }] }] });
/** Tier B: discarding a full hand is stronger than drawing. */
export const EMPTY_HAND = spell("dm-empty-hand", "Main vide", 3, { do: [{ kind: "discard", count: 2 }, { kind: "draw", count: 1 }] });
export const NIGHTMARE = spell("dm-nightmare", "Cauchemar", 2, { do: [{ kind: "discard", count: 1 }, { kind: "damage", to: "enemyKing", amount: 10 }] });
/** Tier A. */
export const ALTAR_OF_OBLIVION = building("dm-oblivion-altar", "Autel des oublis", 3, 14, [{ on: "turnStart", do: [{ kind: "discard", count: 1 }] }]);
// Death and sacrifice
export const POSSESSED = demon("dm-possessed", "Possédé", 2, 18, 16, "brave", { effects: [{ on: "death", do: [{ kind: "discard", count: 1 }, { kind: "damage", to: "enemyKing", amount: 5 }] }] });
export const GARGOYLE = demon("dm-gargoyle", "Gargouille", 3, 15, 40, "guardian", { effects: [{ on: "death", do: [{ kind: "summon", card: DM_IMP, count: 2 }] }] });
export const ASH_PACT = spell("dm-ash-pact", "Pacte de cendres", 1, { target: "allyUnit", filter: demonFilter, do: [{ kind: "destroy", to: "chosen" }, { kind: "draw", count: 2 }, { kind: "energy", amount: 1 }] });
export const BRAZIER = building("dm-brazier", "Brasero", 2, 12, [{ on: "allyDeath", subject: demonFilter, do: [{ kind: "damage", to: "enemyKing", amount: 5 }] }]);
// Energy and draw
export const SOUL_MERCHANT = demon("dm-soul-merchant", "Marchand d'âmes", 2, 14, 18, "coward", { effects: [{ on: "play", do: [{ kind: "energy", amount: 1 }] }] });
export const HELLHOUND = demon("dm-hellhound", "Chien de l'enfer", 3, 28, 20, "brave", { keywords: { haste: true, lifesteal: true } });
export const INSATIABLE_HUNGER = spell("dm-hunger", "Faim insatiable", 1, { do: [{ kind: "draw", count: 2 }, { kind: "discard", count: 1, of: "own" }] });

// Officers
export const MORGUL = demon("dm-morgul", "Morgul, le voleur de mains", 3, 26, 44, "assassin", { rank: "colonel", effects: [{ on: "enemyDiscard", do: [{ kind: "draw", count: 1 }] }] });
export const NYX = demon("dm-nyx", "Nyx, l'ombre qui murmure", 3, 26, 30, "strategist", {
  rank: "lieutenant",
  effects: [{ on: "turnStart", if: [{ of: { of: "enemyHand" }, op: ">=", value: 4 }], do: [{ kind: "discard", count: 1 }] }],
});
export const OSE = demon("dm-ose", "Ose, le trompeur", 2, 22, 20, "vengeful", { rank: "lieutenant", effects: [{ on: "sacrifice", do: [{ kind: "draw", count: 1 }] }] });
export const VASSAGO = demon("dm-vassago", "Vassago, le pilleur d'âmes", 4, 30, 50, "brave", {
  rank: "colonel",
  effects: [{ on: "allyDeath", subject: demonFilter, oncePerTurn: true, do: [{ kind: "draw", count: 1 }] }],
});
/** Her presence doubles every "when the opponent discards" effect of the demons (a discard counts twice). */
export const GAAP = demon("dm-gaap", "Gaap, le seigneur des vœux", 4, 32, 46, "defensive", {
  rank: "colonel",
  effects: [{ on: "play", do: [{ kind: "discard", count: 2 }] }, { on: "passive", do: [{ kind: "echo", on: "enemyDiscard", where: demonFilter }] }],
});
export const FURFUR = demon("dm-furfur", "Furfur, le collecteur", 4, 28, 52, "guardian", { rank: "colonel", effects: [{ on: "enemyDiscard", do: [{ kind: "energy", amount: 1 }] }] });

// ------------------------------------------------------------------ lot B (docs/design/gameplay/36-demons-plan.md §8): death, sacrifice, graveyard
export const PYRE_OF_THE_DAMNED = building("dm-pyre", "Bûcher des damnés", 3, 16, [{ on: "sacrifice", do: [{ kind: "damage", to: "randomEnemyAny", amount: 15 }] }]);
/** Tier A at cost 4 (Romain: at cost 2 it was far too strong). The demon's death effect still happens. */
export const BLOOD_RITUAL = spell("dm-blood-ritual", "Rituel de sang", 4, {
  target: "allyUnit",
  filter: demonFilter,
  do: [{ kind: "damage", to: "enemies", amount: { pct: 100, of: "chosenAttack" } }, { kind: "destroy", to: "chosen" }],
});
export const ECHO_OF_THE_DAMNED = spell("dm-echo-damned", "Écho des damnés", 4, { do: [{ kind: "triggerDeath", to: "allies" }] });
export const LORD_OF_ASHES = demon("dm-ash-lord", "Seigneur des cendres", 4, 24, 36, "brave", {
  effects: [{ on: "death", do: [{ kind: "reviveFromGraveyard", filter: demonFilter, notSelf: true }, { kind: "damage", to: "randomEnemyAny", amount: 15 }] }],
});
/** From the deck: works wherever the card is. */
export const BAAL = general("gen-baal", "Baal, le sacrificateur", 5, 28, 70, "strategist", [
  { on: "sacrifice", zone: "deck", do: [{ kind: "summon", card: DM_IMP, count: 2 }] },
]);
/** Every demon of cost 2 or more leaves an Imp behind (Imps themselves do not, or they would never stop). */
export const ASTAROTH = general("gen-astaroth", "Astaroth, le déchu", 6, 35, 85, "brave", [
  { on: "passive", zone: "deck", do: [{ kind: "grantEffect", where: { ...demonFilter, minCost: 2 }, effect: { on: "death", do: [{ kind: "summon", card: DM_IMP }] } }] },
]);
export const MARBAS = demon("dm-marbas", "Marbas, le charognard", 5, 36, 56, "vengeful", {
  rank: "colonel",
  effects: [{ on: "death", do: [{ kind: "buff", to: "allies", where: demonFilter, attack: 10, hp: 10 }] }],
});
export const RONOVE = demon("dm-ronove", "Ronove, le fossoyeur", 4, 28, 52, "defensive", {
  rank: "colonel",
  effects: [{ on: "turnStart", do: [{ kind: "reviveFromGraveyard", filter: { ...demonFilter, maxCost: 3 } }] }],
});
/** +2/+2 for every card its owner has sacrificed so far, whenever he comes in (so it "works from the deck": sacrifices made while he waited count). */
export const ZEPAR = demon("dm-zepar", "Zepar, l'affamé", 2, 20, 20, "vengeful", {
  rank: "lieutenant",
  effects: [{ on: "passive", do: [{ kind: "aura", to: "self", attack: { per: 2, of: { of: "ownSacrifices" } }, hp: { per: 2, of: { of: "ownSacrifices" } } }] }],
});

// ------------------------------------------------------------------ lot A and S (docs/design/gameplay/36-demons-plan.md §10)
/** Tier A (Romain: no gain, no limit: each sacrifice simply makes him strike again). */
export const MOLOCH = demon("dm-moloch", "Moloch, le dévoreur", 5, 45, 60, "brave", { rank: "colonel", effects: [{ on: "sacrifice", do: [{ kind: "extraAttack" }] }] });
/** Tier A, from the deck: every spell the owner casts makes the opponent discard. */
export const DANTALION = demon("dm-dantalion", "Dantalion, le lecteur d'esprits", 2, 25, 25, "assassin", {
  rank: "lieutenant",
  effects: [{ on: "spell", zone: "deck", do: [{ kind: "discard", count: 1 }] }],
});
export const GRAND_SABBAT = spell("dm-sabbat", "Grand Sabbat", 5, {
  do: [{ kind: "reviveFromGraveyard", filter: demonFilter, count: 3 }, { kind: "buff", to: "allies", where: demonFilter, attack: 5, hp: 5 }],
});
/** Tier S: Imps (every demon of cost 1) get Haste while it stands. */
export const HELLGATE = building("dm-hellgate", "Porte des Enfers", 5, 40, [
  { on: "turnStart", do: [{ kind: "summon", card: DM_IMP, count: 2 }, { kind: "discard", count: 1 }] },
  { on: "allyDeath", subject: demonFilter, oncePerTurn: true, do: [{ kind: "damage", to: "randomEnemyAny", amount: 10 }] },
  { on: "passive", do: [{ kind: "grantKeyword", to: "allies", where: { ...demonFilter, maxCost: 1 }, keyword: "haste" }] },
]);

// ------------------------------------------------------------------ more S (Romain's picks)
/** Tier S at cost 3: the opponent throws away the whole hand and draws as many cards back (every discard effect fires for each card). */
export const BANKRUPTCY = spell("dm-bankruptcy", "Banqueroute", 3, { do: [{ kind: "discard", count: "all", redraw: true }] });
/** Tier S: only the drawing half of the first idea (Romain: too much discard already). */
export const MEPHISTO = demon("dm-mephisto", "Méphisto, le marchand de contrats", 4, 40, 70, "strategist", {
  rank: "colonel",
  effects: [{ on: "sacrifice", do: [{ kind: "draw", count: 2 }] }],
});
export const BEHEMOTH = demon("dm-behemoth", "Béhémoth, le colosse", 5, 70, 110, "brave", {
  effects: [{ on: "death", do: [{ kind: "damage", to: "enemies", amount: 30 }, { kind: "reviveFromGraveyard", filter: demonFilter, count: 2, notSelf: true }] }],
});
export const PRINCE_PACT = spell("dm-prince-pact", "Pacte du Prince", 6, {
  do: Array.from({ length: 4 }, () => ({ kind: "freePlay" as const, filter: demonFilter })),
});

// ------------------------------------------------------------------ last fillers: discard that makes the opponent draw again (to draw their deck out)
const REROLL = (n: number) => ({ kind: "discard" as const, count: n, redraw: true });
export const BROKEN_HOURGLASS = spell("dm-hourglass", "Sablier brisé", 2, { do: [REROLL(2)] });
export const FORGETTING_MERCHANT = demon("dm-forgetting-merchant", "Marchande d'oubli", 3, 22, 26, "defensive", { effects: [{ on: "play", do: [REROLL(2)] }] });
/** Romain swapped the effects of this building and the Nightmare Merchant: it hits harder, the creature is the slow one. */
export const BELL_OF_REGRET = building("dm-bell-regret", "Cloche des regrets", 2, 12, [{ on: "play", do: [REROLL(2)] }, { on: "turnStart", do: [REROLL(2)] }]);
export const NIGHTMARE_MERCHANT = demon("dm-nightmare-merchant", "Marchand de cauchemars", 4, 30, 40, "assassin", { effects: [{ on: "turnStart", do: [REROLL(1)] }] });

/** Doc 17 (tier A, Romain): Sylfur's own card; while it stands, the enemy creatures on the board have no text at all (no effects, no keywords). */
export const SYLFUR_ASCENDANT = demon("dm-sylfur-ascendant", "Sylfur ascendant", 6, 30, 60, "defensive", { effects: [{ on: "passive", do: [{ kind: "silence" }] }] });

export const DEMON_EXTRA_CARDS: CardDef[] = [
  LUCIFER, SATAN, BELZEBUTH, MAMMON, LEVIATHAN, BELIAL, KIKTH,
  DREAM_THIEF, PICKPOCKET, ARCHIVE_CERBERUS, EMPTY_HAND, NIGHTMARE, ALTAR_OF_OBLIVION, POSSESSED, GARGOYLE, ASH_PACT, BRAZIER, SOUL_MERCHANT, HELLHOUND, INSATIABLE_HUNGER,
  MORGUL, NYX, OSE, VASSAGO, GAAP, FURFUR,
  PYRE_OF_THE_DAMNED, BLOOD_RITUAL, ECHO_OF_THE_DAMNED, LORD_OF_ASHES, BAAL, ASTAROTH, MARBAS, RONOVE, ZEPAR,
  MOLOCH, DANTALION, GRAND_SABBAT, HELLGATE,
  BANKRUPTCY, MEPHISTO, BEHEMOTH, PRINCE_PACT,
  BROKEN_HOURGLASS, FORGETTING_MERCHANT, BELL_OF_REGRET, NIGHTMARE_MERCHANT,
  SYLFUR_ASCENDANT,
];
