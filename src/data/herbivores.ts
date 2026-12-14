import type { CardDef, Effect, Keywords, Personality } from "../core/types";

/**
 * Herbivores (docs/design/gameplay/39-herbivores-plan.md): flocks of cheap grazers, pastures that heal and grow them, farm economy
 * (draw, milk) and mastodons that grow every turn and strike more often with each small card (cost 2 or less) beside them.
 */

const HE = ["beast", "herbivore"];

function herb(id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, extra: Partial<CardDef> & { kw?: Keywords } = {}): CardDef {
  const { kw, ...rest } = extra;
  return { id, name, cost, attack, hp, personality, race: "beast", types: HE, ...(kw ? { keywords: kw } : {}), ...rest };
}

/** Small cards: cost 2 or less, any type, tokens included (the card itself is left out). */
const SMALL_COUNT = { per: 1, of: { of: "allyUnits", filter: { maxCost: 2 }, others: true } } as const;
const mastodonMultihit: Effect = { on: "passive", do: [{ kind: "grantMultihit", to: "self", strikes: SMALL_COUNT }] };

// ------------------------------------------------------------------ tokens
export const GUINEA_PIGLET = herb("he-piglet", "Cochonnet", 0, 3, 3, "none", { token: true });
export const WILDEBEEST = herb("he-wildebeest", "Gnou", 0, 6, 6, "brave", { token: true });
export const JOEY = herb("he-joey", "Petit kangourou", 0, 12, 12, "brave", { token: true });
export const CALF = herb("he-calf", "Veau", 0, 10, 10, "none", { token: true });
export const MILK = herb("he-milk", "Lait", 0, 0, 0, "none", { token: true, kind: "spell", spell: { target: "allyUnit", do: [{ kind: "heal", to: "chosen", amount: 10 }] } });

// ------------------------------------------------------------------ tier D
export const LAMB = herb("he-lamb", "Agneau", 0, 4, 6, "none");
export const FAWN = herb("he-fawn", "Faon", 0, 5, 5, "coward");
export const SHEEP = herb("he-sheep", "Mouton", 1, 7, 13, "none");
export const MARMOT = herb("he-marmot", "Marmotte", 1, 4, 15, "defensive");
export const STUBBORN_KID = herb("he-kid", "Chevreau têtu", 1, 12, 8, "brave");
export const GUINEA_PIG = herb("he-guinea-pig", "Cochon d'Inde", 1, 6, 6, "none", { effects: [{ on: "play", do: [{ kind: "summon", card: GUINEA_PIGLET }] }] });
export const KOALA = herb("he-koala", "Koala", 1, 5, 12, "none", { kw: { regen: 10 } });
export const DOE_DEER = herb("he-doe-deer", "Biche", 2, 13, 19, "coward", { effects: [{ on: "play", do: [{ kind: "draw", count: 1 }] }] });
export const ZEBRA = herb("he-zebra", "Zèbre", 2, 16, 20, "brave");
export const ANTELOPE = herb("he-antelope", "Antilope", 2, 25, 11, "assassin", { kw: { haste: true } });
export const IBEX = herb("he-ibex", "Chèvre des montagnes", 2, 20, 18, "brave");
export const LLAMA = herb("he-llama", "Lama", 2, 14, 18, "brave", { effects: [{ on: "play", do: [{ kind: "damage", to: "facing", amount: 10 }] }] });
export const BISON = herb("he-bison", "Bison", 3, 30, 28, "brave");

// ------------------------------------------------------------------ tier C
export const GREAT_HERD = herb("he-herd", "Migration du troupeau", 3, 0, 0, "none", { kind: "spell", spell: { do: [{ kind: "summon", card: WILDEBEEST, count: 3 }] } });
export const PASTURE: CardDef = {
  id: "he-pasture", name: "Prairie", cost: 2, attack: 0, hp: 30, personality: "none", kind: "building", race: "beast", types: HE,
  effects: [{ on: "turnStart", do: [{ kind: "heal", to: "allies", where: { type: "herbivore" }, amount: 10 }, { kind: "buff", to: "allies", where: { type: "herbivore" }, hp: 5 }] }],
};
export const DAIRY_COW = herb("he-cow", "Vache laitière", 2, 14, 24, "none", { effects: [{ on: "turnStart", do: [{ kind: "createInHand", card: MILK }] }] });
export const CAMEL = herb("he-camel", "Chameau", 3, 18, 36, "none", { effects: [{ on: "turnStart", do: [{ kind: "draw", count: 1 }] }] });
export const SCAPEGOAT = herb("he-scapegoat", "Bouc émissaire", 1, 6, 16, "coward", { effects: [{ on: "death", do: [{ kind: "buff", to: "allies", where: { type: "herbivore" }, attack: 5 }] }] });
export const RHINO = herb("he-rhino", "Rhinocéros", 3, 38, 32, "brave", { kw: { piercing: true } });
export const GIRAFFE = herb("he-giraffe", "Girafe", 3, 20, 40, "guardian", { effects: [{ on: "passive", do: [{ kind: "grantOrders", to: "allies", where: { type: "herbivore" } }] }] });
export const HIPPO = herb("he-hippo", "Hippopotame", 3, 24, 48, "defensive", { effects: [{ on: "attacked", do: [{ kind: "damage", to: "source", amount: 12 }] }] });
export const BABY_ELEPHANT = herb("he-baby-elephant", "Éléphanteau", 3, 9, 40, "brave", {
  rank: "lieutenant",
  effects: [{ on: "turnStart", do: [{ kind: "buff", to: "self", hp: 8 }] }, mastodonMultihit],
});
export const WOOLLY_MAMMOTH = herb("he-mammoth", "Mastodonte laineux", 4, 12, 60, "brave", {
  rank: "colonel",
  effects: [
    { on: "turnStart", do: [{ kind: "buff", to: "self", hp: 10 }] },
    mastodonMultihit,
    { on: "passive", do: [{ kind: "aura", to: "allies", where: { type: "herbivore" }, hp: 10 }] },
  ],
});
export const ALPHA_STAG = herb("he-alpha-stag", "Cerf alpha", 4, 34, 62, "brave", {
  rank: "colonel",
  effects: [{ on: "passive", do: [{ kind: "aura", to: "allies", where: { type: "herbivore" }, attack: { per: 3, of: { of: "allyUnits", filter: { type: "herbivore" }, others: true } } }] }],
});


// ------------------------------------------------------------------ tier B (and the white fawn, tier A)
const herbivoresIn = { of: "allyUnits", filter: { type: "herbivore" } } as const;
/** Costs 0 energy but counts as cost 1 for every effect and filter (small cards, evolution, prey...). Tier A by Romain's call. */
export const WHITE_FAWN = herb("he-white-fawn", "Faon blanc", 0, 12, 16, "brave", {
  costAs: 1,
  effects: [{ on: "play", do: [{ kind: "heal", to: "allies", where: { type: "herbivore" }, amount: 10 }] }],
});
export const WILDEBEEST_LEADER = herb("he-gnu-leader", "Gnou meneur", 2, 22, 32, "brave", { effects: [{ on: "play", do: [{ kind: "summon", card: WILDEBEEST, count: 2 }] }] });
export const KANGAROO = herb("he-kangaroo", "Kangourou", 3, 32, 48, "brave", { effects: [{ on: "play", do: [{ kind: "summon", card: JOEY }] }] });
export const YAK = herb("he-yak", "Yack", 3, 16, 60, "defensive", { effects: [{ on: "passive", do: [{ kind: "aura", to: "allies", where: { type: "herbivore" }, hp: 8 }] }] });
export const RAGING_BULL = herb("he-bull", "Taureau furieux", 3, 40, 42, "berserk", { kw: { haste: true }, effects: [{ on: "attacked", do: [{ kind: "buff", to: "self", attack: 10 }] }] });
export const ELEPHANT = herb("he-elephant", "Éléphant", 4, 12, 72, "brave", { effects: [{ on: "turnStart", do: [{ kind: "buff", to: "self", hp: 10 }] }, mastodonMultihit] });
export const GORILLA = herb("he-gorilla", "Gorille", 4, 38, 72, "berserk", { effects: [{ on: "allyDeath", subject: { type: "herbivore" }, do: [{ kind: "buff", to: "self", attack: 10 }] }] });
export const OASIS: CardDef = {
  id: "he-oasis", name: "Oasis", cost: 3, attack: 0, hp: 60, personality: "none", kind: "building", race: "beast", types: HE,
  effects: [
    { on: "turnStart", do: [{ kind: "heal", to: "allies", where: { type: "herbivore" }, amount: 12 }] },
    { on: "turnStart", if: [{ of: herbivoresIn, op: ">=", value: 4 }], do: [{ kind: "draw", count: 1 }] },
  ],
};
export const TRANSHUMANCE = herb("he-transhumance", "Transhumance", 4, 0, 0, "none", { kind: "spell", spell: { do: [{ kind: "draw", count: 6 }, { kind: "placeFromHand", maxCost: 2 }] } });
export const MUSK_OX = herb("he-musk-ox", "Bœuf musqué", 4, 32, 70, "brave", {
  rank: "colonel",
  effects: [{ on: "attacked", do: [{ kind: "buff", to: "adjacent", where: { type: "herbivore" }, hp: 8 }] }],
});
export const MATRIARCH = herb("gen-matriarch", "La Matriarche", 5, 40, 100, "brave", {
  rank: "general",
  effects: [
    // On the board: a Calf and +2 max HP for the herd each turn, and a Pasture in hand when she lands. From the deck: the +2 max HP still works.
    { on: "play", do: [{ kind: "createInHand", card: PASTURE }] },
    { on: "turnStart", do: [{ kind: "summon", card: CALF }, { kind: "buff", to: "allies", where: { type: "herbivore" }, hp: 2 }] },
    { on: "turnStart", zone: "deck", do: [{ kind: "buff", to: "allies", where: { type: "herbivore" }, hp: 2 }] },
  ],
});


// ------------------------------------------------------------------ tier A (+ the S spell) and the lone C left over
export const ALPACA = herb("he-alpaca", "Alpaga", 2, 15, 26, "none", { effects: [{ on: "play", do: [{ kind: "heal", to: "randomAlly", amount: 10 }] }] });
/** General A: every herbivore placed draws a card (no limit: Romain, "très fort, très bon"). */
export const SAVANNA_KING = herb("gen-savanna-king", "Le Roi des savanes", 6, 50, 130, "brave", {
  rank: "general",
  effects: [{ on: "allyPlay", subject: { type: "herbivore" }, do: [{ kind: "draw", count: 1 }] }],
});
export const STEPPE_MAMMOTH = herb("he-steppe-mammoth", "Mammouth des steppes", 5, 16, 100, "brave", { effects: [{ on: "turnStart", do: [{ kind: "buff", to: "self", hp: 15 }] }, mastodonMultihit] });
/** Lieutenant, so stronger than the Mammoth: same growth, every kill triggers it once more. */
export const WAR_ELEPHANT = herb("he-war-elephant", "Éléphant de guerre", 5, 20, 100, "brave", {
  rank: "lieutenant",
  effects: [
    { on: "turnStart", do: [{ kind: "buff", to: "self", hp: 15 }] },
    { on: "kill", do: [{ kind: "buff", to: "self", hp: 15 }] },
    mastodonMultihit,
  ],
});
export const CAPE_BUFFALO = herb("he-cape-buffalo", "Buffle du Cap", 4, 56, 66, "berserk", { kw: { piercing: true }, effects: [{ on: "attacked", do: [{ kind: "buff", to: "self", attack: 8 }] }] });
export const SACRED_COW = herb("he-sacred-cow", "Vache sacrée", 3, 34, 66, "defensive", {
  rank: "colonel",
  effects: [{ on: "allyDeath", subject: { type: "herbivore" }, oncePerTurn: true, do: [{ kind: "draw", count: 1 }] }],
});
export const BAOBAB: CardDef = {
  id: "he-baobab", name: "Baobab", cost: 4, attack: 0, hp: 100, personality: "none", kind: "building", race: "beast", types: HE,
  effects: [
    { on: "passive", do: [{ kind: "aura", to: "allies", where: { type: "herbivore" }, hp: 10 }] },
    { on: "turnStart", do: [{ kind: "summon", card: WILDEBEEST }] },
  ],
};
/** Tier S by Romain's call, for 2 energy. */
export const ETERNAL_PASTURE = herb("he-eternal-pasture", "Pâturage éternel", 2, 0, 0, "none", {
  kind: "spell",
  spell: { do: [{ kind: "buff", to: "allies", where: { type: "herbivore" }, hp: 10 }, { kind: "heal", to: "allies", where: { type: "herbivore" }, amount: { pct: 100, of: "targetMaxHp" } }, { kind: "draw", count: 2 }] },
});


// ------------------------------------------------------------------ tier S (Romain validates each one)
/** General S: each turn a herbivore of cost 3 or less comes out of the deck for free. */
export const WHITE_STAG = herb("gen-white-stag", "Le Cerf blanc", 7, 60, 200, "brave", {
  rank: "general",
  effects: [{ on: "turnStart", do: [{ kind: "freePlay", filter: { type: "herbivore", maxCost: 3 }, from: "deck", random: true }] }],
});
export const PRIMORDIAL_MASTODON = herb("he-primordial-mastodon", "Mastodonte primordial", 7, 24, 190, "brave", { effects: [{ on: "turnStart", do: [{ kind: "buff", to: "self", hp: 25 }] }, mastodonMultihit] });

/** Tier S enchantment (Romain, 2026-12-12): the Sage Tortoise's passive for the rest of the duel. Three cards of the same cost: one becomes a card of cost + 1. */
export const GREAT_TORTOISE_RITE = herb("he-tortoise-rite", "Rituel de la Tortue", 4, 0, 0, "none", {
  kind: "spell",
  enchantment: true,
  spell: { do: [] },
  effects: [{ on: "turnStart", do: [{ kind: "evolve" }] }],
});

export const HERBIVORE_CARDS: CardDef[] = [
  GREAT_TORTOISE_RITE, WHITE_STAG, PRIMORDIAL_MASTODON,
  ALPACA, SAVANNA_KING, STEPPE_MAMMOTH, WAR_ELEPHANT, CAPE_BUFFALO, SACRED_COW, BAOBAB, ETERNAL_PASTURE,
  WHITE_FAWN, WILDEBEEST_LEADER, KANGAROO, YAK, RAGING_BULL, ELEPHANT, GORILLA, OASIS, TRANSHUMANCE, MUSK_OX, MATRIARCH,
  LAMB, FAWN, SHEEP, MARMOT, STUBBORN_KID, GUINEA_PIG, KOALA, DOE_DEER, ZEBRA, ANTELOPE, IBEX, LLAMA, BISON,
  GREAT_HERD, PASTURE, DAIRY_COW, CAMEL, SCAPEGOAT, RHINO, GIRAFFE, HIPPO, BABY_ELEPHANT, WOOLLY_MAMMOTH, ALPHA_STAG,
];
