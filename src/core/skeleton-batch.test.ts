import { describe, expect, it } from "vitest";
import { DM_IMP, SK_GUARDIAN, SK_MAGE, SK_WARRIOR } from "../data/archetypes";
import { COLLECTION } from "../data/collection";
import { archetypeOf } from "../data/sets";
import * as S from "../data/skeletons";
import { actionPhase, beginTurn, endTurn, isDeploying, newGame, playCard, summonUnit } from "./engine";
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
    expect(S.SKELETON_EXTRA_CARDS).toHaveLength(54);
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

describe("skeleton batch 2 (B)", () => {
  const killOnSlot3 = (s: GameState) => {
    summonUnit(s, 1, plain("killer", 999, 999), 3)!.deployedOn = 1;
    s.players[1].turnsPlayed = 5;
    s.current = 1;
    actionPhase(s);
  };
  it("14 new B cards in the collection, all skeletons", () => {
    const b = [S.RECALL_OF_THE_DEAD, S.BANQUET_OF_THE_DEAD, S.BONE_WHIRLWIND, S.BONE_ALTAR, S.BONE_KNIGHT, S.GRAVE_RIDER, S.NOVICE_NECROMANCER, S.ROK_ZUL, S.SIL_NOR, S.MOR_KAI, S.HEK_DOR, S.IXA_MOR, S.DAK_MOL, S.VEL_TUR];
    for (const x of b) {
      expect(tierOf(COLLECTION.find((y) => y.id === x.id)!), x.name).toBe("B");
      expect(archetypeOf(COLLECTION.find((y) => y.id === x.id)!)?.label, x.name).toBe("Squelettes");
    }
    expect([S.ROK_ZUL.rank, S.MOR_KAI.rank, S.IXA_MOR.rank]).toEqual(["general", "lieutenant", "colonel"]);
  });
  it("Rappel des morts brings back two skeletons from the graveyard, at full HP", () => {
    const s = game();
    s.players[0].graveyard = [S.SK_SAPPER, S.SK_LOOTER, S.SK_HALBERDIER, plain("human", 1, 1)];
    cast(s, S.RECALL_OF_THE_DEAD);
    expect(s.players[0].board.filter(Boolean)).toHaveLength(2);
    expect(s.players[0].graveyard.filter((d) => d.types?.includes("skeleton") && d.kind !== "spell")).toHaveLength(1); // the third skeleton stays
    expect(s.players[0].board.every((u) => !u || u.def.types?.includes("skeleton"))).toBe(true);
  });
  it("the Novice Necromancer only brings back skeletons that cost 2 or less", () => {
    const s = game();
    s.players[0].graveyard = [S.SK_HALBERDIER];
    summonUnit(s, 0, S.NOVICE_NECROMANCER, 0);
    expect(count(s, S.SK_HALBERDIER.id)).toBe(0);
    s.players[0].graveyard = [S.SK_HALBERDIER, S.SK_SAPPER];
    summonUnit(s, 0, S.NOVICE_NECROMANCER, 1);
    expect(count(s, S.SK_SAPPER.id)).toBe(1);
    expect(count(s, S.SK_HALBERDIER.id)).toBe(0);
  });
  it("the Banquet calls a mage, draws 2 and gives the mages lifesteal for this turn only", () => {
    const s = game();
    const mage = summonUnit(s, 0, SK_MAGE, 1)!;
    const deck = s.players[0].deck.length;
    cast(s, S.BANQUET_OF_THE_DEAD);
    expect(count(s, SK_MAGE.id)).toBe(2);
    expect(deck - s.players[0].deck.length).toBe(2);
    expect(mage.lifestealTurn).toBe(s.turn);
    const fresh = game();
    const m = summonUnit(fresh, 0, SK_MAGE, 1)!;
    expect(m.lifestealTurn).toBeUndefined();
  });
  it("the Whirlwind hits every enemy for 20 and draws", () => {
    const s = game();
    const e = summonUnit(s, 1, plain("e", 1, 50), 2)!;
    const deck = s.players[0].deck.length;
    cast(s, S.BONE_WHIRLWIND);
    expect(e.hp).toBe(30);
    expect(deck - s.players[0].deck.length).toBe(1);
  });
  it("the Altar sends 10 damage when a skeleton of yours dies; the Bone Knight comes back once", () => {
    const s = game();
    s.players[0].buildings[0] = { uid: 74, def: S.BONE_ALTAR, hp: 25, maxHp: 25 };
    summonUnit(s, 0, S.SK_SAPPER, 3);
    const king = s.players[1].kingHp;
    killOnSlot3(s);
    expect(king - s.players[1].kingHp).toBe(10);
    const t = game();
    summonUnit(t, 0, S.BONE_KNIGHT, 3);
    killOnSlot3(t);
    expect(count(t, S.BONE_KNIGHT.id)).toBe(1);
  });
  it("Rok Zul: every card drawn calls a warrior; Mor Kai (10/10) comes back three times and draws when he dies", () => {
    const s = game();
    summonUnit(s, 0, S.ROK_ZUL, 0);
    cast(s, S.GRAVE_DIGGING);
    expect(count(s, SK_WARRIOR.id)).toBe(1);
    const m = game();
    const kai = summonUnit(m, 0, S.MOR_KAI, 3)!;
    expect([kai.attack, kai.maxHp, kai.revives]).toEqual([10, 10, 3]);
    const deck = m.players[0].deck.length;
    killOnSlot3(m);
    expect(count(m, S.MOR_KAI.id)).toBe(1);
    expect(m.players[0].deck.length).toBe(deck - 1);
  });
  it("Hek Dor gives two Tours d'os, Sil Nor grows the mages, Ixa Mor raises one skeleton per turn on a spell", () => {
    const s = game();
    summonUnit(s, 0, S.HEK_DOR, 0);
    expect(s.players[0].hand.filter((c) => c.id === "sk-bone-tower")).toHaveLength(2);
    const t = game();
    summonUnit(t, 0, S.SIL_NOR, 0);
    const mage = summonUnit(t, 0, SK_MAGE, 1)!;
    cast(t, S.RIB_SHARDS);
    expect(mage.attack).toBe(SK_MAGE.attack + 3);
    const u = game();
    summonUnit(u, 0, S.IXA_MOR, 0);
    u.players[0].graveyard = [S.SK_SAPPER, S.SK_LOOTER];
    cast(u, S.RIB_SHARDS);
    cast(u, S.RIB_SHARDS);
    expect(u.players[0].graveyard.filter((d) => d.kind !== "spell")).toHaveLength(1);
  });
  it("Dak Mol gives +10 HP to every skeleton per building of yours; Vel Tur calls a warrior when an enemy dies, once per turn", () => {
    const s = game();
    const dak = summonUnit(s, 0, S.DAK_MOL, 0)!;
    const sk = summonUnit(s, 0, S.SK_SAPPER, 1)!;
    const base = sk.maxHp;
    s.players[0].buildings[0] = { uid: 75, def: S.CHARNEL, hp: 12, maxHp: 12 };
    s.players[0].buildings[1] = { uid: 76, def: S.CHARNEL, hp: 12, maxHp: 12 };
    cast(s, S.GRAVE_DIGGING);
    expect(sk.maxHp).toBe(base + 20);
    expect(dak.maxHp).toBe(S.DAK_MOL.hp); // the aura is for the other skeletons
    const t = game();
    summonUnit(t, 0, S.VEL_TUR, 0);
    summonUnit(t, 1, plain("a", 1, 5), 2);
    summonUnit(t, 1, plain("b", 1, 5), 4);
    cast(t, S.RIB_SHARDS);
    expect(count(t, SK_WARRIOR.id)).toBe(1);
  });
});

describe("skeleton batch 3 (A, and Mara Ul in S)", () => {
  const tier = (c: CardDef) => tierOf(COLLECTION.find((y) => y.id === c.id)!);
  it("eight A and Mara Ul in S; Izanami and Zhen Kor are Generals", () => {
    for (const x of [S.BONE_GRIMOIRE, S.SKELETON_TIDE, S.MASS_NECROMANCY, S.GASHADOKURO, S.BONE_COPYIST, S.IZANAMI, S.ONO_KUR, S.ZHEN_KOR]) expect(tier(x), x.name).toBe("A");
    expect(tier(S.MARA_UL)).toBe("S");
    expect([S.IZANAMI.rank, S.ZHEN_KOR.rank, S.ONO_KUR.rank, S.MARA_UL.rank]).toEqual(["general", "general", "lieutenant", "colonel"]);
  });
  it("the Grimoire draws on the first spell of each turn; the Tide calls 4 warriors and draws 2; mass necromancy raises 4", () => {
    const s = game();
    s.players[0].buildings[0] = { uid: 77, def: S.BONE_GRIMOIRE, hp: 30, maxHp: 30 };
    const deck = s.players[0].deck.length;
    cast(s, S.RIB_SHARDS);
    cast(s, S.RIB_SHARDS);
    expect(deck - s.players[0].deck.length).toBe(1);
    const t = game();
    const deck2 = t.players[0].deck.length;
    cast(t, S.SKELETON_TIDE);
    expect(count(t, SK_WARRIOR.id)).toBe(4);
    expect(deck2 - t.players[0].deck.length).toBe(2);
    const u = game();
    u.players[0].graveyard = Array.from({ length: 6 }, () => S.SK_SAPPER);
    cast(u, S.MASS_NECROMANCY);
    expect(count(u, S.SK_SAPPER.id)).toBe(4);
  });
  it("Gashadokuro pierces and grows +10/+10 when a skeleton of yours dies; the Copyist gains +3/+3 per draw", () => {
    expect(S.GASHADOKURO.keywords?.piercing).toBe(true);
    const s = game();
    const g = summonUnit(s, 0, S.GASHADOKURO, 0)!;
    summonUnit(s, 0, S.SK_SAPPER, 3);
    summonUnit(s, 1, plain("killer", 999, 999), 3)!.deployedOn = 1;
    s.players[1].turnsPlayed = 5;
    s.current = 1;
    actionPhase(s);
    expect([g.attack, g.maxHp]).toEqual([60, 110]);
    const t = game();
    const c = summonUnit(t, 0, S.BONE_COPYIST, 0)!;
    cast(t, S.GRAVE_DIGGING);
    expect([c.attack, c.maxHp]).toEqual([23, 27]);
  });
  it("Izanami raises a skeleton at the start of each turn; Ono Kur deals 5 per card drawn", () => {
    const s = game();
    s.players[0].graveyard = [S.SK_SAPPER, S.SK_LOOTER];
    summonUnit(s, 0, S.IZANAMI, 0);
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(s.players[0].board.filter((u) => u?.def.types?.includes("skeleton")).length).toBeGreaterThanOrEqual(1);
    const t = game();
    summonUnit(t, 0, S.ONO_KUR, 0);
    const king = t.players[1].kingHp;
    cast(t, S.GRAVE_DIGGING);
    expect(king - t.players[1].kingHp).toBe(5);
  });
  it("Zhen Kor (from the deck): skeletons that cost 2 or less have haste; Mara Ul doubles the spell effects of the mages", () => {
    const deck = [S.ZHEN_KOR, ...Array.from({ length: 39 }, () => S.SK_SAPPER)];
    const s = newGame([deck, filler], 5);
    beginTurn(s);
    const cheap = summonUnit(s, 0, S.SK_SAPPER, 2)!;
    const dear = summonUnit(s, 0, S.SK_HALBERDIER, 4)!;
    expect(isDeploying(s.players[0], cheap)).toBe(false);
    expect(isDeploying(s.players[0], dear)).toBe(true);
    const t = game();
    summonUnit(t, 0, S.MARA_UL, 0);
    summonUnit(t, 0, SK_MAGE, 1);
    const king = t.players[1].kingHp;
    cast(t, S.GRAVE_DIGGING);
    expect(king - t.players[1].kingHp).toBe(20); // the mage's 10 happens twice
  });
});

describe("skeleton batch 4 (S, and two A officers)", () => {
  const tier = (c: CardDef) => tierOf(COLLECTION.find((y) => y.id === c.id)!);
  it("tiers: four S, two A; Enma is a General", () => {
    for (const x of [S.ENMA, S.ENMA_CALL, S.RESTLESS_SKELETON, S.BONE_CATHEDRAL]) expect(tier(x), x.name).toBe("S");
    expect([tier(S.GUI_ROK), tier(S.HOL_ZAN)]).toEqual(["A", "A"]);
    expect([S.ENMA.rank, S.GUI_ROK.rank, S.HOL_ZAN.rank]).toEqual(["general", "lieutenant", "colonel"]);
    expect(S.BONE_CATHEDRAL.cost).toBe(4);
    expect(S.BONE_CATHEDRAL.hp).toBe(35);
  });
  it("Enma (from the deck): skeletons and demons send 10 damage and draw when they die", () => {
    const deck = [S.ENMA, ...Array.from({ length: 39 }, () => S.SK_SAPPER)];
    const killOn3 = (def: CardDef) => {
      const s = newGame([deck, filler], 5);
      beginTurn(s);
      s.players[0].turnsPlayed = 5;
      summonUnit(s, 0, def, 3);
      summonUnit(s, 1, plain("killer", 999, 999), 3)!.deployedOn = 1;
      const king = s.players[1].kingHp;
      const cards = s.players[0].deck.length;
      s.players[1].turnsPlayed = 5;
      s.current = 1;
      actionPhase(s);
      return { dmg: king - s.players[1].kingHp, drawn: cards - s.players[0].deck.length };
    };
    expect(killOn3(S.SK_SAPPER)).toEqual({ dmg: 10, drawn: 1 });
    expect(killOn3(DM_IMP)).toEqual({ dmg: 10, drawn: 1 });
    expect(killOn3(plain("human", 1, 1))).toEqual({ dmg: 0, drawn: 0 });
  });
  it("L'appel d'Enma raises up to 7 skeletons (not the tokens) and gives every skeleton +10/+10", () => {
    const s = game();
    const real = { ...S.SK_SAPPER };
    s.players[0].graveyard = [real, { ...S.SK_LOOTER, token: true }, real];
    summonUnit(s, 0, S.SK_HALBERDIER, 0);
    const old = s.players[0].board[0]!;
    cast(s, S.ENMA_CALL);
    expect(count(s, S.SK_SAPPER.id)).toBe(2);
    expect(count(s, S.SK_LOOTER.id)).toBe(0);
    expect(old.attack).toBe(S.SK_HALBERDIER.attack + 10);
    const sapper = s.players[0].board.find((u) => u?.def.id === S.SK_SAPPER.id)!;
    expect(sapper.maxHp).toBe(S.SK_SAPPER.hp + 10);
  });
  it("a summoned skeleton goes to the graveyard as a token and cannot be raised", () => {
    const s = game();
    cast(s, S.BONE_CALL);
    for (let i = 0; i < 7; i++) s.players[0].board[i] && ((s.players[0].board[i]!.hp = 1), 0);
    summonUnit(s, 1, plain("killer", 999, 999), 3)!.deployedOn = 1;
    s.players[1].turnsPlayed = 5;
    s.current = 1;
    actionPhase(s);
    expect(s.players[0].graveyard.some((d) => d.id === SK_WARRIOR.id && d.token)).toBe(true);
    s.current = 0;
    s.players[0].energy = 20;
    cast(s, S.RECALL_OF_THE_DEAD);
    expect(count(s, SK_WARRIOR.id)).toBe(2); // only the killed one could come back, and it is a token: the 2 survivors are all there is
  });
  it("the restless skeleton comes back 3 times; the Cathedral calls a mage and draws each turn; Gui Rok draws on each enemy death; Hol Zan heals 5 per draw", () => {
    expect(S.RESTLESS_SKELETON.keywords?.revive).toBe(3);
    const s = game();
    s.players[0].buildings[0] = { uid: 78, def: S.BONE_CATHEDRAL, hp: 35, maxHp: 35 };
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(count(s, SK_MAGE.id)).toBeGreaterThanOrEqual(1);
    const t = game();
    summonUnit(t, 0, S.GUI_ROK, 0);
    summonUnit(t, 1, plain("a", 1, 5), 2);
    summonUnit(t, 1, plain("b", 1, 5), 4);
    const deck = t.players[0].deck.length;
    cast(t, S.RIB_SHARDS);
    expect(deck - t.players[0].deck.length).toBe(2); // no once-per-turn limit
    const u = game();
    summonUnit(u, 0, S.HOL_ZAN, 0);
    u.players[0].kingHp -= 30;
    const hp = u.players[0].kingHp;
    cast(u, S.GRAVE_DIGGING);
    expect(u.players[0].kingHp).toBe(hp + 5);
  });
});
