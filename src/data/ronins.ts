import type { CardDef, Effect, Keywords, Personality } from "../core/types";

/**
 * Ronin archetype (docs/design/gameplay/19-archetype-ronins.md): duelists who want to stand alone.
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
export const MUSASHI = ronin("gen-musashi", "Miyamoto Musashi, le pragmatique", 5, 20, 100, "berserk", {
  rank: "general",
  effects: [{ on: "passive", do: [{ kind: "grantMultihit", to: "self", strikes: { per: 1, of: { of: "ownFreeSlots" } } }] }],
});
export const KOJIRO = ronin("gen-kojiro", "Sasaki Kojiro, l'orgueilleux", 5, 40, 90, "vengeful", {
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

// ------------------------------------------------------------------ batch 1 (docs/design/33): tier C, not in any deck yet
export const PILGRIM = ronin("ro-pilgrim", "Pèlerin du Tōkaidō", 1, 12, 12, "passive", { effects: [isolated(10)] });
export const BOUNTY_HUNTER = ronin("ro-bounty", "Chasseur de primes", 2, 24, 22, "finisher", { effects: [{ on: "kill", do: [{ kind: "draw", count: 1 }] }] });
export const LONE_ARCHER = ronin("ro-lone-archer", "Archer solitaire", 2, 28, 20, "coward", { effects: [isolated(12)] });
export const BRIDGE_GUARD = ronin("ro-bridge-guard", "Garde du pont", 3, 24, 46, "guardian", { effects: [{ on: "attacked", do: [{ kind: "damage", to: "source", amount: 10 }] }] });
export const BLIND_SWORDSMAN = ronin("ro-blind", "Épéiste aveugle", 3, 28, 26, "berserk", { kw: { multihit: 2 }, effects: [isolated(10)] });
export const SCARRED_RONIN = ronin("ro-scarred", "Ronin aux mille cicatrices", 4, 30, 60, "defensive", { kw: { regen: 10 }, effects: [isolated(12)] });
export const WRIST_STRIKE = spell("ro-wrist", "Coup au poignet", 1, { target: "enemyUnit", do: [{ kind: "buff", to: "chosen", attack: -15 }] });
export const ROADSIDE_INN: CardDef = {
  id: "ro-inn", name: "Auberge du bord de route", cost: 2, attack: 0, hp: 15, personality: "none", kind: "building", types: RO,
  effects: [{ on: "turnStart", do: [{ kind: "heal", to: "ownKing", amount: 10 }] }],
};
export const RYOMA = ronin("ro-ryoma", "Sakamoto Ryōma, le ronin du Tosa", 1, 10, 20, "faithful", { rank: "lieutenant", effects: [{ on: "play", do: [{ kind: "draw", count: 1 }] }] });
export const TESSHU = ronin("ro-tesshu", "Yamaoka Tesshū, le maître sans épée", 3, 24, 48, "faithful", {
  rank: "lieutenant",
  effects: [{ on: "turnStart", do: [{ kind: "buff", to: "self", attack: 4 }] }],
});
export const GENSAI = ronin("ro-gensai", "Kawakami Gensai, le tueur sans pitié", 4, 30, 46, "assassin", {
  rank: "colonel",
  effects: [{ on: "turnStart", do: [{ kind: "buff", to: "allies", where: { type: "ronin" }, attack: 5 }] }],
});
/** The assassin always strikes the king: his passive works on the card in front (20 damage), or draws when nothing stands there. */
export const OKADA = ronin("ro-okada", "Okada Izō, le tueur", 3, 36, 26, "assassin", {
  rank: "lieutenant",
  effects: [
    { on: "attack", if: [{ of: { of: "facingUnit" }, op: "==", value: 0 }], do: [{ kind: "draw", count: 1 }] },
    { on: "attack", do: [{ kind: "damage", to: "facing", amount: 20 }] },
  ],
});
export const NAKAOKA = ronin("ro-nakaoka", "Nakaoka Shintarō, l'organisateur", 5, 36, 60, "strategist", {
  rank: "colonel",
  effects: [{ on: "allyKill", subject: { type: "ronin" }, do: [{ kind: "draw", count: 1 }] }],
});

// ------------------------------------------------------------------ batch 2 (docs/design/33): tiers B and A
export const MASTERLESS_APPRENTICE = ronin("ro-masterless-apprentice", "Apprenti sans maître", 1, 16, 14, "vengeful", { effects: [isolated(10)] });
export const STORYTELLER = ronin("ro-storyteller", "Conteur de la route", 1, 8, 10, "passive", { effects: [{ on: "turnStart", do: [{ kind: "draw", count: 1 }] }] });
export const TWO_BLADES = ronin("ro-two-blades", "Spadassin aux deux lames", 2, 20, 24, "brave", { kw: { multihit: 2 }, effects: [isolated(10)] });
export const HONOR_DUEL = spell("ro-honor-duel", "Duel d'honneur", 2, {
  target: "duel",
  filter: { type: "ronin" },
  do: [{ kind: "duel", fighter: "chosen", foe: "chosen2" }, { kind: "heal", to: "chosen", amount: 25 }, { kind: "draw", count: 1 }],
});
export const FLASH_BLADE = spell("ro-flash-blade", "Lame fulgurante", 3, {
  target: "allyUnit",
  filter: { type: "ronin" },
  do: [{ kind: "buff", to: "chosen", attack: 20 }, { kind: "extraAttack" }],
});
export const DUSK_RONIN = ronin("ro-dusk", "Ronin du crépuscule", 3, 42, 36, "brave", { kw: { bushido: true }, effects: [isolated(16)] });
export const TAKASUGI = ronin("ro-takasugi", "Takasugi Shinsaku, le tigre de Chōshū", 2, 24, 26, "brave", {
  effects: [{ on: "play", do: [{ kind: "damage", to: "randomEnemyAny", amount: 20 }] }],
});
export const SNOW_HERMIT = ronin("ro-hermit", "Ermite des neiges", 2, 18, 24, "defensive", {
  effects: [{ on: "turnStart", if: [{ of: { of: "adjacentUnits" }, op: "==", value: 0 }], do: [{ kind: "buff", to: "self", attack: 10, hp: 10 }] }],
});
export const EXECUTIONER = ronin("ro-executioner", "Bourreau de Kyōto", 4, 44, 40, "finisher", { effects: [{ on: "kill", do: [{ kind: "damage", to: "enemyKing", amount: 20 }] }] });
export const CHIBA = ronin("ro-chiba", "Chiba Shūsaku, le maître de l'Hokushin", 2, 24, 26, "brave", {
  rank: "lieutenant",
  effects: [{ on: "spell", do: [{ kind: "buff", to: "self", attack: 6 }] }],
});
export const KATSU = ronin("ro-katsu", "Katsu Kaishū, le maître de la mer", 4, 28, 56, "strategist", {
  rank: "colonel",
  effects: [{ on: "death", do: [{ kind: "preventDeaths" }] }],
});
export const SEPPUKU = spell("ro-seppuku", "Seppuku", 3, {
  target: "allyUnit",
  filter: { type: "ronin" },
  do: [{ kind: "destroy", to: "chosen" }, { kind: "scaleAttack", to: "enemies", pct: -50 }],
});
export const LAST_BATTLE = spell("ro-last-battle", "Dernière bataille", 4, {
  target: "allyUnit",
  filter: { type: "ronin" },
  do: [{ kind: "duelChain", fighter: "chosen", heal: 10 }],
});

// ------------------------------------------------------------------ batch 3 (docs/design/33): tier A (and the S executioner)
export const KIYOKAWA = ronin("gen-kiyokawa", "Kiyokawa Hachirō, le chef des rōshi", 4, 30, 70, "brave", {
  rank: "general",
  effects: [
    {
      on: "passive",
      zone: "deck",
      do: [{ kind: "grantEffect", where: { type: "ronin" }, effect: { on: "kill", do: [{ kind: "buff", to: "self", attack: 8, hp: 8 }] } }],
    },
  ],
});
export const DIOGENES = ronin("ro-diogenes", "Diogène, le cynique au tonneau", 3, 24, 50, "defensive", {
  rank: "colonel",
  effects: [{ on: "turnStart", do: [{ kind: "scaleAttack", to: "facing", pct: -50 }] }],
});
export const HANPEITA = ronin("ro-hanpeita", "Takechi Hanpeita, le roi des assassins", 5, 40, 70, "assassin", {
  rank: "colonel",
  effects: [{ on: "attack", do: [{ kind: "damage", to: "enemyKing", amount: 30 }] }],
});
export const INSHUN = ronin("ro-inshun", "Hōzōin Inshun, la lance en croix", 2, 34, 30, "brave", { rank: "lieutenant", kw: { piercing: true }, effects: [isolated(10)] });
/** Tier S: for 3 energy it destroys the card in front, and the building on that slot too. */
export const YAMADA = ronin("ro-yamada", "Yamada Asaemon, l'exécuteur du shogun", 3, 28, 32, "vengeful", {
  rank: "lieutenant",
  effects: [{ on: "play", do: [{ kind: "destroy", to: "facing" }, { kind: "destroy", to: "facingBuilding" }] }],
});
export const KYOTO_GHOST = ronin("ro-kyoto-ghost", "Le fantôme de Kyōto", 2, 20, 22, "brave", { kw: { ghostly: true }, effects: [isolated(12)] });
export const ROAD_TWINS = ronin("ro-twins", "Les jumeaux de la route", 3, 24, 22, "coward", {
  effects: [{ on: "play", do: [{ kind: "duplicate", mirror: true }] }, isolated(14)],
});

// ------------------------------------------------------------------ batch 4 (docs/design/33): the two S cards without rank
export const NAMELESS = ronin("ro-nameless", "Le Sans-Nom", 3, 60, 45, "brave", { kw: { bushido: true }, effects: [isolated(30)] });
export const ONLY_ONE = spell("ro-only-one", "Il ne peut en rester qu'un", 5, { do: [{ kind: "duelLine", where: { type: "ronin" } }] });

export const RONIN_CARDS: CardDef[] = [
  MUSASHI, KOJIRO, HIMURA, BOKUDEN, MUNENORI, OKITA, ITTOSAI,
  RN_VAGABOND, RN_DUELIST, RN_SWORDSMAN, RN_YOJIMBO, RN_BLADE, RN_SHADOW, RN_MASTER, RN_LEGEND,
  RO_DUEL, RO_BLADE_SWAP, RO_FOCUS, RO_RESOLVE, RO_TEMPLE,
  PILGRIM, BOUNTY_HUNTER, LONE_ARCHER, BRIDGE_GUARD, BLIND_SWORDSMAN, SCARRED_RONIN, WRIST_STRIKE, ROADSIDE_INN, RYOMA, OKADA, TESSHU, GENSAI, NAKAOKA,
  MASTERLESS_APPRENTICE, STORYTELLER, TWO_BLADES, HONOR_DUEL, FLASH_BLADE, DUSK_RONIN, TAKASUGI, SNOW_HERMIT, EXECUTIONER, CHIBA, KATSU, SEPPUKU, LAST_BATTLE,
  KIYOKAWA, DIOGENES, HANPEITA, INSHUN, YAMADA, KYOTO_GHOST, ROAD_TWINS,
  NAMELESS, ONLY_ONE,
];
