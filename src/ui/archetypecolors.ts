import type { CardDef } from "../core/types";
import { archetypesOf } from "../data/sets";

/**
 * Card colours by archetype (Romain, 2026-12-12, docs/design/41). One family per set: Himiko's protector grey, Earth invader purple,
 * Beast and creature green, Folklore Folks red, Magic Academy blue, Modern phantasy orange. A card of two archetypes (or more) is split
 * in equal parts of their colours.
 */
export const ARCHETYPE_COLOR: Record<string, string> = {
  Samouraïs: "#8a929c", // metal grey
  Ronins: "#d2d0c8", // greyish white
  Ninjas: "#1d1d24", // black
  Squelettes: "#3d1f73", // deep purple
  Démons: "#a47be0", // light purple
  Prédateurs: "#1f5a2e", // dark green
  Petits: "#a9d98c", // pale green
  Herbivores: "#7d8c2f", // olive green
  Oni: "#c0392b", // red
  Vampires: "#7a0c14", // blood red
  Yūrei: "#e58fb4", // pink
  Tsukumogami: "#b5522b", // brick red
  Mages: "#2a4fd0", // royal blue
  Classroom: "#1fb5b0", // turquoise
  Élémentaires: "#5aa9e6", // sky blue
  Robots: "#b5651d", // coppery orange
  Modern: "#f08a24", // orange
};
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
