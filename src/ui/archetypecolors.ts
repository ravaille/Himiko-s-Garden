import type { CardDef } from "../core/types";
import { ARCHETYPE_COLOR } from "../data/colors";
import { archetypesOf } from "../data/sets";

/**
 * Card colours by archetype (Romain, 2026-12-12, docs/design/41). One family per set: Himiko's protector grey, Earth invader purple,
 * Beast and creature green, Folklore Folks red, Magic Academy blue, Modern phantasy orange. A card of two archetypes (or more) is split
 * in equal parts of their colours.
 */
export { ARCHETYPE_COLOR };
const DEFAULT_COLOR = "#2e2750";

const BEAST_LINES: [string, string][] = [["predator", "Prédateurs"], ["small", "Petits"], ["herbivore", "Herbivores"]];

/** The archetypes a card counts in, with the three beast lines told apart. */
export function archetypeNames(def: CardDef): string[] {
  const out: string[] = [];
  for (const a of archetypesOf(def)) {
    if (a.label !== "Bêtes") out.push(a.label);
    else {
      const lines = BEAST_LINES.filter(([t]) => def.types?.includes(t)).map(([, n]) => n);
      out.push(...(lines.length ? lines : ["Prédateurs"]));
    }
  }
  return out;
}

/** CSS `background` of a card: its colour, or equal vertical parts, aligned with the illustration of each of its archetypes' colours. */
export function archetypeBackground(def: CardDef): string {
  const colors = archetypeNames(def).map((n) => ARCHETYPE_COLOR[n]).filter(Boolean);
  if (!colors.length) return `linear-gradient(160deg, ${DEFAULT_COLOR}, #1a1630)`;
  if (colors.length === 1) return colors[0];
  const part = 100 / colors.length;
  return `linear-gradient(90deg, ${colors.map((c, i) => `${c} ${i * part}% ${(i + 1) * part}%`).join(", ")})`;
}
