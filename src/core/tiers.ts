import type { CardDef, Rank, Tier } from "./types";

/** Tiers from the most common to the rarest (docs/design/economie/15-tiers-sets-acquisition.md). */
export const TIER_ORDER: Tier[] = ["D", "C", "B", "A", "S"];

/** Rarity names, in French, for the interface. */
export const TIER_LABEL: Record<Tier, string> = { D: "Commune", C: "Peu commune", B: "Rare", A: "Légendaire", S: "Mythique" };

export const tierIndex = (t: Tier): number => TIER_ORDER.indexOf(t);

/** The lowest tier a rank allows: a General is at least rare (B), a colonel or lieutenant at least uncommon (C), other cards may be common. */
export function minTier(rank: Rank | undefined): Tier {
  if (rank === "general") return "B";
  if (rank) return "C";
  return "D";
}

/**
 * The tier of a card. It belongs to the card (the player cannot change it): the card's own `tier`,
 * else the lowest one its rank allows (so almost every card is common).
 */
export const tierOf = (def: CardDef): Tier => def.tier ?? minTier(def.rank);

/** (attack + HP) per energy, Romain's measure of a card's power; null for spells, buildings and free cards. */
export function pointsPerEnergy(def: CardDef): number | null {
  if (def.kind === "spell" || def.kind === "building" || def.cost <= 0) return null;
  return (def.attack + def.hp) / def.cost;
}
