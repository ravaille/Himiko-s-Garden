import { describe, expect, it } from "vitest";
import { KUNAI, SHURIKEN } from "../data/champions";
import { DANCING_THROWER, DAWN_BLADE, GARROTE, GOEMON, GRAPPLING_HOOK, HANZO, SANDAYU, SECRET_ARMORY, SECRET_STOCK, TRAPPER, ALLEY_KUNOICHI, BLINDING_POWDER, CHIYOME, CODED_MESSAGE, FUMA, MAD_NINJA, PALACE_SPY, RICOCHET_MASTER, ROOF_WATCHER, SHADOW_ARCHER, SHURIKEN_DEPOT, SMOKE_CLOUD, SPIKE_PIT, THROWING_PUPIL, VILLAGE_GUARD } from "../data/ninjas";
import { KAGEMARU, LONG_KNIVES, YORU, ALCHEMIST, BIG_TOAD, BLACK_WIDOW, JIRAIYA, SASUKE, SHURIKEN_STORM, TOAD } from "../data/ninjas";
import { COLLECTION } from "../data/collection";
import { archetypesOf } from "../data/sets";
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
const shurikens = (s: GameState) => s.players[0].hand.filter((c) => c.id === SHURIKEN.id).length;

describe("ninja batch 1 (D and C)", () => {
  it("six D and nine C cards, all ninjas, in the collection", () => {
    const d = [ALLEY_KUNOICHI, ROOF_WATCHER, MAD_NINJA, SHADOW_ARCHER, VILLAGE_GUARD, BLINDING_POWDER];
    const c = [CODED_MESSAGE, SMOKE_CLOUD, SHURIKEN_DEPOT, SPIKE_PIT, THROWING_PUPIL, RICOCHET_MASTER, PALACE_SPY, FUMA, CHIYOME];
    for (const x of d) expect(tierOf(COLLECTION.find((y) => y.id === x.id)!), x.name).toBe("D");
    for (const x of c) expect(tierOf(COLLECTION.find((y) => y.id === x.id)!), x.name).toBe("C");
    for (const x of [...d, ...c]) expect(archetypesOf(x).map((a) => a.label)[0], x.name).toBe("Ninjas");
    expect(FUMA.rank).toBe("lieutenant");
    expect(CHIYOME.rank).toBe("colonel");
  });
  it("the assassins of this lot also count as ninjas through the ninja type, with the assassin personality", () => {
    expect([ALLEY_KUNOICHI.personality, PALACE_SPY.personality, MAD_NINJA.personality]).toEqual(["assassin", "assassin", "berserk"]);
  });
  it("the blinding powder takes 10 attack and the smoke cloud 30 % from every enemy", () => {
    const s = game();
    const e1 = summonUnit(s, 1, plain("e1", 40, 50), 3)!;
    const e2 = summonUnit(s, 1, plain("e2", 10, 50), 2)!;
    s.players[0].hand = [BLINDING_POWDER];
    playCard(s, 0, 0, { kind: "unit", side: 1, slot: 3 });
    expect(e1.attack).toBe(30);
    s.players[0].hand = [SMOKE_CLOUD];
    playCard(s, 0, 0);
    expect([e1.attack, e2.attack]).toEqual([21, 7]);
  });
  it("the coded message draws a card and creates a shuriken; the depot creates one each turn", () => {
    const s = game();
    s.players[0].hand = [CODED_MESSAGE];
    playCard(s, 0, 0);
    expect(s.players[0].hand).toHaveLength(2);
    expect(shurikens(s)).toBe(1);
    s.players[0].buildings[0] = { uid: 80, def: SHURIKEN_DEPOT, hp: 15, maxHp: 15 };
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(shurikens(s)).toBeGreaterThanOrEqual(2);
  });
  it("the spike pit hits whoever attacks the slot for 20", () => {
    const s = game();
    s.players[1].buildings[3] = { uid: 81, def: SPIKE_PIT, hp: 10, maxHp: 10 };
    const atk = summonUnit(s, 0, plain("atk", 1, 60), 3)!;
    atk.deployedOn = 1;
    summonUnit(s, 1, plain("tgt", 1, 60), 3);
    s.current = 0;
    actionPhase(s);
    expect(atk.hp).toBe(40);
  });
  it("spell bonuses: the pupil grows +4, the ricochet master deals 5 to a random enemy, Chiyome draws, Fuma makes a shuriken once per turn", () => {
    const s = game();
    const pupil = summonUnit(s, 0, THROWING_PUPIL, 1)!;
    summonUnit(s, 0, RICOCHET_MASTER, 2);
    summonUnit(s, 0, FUMA, 3);
    summonUnit(s, 0, CHIYOME, 4);
    s.players[0].hand = [SHURIKEN, KUNAI];
    const king = s.players[1].kingHp;
    const deck = s.players[0].deck.length;
    playCard(s, 0, 0, { kind: "king", side: 1 });
    expect(pupil.attack).toBe(THROWING_PUPIL.attack + 4);
    expect(king - s.players[1].kingHp).toBe(7 + 5); // the shuriken (7) and the ricochet (5, only the king to hit)
    expect(s.players[0].deck.length).toBe(deck - 1);
    expect(shurikens(s)).toBe(1); // Fuma's first spell of the turn
    const hand = s.players[0].hand.length;
    playCard(s, 0, 0, { kind: "king", side: 1 }); // a second spell: Fuma does not trigger again
    expect(s.players[0].hand.filter((c) => c.id === SHURIKEN.id).length).toBeLessThanOrEqual(1);
    expect(s.players[0].hand.length).toBeGreaterThanOrEqual(hand - 1);
  });
  it("the palace spy draws when she attacks", () => {
    const s = game();
    const spy = summonUnit(s, 0, PALACE_SPY, 3)!;
    spy.deployedOn = 1;
    const hand = s.players[0].hand.length;
    s.current = 0;
    actionPhase(s);
    expect(s.players[0].hand.length).toBe(hand + 1);
  });
});

describe("ninja batch 2 (B, and the A garrote)", () => {
  const kunais = (s: GameState) => s.players[0].hand.filter((c) => c.id === KUNAI.id).length;
  it("tiers: nine B cards, the garrote is A; Goemon is a hasty lieutenant, Sandayu a colonel, Hanzo a General", () => {
    for (const x of [DAWN_BLADE, SECRET_STOCK, DANCING_THROWER, TRAPPER, SECRET_ARMORY, GRAPPLING_HOOK, GOEMON, SANDAYU, HANZO]) expect(tierOf(COLLECTION.find((y) => y.id === x.id)!), x.name).toBe("B");
    expect(tierOf(COLLECTION.find((y) => y.id === GARROTE.id)!)).toBe("A");
    expect([GOEMON.rank, SANDAYU.rank, HANZO.rank]).toEqual(["lieutenant", "colonel", "general"]);
    expect(GOEMON.keywords?.haste).toBe(true);
  });
  it("the secret stock gives two kunai, the armory one per turn, Goemon one each time he hits", () => {
    const s = game();
    s.players[0].hand = [SECRET_STOCK];
    playCard(s, 0, 0);
    expect(kunais(s)).toBe(2);
    const t = game();
    t.players[0].buildings[0] = { uid: 90, def: SECRET_ARMORY, hp: 25, maxHp: 25 };
    endTurn(t);
    beginTurn(t);
    endTurn(t);
    beginTurn(t);
    expect(kunais(t)).toBeGreaterThanOrEqual(1);
    const g = game();
    const goemon = summonUnit(g, 0, GOEMON, 3)!;
    goemon.deployedOn = 1;
    summonUnit(g, 1, plain("e", 1, 99), 3);
    g.current = 0;
    actionPhase(g);
    expect(kunais(g)).toBe(1);
  });
  it("the garrote destroys an enemy card; the grappling hook gives +10 and an extra attack to a ninja", () => {
    const s = game();
    summonUnit(s, 1, plain("e", 5, 500), 3);
    s.players[0].hand = [GARROTE];
    playCard(s, 0, 0, { kind: "unit", side: 1, slot: 3 });
    expect(s.players[1].board[3]).toBeNull();
    const t = game();
    const n = summonUnit(t, 0, ALLEY_KUNOICHI, 3)!;
    const king = t.players[1].kingHp;
    t.players[0].hand = [GRAPPLING_HOOK];
    playCard(t, 0, 0, { kind: "unit", side: 0, slot: 3 });
    expect(n.attack).toBe(ALLEY_KUNOICHI.attack + 10);
    expect(king - t.players[1].kingHp).toBe(ALLEY_KUNOICHI.attack + 10);
  });
  it("the dancer throws a shuriken into the hand when she attacks; the trapper gives a pit every two turns; Sandayu buffs ninjas on a spell", () => {
    const s = game();
    const d = summonUnit(s, 0, DANCING_THROWER, 3)!;
    d.deployedOn = 1;
    s.current = 0;
    actionPhase(s);
    expect(shurikens(s)).toBe(1);
    const t = game();
    summonUnit(t, 0, TRAPPER, 3);
    for (let i = 0; i < 4; i++) {
      endTurn(t);
      beginTurn(t);
    }
    expect(t.players[0].hand.some((c) => c.id === "ni-pit")).toBe(true);
    const u = game();
    summonUnit(u, 0, SANDAYU, 3);
    const pupil = summonUnit(u, 0, THROWING_PUPIL, 2)!;
    u.players[0].hand = [SHURIKEN];
    playCard(u, 0, 0, { kind: "king", side: 1 });
    expect(pupil.attack).toBe(THROWING_PUPIL.attack + 4 + 3);
  });
  it("Hanzo (from the deck): every assassin throws a 12-damage shuriken at a random enemy card after attacking", () => {
    const deck = [HANZO, ...Array.from({ length: 39 }, () => ALLEY_KUNOICHI)];
    const s = newGame([deck, filler], 5);
    beginTurn(s);
    s.players[0].turnsPlayed = 5;
    const a = summonUnit(s, 0, ALLEY_KUNOICHI, 3)!;
    a.deployedOn = 1;
    const e = summonUnit(s, 1, plain("e", 1, 50), 5)!;
    const king = s.players[1].kingHp;
    s.current = 0;
    actionPhase(s);
    expect(e.hp).toBe(38);
    expect(king - s.players[1].kingHp).toBe(ALLEY_KUNOICHI.attack);
  });
});

describe("ninja batch 3 (A and S)", () => {
  it("tiers and grades: Jiraiya (General) and Sasuke (lieutenant) are S; Veuve, Alchimiste (lieutenant) and the storm are A", () => {
    const t = (c: CardDef) => tierOf(COLLECTION.find((y) => y.id === c.id)!);
    expect([t(JIRAIYA), t(SASUKE), t(BLACK_WIDOW), t(ALCHEMIST), t(SHURIKEN_STORM)]).toEqual(["S", "S", "A", "A", "A"]);
    expect([JIRAIYA.rank, SASUKE.rank, BLACK_WIDOW.rank, ALCHEMIST.rank]).toEqual(["general", "lieutenant", "colonel", "lieutenant"]);
    expect([SASUKE.attack, SASUKE.hp, SASUKE.cost]).toEqual([35, 30, 2]);
    expect(COLLECTION.some((c) => c.id === TOAD.id || c.id === BIG_TOAD.id)).toBe(false);
  });
  it("Jiraiya: a Shuriken calls a toad, a Kunai a big toad, and each turn start gives a Kunai and a Shuriken", () => {
    const s = game();
    summonUnit(s, 0, JIRAIYA, 0);
    s.players[0].hand = [SHURIKEN];
    playCard(s, 0, 0, { kind: "king", side: 1 });
    expect(s.players[0].board.filter((u) => u?.def.id === TOAD.id)).toHaveLength(1);
    expect(s.players[0].board.filter((u) => u?.def.id === BIG_TOAD.id)).toHaveLength(0);
    s.players[0].hand = [KUNAI];
    playCard(s, 0, 0, { kind: "king", side: 1 });
    expect(s.players[0].board.filter((u) => u?.def.id === BIG_TOAD.id)).toHaveLength(1);
    s.players[0].hand = [GARROTE];
    summonUnit(s, 1, plain("e", 1, 50), 5);
    playCard(s, 0, 0, { kind: "unit", side: 1, slot: 5 });
    expect(s.players[0].board.filter((u) => u?.def.race === "beast")).toHaveLength(2); // other spells call nothing
    const t = game();
    summonUnit(t, 0, JIRAIYA, 0);
    endTurn(t);
    beginTurn(t);
    endTurn(t);
    beginTurn(t);
    expect(t.players[0].hand.filter((c) => c.id === KUNAI.id)).toHaveLength(1);
    expect(t.players[0].hand.filter((c) => c.id === SHURIKEN.id)).toHaveLength(1);
  });
  it("the Black Widow poisons and takes 10 attack from whoever she wounds", () => {
    const s = game();
    const w = summonUnit(s, 0, BLACK_WIDOW, 3)!;
    w.deployedOn = 1;
    const e = summonUnit(s, 1, plain("e", 40, 90), 3)!;
    s.current = 0;
    actionPhase(s);
    expect(e.attack).toBe(30);
    expect(e.hp).toBeLessThan(90 - BLACK_WIDOW.attack + 1);
  });
  it("Sasuke dodges the first attack of the turn", () => {
    const s = game();
    const sasuke = summonUnit(s, 0, SASUKE, 3)!;
    summonUnit(s, 1, plain("e", 10, 90), 3)!.deployedOn = 1;
    s.players[1].turnsPlayed = 5;
    s.current = 1;
    actionPhase(s);
    expect(sasuke.hp).toBe(30);
  });
  it("the Alchemist sends 12 at a random enemy card or king on every spell; the storm hits 25 everywhere and 10 on the king", () => {
    const s = game();
    summonUnit(s, 0, ALCHEMIST, 3);
    const king = s.players[1].kingHp;
    s.players[0].hand = [SHURIKEN];
    playCard(s, 0, 0, { kind: "king", side: 1 });
    expect(king - s.players[1].kingHp).toBe(7 + 12);
    const t = game();
    const e1 = summonUnit(t, 1, plain("e1", 1, 60), 1)!;
    const e2 = summonUnit(t, 1, plain("e2", 1, 60), 4)!;
    const k = t.players[1].kingHp;
    t.players[0].hand = [SHURIKEN_STORM];
    playCard(t, 0, 0);
    expect([e1.hp, e2.hp, k - t.players[1].kingHp]).toEqual([35, 35, 10]);
  });
});

describe("ninja batch 4 (S: Kagemaru, Yoru, long knives)", () => {
  it("tiers S; Kagemaru is an assassin General", () => {
    for (const x of [KAGEMARU, YORU, LONG_KNIVES]) expect(tierOf(COLLECTION.find((y) => y.id === x.id)!), x.name).toBe("S");
    expect([KAGEMARU.rank, KAGEMARU.personality, YORU.personality]).toEqual(["general", "assassin", "assassin"]);
  });
  it("Kagemaru clones himself on each spell; the clone does not clone", () => {
    const s = game();
    summonUnit(s, 0, KAGEMARU, 0);
    s.players[0].hand = [SHURIKEN, SHURIKEN];
    playCard(s, 0, 0, { kind: "king", side: 1 });
    const count = () => s.players[0].board.filter((u) => u?.def.name === KAGEMARU.name).length;
    expect(count()).toBe(2);
    playCard(s, 0, 0, { kind: "king", side: 1 });
    expect(count()).toBe(3);
  });
  it("Yoru is hasty and gives a Kunai when he hits the king", () => {
    const s = game();
    const y = summonUnit(s, 0, YORU, 3)!;
    s.current = 0;
    const king = s.players[1].kingHp;
    actionPhase(s);
    expect(king - s.players[1].kingHp).toBe(40);
    expect(s.players[0].hand.filter((c) => c.id === KUNAI.id)).toHaveLength(1);
    expect(y.hp).toBe(30);
  });
  it("the long knives: +15 attack and a second strike for every assassin", () => {
    const s = game();
    const a = summonUnit(s, 0, ALLEY_KUNOICHI, 2)!;
    const b = summonUnit(s, 0, ALLEY_KUNOICHI, 4)!;
    const n = summonUnit(s, 0, THROWING_PUPIL, 3)!;
    const king = s.players[1].kingHp;
    s.players[0].hand = [LONG_KNIVES];
    playCard(s, 0, 0);
    expect([a.attack, b.attack, n.attack]).toEqual([35, 35, THROWING_PUPIL.attack + 4]);
    expect(king - s.players[1].kingHp).toBe(70);
  });
});
