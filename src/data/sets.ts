import type { CardDef } from "../core/types";

/**
 * Sets and archetypes (docs/design/15-tiers-sets-acquisition.md). A booster is about one set.
 * The player's boosters will come from these three sets (Ninjas will be added later, maybe in another set).
 */
export const SETS = ["Himiko's protector", "Earth invader", "Beast and creature"] as const;

export interface Archetype {
  /** Card types that make a card part of this archetype. */
  types: string[];
  label: string;
  set: (typeof SETS)[number];
}

export const ARCHETYPES: Archetype[] = [
  { types: ["samurai"], label: "Samouraïs", set: "Himiko's protector" },
  { types: ["ronin"], label: "Ronins", set: "Himiko's protector" },
  { types: ["demon"], label: "Démons", set: "Earth invader" },
  // Xol Tol Ok is a necromancer, not a skeleton (he does not count among the skeletons), but he leads this archetype.
  { types: ["skeleton", "necromancer"], label: "Squelettes", set: "Earth invader" },
  { types: ["beast"], label: "Bêtes", set: "Beast and creature" },
];

/** The archetype a card belongs to, if it is one of the five (the other cards are test cards for now). */
export const archetypeOf = (def: CardDef): Archetype | undefined => ARCHETYPES.find((a) => a.types.some((t) => def.types?.includes(t)));
