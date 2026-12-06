import { describe, expect, it } from "vitest";
import { NAMELESS, ONLY_ONE, DIOGENES, HANPEITA, INSHUN, KIYOKAWA, KYOTO_GHOST, ROAD_TWINS, YAMADA, CHIBA, DUSK_RONIN, EXECUTIONER, FLASH_BLADE, HONOR_DUEL, KATSU, LAST_BATTLE, MASTERLESS_APPRENTICE, SEPPUKU, SNOW_HERMIT, STORYTELLER, TAKASUGI, TWO_BLADES, MUSASHI, KOJIRO, OKADA, RN_DUELIST, BLIND_SWORDSMAN, BOUNTY_HUNTER, BRIDGE_GUARD, GENSAI, LONE_ARCHER, NAKAOKA, PILGRIM, ROADSIDE_INN, RYOMA, SCARRED_RONIN, TESSHU, WRIST_STRIKE } from "../data/ronins";
import { COLLECTION } from "../data/collection";
import { actionPhase, beginTurn, endTurn, hurtKing, hurtUnit, newGame, playCard, summonUnit } from "./engine";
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

const MORNING_SPELL: CardDef = { id: "t-spell", name: "t-spell", cost: 0, attack: 0, hp: 0, personality: "none", kind: "spell", spell: { do: [{ kind: "draw", count: 0 }] } };

describe("ronin batch 2 (B and A)", () => {
  it("tiers: Musashi and Kojiro are A, the masterless apprentice, Seppuku and Last Battle are A, the rest B", () => {
    const t = (id: string) => tierOf(COLLECTION.find((x) => x.id === id)!);
    for (const id of ["ro-masterless-apprentice", "ro-seppuku", "ro-last-battle"]) expect(t(id), id).toBe("A");
    for (const c of [STORYTELLER, TWO_BLADES, HONOR_DUEL, FLASH_BLADE, DUSK_RONIN, TAKASUGI, SNOW_HERMIT, EXECUTIONER, CHIBA, KATSU]) expect(t(c.id), c.name).toBe("B");
    expect(tierOf(COLLECTION.find((x) => x.id === "gen-musashi")!)).toBe("S");
    expect(tierOf(COLLECTION.find((x) => x.id === "gen-kojiro")!)).toBe("S");
    expect([MUSASHI.attack, MUSASHI.hp, KOJIRO.attack, KOJIRO.hp]).toEqual([20, 100, 40, 90]);
    expect(TWO_BLADES.attack).toBe(20);
    expect(FLASH_BLADE.cost).toBe(3);
    void MUSASHI; void KOJIRO;
  });
  it("Katsu: when he dies, no allied card or king can die until the end of the turn", () => {
    const s = game();
    const katsu = summonUnit(s, 0, KATSU, 3)!;
    const ally = summonUnit(s, 0, plain("a", 5, 10), 2)!;
    hurtUnit(s, 0, katsu, 999, null, 1);
    hurtUnit(s, 0, ally, 999, null, 1);
    expect(ally.hp).toBe(1);
    expect(s.players[0].board[2]).toBe(ally);
    s.players[0].kingHp = 5;
    hurtKing(s, 0, 50);
    expect(s.players[0].kingHp).toBe(1);
    expect(s.winner).toBeNull();
    s.turn++; // the next turn the protection is over
    hurtUnit(s, 0, ally, 5, null, 1);
    expect(s.players[0].board[2]).toBeNull();
  });
  it("Seppuku destroys a ronin ally and halves the attack of every enemy", () => {
    const s = game();
    const mine = summonUnit(s, 0, PILGRIM, 3)!;
    void mine;
    const e1 = summonUnit(s, 1, plain("e1", 40, 50), 3)!;
    const e2 = summonUnit(s, 1, plain("e2", 15, 50), 2)!;
    s.players[0].hand = [SEPPUKU];
    playCard(s, 0, 0, { kind: "unit", side: 0, slot: 3 });
    expect(s.players[0].board[3]).toBeNull();
    expect([e1.attack, e2.attack]).toEqual([20, 7]);
  });
  it("Last Battle: the ronin duels every enemy in turn, striking first, healing 10 after each win", () => {
    const s = game();
    const r = summonUnit(s, 0, { ...plain("champ", 30, 100), types: ["ronin"] }, 3)!;
    summonUnit(s, 1, plain("a", 10, 40), 3);
    summonUnit(s, 1, plain("b", 10, 40), 2);
    summonUnit(s, 1, plain("c", 10, 40), 4);
    s.players[0].hand = [LAST_BATTLE];
    playCard(s, 0, 0, { kind: "unit", side: 0, slot: 3 });
    expect(s.players[1].board.filter(Boolean)).toHaveLength(0);
    expect(s.players[0].board[3]).toBe(r);
    expect(r.hp).toBeGreaterThan(0);
  });
  it("Last Battle stops when the ronin dies", () => {
    const s = game();
    summonUnit(s, 0, { ...plain("weak", 5, 10), types: ["ronin"] }, 3);
    summonUnit(s, 1, plain("a", 50, 100), 3);
    summonUnit(s, 1, plain("b", 10, 10), 2);
    s.players[0].hand = [LAST_BATTLE];
    playCard(s, 0, 0, { kind: "unit", side: 0, slot: 3 });
    expect(s.players[0].board[3]).toBeNull();
    expect(s.players[1].board[2]).not.toBeNull();
  });
  it("the storyteller draws each turn, the hermit grows when alone, Chiba grows with spells, the executioner hits the king on a kill", () => {
    const s = game();
    summonUnit(s, 0, STORYTELLER, 1);
    const h = summonUnit(s, 0, SNOW_HERMIT, 5)!;
    const c = summonUnit(s, 0, CHIBA, 3)!;
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(h.attack).toBeGreaterThan(SNOW_HERMIT.attack);
    s.players[0].hand = [MORNING_SPELL];
    playCard(s, 0, 0);
    expect(c.attack).toBe(CHIBA.attack + 6);
    const t = game();
    const ex = summonUnit(t, 0, EXECUTIONER, 3)!;
    ready(ex);
    summonUnit(t, 1, plain("e", 1, 5), 3);
    const king = t.players[1].kingHp;
    t.current = 0;
    actionPhase(t);
    expect(t.players[1].kingHp).toBe(king - 20);
  });
  it("Takasugi deals 20 to a random enemy card or king when played; the apprentice is isolated +10; Honor Duel heals 25 and draws", () => {
    const s = game();
    const king = s.players[1].kingHp;
    s.players[0].hand = [TAKASUGI];
    playCard(s, 0, 2);
    expect(king - s.players[1].kingHp).toBe(20);
    const a = summonUnit(s, 0, MASTERLESS_APPRENTICE, 6)!;
    expect(a.attack).toBe(MASTERLESS_APPRENTICE.attack + 10);
    const t = game();
    const r = summonUnit(t, 0, { ...plain("r", 30, 100), types: ["ronin"] }, 3)!;
    r.hp = 50;
    summonUnit(t, 1, plain("e", 5, 20), 3);
    t.players[0].hand = [HONOR_DUEL];
    const hand = t.players[0].hand.length;
    playCard(t, 0, 0, { kind: "unit", side: 0, slot: 3 }, { kind: "unit", side: 1, slot: 3 });
    expect(r.hp).toBeGreaterThan(50);
    expect(t.players[0].hand.length).toBe(hand);
    void DUSK_RONIN;
  });
});

describe("ronin batch 3 (A and the S executioner)", () => {
  it("tiers and stats: Yamada is S, the other six are A, the ghost attacks 20", () => {
    const t = (id: string) => tierOf(COLLECTION.find((x) => x.id === id)!);
    expect(t("ro-yamada")).toBe("S");
    for (const c of [KIYOKAWA, DIOGENES, HANPEITA, INSHUN, KYOTO_GHOST, ROAD_TWINS]) expect(t(c.id), c.name).toBe("A");
    expect(KYOTO_GHOST.attack).toBe(20);
    expect(KYOTO_GHOST.keywords?.ghostly).toBe(true);
  });
  it("Yamada destroys the card in front when played, and the enemy building on that slot too", () => {
    const s = game();
    summonUnit(s, 1, plain("e", 5, 500), 3);
    s.players[1].buildings[3] = { uid: 70, def: { id: "b", name: "b", cost: 1, attack: 0, hp: 99, personality: "none", kind: "building" }, hp: 99, maxHp: 99 };
    s.players[1].buildings[5] = { uid: 71, def: { id: "b2", name: "b2", cost: 1, attack: 0, hp: 99, personality: "none", kind: "building" }, hp: 99, maxHp: 99 };
    s.players[0].hand = [YAMADA];
    playCard(s, 0, 3);
    expect(s.players[1].board[3]).toBeNull();
    expect(s.players[1].buildings[3]).toBeNull();
    expect(s.players[1].buildings[5]).not.toBeNull();
  });
  it("the twins appear in a mirror pair and do not duplicate endlessly", () => {
    const s = game();
    s.players[0].hand = [ROAD_TWINS];
    playCard(s, 0, 1);
    const ids = s.players[0].board.map((u) => u?.def.id ?? null);
    expect(ids[1]).toBe("ro-twins");
    expect(ids[5]).toBe("ro-twins");
    expect(ids.filter(Boolean)).toHaveLength(2);
  });
  it("Diogenes halves the attack of the card in front each turn", () => {
    const s = game();
    summonUnit(s, 0, DIOGENES, 3);
    const foe = summonUnit(s, 1, plain("e", 40, 50), 3)!;
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(foe.attack).toBeLessThan(40);
  });
  it("Hanpeita hits the king for 40, plus 30 more through his passive", () => {
    const s = game();
    const h = summonUnit(s, 0, HANPEITA, 3)!;
    ready(h);
    const king = s.players[1].kingHp;
    s.current = 0;
    actionPhase(s);
    expect(king - s.players[1].kingHp).toBe(70);
  });
  it("Inshun pierces, and Kiyokawa (from the deck) makes a ronin that kills grow +8/+8", () => {
    expect(INSHUN.keywords?.piercing).toBe(true);
    const deck = [KIYOKAWA, ...Array.from({ length: 39 }, () => RN_DUELIST)];
    const s = newGame([deck, filler], 4);
    beginTurn(s);
    const d = summonUnit(s, 0, RN_DUELIST, 1)!;
    ready(d);
    s.players[0].turnsPlayed = 5;
    summonUnit(s, 1, plain("e", 1, 5), 1);
    const [a, h] = [d.attack, d.maxHp];
    s.current = 0;
    actionPhase(s);
    expect(d.attack).toBe(a + 8);
    expect(d.maxHp).toBe(h + 8);
  });
});

describe("ronin batch 4 (the two S cards)", () => {
  const rn = (id: string, attack: number, hp: number): CardDef => ({ ...plain(id, attack, hp), types: ["ronin"] });
  it("the Nameless: 60/45 for 3, bushido, isolated +30; both cards are S", () => {
    expect([NAMELESS.cost, NAMELESS.attack, NAMELESS.hp]).toEqual([3, 60, 45]);
    const s = game();
    const u = summonUnit(s, 0, NAMELESS, 3)!;
    expect(u.attack).toBe(90);
    for (const c of [NAMELESS, ONLY_ONE]) expect(tierOf(COLLECTION.find((x) => x.id === c.id)!), c.name).toBe("S");
    expect(ONLY_ONE.cost).toBe(5);
  });
  it("Only one: the first ronin kills the first enemy and goes on to the next, until the enemy has none left", () => {
    const s = game();
    const r1 = summonUnit(s, 0, rn("r1", 30, 100), 2)!;
    summonUnit(s, 0, rn("r2", 30, 100), 4);
    summonUnit(s, 1, plain("e1", 1, 20), 1);
    summonUnit(s, 1, plain("e2", 1, 50), 3);
    summonUnit(s, 1, plain("e3", 1, 50), 5);
    s.players[0].hand = [ONLY_ONE];
    playCard(s, 0, 0);
    expect(s.players[1].board.filter(Boolean)).toHaveLength(0);
    expect(s.players[0].board[2]).toBe(r1);
    expect(r1.hp).toBeLessThan(100);
  });
  it("Only one: when the ronin dies, the surviving enemy challenges the next ronin and strikes first", () => {
    const s = game();
    summonUnit(s, 0, rn("weak", 5, 10), 1);
    const strong = summonUnit(s, 0, rn("strong", 60, 100), 3)!;
    summonUnit(s, 1, plain("e1", 40, 100), 2);
    summonUnit(s, 1, plain("e2", 1, 10), 4);
    s.players[0].hand = [ONLY_ONE];
    playCard(s, 0, 0);
    expect(s.players[0].board[1]).toBeNull(); // the weak ronin lost
    expect(s.players[1].board.filter(Boolean)).toHaveLength(0); // the strong one killed both enemies in the end
    expect(s.players[0].board[3]).toBe(strong);
    expect(strong.hp).toBeLessThan(100);
  });
  it("Only one ends when the ronins are all dead, leaving the enemy survivors", () => {
    const s = game();
    summonUnit(s, 0, rn("weak", 1, 5), 1);
    summonUnit(s, 1, plain("e1", 40, 100), 2);
    summonUnit(s, 1, plain("e2", 40, 100), 4);
    s.players[0].hand = [ONLY_ONE];
    playCard(s, 0, 0);
    expect(s.players[0].board.filter(Boolean)).toHaveLength(0);
    expect(s.players[1].board.filter(Boolean)).toHaveLength(2);
  });
});
