import { inventory } from "./inventorystore";

/**
 * Which cards the player has already looked at, for the "new" dot of the collection (docs/design/41).
 * The first time the game runs with this store, every card already owned counts as seen (an old save is not flooded with dots).
 */
const KEY = "himiko.seen.v1";

function load(): Set<string> {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as string[] | null;
    if (Array.isArray(raw)) return new Set(raw);
  } catch {
    /* corrupt: start over */
  }
  return new Set(Object.keys(inventory()));
}

const seen = load();

function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify([...seen]));
  } catch {
    /* storage unavailable */
  }
}
save();

export const isSeen = (id: string): boolean => seen.has(id);

export function markSeen(id: string): void {
  if (seen.has(id)) return;
  seen.add(id);
  save();
}
