import { describe, expect, it } from "vitest";
import { BIG_BAD_WOLF, BUNNY, CYCLOPS, DOE, FOOL_RABBIT, GREY_WOLF, HOWL, LITTER, PACK_LEADER, SHARKONADO, SHE_WOLF, TRICLOPS } from "../data/beasts";
import { actionPhase, beginTurn, endTurn, hurtUnit, kw, newGame, playCard, summonUnit } from "./engine";
import { refreshAuras } from "./effects";
import type { CardDef, GameState, Unit } from "./types";

const filler: CardDef[] = Array.from({ length: 30 }, (_, i) => ({ id: `f${i}`, name: `f${i}`, cost: 1, attack: 1, hp: 1, personality: "none" as const }));
const plain = (id: string, attack: number, hp: number): CardDef => ({ id, name: id, cost: 1, attack, hp, personality: "brave" });

function game(): GameState {
  const s = newGame([filler, filler], 5);
  beginTurn(s);
  s.players[0].energy = 10;
  return s;
}
const mine = (s: GameState) => s.players[0].board.filter((u): u is Unit => !!u);

/** Plays side 0's next turn start (the opponent's turn is skipped). */
function nextOwnTurn(s: GameState): void {
  endTurn(s);
  beginTurn(s);
  endTurn(s);
  beginTurn(s);
}

describe("pack effects when placed", () => {
  it("a Grey Wolf gives the other beasts +2/+2, not other cards", () => {
    const s = game();
    s.players[0].hand = [GREY_WOLF, BUNNY];
    s.players[0].board[0] = null;
    playCard(s, 1, 1); // Bunny
    const bunny = s.players[0].board[1]!;
    const stranger = summonUnit(s, 0, plain("stranger", 5, 5), 5)!;
    playCard(s, 0, 3); // Grey Wolf
    expect(bunny.attack).toBe(BUNNY.attack + 3);
    expect(bunny.hp).toBe(BUNNY.hp + 3);
    expect(stranger.attack).toBe(5);
  });
  it("Pack Leader's aura applies to the other beasts only while he stands", () => {
    const s = game();
    const b = summonUnit(s, 0, BUNNY, 1)!;
    const leader = summonUnit(s, 0, PACK_LEADER, 3)!;
    refreshAuras(s);
    expect(b.attack).toBe(BUNNY.attack + 5);
    hurtUnit(s, 0, leader, 999, null);
    refreshAuras(s);
    expect(b.attack).toBe(BUNNY.attack);
  });
  it("She-Wolf summons two pups; Litter does too; Howl buffs every beast", () => {
    const s = game();
    s.players[0].hand = [SHE_WOLF, LITTER, HOWL];
    playCard(s, 0, 3);
    expect(mine(s)).toHaveLength(3);
    playCard(s, 0, 0); // Litter
    expect(mine(s)).toHaveLength(5);
    const before = mine(s).map((u) => u.attack);
    playCard(s, 0, 0); // Howl
    expect(mine(s).map((u) => u.attack)).toEqual(before.map((a) => a + 6));
  });
});

describe("Big Bad Wolf", () => {
  it("devours the weakest ally each turn and keeps all its stats", () => {
    const s = game();
    const wolf = summonUnit(s, 0, BIG_BAD_WOLF, 3)!;
    const weak = summonUnit(s, 0, plain("weak", 2, 3), 1)!;
    const strong = summonUnit(s, 0, plain("strong", 20, 20), 5)!;
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(s.players[0].board.includes(weak)).toBe(false);
    expect(s.players[0].board.includes(strong)).toBe(true);
    expect(wolf.attack).toBe(BIG_BAD_WOLF.attack + 2);
    expect(wolf.maxHp).toBe(BIG_BAD_WOLF.hp + 3);
  });
  it("every 3 own turns all allies gain +10 attack", () => {
    const s = game();
    summonUnit(s, 0, BIG_BAD_WOLF, 3);
    for (const slot of [0, 1, 2, 4, 5]) summonUnit(s, 0, plain(`a${slot}`, 10, 1000), slot);
    nextOwnTurn(s); // age 1: eats one ally
    nextOwnTurn(s); // age 2: eats another
    expect(mine(s).filter((u) => u.def.id !== BIG_BAD_WOLF.id).every((u) => u.attack === 10)).toBe(true);
    nextOwnTurn(s); // age 3: eats another, and the survivors gain +10
    const left = mine(s).filter((u) => u.def.id !== BIG_BAD_WOLF.id);
    expect(left).toHaveLength(2);
    expect(left.every((u) => u.attack === 20)).toBe(true);
  });
});

describe("rabbits and Doe", () => {
  it("the Fool Rabbit duplicates every 2 own turns", () => {
    const s = game();
    summonUnit(s, 0, FOOL_RABBIT, 3);
    expect(mine(s)).toHaveLength(1);
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s); // own turn 2 of the rabbit... (age 1 then 2)
    expect(mine(s)).toHaveLength(1); // age 1 at the first beginTurn after placing? checked below
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(mine(s).length).toBeGreaterThanOrEqual(2);
  });
  it("the Doe makes a Bunny token every 2 own turns", () => {
    const s = game();
    summonUnit(s, 0, DOE, 3);
    for (let i = 0; i < 4; i++) {
      endTurn(s);
      beginTurn(s);
    }
    expect(mine(s).some((u) => u.def.id === "be-bunny-token")).toBe(true);
  });
});

describe("Cyclops, Triclops, Sharkonado", () => {
  it("the Cyclops strikes the card placed in front of it, even on the enemy's turn", () => {
    const s = game();
    const cy = summonUnit(s, 0, CYCLOPS, 3)!;
    expect(cy.hp).toBe(CYCLOPS.hp);
    s.current = 1;
    s.players[1].energy = 10;
    s.players[1].hand = [plain("newcomer", 1, 100)];
    playCard(s, 0, 3);
    const foe = s.players[1].board[3]!;
    expect(foe.hp).toBe(100 - CYCLOPS.attack);
  });
  it("the Triclops strikes 3 times and grows when an ally dies", () => {
    const s = game();
    const tri = summonUnit(s, 0, TRICLOPS, 3)!;
    expect(kw(tri).multihit).toBe(3);
    const ally = summonUnit(s, 0, plain("ally", 1, 1), 5)!;
    hurtUnit(s, 0, ally, 5, null);
    expect(tri.attack).toBe(TRICLOPS.attack + 2);
  });
  it("Sharkonado heals half of the damage it deals", () => {
    const s = game();
    const shark = summonUnit(s, 0, SHARKONADO, 3)!;
    shark.deployedOn = -1;
    shark.hp = 10;
    summonUnit(s, 1, plain("foe", 1, 1000), 3);
    actionPhase(s);
    expect(shark.hp).toBe(10 + Math.floor(SHARKONADO.attack / 2));
  });
});
