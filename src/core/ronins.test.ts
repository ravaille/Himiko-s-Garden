import { describe, expect, it } from "vitest";
import { BOKUDEN, HIMURA, ITTOSAI, KOJIRO, MUNENORI, MUSASHI, RN_BLADE, RN_VAGABOND, RO_BLADE_SWAP, RO_DUEL, RO_FOCUS } from "../data/ronins";
import { actionPhase, beginTurn, canOrder, duelToDeath, giveOrder, kw, newGame, playCard, spellSecondTargets, spellTargets, summonUnit } from "./engine";
import { refreshAuras } from "./effects";
import type { CardDef, GameState, Unit } from "./types";

const filler: CardDef[] = Array.from({ length: 30 }, (_, i) => ({ id: `f${i}`, name: `f${i}`, cost: 1, attack: 1, hp: 1, personality: "none" as const }));
const plain = (id: string, attack: number, hp: number, personality: CardDef["personality"] = "brave"): CardDef => ({ id, name: id, cost: 1, attack, hp, personality });

function game(deck0: CardDef[] = filler): GameState {
  const s = newGame([deck0, filler], 5);
  beginTurn(s);
  s.players[0].energy = 10;
  return s;
}

describe("duel to the death", () => {
  it("trades blows until one dies; the first striker has the edge", () => {
    const s = game();
    const a = summonUnit(s, 0, plain("a", 10, 30), 1)!;
    const b = summonUnit(s, 1, plain("b", 10, 30), 1)!;
    duelToDeath(s, 0, a, b);
    // a: 10,10,10 -> b dead after its 3rd blow, having dealt only 2 blows to a.
    expect(s.players[1].board[1]).toBeNull();
    expect(a.hp).toBe(10);
  });
  it("a duel spell asks for a friendly ronin, then an enemy card, and fights", () => {
    const s = game();
    s.players[0].hand = [RO_DUEL];
    const blade = summonUnit(s, 0, RN_BLADE, 1)!;
    summonUnit(s, 0, plain("other", 1, 1), 2);
    expect(spellTargets(s, 0, RO_DUEL)).toEqual([]); // no enemy to fight yet
    expect(spellSecondTargets(s, 0, RO_DUEL)).toEqual([]);
    const foe = summonUnit(s, 1, plain("foe", 5, 20), 4)!;
    expect(spellTargets(s, 0, RO_DUEL)).toEqual([{ kind: "unit", side: 0, slot: 1 }]); // only ronins
    expect(spellSecondTargets(s, 0, RO_DUEL)).toEqual([{ kind: "unit", side: 1, slot: 4 }]);
    expect(() => playCard(s, 0, 0, { kind: "unit", side: 0, slot: 1 })).toThrow(); // second pick missing
    playCard(s, 0, 0, { kind: "unit", side: 0, slot: 1 }, { kind: "unit", side: 1, slot: 4 });
    expect(foe.hp).toBeLessThanOrEqual(0);
    expect(s.players[1].board[4]).toBeNull();
    expect(blade.hp).toBeGreaterThan(0);
  });
  it("'Ta lame est ma lame' deals the friendly card's attack to the enemy, without retaliation", () => {
    const s = game();
    s.players[0].hand = [RO_BLADE_SWAP];
    const blade = summonUnit(s, 0, RN_BLADE, 1)!;
    const foe = summonUnit(s, 1, plain("foe", 50, 100), 4)!;
    refreshAuras(s);
    const atk = blade.attack;
    playCard(s, 0, 0, { kind: "unit", side: 0, slot: 1 }, { kind: "unit", side: 1, slot: 4 });
    expect(foe.hp).toBe(100 - atk);
    expect(blade.hp).toBe(blade.maxHp);
  });
});

// Vagabond: isolated bonus equals its printed attack (8).
const BASE = RN_VAGABOND.attack;
const ISO = 8;

describe("isolation", () => {
  it("a ronin is stronger with no friendly card next to it", () => {
    const s = game();
    const v = summonUnit(s, 0, RN_VAGABOND, 1)!;
    refreshAuras(s);
    expect(v.attack).toBe(BASE + ISO);
    summonUnit(s, 0, plain("buddy", 1, 1), 2);
    refreshAuras(s);
    expect(v.attack).toBe(BASE);
  });
  it("Concentration gives more when the picked ronin is isolated", () => {
    const s = game();
    s.players[0].hand = [RO_FOCUS, RO_FOCUS];
    const v = summonUnit(s, 0, RN_VAGABOND, 1)!;
    refreshAuras(s);
    playCard(s, 0, 0, { kind: "unit", side: 0, slot: 1 });
    expect(v.attack).toBe(BASE + ISO + 20);
    summonUnit(s, 0, plain("buddy", 1, 1), 2);
    refreshAuras(s);
    playCard(s, 0, 0, { kind: "unit", side: 0, slot: 1 });
    expect(v.attack).toBe(BASE + 8 + 20); // base + 20 from the first spell (permanent) + 8 now; the isolation bonus is gone
  });
});

describe("Musashi", () => {
  it("strikes once more for every empty slot of its side", () => {
    const s = game();
    const m = summonUnit(s, 0, MUSASHI, 3)!;
    refreshAuras(s);
    expect(kw(m).multihit).toBe(7); // 1 + 6 empty slots
    summonUnit(s, 0, plain("buddy", 1, 1), 0);
    summonUnit(s, 0, plain("buddy2", 1, 1), 6);
    refreshAuras(s);
    expect(kw(m).multihit).toBe(5);
  });
});

describe("Kojiro", () => {
  it("answers an attack with a duel to the death", () => {
    const s = game();
    const k = summonUnit(s, 1, KOJIRO, 3)!;
    const attacker = summonUnit(s, 0, plain("raider", 10, 60, "brave"), 3)!;
    attacker.deployedOn = -1;
    actionPhase(s);
    // Kojiro strikes first (25 per blow, two hits in a row do not exist in duels): raider has 60 HP, dies on Kojiro's 3rd blow.
    expect(s.players[0].board[3]).toBeNull();
    expect(k.hp).toBe(50 - 20); // took 2 blows of 10
  });
});

describe("Ittosai", () => {
  it("dodges the first blow of each enemy turn only", () => {
    const s = game();
    summonUnit(s, 1, ITTOSAI, 3);
    const a = summonUnit(s, 0, plain("raider", 10, 60, "brave"), 3)!;
    a.deployedOn = -1;
    const b = summonUnit(s, 0, plain("raider2", 10, 60, "brave"), 2)!;
    b.deployedOn = -1;
    actionPhase(s);
    // First attacker's blow cancelled; the second one hits (Ittosai has 6 HP and dies).
    expect(s.players[1].board[3]).toBeNull();
  });
});

describe("Himura", () => {
  it("lets an isolated cheap ronin that kills attack again, once per turn", () => {
    const s = game([HIMURA, ...filler]);
    const v = summonUnit(s, 0, { ...RN_VAGABOND, attack: 50 }, 3)!;
    v.deployedOn = -1;
    summonUnit(s, 1, plain("weak1", 1, 5), 3);
    summonUnit(s, 1, plain("weak2", 1, 5), 4);
    summonUnit(s, 1, plain("weak3", 1, 5), 2);
    actionPhase(s);
    // First attack kills the facing card, the extra attack kills one more, and no third one.
    const left = s.players[1].board.filter((u): u is Unit => !!u);
    expect(left).toHaveLength(1);
  });
});

describe("Munenori and Bokuden", () => {
  it("Munenori lets the player order any ronin", () => {
    const s = game();
    const v = summonUnit(s, 0, RN_VAGABOND, 1)!;
    expect(canOrder(v)).toBe(false);
    summonUnit(s, 0, MUNENORI, 4);
    refreshAuras(s);
    expect(canOrder(v)).toBe(true);
    const foe = summonUnit(s, 1, plain("foe", 1, 100), 5)!;
    giveOrder(s, 1, { kind: "unit", side: 1, slot: 5 });
    v.deployedOn = -1;
    actionPhase(s);
    expect(foe.hp).toBeLessThan(100);
  });
  it("Bokuden wears down the enemy in front of him each turn", () => {
    const s = game();
    summonUnit(s, 0, BOKUDEN, 3);
    const foe = summonUnit(s, 1, plain("foe", 12, 40), 3)!;
    beginTurn(s);
    expect(foe.attack).toBe(7);
  });
});
