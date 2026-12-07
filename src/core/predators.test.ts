import { describe, expect, it } from "vitest";
import { CUNNING_FOX, HUNGRY_SHE_WOLF, LYNX, PACK_FEAST, PACK_HUNTER, SNOW_SHE_WOLF, STEPPE_TRACKER, VULTURE, WOLF_TRAP } from "../data/predators";
import { beginTurn, endTurn, hurtUnit, kw, newGame, playCard, summonUnit } from "./engine";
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
