/**
 * Looks of the characters (the player and the people of the world): a few choices, Pokémon style.
 * Pure data, shared by the character creator and the sprite drawing (ui/art/chars.ts).
 */

export type Sex = "f" | "m";
/** 0 trousers, 1 shorts, 2 skirt. */
export type BottomStyle = 0 | 1 | 2;

export interface Look {
  sex: Sex;
  /** Hairstyle, 0 to HAIR_STYLES - 1 (see HAIR_NAMES). */
  hair: number;
  /** Index in HAIR_COLORS. */
  hairColor: number;
  /** Index in SKINS. */
  skin: number;
  /** Index in TOP_COLORS. */
  top: number;
  /** Index in BOTTOM_COLORS. */
  bottom: number;
  bottomStyle: BottomStyle;
  /** Accessories of the people of the world: apron, glasses, mustache, beard, cap, backpack, cane, jacket, coat. */
  extras?: string[];
}

export const HAIR_NAMES = ["Court", "Hérissé", "Mi-long", "Long", "Queue de cheval", "Chignon", "Frange", "Bouclé", "Carré", "Couettes", "Deux chignons", "Tresse", "Mèche sur le côté", "Afro", "Crête", "Petites couettes", "Queue sur le côté", "Rasé"];
/** The first styles are the ones the classic drawing knows (and the character creator offers); the others are for the cute drawing (viewer #art). */
export const HAIR_BASIC = 8;
export const HAIR_STYLES = HAIR_NAMES.length;

export const HAIR_COLORS = ["#2a2019", "#5a3a22", "#8e5a2e", "#cfa24c", "#d8d8dc", "#b8402e", "#3a5aa8", "#e48ab4", "#f4efe0", "#f0dc94", "#6a3a8a", "#3a9a5a", "#7ad0e0", "#e8783a", "#a8d8a0", "#c8a0e8", "#7a2a3a", "#4a4a5a", "#f0a8a0", "#d8b890"];
export const HAIR_COLOR_NAMES = ["Noir", "Brun", "Châtain", "Blond", "Gris", "Roux", "Bleu", "Rose", "Blanc", "Blond platine", "Violet", "Vert", "Turquoise", "Orange", "Menthe", "Lavande", "Bordeaux", "Ardoise", "Corail", "Sable"];
/** 8 natural tones, then fantasy ones (green, blue, pink...: Romain, 2026-12-13). New colours go at the END: saves keep their index. */
export const SKINS = ["#f7d9c0", "#e9b98f", "#c68b5e", "#8a583a", "#fde8d8", "#f2c9a0", "#a8683e", "#5e3a26", "#8fd18a", "#7ab8e8", "#e8a0c8", "#c4b0e8", "#b8bcc4", "#f2dc7a", "#e0705a", "#7ad8c0"];
export const SKIN_NAMES = ["Clair", "Beige", "Hâlé", "Brun", "Très clair", "Doré", "Cuivré", "Foncé", "Vert", "Bleu", "Rose", "Lavande", "Gris", "Jaune", "Rouge", "Turquoise"];
/** The 8 first clothes colours, then every hair colour (Romain, 2026-12-13: all colours for the clothes too). */
export const TOP_COLORS = ["#e8e4d6", "#d8453d", "#e8913a", "#e8c93a", "#4fae5a", "#3d8fd8", "#7a5ad0", "#3a3a48", ...HAIR_COLORS];
export const BOTTOM_COLORS = ["#3a4a78", "#2a2a34", "#6b4a2e", "#6b7a8a", "#8a3a3a", "#3a6b4a", "#d8d2c0", "#5a3a78", ...HAIR_COLORS];
export const BOTTOM_NAMES = ["Pantalon", "Short", "Jupe"];

/** Items the player can wear (character creator); the people of the world have a few more (apron, cane, coat...). */
export const PLAYER_ITEMS: { key: string; label: string; colored?: boolean }[] = [
  { key: "glasses", label: "Lunettes" },
  { key: "cap", label: "Casquette", colored: true },
  { key: "bow", label: "Nœud", colored: true },
  { key: "tie", label: "Élastiques (couettes)", colored: true },
  { key: "backpack", label: "Sac à dos", colored: true },
  { key: "jacket", label: "Veste" },
];
/** Colours offered for the coloured items. */
export const ACCENT_COLORS = ["#ff7aa8", "#d8453d", "#e8913a", "#e8c93a", "#4fae5a", "#3d8fd8", "#7a5ad0", "#f4efe0", "#3a3a48"];
const ALL_EXTRAS = ["apron", "glasses", "mustache", "beard", "cap", "backpack", "cane", "jacket", "coat", "bald", "bow", "tie"];

/** The look a new player starts the creator with. */
export function defaultLook(sex: Sex = "m"): Look {
  return sex === "m"
    ? { sex, hair: 0, hairColor: 1, skin: 1, top: 5, bottom: 0, bottomStyle: 0 }
    : { sex, hair: 4, hairColor: 2, skin: 1, top: 2, bottom: 0, bottomStyle: 2 };
}

const clampTo = (n: unknown, max: number): number => (typeof n === "number" && Number.isInteger(n) && n >= 0 && n < max ? n : 0);

/** A look read back from a save: anything invalid falls back to a valid choice. */
export function sanitizeLook(raw: unknown): Look {
  const r = (raw ?? {}) as Partial<Look>;
  const sex: Sex = r.sex === "f" ? "f" : "m";
  return {
    sex,
    hair: clampTo(r.hair, HAIR_STYLES),
    hairColor: clampTo(r.hairColor, HAIR_COLORS.length),
    skin: clampTo(r.skin, SKINS.length),
    top: clampTo(r.top, TOP_COLORS.length),
    bottom: clampTo(r.bottom, BOTTOM_COLORS.length),
    bottomStyle: ([0, 1, 2] as const).includes(r.bottomStyle as BottomStyle) ? (r.bottomStyle as BottomStyle) : 0,
    extras: Array.isArray(r.extras) ? r.extras.filter((e): e is string => typeof e === "string" && /^[a-z]+(:#[0-9a-fA-F]{6})?$/.test(e) && ALL_EXTRAS.includes(e.split(":")[0])) : [],
  };
}
