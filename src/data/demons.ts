import type { CardDef, Effect, Personality } from "../core/types";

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

/** Pride: while the king is above 75 % his demons are stronger, but pride does not heal. */
export const LUCIFER = general("gen-lucifer", "Lucifer, l'étoile déchue", 7, 60, 120, "brave", [
  { on: "passive", zone: "deck", if: [{ of: { of: "ownKingPct" }, op: ">", value: 75 }], do: [{ kind: "aura", to: "allies", where: demonFilter, attack: 15 }] },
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
/** From the deck: the opponent discards a card at the start of each of your turns; on the board, each discard hurts the enemy king. */
export const KIKTH = general("gen-kikth", "Kikth, la dévoreuse de cartes", 6, 40, 90, "assassin", [
  { on: "turnStart", zone: "deck", do: [{ kind: "discard", count: 1 }] },
  { on: "enemyDiscard", do: [{ kind: "damage", to: "enemyKing", amount: 8 }] },
]);

export const DEMON_EXTRA_CARDS: CardDef[] = [LUCIFER, SATAN, BELZEBUTH, MAMMON, LEVIATHAN, BELIAL, KIKTH];
