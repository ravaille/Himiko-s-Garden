import type { CardDef, Effect, Keywords, Personality } from "../core/types";

/**
 * Beast archetype (docs/design/gameplay/20-archetype-betes.md): volume, mass, reproduction.
 * Names and the generals / colonels / lieutenants' effects come from Romain; the common cards, stats and spells are
 * Claude's proposals, to be tuned by simulation. Most beasts reward the pack with an effect when they are placed.
 */

const BE = ["beast"];
const WO = ["beast", "predator"];
const PR = WO;
const SM = ["beast", "small"];
const HE = ["beast", "herbivore"];
const pack = { type: "beast" };

function beast(id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, extra: Partial<CardDef> & { kw?: Keywords } = {}): CardDef {
  const { kw, ...rest } = extra;
  return { id, name, cost, attack, hp, personality, race: "beast", types: BE, ...(kw ? { keywords: kw } : {}), ...rest };
}

/** "When placed, the other beasts get +atk / +hp" (permanent). */
const packBuff = (attack: number, hp: number): Effect => ({ on: "play", do: [{ kind: "buff", to: "allies", where: pack, attack, hp }] });

const spell = (id: string, name: string, cost: number, spec: CardDef["spell"]): CardDef => ({
  id, name, cost, attack: 0, hp: 0, personality: "none", kind: "spell", types: ["beast", "predator"], spell: spec,
});

// ------------------------------------------------------------------ tokens
export const PUP_TOKEN = beast("be-pup-token", "Louveteau", 0, 7, 4, "brave", { token: true, types: WO });
export const BUNNY_TOKEN = beast("be-bunny-token", "Lapereau", 0, 4, 4, "none", { token: true, types: HE });

// ------------------------------------------------------------------ general
export const BIG_BAD_WOLF = beast("gen-wolf", "Le Grand méchant loup", 5, 32, 85, "brave", {
  types: WO,
  rank: "general",
  effects: [
    // Once per turn (at the start of his owner's turn): eats the weakest ally and keeps all its stats.
    { on: "turnStart", do: [{ kind: "devour", of: "weakestAlly" }] },
    // Every 3 turns, the whole pack howls: +10 attack to every ally.
    { on: "turnStart", every: 3, do: [{ kind: "buff", to: "allies", attack: 10 }] },
  ],
});

// ------------------------------------------------------------------ colonels
export const FOOL_RABBIT = beast("be-rabbit", "Lapin crétin", 3, 8, 19, "none", {
  types: HE,
  rank: "colonel",
  effects: [{ on: "turnStart", every: 2, do: [{ kind: "duplicate" }] }],
});
export const SHARKONADO = beast("be-sharkonado", "Sharkonado", 5, 42, 58, "brave", { types: PR, rank: "colonel", kw: { lifesteal: true } });

// ------------------------------------------------------------------ lieutenants
export const CYCLOPS = beast("be-cyclops", "Cyclope", 3, 27, 21, "brave", {
  types: HE,
  rank: "lieutenant",
  effects: [{ on: "enemyPlayFacing", do: [{ kind: "extraAttack", at: "facing" }] }],
});
export const TRICLOPS = beast("be-triclops", "Triclope", 3, 9, 27, "brave", {
  types: HE,
  rank: "lieutenant",
  kw: { multihit: 3 },
  effects: [{ on: "allyDeath", do: [{ kind: "buff", to: "self", attack: 2 }] }],
});

// ------------------------------------------------------------------ common beasts (the starter deck)
export const BUNNY = beast("be-bunny", "Lapereau", 1, 6, 5, "none", { types: HE, effects: [packBuff(0, 3)] });
export const PUP = beast("be-pup", "Louveteau", 1, 7, 5, "brave", { types: WO, effects: [packBuff(3, 0)] });
export const JACKAL = beast("be-jackal", "Chacal", 2, 12, 9, "brave", {
  types: PR,
  effects: [{ on: "allyPlay", subject: pack, do: [{ kind: "buff", to: "self", attack: 2 }] }],
});
export const GREY_WOLF = beast("be-grey-wolf", "Loup gris", 2, 10, 9, "brave", { types: WO, effects: [packBuff(3, 3)] });
export const DOE = beast("be-doe", "Lapine mère", 2, 7, 8, "none", {
  types: HE,
  effects: [{ on: "turnStart", every: 2, do: [{ kind: "summon", card: BUNNY_TOKEN }] }],
});
export const SHE_WOLF = beast("be-she-wolf", "Mère louve", 3, 14, 16, "brave", {
  types: WO,
  effects: [{ on: "play", do: [{ kind: "summon", card: PUP_TOKEN, count: 2 }] }],
});
export const BEAR = beast("be-bear", "Ours brun", 3, 25, 25, "brave", { types: PR });
export const PANTHER = beast("be-panther", "Panthère", 3, 29, 19, "brave", { types: PR });
export const PACK_LEADER = beast("be-leader", "Chef de meute", 4, 20, 28, "guardian", {
  types: PR,
  effects: [{ on: "passive", do: [{ kind: "aura", to: "allies", where: pack, attack: 5 }] }],
});
export const TIGER = beast("be-tiger", "Tigre", 4, 36, 31, "brave", { types: PR, effects: [packBuff(4, 0)] });

export const HYENA = beast("be-hyena", "Hyène", 2, 11, 8, "brave", {
  types: SM,
  effects: [{ on: "allyDeath", do: [{ kind: "buff", to: "self", attack: 3, hp: 3 }] }],
});

export const HOWL = spell("be-howl", "Hurlement", 2, { do: [{ kind: "buff", to: "allies", where: pack, attack: 6 }] });
export const LITTER = spell("be-litter", "Mise bas", 2, { do: [{ kind: "summon", card: PUP_TOKEN, count: 2 }] });

export const BEAST_CARDS: CardDef[] = [
  BIG_BAD_WOLF, FOOL_RABBIT, SHARKONADO, CYCLOPS, TRICLOPS,
  BUNNY, PUP, JACKAL, HYENA, GREY_WOLF, DOE, SHE_WOLF, BEAR, PANTHER, PACK_LEADER, TIGER,
  HOWL, LITTER,
];
