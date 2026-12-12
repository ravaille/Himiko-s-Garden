import { BOTTOM_COLORS, HAIR_COLORS, SKINS, TOP_COLORS, type Look } from "../../core/look";
import { drawCuteCharacter } from "./cute";
import { Surface, shade } from "./surface";

/**
 * Code-drawn characters, Pokémon style: 16x24 pixels, 4 directions, 3 frames (standing, 2 walking).
 * Built from a look (hair, skin, clothes, accessories), outlined automatically.
 * Replaceable by PNG sheets (docs/design/23).
 */

export type Facing = "down" | "up" | "left" | "right";
export const FACINGS: Facing[] = ["down", "up", "left", "right"];
/** Size on screen. The drawings are made on a 16x24 grid and doubled (smoothed), then outlined with a thin line. */
export const CHAR_W = 32;
export const CHAR_H = 48;
const NW = 16;
const NH = 24;

const OUT = "#1d1a2b";
const EYE = "#2a2230";
const SHOE = "#2b2733";

interface HairParams {
  top: number;
  fringe: number;
  side: number;
  back: number;
  vol?: number;
  spikes?: boolean;
  tail?: boolean;
  bun?: boolean;
  swoop?: boolean;
}

const HAIR: HairParams[] = [
  { top: 3, fringe: 2, side: 7, back: 9 }, // 0 short
  { top: 3, fringe: 1, side: 6, back: 8, spikes: true }, // 1 spiky
  { top: 3, fringe: 3, side: 11, back: 12 }, // 2 medium
  { top: 3, fringe: 3, side: 15, back: 17 }, // 3 long
  { top: 3, fringe: 2, side: 7, back: 9, tail: true }, // 4 ponytail
  { top: 3, fringe: 2, side: 8, back: 9, bun: true }, // 5 bun
  { top: 3, fringe: 3, side: 8, back: 10, swoop: true }, // 6 fringe
  { top: 2, fringe: 3, side: 8, back: 11, vol: 1 }, // 7 curly
];

type View = "front" | "back" | "side";

/** The classic drawing knows 8 hairstyles: the other ones (cute drawing) borrow the closest one. */
const CLASSIC_HAIR = [0, 1, 2, 3, 4, 5, 6, 7, 2, 4, 5, 3, 6, 7, 1, 3, 4, 0];

/** The hair as a flat-coloured shape (shading is added after). */
function hairShape(p: HairParams, view: View, longBody: boolean): Surface {
  const h = new Surface(NW, NH);
  const v = p.vol ?? 0;
  const R = (x: number, y: number, w: number, hh: number) => h.rect(x, y, w, hh, "#ffffff");
  if (view === "front") {
    R(4 - v, p.top, 8 + 2 * v, p.fringe + 2); // cap and fringe
    R(4 - v, p.top, 2 + v, p.side - p.top + 1); // left side
    R(10, p.top, 2 + v, p.side - p.top + 1); // right side
    if (p.side >= 11) {
      R(3, 7, 1, p.side - 6);
      R(12, 7, 1, p.side - 6);
    }
    if (p.swoop) R(4, p.top, 4, 5); // fringe falling over the left eye
    if (p.spikes) for (const x of [4, 6, 9, 11]) R(x, p.top - 1, 1, 1), R(7, p.top - 2, 2, 1);
    if (p.bun) R(6, p.top - 2, 4, 2);
    if (p.tail) R(11, 8, 2, 6); // the ponytail hangs down on one side
    // rounded top corners
    h.set(4 - v, p.top, "#00000000");
    h.set(11 + v, p.top, "#00000000");
  } else if (view === "back") {
    R(4 - v, p.top, 8 + 2 * v, p.back - p.top + 1);
    if (p.back >= 12 || longBody) R(3, 10, 10, p.back - 9);
    if (p.tail) R(6, 9, 4, 6);
    if (p.spikes) for (const x of [4, 6, 9, 11]) R(x, p.top - 1, 1, 1), R(7, p.top - 2, 2, 1);
    if (p.bun) R(6, p.top - 2, 4, 2);
  } else {
    // side view, facing left: the face is on the left, the back of the head on the right
    R(4 - v, p.top, 7 + v, 3); // top of the head
    R(4 - v, p.top, 2, p.fringe + 1); // fringe
    R(7, p.top, 4 + v, p.back - p.top + 1); // back of the head
    if (p.back >= 12) R(7, 10, 5, p.back - 9);
    if (p.tail) R(11, 7, 2, 6);
    if (p.spikes) for (const x of [5, 7, 9]) R(x, p.top - 1, 1, 1);
    if (p.bun) R(7, p.top - 2, 4, 2);
    if (p.swoop) R(4, p.top, 3, 4);
  }
  return h;
}

function paintHair(fig: Surface, shape: Surface, color: string): void {
  const dark = shade(color, 0.72);
  const light = shade(color, 1.28);
  for (let y = 0; y < NH; y++) {
    for (let x = 0; x < NW; x++) {
      if (!shape.opaque(x, y)) continue;
      let c = color;
      if (!shape.opaque(x, y - 1)) c = light;
      else if (!shape.opaque(x, y + 1) || !shape.opaque(x + 1, y)) c = dark;
      fig.set(x, y, c);
    }
  }
}

interface Parts {
  skin: string;
  skinShade: string;
  top: string;
  bottom: string;
  hair: string;
  extras: Map<string, string | true>;
}

function partsOf(look: Look): Parts {
  const extras = new Map<string, string | true>();
  for (const e of look.extras ?? []) {
    const [k, v] = e.split(":");
    extras.set(k, v ?? true);
  }
  return {
    skin: SKINS[look.skin] ?? SKINS[0],
    skinShade: shade(SKINS[look.skin] ?? SKINS[0], 0.86),
    top: TOP_COLORS[look.top] ?? TOP_COLORS[0],
    bottom: BOTTOM_COLORS[look.bottom] ?? BOTTOM_COLORS[0],
    hair: HAIR_COLORS[look.hairColor] ?? HAIR_COLORS[0],
    extras,
  };
}

/** One frame of one character (16x24), outlined. frame: 0 standing, 1 and 2 walking. */
export function drawCharacter(look: Look, facing: Facing, frame: number): Surface {
  if (facing === "right") return drawCharacter(look, "left", frame).flipH();
  const p = partsOf(look);
  const fig = new Surface(NW, NH);
  const R = (x: number, y: number, w: number, h: number, c: string) => fig.rect(x, y + 1, w, h, c);
  const side = facing === "left";
  const back = facing === "up";
  const swing = frame === 1 ? 1 : frame === 2 ? -1 : 0;
  const hairParams = HAIR[CLASSIC_HAIR[look.hair] ?? 0];
  const bald = p.extras.has("bald");

  // ---- legs and shoes
  const x0 = side ? 5 : 4;
  const legW = side ? 3 : 4;
  const legs: { x: number; lift: number; far: boolean }[] = side
    ? [
        { x: x0 - swing, lift: 0, far: false },
        { x: x0 + 3 + swing, lift: 0, far: true },
      ]
    : [
        { x: x0, lift: frame === 1 ? 1 : 0, far: false },
        { x: x0 + 4, lift: frame === 2 ? 1 : 0, far: false },
      ];
  const showSkinLegs = look.bottomStyle !== 0;
  const pantsLen = look.bottomStyle === 1 ? 2 : look.bottomStyle === 2 ? 1 : 4;
  for (const l of legs) {
    const top = 17;
    const len = 4 - l.lift;
    const col = l.far ? shade(p.bottom, 0.8) : p.bottom;
    if (showSkinLegs) R(l.x, top, legW, len, p.skin);
    R(l.x, top, legW, Math.min(pantsLen, len), col);
    R(l.x, top + len, legW, 2, SHOE);
    R(l.x, top + len, 1, 1, "#4a4558");
  }
  if (!side && !showSkinLegs) R(x0 + 3, 18, 1, 3, shade(p.bottom, 0.8)); // gap between the legs
  if (look.bottomStyle === 2) {
    R(side ? 4 : 3, 16, side ? 7 : 10, 3, p.bottom);
    R(side ? 4 : 3, 16, side ? 7 : 10, 1, shade(p.bottom, 1.2));
    R(side ? 4 : 3, 18, side ? 7 : 10, 1, shade(p.bottom, 0.8));
  }
  if (p.extras.has("coat")) {
    R(side ? 4 : 3, 16, side ? 7 : 10, 5, p.extras.get("coat") === true ? shade(p.top, 0.9) : (p.extras.get("coat") as string));
    R(side ? 4 : 3, 20, side ? 7 : 10, 1, "#00000030");
  }

  // ---- torso and arms
  const tx = side ? 5 : 4;
  const tw = side ? 6 : 8;
  if (!side) {
    R(tx, 11, tw, 6, p.top);
    R(tx + tw - 1, 11, 1, 6, shade(p.top, 0.82));
    R(tx, 16, tw, 1, shade(p.top, 0.78));
    R(tx, 11, tw, 1, shade(p.top, 1.15));
    R(7, 11, 2, 1, p.skinShade); // neck
  }
  const armTop = (back ? 11 : 11) + (swing > 0 ? -1 : 0);
  if (side) {
    // the far arm swings behind the body, the near arm in front of it
    const far = 8 - swing;
    R(far, 11, 2, 5, shade(p.top, 0.7));
    R(far, 16, 2, 1, p.skinShade);
    R(tx, 11, tw, 6, p.top);
    R(tx + tw - 1, 11, 1, 6, shade(p.top, 0.82));
    R(tx, 16, tw, 1, shade(p.top, 0.78));
    R(tx, 11, tw, 1, shade(p.top, 1.15));
    const ax = 6 + swing;
    R(ax, 11, 3, 5, shade(p.top, 1.04));
    R(ax, 11, 3, 1, shade(p.top, 1.2));
    R(ax, 15, 3, 1, shade(p.top, 0.85));
    R(ax, 16, 3, 1, p.skin);
  } else {
    R(2, armTop, 2, 5, p.top);
    R(2, armTop + 5, 2, 1, p.skin);
    const armTopR = 11 + (swing < 0 ? -1 : 0);
    R(12, armTopR, 2, 5, shade(p.top, 0.88));
    R(12, armTopR + 5, 2, 1, p.skin);
  }
  if (p.extras.has("jacket") && !side && !back) R(7, 11, 2, 6, "#f1efe8");
  if (p.extras.has("apron")) {
    const col = p.extras.get("apron") === true ? "#f1d9e0" : (p.extras.get("apron") as string);
    if (back) R(5, 12, 6, 1, col);
    else if (side) R(5, 12, 2, 7, col);
    else {
      R(5, 13, 6, 7, col);
      R(5, 13, 6, 1, shade(col, 1.15));
      R(6, 11, 1, 2, col);
      R(9, 11, 1, 2, col);
    }
  }

  // ---- head
  if (side) {
    R(4, 5, 7, 6, p.skin);
    R(4, 10, 6, 1, p.skinShade); // jaw line
    R(5, 11, 3, 1, p.skinShade); // neck
    R(3, 8, 1, 2, p.skin); // nose
    R(3, 9, 1, 1, p.skinShade);
    R(5, 8, 1, 2, EYE);
    R(8, 8, 2, 3, p.skinShade); // ear
    R(10, 6, 1, 4, p.skinShade);
  } else {
    R(4, 5, 8, 6, p.skin);
    R(5, 11, 6, 1, p.skin);
    R(4, 10, 8, 1, p.skin);
    R(11, 5, 1, 6, p.skinShade);
    if (!back) {
      R(6, 8, 1, 2, EYE);
      R(9, 8, 1, 2, EYE);
      if (look.sex === "f") {
        R(5, 10, 1, 1, "#e88a9a");
        R(10, 10, 1, 1, "#e88a9a");
      }
    }
  }

  // ---- hair
  const view: View = side ? "side" : back ? "back" : "front";
  if (!bald) {
    const sh = hairShape(hairParams, view, false);
    // shift the shape by one row (the figure starts one pixel down), then paint with shading
    const moved = new Surface(NW, NH);
    moved.blit(sh, 0, 1);
    paintHair(fig, moved, p.hair);
  }

  // ---- accessories
  const A = p.extras;
  if (!back && A.has("glasses")) {
    const g = "#2a2230";
    if (side) {
      R(4, 8, 3, 1, g);
      R(7, 8, 3, 1, g);
    } else {
      for (const ex of [5, 8]) {
        R(ex, 7, 3, 1, g);
        R(ex, 9, 3, 1, g);
        R(ex, 7, 1, 3, g);
        R(ex + 2, 7, 1, 3, g);
      }
      R(8, 8, 1, 1, g);
    }
  }
  if (A.has("mustache") && !back) {
    if (side) R(3, 10, 3, 1, "#d8d8dc");
    else R(6, 10, 4, 1, "#d8d8dc");
  }
  if (A.has("beard") && !back) {
    if (side) R(4, 10, 4, 2, "#d8d8dc");
    else R(5, 10, 6, 3, "#d8d8dc");
  }
  if (A.has("cap")) {
    const c = A.get("cap") === true ? "#d8453d" : (A.get("cap") as string);
    if (side) {
      R(4, 3, 7, 3, c);
      R(2, 6, 4, 1, shade(c, 0.75));
      R(4, 3, 7, 1, shade(c, 1.2));
    } else if (back) {
      R(4, 3, 8, 4, c);
      R(4, 3, 8, 1, shade(c, 1.2));
    } else {
      R(4, 3, 8, 3, c);
      R(4, 3, 8, 1, shade(c, 1.2));
      R(3, 6, 10, 1, shade(c, 0.75));
    }
  }
  if (A.has("backpack")) {
    const c = A.get("backpack") === true ? "#8a5a34" : (A.get("backpack") as string);
    if (back) {
      R(3, 12, 10, 7, c);
      R(3, 12, 10, 1, shade(c, 1.25));
      R(3, 18, 10, 1, shade(c, 0.7));
    } else if (side) {
      R(10, 12, 3, 7, c);
      R(10, 12, 3, 1, shade(c, 1.25));
    } else {
      R(5, 11, 1, 4, shade(c, 0.8));
      R(10, 11, 1, 4, shade(c, 0.8));
    }
  }
  if (A.has("cane")) {
    if (side) R(4, 15, 1, 8, "#6b4a2a");
    else R(14, 15, 1, 8, "#6b4a2a");
  }

  const big = fig.scale2x();
  big.outline(OUT);
  return big;
}

// ------------------------------------------------------------------ props (objects standing in the world)

function drawVending(): Surface {
  const s = new Surface(NW, NH);
  s.rect(2, 2, 12, 21, "#c93b34");
  s.rect(2, 2, 12, 2, "#e0584f");
  s.rect(12, 4, 2, 19, "#a62e29");
  s.rect(3, 5, 8, 9, "#1c2430");
  const cols = ["#e8587a", "#ffd24a", "#6ab8ff", "#9be07a", "#c79bff", "#ff9a4a"];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) s.rect(4 + c * 2 + (c > 0 ? 0 : 0), 6 + r * 3, 2, 2, cols[(r * 3 + c) % cols.length]);
  s.rect(3, 5, 8, 1, "#6ab8ff55");
  s.rect(3, 15, 8, 3, "#e8e4d6");
  s.rect(4, 16, 2, 1, "#c93b34");
  s.rect(7, 16, 2, 1, "#6ab8ff");
  s.rect(10, 16, 1, 1, "#ffd24a");
  s.rect(4, 19, 8, 3, "#14121c");
  s.rect(4, 19, 8, 1, "#3a3358");
  s.rect(2, 23, 12, 1, "#00000040");
  return s;
}

function drawPc(): Surface {
  const s = new Surface(NW, NH);
  s.rect(1, 17, 14, 6, "#8a5a34");
  s.rect(1, 17, 14, 1, "#b0804e");
  s.rect(2, 22, 2, 2, "#5a3a22");
  s.rect(12, 22, 2, 2, "#5a3a22");
  s.rect(3, 8, 10, 8, "#2a2d38");
  s.rect(4, 9, 8, 6, "#4a8ad0");
  s.rect(4, 9, 8, 2, "#7fb4ea");
  s.rect(5, 12, 5, 1, "#ffffff");
  s.rect(5, 13, 3, 1, "#cfe6fa");
  s.rect(7, 16, 2, 1, "#2a2d38");
  s.rect(4, 18, 8, 2, "#e8e4d6");
  s.rect(4, 18, 8, 1, "#ffffff");
  return s;
}

function drawBox(): Surface {
  const s = new Surface(NW, NH);
  s.rect(2, 14, 12, 9, "#c9a06b");
  s.rect(2, 14, 12, 2, "#dcb67c");
  s.rect(7, 14, 2, 9, "#e8d9b8");
  s.rect(3, 19, 3, 2, "#f4f1ea");
  s.rect(10, 22, 4, 1, "#9c774a");
  return s;
}

function drawSign(): Surface {
  const s = new Surface(NW, NH);
  s.rect(7, 15, 2, 8, "#6b707b");
  s.rect(2, 7, 12, 8, "#2f6ab8");
  s.rect(2, 7, 12, 1, "#5a8ad8");
  s.rect(3, 8, 10, 6, "#3b7fd0");
  s.rect(7, 9, 2, 1, "#ffffff");
  s.rect(7, 11, 2, 3, "#ffffff");
  return s;
}

const PROP_DRAW: Record<string, () => Surface> = { vending: drawVending, pc: drawPc, box: drawBox, sign: drawSign };
export const propNames = (): string[] => Object.keys(PROP_DRAW);
const propCache = new Map<string, Surface>();

/** An object standing in the world (a computer, a vending machine, a box, a sign), 16x24 like a character. */
export function drawProp(name: string): Surface {
  let s = propCache.get(name);
  if (!s) {
    s = (PROP_DRAW[name] ?? drawBox)().scale2x();
    s.outline(OUT);
    propCache.set(name, s);
  }
  return s;
}

// ------------------------------------------------------------------ cache

const frameCache = new Map<string, Surface>();
const charOverrides = new Map<string, Surface>();

/** A picture (from a PNG sheet) that replaces one frame of a character of the world (by its look id). */
export function setCharacterOverride(id: string, facing: Facing, frame: number, s: Surface | null): void {
  const key = `${id}|${facing}|${frame}`;
  if (s) charOverrides.set(key, s);
  else charOverrides.delete(key);
}

export const characterOverride = (id: string, facing: Facing, frame: number): Surface | undefined => charOverrides.get(`${id}|${facing}|${frame}`);

/** "cute": drawn straight on 32x48 (ui/art/cute.ts), the style of the game. "classic": the old 16x24 drawing doubled, kept for comparison in the viewer #art. */
export type CharStyle = "classic" | "cute";
let charStyle: CharStyle = "cute"; // adopted by Romain (2026-12-13): the whole game uses it
export const setCharStyle = (s: CharStyle): void => {
  charStyle = s;
};
export const getCharStyle = (): CharStyle => charStyle;

/** A character's frame, cached by look. */
export function characterFrame(look: Look, facing: Facing, frame: number): Surface {
  const key = `${charStyle}${look.sex}${look.hair}${look.hairColor}${look.skin}${look.top}${look.bottom}${look.bottomStyle}${(look.extras ?? []).join("+")}|${facing}${frame}`;
  let s = frameCache.get(key);
  if (!s) {
    s = (charStyle === "cute" ? drawCuteCharacter : drawCharacter)(look, facing, frame);
    frameCache.set(key, s);
  }
  return s;
}
