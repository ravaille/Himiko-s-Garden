import { describe, expect, it } from "vitest";
import { HIJIKATA, HONDA, SAITO, SANADA, YOSHITSUNE, FRENZIED, HORSE_ARCHER, MESSENGER, MORNING_DRILL, SANCTUARY_KEEPER, SENSEI_LESSON, SPEARMAN, SWORDSMITH, WATCHTOWER } from "../data/samurai";
import { COLLECTION } from "../data/collection";
import { actionPhase, beginTurn, endTurn, hurtUnit, newGame, playCard, summonUnit } from "./engine";
import { tierOf } from "./tiers";
import type { CardDef, GameState } from "./types";

const filler: CardDef[] = Array.from({ length: 40 }, (_, i) => ({ id: `f${i}`, name: `f${i}`, cost: 1, attack: 1, hp: 1, personality: "none" as const }));
const plain = (id: string, attack: number, hp: number): CardDef => ({ id, name: id, cost: 1, attack, hp, personality: "none" });
function game(): GameState {
  const s = newGame([filler, filler], 3);
  beginTurn(s);
  s.players[0].energy = 10;
  return s;
}

describe("samurai batch 1 (tier C)", () => {
  it("all nine cards are in the collection at tier C", () => {
    for (const c of [SPEARMAN, MESSENGER, SANCTUARY_KEEPER, HORSE_ARCHER, FRENZIED, SWORDSMITH, MORNING_DRILL, SENSEI_LESSON, WATCHTOWER]) {
      const found = COLLECTION.find((x) => x.id === c.id);
      expect(found, c.name).toBeDefined();
      expect(tierOf(found!), c.name).toBe("C");
    }
  });
  it("the messenger draws a card when played", () => {
    const s = game();
    s.players[0].hand = [MESSENGER];
    const before = s.players[0].deck.length;
    playCard(s, 0, 2);
    expect(s.players[0].hand).toHaveLength(1);
    expect(s.players[0].deck.length).toBe(before - 1);
  });
  it("the frenzied samurai gains 5 attack each time he is hit", () => {
    const s = game();
    const u = summonUnit(s, 0, FRENZIED, 3)!;
    hurtUnit(s, 0, u, 4, null, 1);
    expect(u.attack).toBe(FRENZIED.attack + 5);
  });
  it("the sanctuary keeper heals the most wounded ally 8 at the end of the turn", () => {
    const s = game();
    summonUnit(s, 0, SANCTUARY_KEEPER, 2);
    const hurt = summonUnit(s, 0, plain("h", 10, 40), 3)!;
    hurt.hp = 20;
    endTurn(s);
    expect(hurt.hp).toBe(28);
  });
  it("the swordsmith buffs a random ally +10 attack, +5 HP every turn", () => {
    const s = game();
    const ally = summonUnit(s, 0, plain("a", 10, 10), 3)!;
    s.players[0].board.forEach((u) => u && u !== ally && u.def.id === "none");
    summonUnit(s, 0, SWORDSMITH, 2);
    const total = () => s.players[0].board.reduce((n, u) => n + (u ? u.attack : 0), 0);
    const before = total();
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(total()).toBeGreaterThanOrEqual(before + 10);
  });
  it("the drill buffs an ally +12/+10 and the lesson deals 28 and heals the king 12", () => {
    const s = game();
    const ally = summonUnit(s, 0, plain("a", 10, 10), 3)!;
    s.players[0].hand = [MORNING_DRILL];
    playCard(s, 0, 0, { kind: "unit", side: 0, slot: 3 });
    expect(ally.attack).toBe(22);
    expect(ally.hp).toBe(20);
    const foe = summonUnit(s, 1, plain("e", 5, 50), 3)!;
    s.players[0].kingHp = 100;
    s.players[0].hand = [SENSEI_LESSON];
    playCard(s, 0, 0, { kind: "unit", side: 1, slot: 3 });
    expect(foe.hp).toBe(22);
    expect(s.players[0].kingHp).toBe(112);
  });
  it("the watchtower hits its attacker for 10", () => {
    const s = game();
    s.players[1].buildings[3] = { uid: 99, def: WATCHTOWER, hp: 25, maxHp: 25 };
    const foe = summonUnit(s, 1, plain("e", 5, 50), 3)!;
    void foe;
    const atk = summonUnit(s, 0, plain("atk", 1, 50), 3)!;
    atk.deployedOn = 1;
    s.players[0].turnsPlayed = 5;
    s.current = 0;
    actionPhase(s);
    expect(atk.hp).toBe(40);
  });

  it("batch 2: five tier B officers, three lieutenants and two colonels, none a duplicate name", () => {
    const list = [SAITO, HIJIKATA, HONDA, SANADA, YOSHITSUNE];
    expect(list.map((c) => c.rank)).toEqual(["lieutenant", "lieutenant", "lieutenant", "colonel", "colonel"]);
    for (const c of list) expect(tierOf(COLLECTION.find((x) => x.id === c.id)!), c.name).toBe("B");
    const names = COLLECTION.filter((c) => !c.token).map((c) => c.name);
    expect(new Set(names).size).toBe(names.length);
  });
  it("Hijikata attacks again when he kills a card", () => {
    const s = game();
    const h = summonUnit(s, 0, HIJIKATA, 3)!;
    h.deployedOn = 1;
    s.players[0].turnsPlayed = 5;
    summonUnit(s, 1, plain("a", 1, 10), 3);
    const king = s.players[1].kingHp;
    s.current = 0;
    actionPhase(s);
    expect(s.players[1].board[3]).toBeNull();
    expect(s.players[1].kingHp).toBe(king - 22); // the first blow kills, the second goes to the king
  });
  it("Honda heals himself and his allies 12 at the start of his turn", () => {
    const s = game();
    const honda = summonUnit(s, 0, HONDA, 3)!;
    const ally = summonUnit(s, 0, plain("a", 5, 40), 2)!;
    honda.hp = 20;
    ally.hp = 10;
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(honda.hp).toBe(32);
    expect(ally.hp).toBe(22);
  });
  it("Sanada deals 10 to the enemy king each time another samurai is played", () => {
    const s = game();
    summonUnit(s, 0, SANADA, 3);
    s.players[0].hand = [SPEARMAN];
    const before = s.players[1].kingHp;
    playCard(s, 0, 2);
    expect(s.players[1].kingHp).toBe(before - 10);
  });
  it("Saito and Yoshitsune act the turn they are played", () => {
    expect(SAITO.keywords?.haste).toBe(true);
    expect(YOSHITSUNE.keywords?.haste).toBe(true);
  });
});
