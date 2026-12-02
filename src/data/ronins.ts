import type { CardDef, Effect, Keywords, Personality } from "../core/types";

/**
 * Ronin archetype (docs/design/19-archetype-ronins.md): duelists who want to stand alone.
 * Names, traits and the generals' effects come from Romain; stats, the other effects and the spells are Claude's
 * proposals, to be tuned by simulation.
 */

const RO = ["ronin"];

function ronin(id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, extra: Partial<CardDef> & { kw?: Keywords } = {}): CardDef {
  const { kw, ...rest } = extra;
  return { id, name, cost, attack, hp, personality, race: "human", types: RO, ...(kw ? { keywords: kw } : {}), ...rest };
}

/** "Isolated": the card gets `atk` more attack while none of its neighbours is a friendly card. */
const isolated = (atk: number): Effect => ({
  on: "passive",
  if: [{ of: { of: "adjacentUnits" }, op: "==", value: 0 }],
  do: [{ kind: "aura", to: "self", attack: atk }],
});

const spell = (id: string, name: string, cost: number, spec: CardDef["spell"]): CardDef => ({
  id, name, cost, attack: 0, hp: 0, personality: "none", kind: "spell", types: RO, spell: spec,
});

// ------------------------------------------------------------------ generals (one per deck; the player picks)
export const MUSASHI = ronin("gen-musashi", "Miyamoto Musashi, le pragmatique", 5, 12, 60, "berserk", {
  rank: "general",
  effects: [{ on: "passive", do: [{ kind: "grantMultihit", to: "self", strikes: { per: 1, of: { of: "ownFreeSlots" } } }] }],
});
export const KOJIRO = ronin("gen-kojiro", "Sasaki Kojiro, l'orgueilleux", 5, 25, 50, "vengeful", {
  rank: "general",
  kw: { multihit: 2 },
  effects: [{ on: "attacked", do: [{ kind: "duel", fighter: "self", foe: "source" }] }],
});
export const HIMURA = ronin("gen-himura", "Himura Kenshin, le vagabond", 4, 25, 60, "brave", {
  rank: "general",
  effects: [
    {
      on: "passive",
      zone: "deck",
      do: [
        {
          kind: "grantEffect",
          where: { type: "ronin", maxCost: 3 },
          effect: { on: "kill", oncePerTurn: true, if: [{ of: { of: "adjacentUnits" }, op: "==", value: 0 }], do: [{ kind: "extraAttack" }] },
        },
      ],
    },
  ],
});

// ------------------------------------------------------------------ colonels
export const BOKUDEN = ronin("ro-bokuden", "Tsukahara Bokuden, le serein", 4, 10, 55, "defensive", {
  rank: "colonel",
  effects: [{ on: "turnStart", do: [{ kind: "buff", to: "facing", attack: -5 }] }],
});
export const MUNENORI = ronin("ro-munenori", "Yagyu Munenori, le calculateur", 4, 20, 40, "strategist", {
  rank: "colonel",
  effects: [{ on: "passive", do: [{ kind: "grantOrders", to: "allies", where: { type: "ronin" } }] }],
});

// ------------------------------------------------------------------ lieutenants
export const OKITA = ronin("ro-okita", "Okita Soji, le prodige", 3, 8, 16, "brave", { rank: "lieutenant", kw: { multihit: 3 } });
export const ITTOSAI = ronin("ro-ittosai", "Ito Ittosai, l'implacable", 3, 24, 6, "brave", {
  rank: "lieutenant",
  effects: [{ on: "attacked", oncePerTurn: true, do: [{ kind: "evade" }] }],
});

// ------------------------------------------------------------------ units
export const RN_VAGABOND = ronin("ro-vagabond", "Ronin vagabond", 1, 8, 7, "brave", { effects: [isolated(8)] });
export const RN_DUELIST = ronin("ro-duelist", "Duelliste", 2, 14, 11, "brave", { kw: { bushido: true }, effects: [isolated(11)] });
export const RN_SWORDSMAN = ronin("ro-swordsman", "Spadassin errant", 2, 8, 10, "brave", { kw: { multihit: 2 }, effects: [isolated(5)] });
export const RN_YOJIMBO = ronin("ro-yojimbo", "Yojimbo", 2, 10, 13, "guardian", { effects: [isolated(10)] });
export const RN_BLADE = ronin("ro-blade", "Lame solitaire", 3, 22, 15, "brave", { kw: { bushido: true }, effects: [isolated(16)] });
export const RN_SHADOW = ronin("ro-shadow", "Escrimeur de l'ombre", 3, 13, 13, "brave", { kw: { multihit: 2 }, effects: [isolated(9)] });
export const RN_MASTER = ronin("ro-master", "Maître sans maître", 4, 33, 26, "brave", { kw: { bushido: true }, effects: [isolated(22)] });
export const RN_LEGEND = ronin("ro-legend", "Ronin légendaire", 5, 37, 33, "brave", { kw: { bushido: true, multihit: 2 }, effects: [isolated(22)] });

// ------------------------------------------------------------------ spells
const ronins = { type: "ronin" };
export const RO_DUEL = spell("ro-duel", "Duel à mort", 2, {
  target: "duel",
  filter: ronins,
  do: [{ kind: "duel", fighter: "chosen", foe: "chosen2" }],
});
export const RO_BLADE_SWAP = spell("ro-blade-swap", "Ta lame est ma lame", 2, {
  target: "duel",
  filter: ronins,
  do: [{ kind: "damage", to: "chosen2", amount: { pct: 100, of: "chosenAttack" } }],
});
export const RO_FOCUS = spell("ro-focus", "Concentration", 1, {
  target: "allyUnit",
  filter: ronins,
  do: [{ kind: "buff", to: "chosen", attack: { base: 8, per: 12, of: { of: "chosenIsolated" } } }],
});
export const RO_RESOLVE = spell("ro-resolve", "Résolution", 2, {
  target: "allyUnit",
  filter: ronins,
  do: [{ kind: "buff", to: "chosen", attack: { base: 0, per: 20, of: { of: "chosenIsolated" } }, hp: 10 }],
});
export const RO_TEMPLE = spell("ro-temple", "Retraite au temple", 2, { do: [{ kind: "draw", count: 2 }] });

export const RONIN_CARDS: CardDef[] = [
  MUSASHI, KOJIRO, HIMURA, BOKUDEN, MUNENORI, OKITA, ITTOSAI,
  RN_VAGABOND, RN_DUELIST, RN_SWORDSMAN, RN_YOJIMBO, RN_BLADE, RN_SHADOW, RN_MASTER, RN_LEGEND,
  RO_DUEL, RO_BLADE_SWAP, RO_FOCUS, RO_RESOLVE, RO_TEMPLE,
];
