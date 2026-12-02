import { SK_MAGE } from "../data/archetypes";
import { describe, expect, it } from "vitest";
import { poseAI } from "./ai";
import { actionPhase, beginTurn, endTurn, newGame, playCard, summonUnit } from "./engine";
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

describe("the orbs sent by effects (for the animation)", () => {
  const plain = (id: string, hp = 100): CardDef => ({ id, name: id, cost: 1, attack: 1, hp, personality: "none" });

  it("a Skeleton Mage that fires when a spell is cast sends an orb from its slot, right before the damage", () => {
    
    const s = newGame([Array.from({ length: 40 }, () => plain("f")), Array.from({ length: 40 }, () => plain("g"))], 4);
    beginTurn(s);
    s.players[0].energy = 10;
    summonUnit(s, 0, SK_MAGE, 2);
    summonUnit(s, 1, plain("target"), 5);
    const spell: CardDef = { id: "zap", name: "zap", cost: 1, attack: 0, hp: 0, personality: "none", kind: "spell", spell: { target: "enemyUnit", do: [{ kind: "damage", to: "chosen", amount: 1 }] } };
    s.players[0].hand = [spell];
    const from = s.trace.length;
    playCard(s, 0, 0, { kind: "unit", side: 1, slot: 5 });
    const events = s.trace.slice(from);
    const orbs = events.filter((e) => e.type === "projectile");
    // the spell's own orb comes from the king, the mage's from its slot 2
    expect(orbs.some((e) => e.type === "projectile" && e.side === 0 && e.fromSlot === "king" && e.toSlot === 5)).toBe(true);
    const mageOrb = events.findIndex((e) => e.type === "projectile" && e.fromSlot === 2);
    expect(mageOrb).toBeGreaterThanOrEqual(0);
    expect(events.slice(mageOrb + 1).some((e) => e.type === "damaged" || e.type === "kingHit")).toBe(true); // the damage follows its orb
  });

  it("an area effect sends several orbs marked as one burst; combat blows send none", () => {
    const s = newGame([Array.from({ length: 40 }, () => plain("f")), Array.from({ length: 40 }, () => plain("g"))], 4);
    beginTurn(s);
    s.players[0].energy = 10;
    for (const slot of [1, 3, 5]) summonUnit(s, 1, plain(`e${slot}`), slot);
    const aoe: CardDef = { id: "storm", name: "storm", cost: 1, attack: 0, hp: 0, personality: "none", kind: "spell", spell: { do: [{ kind: "damage", to: "enemies", amount: 5 }] } };
    s.players[0].hand = [aoe];
    const from = s.trace.length;
    playCard(s, 0, 0);
    const orbs = s.trace.slice(from).filter((e) => e.type === "projectile");
    expect(orbs).toHaveLength(3);
    expect(orbs.every((e) => e.type === "projectile" && e.burst)).toBe(true);
    // a fight between plain creatures records no orb
    const t = newGame([Array.from({ length: 40 }, () => ({ ...plain("a"), attack: 5 })), Array.from({ length: 40 }, () => plain("b"))], 5);
    for (let k = 0; k < 6 && t.winner === null; k++) {
      beginTurn(t);
      poseAI(t);
      actionPhase(t);
      endTurn(t);
    }
    expect(t.trace.some((e) => e.type === "projectile")).toBe(false);
  });
});
