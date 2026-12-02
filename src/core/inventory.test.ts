import { describe, expect, it } from "vitest";
import { grant, inventoryFromDecks, ownedCount, ownershipCheck, type Inventory } from "./inventory";
import type { CardDef } from "./types";

const card = (id: string): CardDef => ({ id, name: id, cost: 1, attack: 1, hp: 1, personality: "none" });

describe("the player's inventory", () => {
  it("grants copies and counts them", () => {
    const inv: Inventory = {};
    grant(inv, [card("a"), card("a"), card("b")]);
    expect(ownedCount(inv, "a")).toBe(2);
    expect(ownedCount(inv, "b")).toBe(1);
    expect(ownedCount(inv, "zzz")).toBe(0);
  });
  it("an old save keeps what its decks use (the most copies in any deck)", () => {
    const inv = inventoryFromDecks([["a", "a", "b"], ["a", "c", "c", "c"]]);
    expect(inv).toEqual({ a: 2, b: 1, c: 3 });
    expect(inventoryFromDecks([])).toEqual({});
  });
  it("a deck cannot hold more copies than owned, nor a card that is not owned", () => {
    const inv: Inventory = { a: 2 };
    const a = card("a");
    expect(ownershipCheck([], a, inv, false).ok).toBe(true);
    expect(ownershipCheck([a], a, inv, false).ok).toBe(true);
    const full = ownershipCheck([a, a], a, inv, false);
    expect(full.ok).toBe(false);
    expect(ownershipCheck([], card("b"), inv, false)).toMatchObject({ ok: false });
  });
  it("admin mode ignores what is owned", () => {
    expect(ownershipCheck([], card("b"), {}, true).ok).toBe(true);
    expect(ownershipCheck([card("b"), card("b"), card("b"), card("b")], card("b"), {}, true).ok).toBe(true);
  });
});
