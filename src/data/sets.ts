import type { CardDef, Personality } from "../core/types";

/**
 * Sets and archetypes (docs/design/economie/15-tiers-sets-acquisition.md, docs/design/economie/31-sets-et-objectifs-de-cartes.md).
 * A booster is about one set. Six sets are planned (about 200 cards each); the player starts with the first three,
 * the next two open when they become department champion, the last one when they become region champion.
 */
export const SETS = ["Himiko's protector", "Earth invader", "Beast and creature", "Folklore Folks", "Magic Academy", "Modern phantasy"] as const;

export interface Archetype {
  /** Card types that make a card part of this archetype. */
  types: string[];
  /** Races that also make a card part of it (checked with the types). */
  races?: string[];
  label: string;
  /** Cards of this personality that belong to another archetype of the same set also count in this one (Romain: assassins count as ninjas). */
  alsoPersonalities?: Personality[];
  set: (typeof SETS)[number];
}

/** Order matters: the first archetype that matches wins (an oni ninja is an oni, a vampire demon a vampire, a skeleton mage a skeleton). */
export const ARCHETYPES: Archetype[] = [
  { types: [], races: ["oni"], label: "Oni", set: "Folklore Folks" },
  { types: ["samurai"], label: "Samouraïs", set: "Himiko's protector" },
  { types: ["ronin"], label: "Ronins", set: "Himiko's protector" },
  { types: ["ninja"], label: "Ninjas", set: "Himiko's protector", alsoPersonalities: ["assassin"] },
  // Xol Tol Ok is a necromancer, not a skeleton (he does not count among the skeletons), but he leads this archetype.
  { types: ["skeleton", "necromancer"], label: "Squelettes", set: "Earth invader" },
  { types: ["vampire"], label: "Vampires", set: "Folklore Folks" },
  { types: ["demon"], races: ["demon"], label: "Démons", set: "Earth invader" },
  // Wolves, mice and rabbits are the three lines of the beast archetype (the starter deck mixes them with other beasts).
  { types: ["beast"], races: ["beast"], label: "Bêtes", set: "Beast and creature" },
  { types: ["spectral"], races: ["yurei"], label: "Yūrei", set: "Folklore Folks" },
  { types: ["tsukumogami"], label: "Tsukumogami", set: "Folklore Folks" },
  { types: ["student", "tutor"], label: "Classroom", set: "Magic Academy" },
  { types: ["mage"], label: "Mages", set: "Magic Academy" },
  { types: ["elemental"], label: "Élémentaires", set: "Magic Academy" },
  { types: [], races: ["robot"], label: "Robots", set: "Modern phantasy" },
  { types: ["modern"], label: "Modern", set: "Modern phantasy" },
];

/** The archetype a card belongs to, if any (a card outside every archetype is a leftover test card). */
export const archetypeOf = (def: CardDef): Archetype | undefined =>
  ARCHETYPES.find((a) => a.types.some((t) => def.types?.includes(t)) || (def.race !== undefined && a.races?.includes(def.race)));

/**
 * Every archetype a card counts in: its own first, then those whose `alsoPersonalities` include its personality
 * when they belong to the same set (a card can be in two archetypes: an assassin samurai or ronin also counts as a ninja).
 */
export function archetypesOf(def: CardDef): Archetype[] {
  const own = archetypeOf(def);
  if (!own) return [];
  const extra = ARCHETYPES.filter((a) => a !== own && a.set === own.set && a.alsoPersonalities?.includes(def.personality));
  return [own, ...extra];
}
