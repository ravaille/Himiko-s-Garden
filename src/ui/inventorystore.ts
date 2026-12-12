import { grant, inventoryFromDecks, type Inventory } from "../core/inventory";
import type { CardDef } from "../core/types";

const KEY = "himiko.collection.v1";

function load(): Inventory | null {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Inventory | null;
    if (raw && typeof raw === "object") return raw;
  } catch {
    /* corrupt: start over */
  }
  return null;
}

let stored = load();

/** The cards the player owns (empty at the very start). */
export const inventory = (): Inventory => stored ?? {};

/** True once an inventory exists (new games create it with the starter deck; old saves are converted). */
export const hasInventory = (): boolean => stored !== null;

function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(stored ?? {}));
  } catch {
    /* storage unavailable: the cards are simply not kept */
  }
}

/** Gives the player one more copy of each card. */
export function grantCards(cards: CardDef[]): void {
  stored ??= {};
  grant(stored, cards);
  save();
}

/** Takes one copy away (a sale). */
export function removeCard(id: string): void {
  if (!stored || !stored[id]) return;
  stored[id] -= 1;
  if (stored[id] <= 0) delete stored[id];
  save();
}

/** Old saves had every card unlocked: the inventory becomes what their decks already use. */
export function initFromDecks(decks: string[][]): void {
  if (stored) return;
  stored = inventoryFromDecks(decks);
  save();
}
