import type { CardDef, Effect, Keywords, Personality } from "../core/types";

/**
 * Herbivores (docs/design/39-herbivores-plan.md): flocks of cheap grazers, pastures that heal and grow them, farm economy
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

export const HERBIVORE_CARDS: CardDef[] = [
  LAMB, FAWN, SHEEP, MARMOT, STUBBORN_KID, GUINEA_PIG, KOALA, DOE_DEER, ZEBRA, ANTELOPE, IBEX, LLAMA, BISON,
  GREAT_HERD, PASTURE, DAIRY_COW, CAMEL, SCAPEGOAT, RHINO, GIRAFFE, HIPPO, BABY_ELEPHANT, WOOLLY_MAMMOTH, ALPHA_STAG,
];
