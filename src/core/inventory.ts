import type { CardDef } from "./types";

/**
 * What the player owns: how many copies of each card (by id). Pure logic; the browser storage is in ui/inventorystore.ts.
 * A deck may hold at most as many copies of a card as the player owns (admin mode ignores this).
 */
export type Inventory = Record<string, number>;

export const ownedCount = (inv: Inventory, id: string): number => inv[id] ?? 0;

/** One more copy of each card (a starter deck, a booster, a reward...). */
export function grant(inv: Inventory, cards: CardDef[]): void {
  for (const c of cards) inv[c.id] = (inv[c.id] ?? 0) + 1;
}

/** The inventory implied by decks that already exist (old saves had every card unlocked): the most copies used in any deck. */
export function inventoryFromDecks(decks: string[][]): Inventory {
  const inv: Inventory = {};
  for (const deck of decks) {
    const counts: Inventory = {};
    for (const id of deck) counts[id] = (counts[id] ?? 0) + 1;
    for (const [id, n] of Object.entries(counts)) inv[id] = Math.max(inv[id] ?? 0, n);
  }
  return inv;
}

/** Can one more copy of `card` go in the deck, given what is owned? Returns the reason when it cannot. */
export function ownershipCheck(deck: CardDef[], card: CardDef, inv: Inventory, admin: boolean): { ok: true } | { ok: false; reason: string } {
  if (admin) return { ok: true };
  const have = ownedCount(inv, card.id);
  if (have === 0) return { ok: false, reason: "Tu ne possèdes pas encore cette carte." };
  if (deck.filter((c) => c.id === card.id).length >= have) return { ok: false, reason: `Tu ne possèdes que ${have} exemplaire${have > 1 ? "s" : ""} de cette carte.` };
  return { ok: true };
}
