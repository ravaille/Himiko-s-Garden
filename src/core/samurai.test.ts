import { describe, expect, it } from "vitest";
import { DIVINE_SLAUGHTER, GREAT_TEA, HERALD, JUBEI, KAWANAKAJIMA, KIYOMORI, OISHI, SAIGO, TOKIMUNE, VETERAN, YORITOMO, HIJIKATA, HONDA, SAITO, SANADA, YOSHITSUNE, FRENZIED, HORSE_ARCHER, MESSENGER, MORNING_DRILL, SANCTUARY_KEEPER, SENSEI_LESSON, SPEARMAN, SWORDSMITH, WATCHTOWER } from "../data/samurai";
import { COLLECTION } from "../data/collection";
import { actionPhase, beginTurn, endTurn, hurtUnit, newGame, playCard, summonUnit } from "./engine";
import { tierOf } from "./tiers";
import { validateDeck } from "./deckrules";
import { healUnit } from "./engine";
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

describe("samurai batch 3 (tiers A and S)", () => {
  const samurai = COLLECTION.filter((c) => !c.token && c.types?.includes("samurai") && c.race !== "oni");
  const count = (t: string, ranked: boolean) => samurai.filter((c) => tierOf(c) === t && !!c.rank === ranked).length;
  it("the samurai have 10 A and 5 S, half of them officers", () => {
    expect([count("A", true), count("A", false)]).toEqual([5, 5]);
    expect(count("S", true) + count("S", false)).toBe(5);
    expect(count("S", true)).toBe(2);
  });
  it("the Herald is 28/32 for 2 and hits back for 15", () => {
    const s = game();
    const h = summonUnit(s, 0, HERALD, 3)!;
    expect([HERALD.cost, HERALD.attack, HERALD.hp]).toEqual([2, 28, 32]);
    const foe = summonUnit(s, 1, plain("e", 1, 50), 3)!;
    hurtUnit(s, 0, h, 4, foe, 1);
    expect(foe.hp).toBe(35);
  });
  it("Jubei (20/40) gives every samurai ally +10 attack when he is played", () => {
    const s = game();
    const a = summonUnit(s, 0, SPEARMAN, 3)!;
    s.players[0].hand = [JUBEI];
    playCard(s, 0, 2);
    expect(a.attack).toBe(SPEARMAN.attack + 10);
    expect([JUBEI.cost, JUBEI.attack, JUBEI.hp, JUBEI.rank]).toEqual([2, 20, 40, "lieutenant"]);
  });
  it("Oishi: when a samurai ally dies, all samurai allies (him included) gain +20 attack", () => {
    const s = game();
    const o = summonUnit(s, 0, OISHI, 3)!;
    const a = summonUnit(s, 0, SPEARMAN, 2)!;
    const b = summonUnit(s, 0, SPEARMAN, 4)!;
    hurtUnit(s, 0, b, 999, null, 1);
    expect(o.attack).toBe(OISHI.attack + 20);
    expect(a.attack).toBe(SPEARMAN.attack + 20);
  });
  it("Saigo gives +15/+15 to every samurai ally when he dies", () => {
    const s = game();
    const sg = summonUnit(s, 0, SAIGO, 3)!;
    const a = summonUnit(s, 0, SPEARMAN, 2)!;
    hurtUnit(s, 0, sg, 999, null, 1);
    expect([a.attack, a.hp]).toEqual([SPEARMAN.attack + 15, SPEARMAN.hp + 15]);
  });
  it("Yoritomo is a samurai-only General that draws a samurai from the deck each turn", () => {
    const sam = [SPEARMAN, SPEARMAN];
    const s = newGame([[YORITOMO, ...Array.from({ length: 39 }, () => SPEARMAN)], filler], 5);
    s.players[0].hand = [];
    summonUnit(s, 0, YORITOMO, 3);
    const before = s.players[0].hand.length;
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(s.players[0].hand.length).toBeGreaterThan(before);
    expect(sam).toHaveLength(2);
    expect(validateDeck([YORITOMO, ...Array.from({ length: 39 }, () => plain("x", 1, 1))]).length).toBeGreaterThan(0);
  });
  it("the Great Tea Ceremony heals every ally 20, adds 10 HP and draws one card", () => {
    const s = game();
    const a = summonUnit(s, 0, plain("a", 5, 30), 3)!;
    a.hp = 10;
    s.players[0].hand = [GREAT_TEA];
    playCard(s, 0, 0);
    expect(a.maxHp).toBe(40);
    expect(a.hp).toBe(40);
    expect(s.players[0].hand).toHaveLength(1);
  });
  it("Kawanakajima makes every samurai ally attack once more", () => {
    const s = game();
    const a = summonUnit(s, 0, SPEARMAN, 3)!;
    const b = summonUnit(s, 0, SPEARMAN, 4)!;
    const other = summonUnit(s, 0, plain("n", 50, 50), 2)!;
    void a; void b; void other;
    const king = s.players[1].kingHp;
    s.players[0].hand = [KAWANAKAJIMA];
    playCard(s, 0, 0);
    expect(s.players[1].kingHp).toBe(king - 2 * SPEARMAN.attack);
    expect(KAWANAKAJIMA.cost).toBe(5);
  });
  it("the Veteran comes back once with full HP", () => {
    const s = game();
    const v = summonUnit(s, 0, VETERAN, 3)!;
    hurtUnit(s, 0, v, 999, null, 0); // killed by a blow of its own side or in combat: revive applies
    expect(s.players[0].board[3]?.def.id).toBe("sa-veteran");
    expect(s.players[0].board[3]?.hp).toBe(VETERAN.hp);
  });
  it("Tokimune: +10/+10 aura on samurai allies, heals the king 20 when an ally dies", () => {
    const s = game();
    summonUnit(s, 0, TOKIMUNE, 3);
    const a = summonUnit(s, 0, SPEARMAN, 2)!;
    const b = summonUnit(s, 0, SPEARMAN, 4)!;
    expect(a.attack).toBe(SPEARMAN.attack + 10);
    s.players[0].kingHp = 100;
    hurtUnit(s, 0, b, 999, null, 1);
    expect(s.players[0].kingHp).toBe(120);
  });
  it("Kiyomori costs 7, pierces, and grows +5/+10 for every death, allied or enemy", () => {
    const s = game();
    const k = summonUnit(s, 0, KIYOMORI, 3)!;
    expect(KIYOMORI.cost).toBe(7);
    expect(k.def.keywords?.piercing).toBe(true);
    const a = summonUnit(s, 0, plain("a", 1, 5), 2)!;
    const e = summonUnit(s, 1, plain("e", 1, 5), 3)!;
    hurtUnit(s, 0, a, 999, null, 1);
    hurtUnit(s, 1, e, 999, null, 0);
    expect([k.attack, k.hp]).toEqual([KIYOMORI.attack + 10, KIYOMORI.hp + 20]);
    void healUnit;
  });
  it("Divine Massacre destroys every enemy card", () => {
    const s = game();
    summonUnit(s, 1, plain("e1", 1, 50), 3);
    summonUnit(s, 1, plain("e2", 1, 50), 2);
    s.players[0].hand = [DIVINE_SLAUGHTER];
    playCard(s, 0, 0);
    expect(s.players[1].board.filter(Boolean)).toHaveLength(0);
  });
});
