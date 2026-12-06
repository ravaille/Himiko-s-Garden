import { describe, expect, it } from "vitest";
import { SK_GUARDIAN, SK_MAGE, SK_WARRIOR } from "../data/archetypes";
import { COLLECTION } from "../data/collection";
import { archetypeOf } from "../data/sets";
import * as S from "../data/skeletons";
import { actionPhase, beginTurn, endTurn, newGame, playCard, summonUnit } from "./engine";
import { tierOf } from "./tiers";
import type { CardDef, GameState } from "./types";

const filler: CardDef[] = Array.from({ length: 40 }, (_, i) => ({ id: `f${i}`, name: `f${i}`, cost: 1, attack: 1, hp: 1, personality: "none" as const }));
const plain = (id: string, attack: number, hp: number): CardDef => ({ id, name: id, cost: 1, attack, hp, personality: "none" });
function game(): GameState {
  const s = newGame([filler, filler], 3);
  beginTurn(s);
  s.players[0].energy = 20;
  s.players[0].turnsPlayed = 5;
  return s;
}
const count = (s: GameState, id: string, side: 0 | 1 = 0) => s.players[side].board.filter((u) => u?.def.id === id).length;
const cast = (s: GameState, c: CardDef) => {
  s.players[0].hand = [c];
  playCard(s, 0, 0);
};

describe("skeleton batch 1 (D and C)", () => {
  it("25 new cards, all in the collection and all skeletons; tiers D, C and B", () => {
    expect(S.SKELETON_EXTRA_CARDS).toHaveLength(25);
    const d = [S.GRINNING_SKULL, S.SK_FOOTMAN, S.SK_SAPPER, S.SK_LOOTER, S.SK_HALBERDIER, S.RIB_SHARDS, S.GRAVE_DIGGING, S.CHARNEL];
    const c = [S.GRAVEYARD_ACOLYTE, S.BATTLE_MAGE, S.TENACIOUS_SKELETON, S.CHARNEL_GUARD, S.SK_MARTYR, S.BONE_CALL, S.BONE_PACT, S.BONE_STORM, S.OSSUARY, S.MAGE_CHAPEL, S.DOR_GUL, S.MAL_EK, S.TUK_REM, S.VOR_ZAN, S.ASH_UL, S.GOR_TAL];
    for (const x of S.SKELETON_EXTRA_CARDS) expect(archetypeOf(COLLECTION.find((y) => y.id === x.id)!)?.label, x.name).toBe("Squelettes");
    for (const x of d) expect(tierOf(COLLECTION.find((y) => y.id === x.id)!), x.name).toBe("D");
    for (const x of c) expect(tierOf(COLLECTION.find((y) => y.id === x.id)!), x.name).toBe("C");
    expect(tierOf(COLLECTION.find((y) => y.id === S.ULM_KAR.id)!)).toBe("B");
  });
  it("Éclats de côtes hits every enemy for 5, Tempête d'os for 12, Fouille des tombes draws", () => {
    const s = game();
    const e = summonUnit(s, 1, plain("e", 1, 50), 2)!;
    cast(s, S.RIB_SHARDS);
    expect(e.hp).toBe(45);
    cast(s, S.BONE_STORM);
    expect(e.hp).toBe(33);
    cast(s, S.GRAVE_DIGGING);
    expect(s.players[0].hand).toHaveLength(1); // the spell left the hand, one card was drawn
  });
  it("the Charnel heals the king 5 at the start of the turn", () => {
    const s = game();
    s.players[0].kingHp -= 40;
    s.players[0].buildings[0] = { uid: 70, def: S.CHARNEL, hp: 12, maxHp: 12 };
    const before = s.players[0].kingHp;
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(s.players[0].kingHp).toBeGreaterThanOrEqual(before + 5);
  });
  it("the Acolyte heals the king 10 and the battle mage hits the card in front for 10 on every spell", () => {
    const s = game();
    s.players[0].kingHp -= 50;
    summonUnit(s, 0, S.GRAVEYARD_ACOLYTE, 1);
    summonUnit(s, 0, S.BATTLE_MAGE, 3);
    const e = summonUnit(s, 1, plain("e", 1, 50), 3)!;
    const before = s.players[0].kingHp;
    cast(s, S.GRAVE_DIGGING);
    expect(s.players[0].kingHp).toBe(before + 10);
    expect(e.hp).toBe(40);
  });
  it("the tenacious skeleton comes back once; Ash Ul too", () => {
    expect(S.TENACIOUS_SKELETON.keywords?.revive).toBe(1);
    expect(S.ASH_UL.keywords?.revive).toBe(1);
    const s = game();
    const t = summonUnit(s, 0, S.TENACIOUS_SKELETON, 3)!;
    summonUnit(s, 1, plain("e", 99, 999), 3)!.deployedOn = 1;
    s.players[1].turnsPlayed = 5;
    s.current = 1;
    actionPhase(s);
    expect(s.players[0].board[3]?.def.id).toBe(S.TENACIOUS_SKELETON.id);
    expect(t.hp > 0 || s.players[0].board[3] !== null).toBe(true);
  });
  it("death effects: the charnel guard leaves a guardian, the martyr hits the enemy king for 15", () => {
    const killedBy = (def: CardDef) => {
      const s = game();
      summonUnit(s, 0, def, 3);
      summonUnit(s, 1, plain("e", 999, 999), 3)!.deployedOn = 1;
      s.players[1].turnsPlayed = 5;
      s.current = 1;
      actionPhase(s);
      return s;
    };
    expect(count(killedBy(S.CHARNEL_GUARD), SK_GUARDIAN.id)).toBe(1);
    const s = game();
    summonUnit(s, 0, S.SK_MARTYR, 3);
    summonUnit(s, 1, plain("e", 999, 999), 3)!.deployedOn = 1;
    const king = s.players[1].kingHp;
    s.players[1].turnsPlayed = 5;
    s.current = 1;
    actionPhase(s);
    expect(king - s.players[1].kingHp).toBe(15);
  });
  it("Appel des os summons three warriors; Pacte d'os destroys a skeleton of yours and draws 2", () => {
    const s = game();
    cast(s, S.BONE_CALL);
    expect(count(s, SK_WARRIOR.id)).toBe(3);
    const slot = s.players[0].board.findIndex((u) => u?.def.id === SK_WARRIOR.id);
    expect(slot).toBeGreaterThanOrEqual(0);
    s.players[0].hand = [S.BONE_PACT];
    const deck = s.players[0].deck.length;
    playCard(s, 0, 0, { kind: "unit", side: 0, slot });
    expect(count(s, SK_WARRIOR.id)).toBe(2);
    expect(s.players[0].deck.length).toBe(deck - 2);
  });
  it("the Ossuary draws once per turn when a skeleton of yours dies; the Chapel summons a mage on its slot each turn when it is empty", () => {
    const s = game();
    s.players[0].buildings[0] = { uid: 71, def: S.OSSUARY, hp: 20, maxHp: 20 };
    summonUnit(s, 0, S.SK_SAPPER, 2);
    summonUnit(s, 0, S.SK_SAPPER, 4);
    for (const slot of [2, 4]) summonUnit(s, 1, plain(`e${slot}`, 999, 999), slot)!.deployedOn = 1;
    s.players[1].turnsPlayed = 5;
    s.current = 1;
    const deck = s.players[0].deck.length;
    actionPhase(s);
    expect(deck - s.players[0].deck.length).toBe(1);
    const t = game();
    t.players[0].buildings[0] = { uid: 72, def: S.MAGE_CHAPEL, hp: 15, maxHp: 15 };
    endTurn(t);
    beginTurn(t);
    endTurn(t);
    beginTurn(t);
    expect(t.players[0].board[0]?.def.id).toBe(SK_MAGE.id); // its slot was empty: a mage appears on it
    const u = game();
    u.players[0].buildings[0] = { uid: 73, def: S.MAGE_CHAPEL, hp: 15, maxHp: 15 };
    summonUnit(u, 0, S.SK_SAPPER, 0);
    endTurn(u);
    beginTurn(u);
    endTurn(u);
    beginTurn(u);
    expect(count(u, SK_MAGE.id)).toBe(0); // the slot is taken: nothing
  });
  it("Dor Gul calls two warriors, Gor Tal one each turn, Vor Zan one when hit", () => {
    const s = game();
    summonUnit(s, 0, S.DOR_GUL, 0);
    expect(count(s, SK_WARRIOR.id)).toBe(2);
    const t = game();
    summonUnit(t, 0, S.GOR_TAL, 0);
    endTurn(t);
    beginTurn(t);
    endTurn(t);
    beginTurn(t);
    expect(count(t, SK_WARRIOR.id)).toBeGreaterThanOrEqual(1);
    const v = game();
    summonUnit(v, 0, S.VOR_ZAN, 3);
    summonUnit(v, 1, plain("e", 5, 99), 3)!.deployedOn = 1;
    v.players[1].turnsPlayed = 5;
    v.current = 1;
    actionPhase(v);
    expect(count(v, SK_WARRIOR.id)).toBe(1);
  });
  it("Tuk Rem grows when a skeleton of yours dies; Mal Ek draws on the first spell of the turn; Ulm Kar calls one mage per turn", () => {
    const s = game();
    const tuk = summonUnit(s, 0, S.TUK_REM, 0)!;
    summonUnit(s, 0, S.SK_SAPPER, 2);
    summonUnit(s, 1, plain("e", 999, 999), 2)!.deployedOn = 1;
    s.players[1].turnsPlayed = 5;
    s.current = 1;
    actionPhase(s);
    expect(tuk.attack).toBe(S.TUK_REM.attack + 5);
    const m = game();
    summonUnit(m, 0, S.MAL_EK, 0);
    const deck = m.players[0].deck.length;
    cast(m, S.RIB_SHARDS);
    cast(m, S.RIB_SHARDS);
    expect(deck - m.players[0].deck.length).toBe(1);
    const u = game();
    summonUnit(u, 0, S.ULM_KAR, 0);
    cast(u, S.RIB_SHARDS);
    cast(u, S.RIB_SHARDS);
    expect(count(u, SK_MAGE.id)).toBe(1);
  });
});
