import { describe, expect, it } from "vitest";
import { BUY_PRICE, FREE_PACK_MINUTES, PACK_SIZE, freePackWait, nextFreePackAt, openPack, packOdds, shopSeed, shopStock } from "./booster";
import { tierOf } from "./tiers";
import { COLLECTION } from "../data/collection";
import { OPEN_SETS, cardsOfSet, isOpen, setsOf } from "../data/boosters";
import type { CardDef } from "./types";

describe("boosters", () => {
  it("opens 5 cards of the set, never a token, and is replayable from the seed", () => {
    for (const set of OPEN_SETS) {
      const pool = cardsOfSet(set, COLLECTION);
      const a = openPack(pool, { rngState: 7 });
      const b = openPack(pool, { rngState: 7 });
      expect(a).toHaveLength(PACK_SIZE);
      expect(a.map((c) => c.id)).toEqual(b.map((c) => c.id));
      for (const c of a) {
        expect(c.token).toBeFalsy();
        expect(setsOf(c)).toContain(set);
      }
    }
  });

  it("a pack of 5 commons becomes at least one uncommon", () => {
    const D = (i: number): CardDef => ({ id: `d${i}`, name: `d${i}`, cost: 1, attack: 1, hp: 1, personality: "none" });
    const C: CardDef = { id: "c", name: "c", cost: 1, attack: 1, hp: 1, personality: "none", tier: "C" };
    const pool = [...Array.from({ length: 50 }, (_, i) => D(i)), C];
    for (let seed = 0; seed < 300; seed++) expect(openPack(pool, { rngState: seed }).some((c) => tierOf(c) !== "D")).toBe(true);
  });

  it("the odds follow the story: start 0.01/1/5/30, +0.02/+0.2/+0.5 per important trainer, always 100 %", () => {
    const start = packOdds(0);
    expect(start).toMatchObject({ S: 0.01, A: 1, B: 5, C: 30 });
    expect(start.D).toBeCloseTo(63.99, 5);
    const ten = packOdds(10);
    expect(ten.C).toBe(30);
    expect(ten.D).toBeCloseTo(56.79, 5);
    expect(ten.S).toBeCloseTo(0.21, 5);
    expect(ten.A).toBeCloseTo(3, 5);
    expect(ten.B).toBeCloseTo(10, 5);
    for (const n of [0, 3, 10, 40]) expect(Object.values(packOdds(n)).reduce((a, b) => a + b, 0)).toBeCloseTo(100, 5);
  });

  it("over many packs the tiers follow the odds roughly", () => {
    const pool = cardsOfSet("Himiko's protector", COLLECTION);
    const count: Record<string, number> = { D: 0, C: 0, B: 0, A: 0, S: 0 };
    const rng = { rngState: 1 };
    for (let i = 0; i < 2000; i++) for (const c of openPack(pool, rng, packOdds(10))) count[tierOf(c)]++;
    const total = 2000 * PACK_SIZE;
    expect(count.D / total).toBeGreaterThan(0.52);
    expect(count.D / total).toBeLessThan(0.62);
    expect(count.S / total).toBeLessThan(0.01);
    expect(count.A).toBeGreaterThan(0);
  });

  it("a shop sells 12 cards: at least 1 rare and 2 uncommon, no mythic, priced by tier", () => {
    const pool = cardsOfSet("Earth invader", COLLECTION);
    const stock = shopStock(pool, { rngState: 3 });
    expect(stock).toHaveLength(12);
    expect(stock.filter((s) => tierOf(s.card) === "B").length).toBeGreaterThanOrEqual(1);
    expect(stock.filter((s) => tierOf(s.card) === "C").length).toBeGreaterThanOrEqual(2);
    expect(stock.some((s) => tierOf(s.card) === "S")).toBe(false);
    for (const s of stock) expect(s.price).toBe(BUY_PRICE[tierOf(s.card)]);
  });

  it("the shop stock is the same inside a 20-minute slot and changes in the next one", () => {
    const t = 1_700_000_000_000;
    expect(shopSeed("casino", t)).toBe(shopSeed("casino", t + 60_000));
    expect(shopSeed("casino", t)).not.toBe(shopSeed("casino", t + FREE_PACK_MINUTES * 60_000));
    expect(shopSeed("casino", t)).not.toBe(shopSeed("port", t));
  });

  it("the free pack: ready when never taken, waits 20 minutes after", () => {
    expect(freePackWait(undefined, 5000)).toBe(0);
    expect(freePackWait(nextFreePackAt(1000), 1000)).toBe(FREE_PACK_MINUTES * 60_000);
    expect(freePackWait(nextFreePackAt(1000), 1000 + FREE_PACK_MINUTES * 60_000)).toBe(0);
  });

  it("the three first sets are open, the others are locked", () => {
    expect(OPEN_SETS.every(isOpen)).toBe(true);
    expect(isOpen("Folklore Folks")).toBe(false);
    expect(cardsOfSet("Himiko's protector", COLLECTION).length).toBeGreaterThan(150);
  });
});
