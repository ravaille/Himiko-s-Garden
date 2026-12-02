import { describe, expect, it } from "vitest";
import { beginTurn, newGame, predictTarget, summonUnit } from "./engine";
import type { CardDef, GameState, Personality } from "./types";

const filler: CardDef[] = Array.from({ length: 30 }, (_, i) => ({ id: `f${i}`, name: `f${i}`, cost: 1, attack: 1, hp: 1, personality: "none" as const }));
const unit = (id: string, personality: Personality = "brave", keywords: CardDef["keywords"] = {}): CardDef => ({ id, name: id, cost: 1, attack: 10, hp: 30, personality, keywords });

function game(): GameState {
  const s = newGame([filler, filler], 3);
  beginTurn(s);
  return s;
}
const ready = (s: GameState, def: CardDef, slot: number) => {
  const u = summonUnit(s, 0, def, slot)!;
  u.deployedOn = -1; // acts this turn
  return u;
};

describe("predicting who a card will hit (the arrows shown before the end of the turn)", () => {
  it("hits the card facing it, else a centre card, else the king", () => {
    const s = game();
    ready(s, unit("me"), 1);
    expect(predictTarget(s, 0, 1)).toEqual({ target: { kind: "king" }, random: false });
    summonUnit(s, 1, unit("far"), 4);
    const centre = predictTarget(s, 0, 1).target;
    expect(centre).toMatchObject({ kind: "unit", slot: 4 });
    summonUnit(s, 1, unit("facing"), 1);
    expect(predictTarget(s, 0, 1).target).toMatchObject({ kind: "unit", slot: 1 });
  });
  it("Bushido ignores the centre: the card in front, else the king", () => {
    const s = game();
    ready(s, unit("b", "brave", { bushido: true }), 1);
    summonUnit(s, 1, unit("centre"), 3);
    expect(predictTarget(s, 0, 1).target).toEqual({ kind: "king" });
  });
  it("a Berserk has no single target, a card that was just placed does not attack", () => {
    const s = game();
    ready(s, unit("wild", "berserk"), 2);
    expect(predictTarget(s, 0, 2)).toEqual({ target: null, random: true });
    summonUnit(s, 0, unit("new"), 5);
    expect(predictTarget(s, 0, 5)).toEqual({ target: null, random: false });
    expect(predictTarget(s, 0, 0)).toEqual({ target: null, random: false }); // empty slot
  });
  it("a Guardian standing next to the target takes the blow", () => {
    const s = game();
    ready(s, unit("me"), 1);
    summonUnit(s, 1, unit("victim"), 1);
    summonUnit(s, 1, unit("guard", "guardian"), 2);
    expect(predictTarget(s, 0, 1).target).toMatchObject({ kind: "unit", slot: 2 });
  });
});
