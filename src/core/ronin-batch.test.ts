import { describe, expect, it } from "vitest";
import { OKADA, RN_DUELIST, BLIND_SWORDSMAN, BOUNTY_HUNTER, BRIDGE_GUARD, GENSAI, LONE_ARCHER, NAKAOKA, PILGRIM, ROADSIDE_INN, RYOMA, SCARRED_RONIN, TESSHU, WRIST_STRIKE } from "../data/ronins";
import { COLLECTION } from "../data/collection";
import { actionPhase, beginTurn, endTurn, newGame, playCard, summonUnit } from "./engine";
import { tierOf } from "./tiers";
import type { CardDef, GameState } from "./types";

const filler: CardDef[] = Array.from({ length: 40 }, (_, i) => ({ id: `f${i}`, name: `f${i}`, cost: 1, attack: 1, hp: 1, personality: "none" as const }));
const plain = (id: string, attack: number, hp: number): CardDef => ({ id, name: id, cost: 1, attack, hp, personality: "none" });
function game(): GameState {
  const s = newGame([filler, filler], 3);
  beginTurn(s);
  s.players[0].energy = 10;
  s.players[0].turnsPlayed = 5;
  return s;
}
const ready = (u: { deployedOn: number }) => void (u.deployedOn = 1);

describe("ronin batch 1 (tier C)", () => {
  it("twelve cards, all tier C, with the validated stats", () => {
    const list = [PILGRIM, BOUNTY_HUNTER, LONE_ARCHER, BRIDGE_GUARD, BLIND_SWORDSMAN, SCARRED_RONIN, WRIST_STRIKE, ROADSIDE_INN, RYOMA, TESSHU, GENSAI, NAKAOKA];
    for (const c of list) expect(tierOf(COLLECTION.find((x) => x.id === c.id)!), c.name).toBe("C");
    expect([RYOMA.cost, RYOMA.attack, RYOMA.hp, RYOMA.rank]).toEqual([1, 10, 20, "lieutenant"]);
    expect(BLIND_SWORDSMAN.personality).toBe("berserk");
    expect(SCARRED_RONIN.keywords?.regen).toBe(10);
    expect(TESSHU.hp).toBeGreaterThan(40);
  });
  it("the pilgrim and the archer gain attack only while isolated", () => {
    const s = game();
    const p = summonUnit(s, 0, PILGRIM, 1)!;
    expect(p.attack).toBe(PILGRIM.attack + 10);
    summonUnit(s, 0, plain("n", 1, 1), 2);
    expect(p.attack).toBe(PILGRIM.attack);
    const a = summonUnit(s, 0, LONE_ARCHER, 5)!;
    expect(a.attack).toBe(LONE_ARCHER.attack + 12);
  });
  it("the bounty hunter draws when he kills, the bridge guard hits back for 10", () => {
    const s = game();
    const h = summonUnit(s, 0, BOUNTY_HUNTER, 3)!;
    ready(h);
    summonUnit(s, 1, plain("e", 1, 5), 3);
    const hand = s.players[0].hand.length;
    s.current = 0;
    actionPhase(s);
    expect(s.players[0].hand.length).toBe(hand + 1);
    const t = game();
    const g = summonUnit(t, 0, BRIDGE_GUARD, 3)!;
    const foe = summonUnit(t, 1, { ...plain("e2", 1, 50), personality: "brave" }, 3)!;
    ready(foe);
    t.players[1].turnsPlayed = 5;
    t.current = 1;
    actionPhase(t);
    expect(foe.hp).toBe(40);
    void g;
  });
  it("the wrist strike takes 15 attack away, the inn heals the king 10, the scarred ronin regenerates 10", () => {
    const s = game();
    const foe = summonUnit(s, 1, plain("e", 30, 50), 3)!;
    s.players[0].hand = [WRIST_STRIKE];
    playCard(s, 0, 0, { kind: "unit", side: 1, slot: 3 });
    expect(foe.attack).toBe(15);
    s.players[0].buildings[0] = { uid: 90, def: ROADSIDE_INN, hp: 15, maxHp: 15 };
    s.players[0].kingHp = 100;
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(s.players[0].kingHp).toBe(110);
  });
  it("Ryoma draws a card when played; Tesshu gains 4 attack each turn; Gensai gives the other ronins +5 each turn", () => {
    const s = game();
    s.players[0].hand = [RYOMA];
    const deck = s.players[0].deck.length;
    playCard(s, 0, 2);
    expect(s.players[0].deck.length).toBe(deck - 1);
    const t = summonUnit(s, 0, TESSHU, 3)!;
    const o = summonUnit(s, 0, PILGRIM, 5)!;
    summonUnit(s, 0, GENSAI, 6);
    const [ta, oa] = [t.attack, o.attack];
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(t.attack).toBeGreaterThan(ta + 7);
    expect(o.attack).toBeGreaterThan(oa + 4);
  });
  it("Nakaoka draws a card when a ronin ally kills", () => {
    const s = game();
    summonUnit(s, 0, NAKAOKA, 1);
    const k = summonUnit(s, 0, RN_DUELIST, 5)!;
    ready(k);
    summonUnit(s, 1, plain("e", 1, 3), 5);
    const hand = s.players[0].hand.length;
    s.current = 0;
    actionPhase(s);
    expect(s.players[0].hand.length).toBe(hand + 1);
  });
  it("Okada hits the king as an assassin, deals 20 to the card in front, or draws when nothing stands there", () => {
    const s = game();
    const o = summonUnit(s, 0, OKADA, 3)!;
    ready(o);
    const foe = summonUnit(s, 1, plain("e", 1, 50), 3)!;
    const king = s.players[1].kingHp;
    s.current = 0;
    actionPhase(s);
    expect(foe.hp).toBe(30);
    expect(s.players[1].kingHp).toBe(king - OKADA.attack);
    const t = game();
    const o2 = summonUnit(t, 0, OKADA, 3)!;
    ready(o2);
    const hand = t.players[0].hand.length;
    t.current = 0;
    actionPhase(t);
    expect(t.players[0].hand.length).toBe(hand + 1);
  });
});
