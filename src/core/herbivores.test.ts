import { describe, expect, it } from "vitest";
import { ALPHA_STAG, BABY_ELEPHANT, CAMEL, DAIRY_COW, DOE_DEER, GIRAFFE, GREAT_HERD, HERBIVORE_CARDS, HIPPO, KOALA, LLAMA, PASTURE, RHINO, SCAPEGOAT, WOOLLY_MAMMOTH, GUINEA_PIG, LAMB } from "../data/herbivores";
import { COLLECTION } from "../data/collection";
import { beginTurn, endTurn, hurtUnit, kw, newGame, playCard } from "./engine";
import { tierOf } from "./tiers";
import type { CardDef, GameState, Unit } from "./types";

const filler: CardDef[] = Array.from({ length: 30 }, (_, i) => ({ id: `f${i}`, name: `f${i}`, cost: 1, attack: 1, hp: 1, personality: "none" as const, types: ["beast", "herbivore"] }));
function game(): GameState {
  const s = newGame([filler, filler], 5);
  beginTurn(s);
  s.players[0].energy = 30;
  return s;
}
const mine = (s: GameState) => s.players[0].board.filter((u): u is Unit => !!u);
const put = (s: GameState, card: CardDef, slot: number) => {
  s.players[0].energy = 30;
  s.players[0].hand = [card];
  playCard(s, 0, slot);
};
const round = (s: GameState) => {
  endTurn(s);
  beginTurn(s);
  endTurn(s);
  beginTurn(s);
};
const find = (s: GameState, id: string) => mine(s).find((u) => u.def.id === id)!;

describe("herbivores", () => {
  it("every card is in the collection with a valid tier", () => {
    for (const c of HERBIVORE_CARDS) {
      expect(COLLECTION.some((x) => x.id === c.id)).toBe(true);
      expect(["D", "C", "B", "A", "S"]).toContain(tierOf(c));
    }
  });

  it("the Elephant calf gains max HP each turn and one extra blow per small card", () => {
    const s = game();
    put(s, BABY_ELEPHANT, 2);
    const e = find(s, BABY_ELEPHANT.id);
    expect(kw(e).multihit).toBeFalsy();
    put(s, LAMB, 1);
    put(s, GUINEA_PIG, 3);
    expect(kw(e).multihit).toBe(1 + 3);
    const before = e.maxHp;
    round(s);
    expect(e.maxHp).toBe(before + 8);
  });

  it("the Mammoth gives +10 HP to herbivores and the Stag +3 ATK per other herbivore", () => {
    const s = game();
    put(s, LAMB, 1);
    const lamb = find(s, LAMB.id);
    put(s, WOOLLY_MAMMOTH, 2);
    expect(lamb.maxHp).toBe(LAMB.hp + 10);
    put(s, ALPHA_STAG, 3);
    // Stag sees the lamb and the mammoth: +6 on the lamb (the Stag does not count itself).
    expect(lamb.attack).toBe(LAMB.attack + 6);
  });

  it("Koala regenerates 10, Doe draws, Llama spits", () => {
    const s = game();
    put(s, KOALA, 1);
    const k = find(s, KOALA.id);
    k.hp = 2;
    round(s);
    expect(k.hp).toBe(12);
    s.players[0].energy = 30;
    s.players[0].hand = [DOE_DEER];
    const deck = s.players[0].deck.length;
    playCard(s, 0, 2);
    expect(s.players[0].deck.length).toBe(deck - 1);
    const foe = { def: { id: "x", name: "x", cost: 1, attack: 1, hp: 30, personality: "none" as const }, hp: 30, maxHp: 30, attack: 1 } as unknown as Unit;
    s.players[1].board[3] = foe;
    put(s, LLAMA, 3);
    expect(foe.hp).toBe(20);
  });

  it("the Pasture heals and grows herbivores only; the Cow brings Milk; the Camel draws", () => {
    const s = game();
    put(s, LAMB, 1);
    const lamb = find(s, LAMB.id);
    lamb.hp = 1;
    put(s, PASTURE, 2);
    put(s, DAIRY_COW, 3);
    put(s, CAMEL, 0);
    s.players[0].hand = [];
    const deck = s.players[0].deck.length;
    round(s);
    expect(lamb.hp).toBe(11);
    expect(lamb.maxHp).toBe(LAMB.hp + 5);
    expect(s.players[0].hand.some((c) => c.name === "Lait")).toBe(true);
    expect(s.players[0].deck.length).toBeLessThan(deck);
  });

  it("Herd summons three Wildebeest; Scapegoat buffs the herd on death; Hippo thorns; Giraffe orders; Rhino pierces", () => {
    const s = game();
    put(s, GREAT_HERD, 0);
    expect(mine(s).filter((u) => u.def.name === "Gnou")).toHaveLength(3);
    put(s, SCAPEGOAT, s.players[0].board.findIndex((u) => !u));
    const goat = find(s, SCAPEGOAT.id);
    const gnu = mine(s).find((u) => u.def.name === "Gnou")!;
    hurtUnit(s, 0, goat, 999, "attack" as never);
    expect(gnu.attack).toBe(11);
    expect(HIPPO.effects?.[0].on).toBe("attacked");
    expect(GIRAFFE.effects?.[0].do[0].kind).toBe("grantOrders");
    expect(RHINO.keywords?.piercing).toBe(true);
  });
});

describe("herbivores, lot B", () => {
  it("the White Fawn costs 0 but counts as a small card of cost 1 for evolution and counters", async () => {
    const { WHITE_FAWN, ELEPHANT, TRANSHUMANCE, MATRIARCH, GORILLA, OASIS, KANGAROO, WILDEBEEST_LEADER } = await import("../data/herbivores");
    const s = game();
    put(s, WHITE_FAWN, 0);
    put(s, ELEPHANT, 1);
    expect(kw(find(s, ELEPHANT.id)).multihit).toBe(2);
    expect(WHITE_FAWN.costAs).toBe(1);
    expect(tierOf(WHITE_FAWN)).toBe("A");
    // Gorilla gets angrier when a herbivore dies; Leader brings two Wildebeest; Kangaroo a joey.
    put(s, GORILLA, 2);
    put(s, WILDEBEEST_LEADER, 3);
    expect(mine(s).filter((u) => u.def.name === "Gnou")).toHaveLength(2);
    const gor = find(s, GORILLA.id);
    const fawn = find(s, WHITE_FAWN.id);
    hurtUnit(s, 0, fawn, 999, "attack" as never);
    expect(gor.attack).toBe(GORILLA.attack + 10);
    put(s, KANGAROO, s.players[0].board.findIndex((u) => !u));
    expect(mine(s).some((u) => u.def.name === "Petit kangourou")).toBe(true);
    expect(OASIS.kind).toBe("building");
    expect(tierOf(MATRIARCH)).toBe("B");
    expect(TRANSHUMANCE.cost).toBe(4);
  });

  it("Transhumance draws 6 and places the creatures of cost 2 or less for free", async () => {
    const { TRANSHUMANCE } = await import("../data/herbivores");
    const s = game();
    const cheap: CardDef[] = Array.from({ length: 30 }, (_, i) => ({ id: `c${i}`, name: `c${i}`, cost: i % 2 ? 3 : 1, attack: 2, hp: 2, personality: "none" as const, types: ["beast", "herbivore"] }));
    s.players[0].deck = cheap.slice();
    s.players[0].hand = [TRANSHUMANCE];
    s.players[0].energy = 10;
    playCard(s, 0, 0);
    expect(mine(s).length + s.players[0].hand.length).toBe(6);
    expect(mine(s).every((u) => u.def.cost <= 2)).toBe(true);
    expect(s.players[0].hand.every((c) => c.cost > 2)).toBe(true);
  });

  it("the Matriarch buffs the herd's max HP from the deck", async () => {
    const { MATRIARCH, LAMB } = await import("../data/herbivores");
    const s = newGame([[MATRIARCH, ...filler], filler], 5);
    beginTurn(s);
    s.players[0].energy = 30;
    s.players[0].hand = [LAMB];
    playCard(s, 0, 1);
    const lamb = find(s, LAMB.id);
    const before = lamb.maxHp;
    round(s);
    expect(lamb.maxHp).toBe(before + 2);
  });
});

describe("herbivores, lot A", () => {
  it("the Savanna King draws for every herbivore placed; the Cow is a colonel; the War Elephant grows again on a kill", async () => {
    const h = await import("../data/herbivores");
    const s = newGame([[h.SAVANNA_KING, ...filler], filler], 5);
    beginTurn(s);
    s.players[0].energy = 30;
    put(s, h.SAVANNA_KING, 0);
    const deck = s.players[0].deck.length;
    put(s, h.LAMB, 1);
    put(s, h.SHEEP, 2);
    expect(s.players[0].deck.length).toBe(deck - 2);
    expect(h.SACRED_COW.rank).toBe("colonel");
    expect(tierOf(h.ETERNAL_PASTURE)).toBe("S");
    expect(h.ETERNAL_PASTURE.cost).toBe(2);
    const e = h.WAR_ELEPHANT.effects!;
    expect(e.some((x) => x.on === "turnStart")).toBe(true);
    expect(e.some((x) => x.on === "kill")).toBe(true);
  });

  it("Eternal Pasture adds 10 max HP, heals fully and draws 2", async () => {
    const h = await import("../data/herbivores");
    const s = game();
    put(s, h.LAMB, 1);
    const lamb = find(s, h.LAMB.id);
    lamb.hp = 1;
    s.players[0].energy = 5;
    const deck = s.players[0].deck.length;
    s.players[0].hand = [h.ETERNAL_PASTURE];
    playCard(s, 0, 0);
    expect(lamb.maxHp).toBe(h.LAMB.hp + 10);
    expect(lamb.hp).toBe(lamb.maxHp);
    expect(s.players[0].deck.length).toBe(deck - 2);
  });

  it("Baobab gives +10 HP to the herd and a Wildebeest each turn; Buffalo gets angrier when hit", async () => {
    const h = await import("../data/herbivores");
    const s = game();
    put(s, h.LAMB, 1);
    put(s, h.BAOBAB, 2);
    expect(find(s, h.LAMB.id).maxHp).toBe(h.LAMB.hp + 10);
    round(s);
    expect(mine(s).some((u) => u.def.name === "Gnou")).toBe(true);
    expect(h.CAPE_BUFFALO.keywords?.piercing).toBe(true);
    expect(h.CAPE_BUFFALO.personality).toBe("berserk");
  });
});

describe("herbivores, lot S", () => {
  it("the White Stag puts a herbivore from the deck on the board each turn; the primordial mastodon swells by 25", async () => {
    const h = await import("../data/herbivores");
    const s = newGame([[h.WHITE_STAG, ...filler], filler], 5);
    beginTurn(s);
    put(s, h.WHITE_STAG, 0);
    const deck = s.players[0].deck.length;
    round(s);
    expect(mine(s).length).toBeGreaterThan(1);
    expect(s.players[0].deck.length).toBeLessThan(deck);
    const s2 = game();
    put(s2, h.PRIMORDIAL_MASTODON, 0);
    const m = find(s2, h.PRIMORDIAL_MASTODON.id);
    const before = m.maxHp;
    round(s2);
    expect(m.maxHp).toBe(before + 25);
    expect(tierOf(h.WHITE_STAG)).toBe("S");
  });
});

describe("Rite of the Tortoise (enchantment)", () => {
  it("stays active after being cast: three cards of the same cost make one evolve each turn", async () => {
    const h = await import("../data/herbivores");
    const s = game();
    s.players[0].hand = [h.GREAT_TORTOISE_RITE];
    playCard(s, 0, 0);
    expect(s.players[0].enchantments).toHaveLength(1);
    put(s, h.LAMB, 1);
    put(s, h.FAWN, 2);
    put(s, h.LAMB, 3);
    const before = mine(s).map((u) => u.def.id).sort().join();
    round(s);
    const after = mine(s).map((u) => u.def.id).sort().join();
    expect(after).not.toBe(before);
    expect(tierOf(h.GREAT_TORTOISE_RITE)).toBe("S");
  });
});
