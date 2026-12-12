/**
 * Colours by archetype (Romain, 2026-12-12, docs/design/41): the cards use them, and so do the dialogues, where an important character
 * or a city is shown in the colour of their archetype.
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

/** The archetype colour of a champion ("Samouraïs (soins)" → Samouraïs; the beasts of Pluto are predators). */
export function championColor(archetype: string): string {
  const key = archetype.split(" ")[0];
  return ARCHETYPE_COLOR[key === "Bêtes" ? "Prédateurs" : key] ?? "#ffe24a";
}

/** The same colour, lightened when it is too dark to be read on the black of a speech bubble (ninja black, deep purple...). */
export function textColor(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (lum >= 0.45) return hex;
  const mix = (c: number) => Math.round(c + (255 - c) * 0.62);
  return `#${[mix(r), mix(g), mix(b)].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}
