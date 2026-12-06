import { TIER_LABEL, pointsPerEnergy, tierIndex, tierOf } from "../core/tiers";
import type { CardDef } from "../core/types";
import { archetypeOf, archetypesOf } from "../data/sets";
import { PERSONALITY, RACE, RANK, effectLines, keywordLabels } from "./labels";

/** Searching, classifying and sorting cards for the card viewer (no DOM: testable). */

export type Kind = "unit" | "building" | "spell";
export const KIND_LABEL: Record<Kind, string> = { unit: "Unité", building: "Bâtiment", spell: "Sort" };

export const kindOf = (def: CardDef): Kind => (def.kind === "spell" ? "spell" : def.kind === "building" ? "building" : "unit");

/** Lower case without accents, so "Célérité" is found by "celerite". */
export const normalize = (s: string): string => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const cache = new WeakMap<CardDef, string>();

/**
 * Everything a player may type to find a card: its name, its rules text (effects and keywords such as « Vol de vie »),
 * its types, archetype, set, rank, personality, race and rarity.
 */
export function searchText(def: CardDef): string {
  const hit = cache.get(def);
  if (hit) return hit;
  const arch = archetypeOf(def);
  const parts = [
    def.name,
    KIND_LABEL[kindOf(def)],
    def.equipment ? "équipement" : "",
    def.rank ? RANK[def.rank] : "",
    kindOf(def) === "unit" ? PERSONALITY[def.personality].label : "",
    def.race ? RACE[def.race] : "",
    ...(def.types ?? []).map((t) => `[${t}] ${t}`),
    arch ? `${archetypesOf(def).map((a) => a.label).join(" ")} ${arch.set}` : "",
    TIER_LABEL[tierOf(def)],
    ...keywordLabels(def.keywords),
    ...effectLines(def),
    def.text ?? "",
  ];
  const text = normalize(parts.join(" · "));
  cache.set(def, text);
  return text;
}

/** Does the card match what was typed? The whole phrase, or else every word (of 3 letters or more) of it. */
export function matchesQuery(def: CardDef, query: string): boolean {
  const q = normalize(query.trim());
  if (!q) return true;
  const text = searchText(def);
  if (text.includes(q)) return true;
  const words = q.split(/\s+/).filter((w) => w.length >= 3);
  return words.length > 1 && words.every((w) => text.includes(w));
}

export type SortKey = "cost" | "attack" | "hp" | "name" | "power" | "tier";

export const SORT_LABEL: Record<SortKey, string> = {
  cost: "Coût",
  attack: "Attaque",
  hp: "Points de vie",
  name: "Nom",
  power: "Points par énergie",
  tier: "Rareté",
};

/** Comparison for a sort key; ties go to the cost, then the name. Spells and buildings have no attack/power: they come last. */
export function compareBy(key: SortKey): (a: CardDef, b: CardDef) => number {
  const byName = (a: CardDef, b: CardDef) => a.name.localeCompare(b.name, "fr");
  const fallback = (a: CardDef, b: CardDef) => a.cost - b.cost || byName(a, b);
  const numeric = (value: (c: CardDef) => number | null, desc: boolean) => (a: CardDef, b: CardDef) => {
    const x = value(a);
    const y = value(b);
    if (x === null && y === null) return fallback(a, b);
    if (x === null) return 1;
    if (y === null) return -1;
    return (desc ? y - x : x - y) || fallback(a, b);
  };
  switch (key) {
    case "attack":
      return numeric((c) => (kindOf(c) === "unit" ? c.attack : null), true);
    case "hp":
      return numeric((c) => (kindOf(c) === "spell" ? null : c.hp), true);
    case "power":
      return numeric(pointsPerEnergy, true);
    case "tier":
      return numeric((c) => tierIndex(tierOf(c)), true);
    case "name":
      return byName;
    case "cost":
    default:
      return fallback;
  }
}
