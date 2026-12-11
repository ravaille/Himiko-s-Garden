import { describe, expect, it } from "vitest";
import { LION_KING, LEVIATHAN_SEA, NATURE_HUNGER, WINTER_BEAR, ANACONDA, FENRIR, GAZELLE_TOKEN, GREAT_WHITE, HUNTING_PACK, SABERTOOTH, WATERING_HOLE, AMBUSH_CROCODILE, BLACK_MAMBA, CHAMELEON, FOOD_CHAIN, GOLDEN_EAGLE, ORCA, PIRANHA_SHOAL, SAVANNA_LION, SMOKING_CARCASS, TETHERED_GOAT, CUNNING_FOX, HUNGRY_SHE_WOLF, LYNX, PACK_FEAST, PACK_HUNTER, SNOW_SHE_WOLF, STEPPE_TRACKER, VULTURE, WOLF_TRAP } from "../data/predators";
import { actionPhase, beginTurn, endTurn, hurtUnit, kw, newGame, playCard, summonUnit } from "./engine";
import type { CardDef, GameState, Unit } from "./types";

const filler: CardDef[] = Array.from({ length: 30 }, (_, i) => ({ id: `f${i}`, name: `f${i}`, cost: 1, attack: 1, hp: 1, personality: "none" as const }));
const plain = (id: string, cost: number, attack: number, hp: number): CardDef => ({ id, name: id, cost, attack, hp, personality: "brave" });
function game(): GameState {
  const s = newGame([filler, filler], 5);
  beginTurn(s);
  s.players[0].energy = 20;
  return s;
}
const mine = (s: GameState) => s.players[0].board.filter((u): u is Unit => !!u);

describe("predators lot C", () => {
  it("Hungry She-Wolf eats the weakest cheaper ally and absorbs its stats", () => {
    const s = game();
    const weak = summonUnit(s, 0, plain("weak", 1, 3, 4), 1)!;
    summonUnit(s, 0, plain("same-cost", 2, 1, 1), 5);
    s.players[0].hand = [HUNGRY_SHE_WOLF];
    playCard(s, 0, 3);
    const wolf = mine(s).find((u) => u.def.id === HUNGRY_SHE_WOLF.id)!;
    expect(s.players[0].board.includes(weak)).toBe(false);
    expect(wolf.attack).toBe(HUNGRY_SHE_WOLF.attack + 3);
    expect(wolf.maxHp).toBe(HUNGRY_SHE_WOLF.hp + 4);
    expect(mine(s).some((u) => u.def.id === "same-cost")).toBe(true);
  });
  it("eating with haste and multihit (higher ranks): Multihit = 1 + the eaten cost", () => {
    const s = game();
    summonUnit(s, 0, plain("prey", 2, 1, 1), 1);
    const big: CardDef = { ...plain("big", 4, 10, 10), effects: [{ on: "play", do: [{ kind: "eat", gain: ["haste", "multihit"] }] }] };
    s.players[0].hand = [big];
    playCard(s, 0, 3);
    const u = s.players[0].board[3]!;
    expect(kw(u).haste).toBe(true);
    expect(kw(u).multihit).toBe(3);
    expect(u.attack).toBe(10);
  });
  it("Lynx has haste; the Fox dodges once per turn", () => {
    expect(LYNX.keywords?.haste).toBe(true);
    const s = game();
    const fox = summonUnit(s, 0, CUNNING_FOX, 3)!;
    expect(fox.def.effects?.[0].on).toBe("attacked");
  });
  it("Vulture grows on every death, ally or enemy", () => {
    const s = game();
    const v = summonUnit(s, 0, VULTURE, 3)!;
    const a = summonUnit(s, 0, plain("a", 1, 1, 1), 1)!;
    const e = summonUnit(s, 1, plain("e", 1, 1, 1), 3)!;
    hurtUnit(s, 0, a, 99, null);
    hurtUnit(s, 1, e, 99, null);
    expect(v.attack).toBe(VULTURE.attack + 6);
    expect(v.maxHp).toBe(VULTURE.hp + 6);
  });
  it("Wolf Trap hurts the attacker; Feast gives +5 per cheap ally to predators", () => {
    expect(WOLF_TRAP.effects?.[0].on).toBe("slotAttacked");
    const s = game();
    const p = summonUnit(s, 0, LYNX, 3)!;
    summonUnit(s, 0, plain("c1", 1, 1, 1), 1);
    summonUnit(s, 0, plain("c1b", 0, 1, 1), 5);
    s.players[0].hand = [PACK_FEAST];
    playCard(s, 0, 0);
    expect(p.attack).toBe(LYNX.attack + 10);
  });
  it("Pack Hunter draws when a predator is placed (once per turn); Tracker fetches one", () => {
    const s = game();
    summonUnit(s, 0, PACK_HUNTER, 3);
    s.players[0].hand = [LYNX, LYNX];
    const deck = s.players[0].deck.length;
    playCard(s, 0, 1);
    playCard(s, 0, 5);
    expect(s.players[0].deck.length).toBe(deck - 1);
    const s2 = game();
    s2.players[0].deck = [LYNX, ...s2.players[0].deck];
    s2.players[0].hand = [STEPPE_TRACKER];
    playCard(s2, 0, 3);
    expect(s2.players[0].hand.some((c) => c.id === LYNX.id)).toBe(true);
  });
  it("Snow She-Wolf heals the most wounded ally by 10 each turn", () => {
    const s = game();
    summonUnit(s, 0, SNOW_SHE_WOLF, 3);
    const a = summonUnit(s, 0, plain("a", 1, 5, 50), 1)!;
    a.hp = 20;
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(a.hp).toBe(30);
    void kw;
  });
});

describe("predators lot B", () => {
  it("Tethered Goat brings 3 kids; Carcass 2 carrions then 1 per turn; Piranhas have haste", () => {
    const s = game();
    s.players[0].hand = [TETHERED_GOAT, SMOKING_CARCASS, PIRANHA_SHOAL];
    playCard(s, 0, 3);
    expect(mine(s)).toHaveLength(4);
    playCard(s, 0, 0);
    expect(mine(s)).toHaveLength(6);
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(mine(s)).toHaveLength(7);
    s.players[0].energy = 20;
    s.players[0].hand = [PIRANHA_SHOAL];
    s.players[0].board = [null, null, null, null, null, null, null];
    playCard(s, 0, 0);
    expect(mine(s)).toHaveLength(5);
    expect(kw(mine(s)[0]).haste).toBe(true);
  });
  it("Lion eats for stats and haste; Orca eats each turn; Food Chain makes every predator eat", () => {
    const s = game();
    summonUnit(s, 0, plain("prey", 1, 4, 4), 1);
    s.players[0].hand = [SAVANNA_LION];
    playCard(s, 0, 3);
    const lion = mine(s).find((u) => u.def.id === SAVANNA_LION.id)!;
    expect(lion.attack).toBe(SAVANNA_LION.attack + 4);
    expect(kw(lion).haste).toBe(true);
    const s2 = game();
    const orca = summonUnit(s2, 0, ORCA, 3)!;
    summonUnit(s2, 0, plain("a", 1, 2, 2), 1);
    summonUnit(s2, 0, plain("b", 1, 3, 3), 5);
    endTurn(s2);
    beginTurn(s2);
    endTurn(s2);
    beginTurn(s2);
    expect(orca.attack).toBe(ORCA.attack + 2);
    const s3 = game();
    const l1 = summonUnit(s3, 0, LYNX, 1)!;
    const l2 = summonUnit(s3, 0, LYNX, 5)!;
    summonUnit(s3, 0, plain("x", 1, 2, 2), 0);
    summonUnit(s3, 0, plain("y", 1, 3, 3), 6);
    s3.players[0].hand = [FOOD_CHAIN];
    playCard(s3, 0, 0);
    expect(l1.attack + l2.attack).toBe(LYNX.attack * 2 + 5);
  });
  it("Crocodile ambushes the card placed in front; Eagle stings the strongest enemy", () => {
    const s2 = game();
    summonUnit(s2, 0, AMBUSH_CROCODILE, 3);
    s2.players[1].energy = 20;
    s2.players[1].hand = [plain("foe", 1, 5, 30)];
    s2.current = 1;
    playCard(s2, 0, 3);
    expect(s2.players[1].board[3]!.hp).toBe(10);
    const s3 = game();
    const big = summonUnit(s3, 1, plain("big", 1, 5, 50), 2)!;
    s3.players[0].hand = [GOLDEN_EAGLE];
    playCard(s3, 0, 3);
    expect(big.hp).toBe(35);
  });
  it("Chameleon copies the enemy in front; Mamba poisons what attacks it", () => {
    const s = game();
    summonUnit(s, 1, plain("e", 1, 22, 33), 3);
    s.players[0].hand = [CHAMELEON];
    playCard(s, 0, 3);
    expect(s.players[0].board[3]!.attack).toBe(22);
    expect(s.players[0].board[3]!.hp).toBe(33);
    expect(BLACK_MAMBA.effects?.[0].do[0]).toMatchObject({ kind: "poison", to: "source" });
  });
});

describe("predators lot A", () => {
  it("Sabertooth eats for stats and Multihit (1 + cost); Fenrir eats each turn and buffs predators", () => {
    const s = game();
    summonUnit(s, 0, plain("prey", 2, 4, 4), 1);
    s.players[0].hand = [SABERTOOTH];
    playCard(s, 0, 3);
    const t = s.players[0].board[3]!;
    expect(kw(t).multihit).toBe(3);
    expect(t.attack).toBe(SABERTOOTH.attack + 4);
    const s2 = game();
    const f = summonUnit(s2, 0, FENRIR, 3)!;
    const l = summonUnit(s2, 0, LYNX, 1)!;
    summonUnit(s2, 0, plain("snack", 1, 3, 3), 5);
    endTurn(s2);
    beginTurn(s2);
    endTurn(s2);
    beginTurn(s2);
    expect(f.attack).toBe(FENRIR.attack + 3);
    expect(l.attack).toBe(LYNX.attack + 6);
    expect(kw(f).multihit).toBe(2);
  });
  it("Great White has lifesteal and attacks again after a kill", () => {
    expect(GREAT_WHITE.keywords?.lifesteal).toBe(true);
    expect(GREAT_WHITE.effects?.[0]).toMatchObject({ on: "kill" });
  });
  it("Anaconda weakens what it hits by 40%", () => {
    const s = game();
    const a = summonUnit(s, 0, ANACONDA, 3)!;
    a.deployedOn = -1;
    const e = summonUnit(s, 1, plain("e", 1, 50, 500), 3)!;
    actionPhase(s);
    expect(e.attack).toBe(30);
  });
  it("Watering Hole feeds 2 Gazelles per turn; Hunting Pack makes predators attack again", () => {
    const s = game();
    s.players[0].hand = [WATERING_HOLE];
    playCard(s, 0, 3);
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(mine(s).filter((u) => u.def.id === GAZELLE_TOKEN.id)).toHaveLength(2);
    const s2 = game();
    const lynx = summonUnit(s2, 0, { ...plain("pred", 1, 26, 16), types: ["beast", "predator"] }, 3)!;
    const foe = summonUnit(s2, 1, plain("foe", 1, 1, 100), 3)!;
    lynx.deployedOn = -1;
    s2.players[0].hand = [HUNTING_PACK];
    playCard(s2, 0, 0);
    expect(foe.hp).toBe(100 - lynx.attack);
  });
});

describe("predators lot S", () => {
  it("Lion King: a placed predator devours a cheap enemy whose HP is at most half its attack", () => {
    const s = game();
    summonUnit(s, 0, LION_KING, 0);
    const small = summonUnit(s, 1, plain("small", 2, 5, 10), 1)!;
    const tough = summonUnit(s, 1, plain("tough", 2, 5, 20), 2)!;
    const dear = summonUnit(s, 1, plain("dear", 3, 5, 5), 4)!;
    s.players[0].hand = [{ ...plain("p", 1, 20, 20), types: ["beast", "predator"] }];
    playCard(s, 0, 6);
    expect(s.players[1].board.includes(small)).toBe(false);
    expect(s.players[1].board.includes(tough)).toBe(true);
    expect(s.players[1].board.includes(dear)).toBe(true);
    expect(s.players[0].board[6]!.attack).toBe(25);
  });
  it("Leviathan eats an enemy that costs less and has fewer HP than its attack", () => {
    const s = game();
    const lev = summonUnit(s, 0, LEVIATHAN_SEA, 3)!;
    const meal = summonUnit(s, 1, plain("meal", 2, 7, 80), 1)!;
    const toobig = summonUnit(s, 1, plain("big", 2, 70, 100), 5)!;
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(s.players[1].board.includes(meal)).toBe(false);
    expect(s.players[1].board.includes(toobig)).toBe(true);
    expect(lev.attack).toBe(LEVIATHAN_SEA.attack + 7);
  });
  it("Nature's Hunger: each predator eats a cheaper enemy first, stats and Multihit", () => {
    const s = game();
    const p = summonUnit(s, 0, SAVANNA_LION, 3)!;
    summonUnit(s, 1, plain("e", 2, 5, 5), 3);
    s.players[0].hand = [NATURE_HUNGER];
    playCard(s, 0, 0);
    expect(p.attack).toBe(SAVANNA_LION.attack + 5);
    expect(kw(p).multihit).toBe(3);
    expect(s.players[1].board[3]).toBeNull();
  });
  it("Winter Bear hibernates 3 turns, then wakes up as a 110/160 Bear with Multihit 2", () => {
    const s = game();
    summonUnit(s, 0, WINTER_BEAR, 3);
    for (let i = 0; i < 3; i++) {
      endTurn(s);
      beginTurn(s);
      endTurn(s);
      beginTurn(s);
    }
    const b = s.players[0].board[3]!;
    expect(b.def.name).toBe("Ours éveillé");
    expect(b.attack).toBe(110);
    expect(kw(b).multihit).toBe(2);
  });
});
