import { describe, expect, it } from "vitest";
import { poseAI } from "./ai";
import { actionPhase, beginTurn, endTurn, newGame } from "./engine";
import { applyEvent } from "./replay";
import type { CardDef, Keywords, Personality } from "./types";

/** A deck of plain creatures with the combat keywords (no effects, no auras): the replay must match the real result exactly. */
function deck(seed: number): CardDef[] {
  const personalities: Personality[] = ["brave", "none", "guardian", "assassin", "coward", "berserk", "vengeful", "finisher"];
  const kws: Keywords[] = [{}, {}, { haste: true }, { multihit: 2 }, { piercing: true }, { lifesteal: true }, { bushido: true }, { multihit: 3, haste: true }];
  return Array.from({ length: 40 }, (_, i) => {
    const r = (k: number) => Math.abs(Math.sin(seed * 131 + i * 17 + k * 7)) ;
    return { id: `u${seed}-${i % 14}`, name: `u${i % 14}`, cost: 1 + Math.floor(r(1) * 3), attack: 5 + Math.floor(r(2) * 25), hp: 8 + Math.floor(r(3) * 40), personality: personalities[Math.floor(r(4) * 8)], keywords: kws[Math.floor(r(5) * 8)] };
  });
}

describe("replaying a turn's attacks on the board of before", () => {
  it("ends exactly on the real state, for whole duels", () => {
    let blows = 0;
    for (let seed = 1; seed <= 25; seed++) {
      const s = newGame([deck(seed), deck(seed + 100)], seed);
      for (let t = 0; t < 40 && s.winner === null; t++) {
        beginTurn(s);
        poseAI(s);
        const before = structuredClone(s);
        const from = s.trace.length;
        actionPhase(s);
        for (const ev of s.trace.slice(from)) {
          if (ev.type === "damaged" || ev.type === "kingHit") blows++;
          applyEvent(before, ev, s);
        }
        for (const side of [0, 1] as const) {
          expect(before.players[side].board.map((u) => u && [u.uid, u.hp])).toEqual(s.players[side].board.map((u) => u && [u.uid, u.hp]));
          expect(before.players[side].kingHp).toBe(s.players[side].kingHp);
        }
        if (s.winner === null) endTurn(s);
      }
    }
    expect(blows).toBeGreaterThan(300); // the test really fights
  });
});
