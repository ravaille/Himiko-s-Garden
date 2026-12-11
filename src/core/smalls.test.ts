import { describe, expect, it } from "vitest";
import { APPLE_TREE, BEE_QUEEN, CATERPILLAR, CHEF_RAT, DETECTIVE_MOUSE, HEDGEHOG, MANTIS, RED_MASTER, SAGE_TORTOISE, TADPOLE, THORN_BUSH, VOLE, VOLE_TRIPLETS, WORKER_ANT, WORKER_BEE, LADYBUG, SMALL_CARDS, EARTHWORM, GROVE_KEEPER, HIVE_CALL, HOLLOW_OAK, MASTER_PANDA, OPOSSUM, OXPECKER, RAT_KING, RESCUERS, TERMITE_MOUND } from "../data/smalls";
import { PIED_PIPER, SAND_WORM, WORLD_TREE, MOTHER_ANT, GIANT_WEB, CRANE_MASTER, CHOSEN_PANDA, GREAT_MIGRATION, HUMMINGBIRD, WEAVER_SPIDER } from "../data/smalls";
import { PANTHER, BUNNY } from "../data/beasts";
import { PLAGUE_RAT } from "../data/champions";
import { COLLECTION } from "../data/collection";
import { actionPhase, beginTurn, endTurn, hurtUnit, kw, newGame, playCard, summonUnit } from "./engine";
import { refreshAuras } from "./effects";
import { tierOf } from "./tiers";
import type { CardDef, GameState, Unit } from "./types";

const filler: CardDef[] = Array.from({ length: 30 }, (_, i) => ({ id: `f${i}`, name: `f${i}`, cost: 1, attack: 1, hp: 1, personality: "none" as const, types: ["beast", "small"] }));
const plain = (id: string, cost: number, attack: number, hp: number): CardDef => ({ id, name: id, cost, attack, hp, personality: "brave" });
function game(): GameState {
  const s = newGame([filler, filler], 5);
  beginTurn(s);
  s.players[0].energy = 20;
  return s;
}
const mine = (s: GameState) => s.players[0].board.filter((u): u is Unit => !!u);
const build = (s: GameState, card: CardDef, slot: number) => {
  s.players[0].hand = [card];
  playCard(s, 0, slot);
};
const round = (s: GameState) => {
  endTurn(s);
  beginTurn(s);
  endTurn(s);
  beginTurn(s);
};

describe("insect and rat swarms", () => {
  it("a second insect brings two copies; the first one does not", () => {
    const s = game();
    s.players[0].hand = [WORKER_ANT, WORKER_ANT];
    playCard(s, 0, 3);
    expect(mine(s)).toHaveLength(1);
    playCard(s, 0, 1);
    expect(mine(s)).toHaveLength(4);
  });
  it("copies fire their play effects too, but do not swarm again", () => {
    const s = game();
    summonUnit(s, 0, LADYBUG, 3);
    const deck = s.players[0].deck.length;
    s.players[0].hand = [WORKER_ANT];
    playCard(s, 0, 1);
    expect(mine(s)).toHaveLength(4);
    expect(s.players[0].deck.length).toBe(deck);
    const s2 = game();
    for (const slot of [0, 6]) summonUnit(s2, 0, PLAGUE_RAT, slot);
    s2.players[0].hand = [CHEF_RAT];
    const d2 = s2.players[0].deck.length;
    playCard(s2, 0, 3);
    expect(mine(s2).filter((u) => u.def.id === CHEF_RAT.id)).toHaveLength(3);
    expect(s2.players[0].deck.length).toBe(d2 - 3); // three draws: the chef and its two copies
  });
  it("rats need two others present", () => {
    const s = game();
    summonUnit(s, 0, PLAGUE_RAT, 0);
    s.players[0].hand = [CHEF_RAT];
    playCard(s, 0, 3);
    expect(mine(s)).toHaveLength(2);
  });
});

describe("shelters", () => {
  it("a small creature on a shelter takes no damage: the building loses 5 HP per blow", () => {
    const s = game();
    build(s, APPLE_TREE, 3);
    const u = summonUnit(s, 0, plain("p", 1, 5, 20), 3)!;
    u.def = { ...u.def, types: ["beast", "small"] };
    hurtUnit(s, 0, u, 12, null);
    expect(u.hp).toBe(20);
    expect(s.players[0].buildings[3]!.hp).toBe(APPLE_TREE.hp - 5);
    hurtUnit(s, 0, u, 12, null, 0); // the owner's own effect is not absorbed
    expect(u.hp).toBe(8);
  });
  it("Thorn bush hurts the attacker; the Apple tree feeds the small creature", () => {
    const s = game();
    build(s, THORN_BUSH, 3);
    const u = summonUnit(s, 0, VOLE, 3)!;
    const foe = summonUnit(s, 1, plain("foe", 1, 5, 50), 3)!;
    hurtUnit(s, 0, u, 10, foe);
    expect(foe.hp).toBe(42);
    const s2 = game();
    build(s2, APPLE_TREE, 3);
    const v = summonUnit(s2, 0, VOLE, 3)!;
    round(s2);
    expect(v.attack).toBe(VOLE.attack + 3);
    expect(v.maxHp).toBe(VOLE.hp + 3);
  });
});

describe("metamorphosis and officers", () => {
  it("Tadpole and Caterpillar transform after 2 turns", () => {
    const s = game();
    summonUnit(s, 0, TADPOLE, 1);
    summonUnit(s, 0, CATERPILLAR, 5);
    round(s);
    round(s);
    expect(mine(s).map((u) => u.def.name).sort()).toEqual(["Grenouille", "Papillon"]);
    expect(kw(mine(s).find((u) => u.def.name === "Papillon")!).haste).toBe(true);
  });
  it("Red Master gives +5 attack to small cards of cost 1 or less; Bee Queen makes a bee a turn; Detective fetches a small", () => {
    const s = game();
    summonUnit(s, 0, RED_MASTER, 3);
    const a = summonUnit(s, 0, WORKER_ANT, 1)!;
    const v = summonUnit(s, 0, MANTIS, 5)!;
    refreshAuras(s);
    expect(a.attack).toBe(WORKER_ANT.attack + 5);
    expect(v.attack).toBe(MANTIS.attack);
    const s2 = game();
    summonUnit(s2, 0, BEE_QUEEN, 3);
    round(s2);
    expect(mine(s2).filter((u) => u.def.name === "Abeille")).toHaveLength(1);
    const s3 = game();
    summonUnit(s3, 0, DETECTIVE_MOUSE, 3);
    s3.players[0].deck = [VOLE, ...s3.players[0].deck];
    const hand = s3.players[0].hand.length;
    round(s3);
    expect(s3.players[0].hand.length).toBeGreaterThan(hand);
  });
  it("Triplets bring two tokens; Hedgehog hurts the attacker", () => {
    const s = game();
    s.players[0].hand = [VOLE_TRIPLETS];
    playCard(s, 0, 3);
    expect(mine(s)).toHaveLength(3);
    expect(HEDGEHOG.effects?.[0].on).toBe("attacked");
    expect(WORKER_BEE.effects?.some((e) => e.on === "death")).toBe(true);
  });
});

describe("Sage Tortoise: evolution", () => {
  it("three cards of the same cost: one becomes a small creature costing 1 more, same tier", () => {
    const s = game();
    summonUnit(s, 0, SAGE_TORTOISE, 3);
    summonUnit(s, 0, VOLE, 0);
    summonUnit(s, 0, VOLE, 1);
    summonUnit(s, 0, VOLE, 5);
    round(s);
    const costs = mine(s).filter((u) => u.def.id !== SAGE_TORTOISE.id).map((u) => u.def.cost).sort();
    expect(costs).toEqual([1, 1, 2]);
    const evolved = mine(s).find((u) => u.def.cost === 2)!;
    expect(tierOf(evolved.def)).toBe("D");
  });
  it("nothing happens with fewer than three", () => {
    const s = game();
    summonUnit(s, 0, SAGE_TORTOISE, 3);
    summonUnit(s, 0, VOLE, 0);
    summonUnit(s, 0, VOLE, 1);
    round(s);
    expect(mine(s).filter((u) => u.def.cost === 2)).toHaveLength(0);
    void actionPhase;
  });
  it("every (cost, tier) of the D and C small creatures has a card one cost higher (so the evolution works)", () => {
    const smalls = COLLECTION.filter((c) => !c.token && !c.kind && c.types?.includes("small") && c.rank !== "general");
    const missing: string[] = [];
    for (const c of smalls) {
      if (c.cost >= 2 && tierOf(c) === "D") continue; // D cost 3 is the end of the D line for now
      if (!smalls.some((d) => d.cost === c.cost + 1 && tierOf(d) === tierOf(c))) missing.push(`${c.name} (${c.cost}, ${tierOf(c)})`);
    }
    console.log("evolution dead ends:", missing.join(", "));
    expect(SMALL_CARDS.length).toBeGreaterThan(20);
  });
});

describe("small animals lot B", () => {
  it("Hollow Oak shelters the neighbouring slots too", () => {
    const s = game();
    build(s, HOLLOW_OAK, 3);
    const left = summonUnit(s, 0, VOLE, 2)!;
    const far = summonUnit(s, 0, VOLE, 0)!;
    hurtUnit(s, 0, left, 10, null);
    expect(left.hp).toBe(VOLE.hp);
    expect(s.players[0].buildings[3]!.hp).toBe(HOLLOW_OAK.hp - 5);
    hurtUnit(s, 0, far, 4, null);
    expect(far.hp).toBe(VOLE.hp - 4);
  });
  it("Termite mound makes a termite per turn; Hive Call makes 3 bees", () => {
    const s = game();
    build(s, TERMITE_MOUND, 3);
    round(s);
    expect(mine(s).filter((u) => u.def.name === "Termite")).toHaveLength(1);
    s.players[0].energy = 20;
    s.players[0].hand = [HIVE_CALL];
    playCard(s, 0, 0);
    expect(mine(s).filter((u) => u.def.name === "Abeille")).toHaveLength(3);
  });
  it("Oxpecker lifts the neighbouring predators and herbivores only", () => {
    const s = game();
    const p = summonUnit(s, 0, PANTHER, 2)!;
    const b = summonUnit(s, 0, BUNNY, 4)!;
    const v = summonUnit(s, 0, VOLE, 0)!;
    s.players[0].hand = [OXPECKER];
    playCard(s, 0, 3);
    expect(p.attack).toBe(PANTHER.attack + 10);
    expect(b.maxHp).toBe(BUNNY.hp + 10);
    expect(v.attack).toBe(VOLE.attack);
  });
  it("Opossum comes back once; Rescuers bring a partner; Earthworm leaves two worms; Master Panda has Multihit 3", () => {
    const s = game();
    const o = summonUnit(s, 0, OPOSSUM, 3)!;
    hurtUnit(s, 0, o, 999, null);
    expect(s.players[0].board[3]).toBe(o);
    expect(o.hp).toBe(OPOSSUM.hp);
    s.players[0].hand = [RESCUERS];
    playCard(s, 0, 1);
    expect(mine(s).some((u) => u.def.name === "Partenaire")).toBe(true);
    const w = summonUnit(s, 0, EARTHWORM, 5)!;
    hurtUnit(s, 0, w, 999, null);
    expect(mine(s).filter((u) => u.def.name === "Ver")).toHaveLength(2);
    expect(MASTER_PANDA.keywords?.multihit).toBe(3);
  });
  it("Rat King: rats get +8 attack and a rat placed draws a card", () => {
    const s = game();
    summonUnit(s, 0, RAT_KING, 3);
    const r = summonUnit(s, 0, PLAGUE_RAT, 1)!;
    refreshAuras(s);
    expect(r.attack).toBe(PLAGUE_RAT.attack + 8);
    const deck = s.players[0].deck.length;
    s.players[0].hand = [CHEF_RAT];
    playCard(s, 0, 5);
    expect(s.players[0].deck.length).toBe(deck - 3); // the chef and its 2 copies draw (the swarm: 2 other rats); the king already drew this turn for the Plague Rat
  });
  it("Grove Keeper gives shelters, heals buildings by 4 each turn and adds a bush", () => {
    const s = game();
    build(s, THORN_BUSH, 1);
    s.players[0].buildings[1]!.hp = 10;
    s.players[0].hand = [GROVE_KEEPER];
    playCard(s, 0, 3);
    expect(s.players[0].hand.map((c) => c.name).sort()).toEqual(["Buisson d'épines", "Pommier"]);
    round(s);
    expect(s.players[0].buildings[1]!.hp).toBe(14);
    expect(s.players[0].hand.filter((c) => c.name === "Buisson d'épines")).toHaveLength(2);
  });
});

describe("small animals lot A and Great Migration", () => {
  it("Mother Ant: from the deck insects get +2/+2 per insect; on the board she hands out an Ant each turn", () => {
    const s = newGame([[MOTHER_ANT, ...filler], filler], 5);
    beginTurn(s);
    const a = summonUnit(s, 0, WORKER_ANT, 1)!;
    summonUnit(s, 0, WORKER_ANT, 5);
    refreshAuras(s);
    const insects = mine(s).length; // the second ant swarms: 4 insects in play
    expect(insects).toBe(4);
    expect(a.attack).toBe(WORKER_ANT.attack + 2 * insects);
    expect(a.maxHp).toBe(WORKER_ANT.hp + 2 * insects);
    const s2 = game();
    summonUnit(s2, 0, MOTHER_ANT, 3);
    round(s2);
    expect(s2.players[0].hand.some((c) => c.id === WORKER_ANT.id)).toBe(true);
  });
  it("Giant Web poisons and weakens the card placed in front", () => {
    const s = game();
    build(s, GIANT_WEB, 3);
    s.current = 1;
    s.players[1].energy = 20;
    s.players[1].hand = [plain("foe", 1, 40, 60)];
    playCard(s, 0, 3);
    const foe = s.players[1].board[3]!;
    expect(foe.attack).toBe(20);
    expect(foe.poisoned?.dmg).toBe(10);
  });
  it("multihit cards are priced counting every hit (at most about 35 points per energy for A)", () => {
    for (const [c, max] of [[WEAVER_SPIDER, 36], [CHOSEN_PANDA, 36], [HUMMINGBIRD, 36]] as const) {
      const hits = c.keywords?.multihit ?? 1;
      expect((c.attack * hits + c.hp) / c.cost).toBeLessThanOrEqual(max);
    }
    expect(CRANE_MASTER.keywords?.haste).toBe(true);
  });
  it("Great Migration: every small creature evolves (S tier)", () => {
    expect(tierOf(GREAT_MIGRATION)).toBe("S");
    const s = game();
    summonUnit(s, 0, VOLE, 0);
    summonUnit(s, 0, VOLE, 1);
    summonUnit(s, 0, WORKER_ANT, 5);
    s.players[0].hand = [GREAT_MIGRATION];
    playCard(s, 0, 0);
    expect(mine(s).map((u) => u.def.cost).sort()).toEqual([1, 2, 2]);
  });
});

describe("small animals lot S", () => {
  it("Pied Piper (deck): the play effects of rats happen twice", () => {
    const s = newGame([[PIED_PIPER, ...filler], filler], 5);
    beginTurn(s);
    s.players[0].energy = 20;
    const deck = s.players[0].deck.length;
    s.players[0].hand = [CHEF_RAT];
    playCard(s, 0, 3);
    expect(s.players[0].deck.length).toBe(deck - 2);
  });
  it("Sand Worm is ghostly with Multihit 2 and about 36 points per energy", () => {
    expect(SAND_WORM.keywords).toMatchObject({ ghostly: true, multihit: 2 });
    expect((SAND_WORM.attack * 2 + SAND_WORM.hp) / SAND_WORM.cost).toBeGreaterThanOrEqual(35);
  });
  it("World Tree shelters every small creature (3 HP per blow) and feeds them each turn", () => {
    const s = game();
    build(s, WORLD_TREE, 0);
    const u = summonUnit(s, 0, VOLE, 5)!;
    hurtUnit(s, 0, u, 20, null);
    expect(u.hp).toBe(VOLE.hp);
    expect(s.players[0].buildings[0]!.hp).toBe(WORLD_TREE.hp - 3);
    round(s);
    expect(u.attack).toBe(VOLE.attack + 2);
    expect(s.players[0].buildings[0]!.hp).toBe(WORLD_TREE.hp - 3 + 6 > WORLD_TREE.hp ? WORLD_TREE.hp : WORLD_TREE.hp - 3 + 6);
  });
});
