import type { CardDef, Effect, Personality } from "../core/types";
import { DM_IMP } from "./archetypes";

/**
 * Demon cards added after Sylfur's starter (docs/design/36-demons-plan.md): in the collection, in no deck yet.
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

// ------------------------------------------------------------------ lot C (docs/design/36-demons-plan.md §7): discard, death and sacrifice, draw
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

export const DEMON_EXTRA_CARDS: CardDef[] = [
  LUCIFER, SATAN, BELZEBUTH, MAMMON, LEVIATHAN, BELIAL, KIKTH,
  DREAM_THIEF, PICKPOCKET, ARCHIVE_CERBERUS, EMPTY_HAND, NIGHTMARE, ALTAR_OF_OBLIVION, POSSESSED, GARGOYLE, ASH_PACT, BRAZIER, SOUL_MERCHANT, HELLHOUND, INSATIABLE_HUNGER,
  MORGUL, NYX, OSE, VASSAGO, GAAP, FURFUR,
];
