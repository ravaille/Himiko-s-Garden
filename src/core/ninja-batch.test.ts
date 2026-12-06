import { describe, expect, it } from "vitest";
import { KUNAI, SHURIKEN } from "../data/champions";
import { ALLEY_KUNOICHI, BLINDING_POWDER, CHIYOME, CODED_MESSAGE, FUMA, MAD_NINJA, PALACE_SPY, RICOCHET_MASTER, ROOF_WATCHER, SHADOW_ARCHER, SHURIKEN_DEPOT, SMOKE_CLOUD, SPIKE_PIT, THROWING_PUPIL, VILLAGE_GUARD } from "../data/ninjas";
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
