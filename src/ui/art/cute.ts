import { BOTTOM_COLORS, HAIR_COLORS, SKINS, TOP_COLORS, type Look } from "../../core/look";
import type { Facing } from "./chars";
import { Surface, mix, shade } from "./surface";

/**
 * PROPOSAL (Romain, 2026-12-12: "plus mignons, plus définis, entre Pokémon et Animal Crossing"): the same looks as
 * ui/art/chars.ts, drawn directly on the 32x48 grid of the screen instead of 16x24 doubled. Big round head (almost half of
 * the body), large shiny eyes, rounded shapes with a light and a shadow side, soft coloured outline.
 * Same sizes and frames as the classic drawing (4 directions, 3 frames), so it can replace it without touching anything else.
 * Shown side by side with the classic one in the art viewer (#art).
 */

const W = 32;
const H = 48;
const WHITE = "#ffffff";
const EYE = "#2b2233";
const SHOE = "#3a3346";

// ------------------------------------------------------------------ small shape tools (masks are white-on-transparent surfaces)

const mask = (): Surface => new Surface(W, H);

function ell(m: Surface, cx: number, cy: number, rx: number, ry: number): Surface {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) m.set(x, y, WHITE);
  return m;
}

const box = (m: Surface, x: number, y: number, w: number, h: number): Surface => (m.rect(x, y, w, h, WHITE), m);

/** A triangle pointing up (spikes of hair). */
function tri(m: Surface, cx: number, baseY: number, w: number, h: number): Surface {
  for (let j = 0; j < h; j++) {
    const half = Math.round((w / 2) * (1 - j / h));
    for (let x = cx - half; x <= cx + half - (w % 2 === 0 ? 1 : 0); x++) m.set(x, baseY - j, WHITE);
  }
  return m;
}

/** Keeps only the pixels of `m` for which `keep(x, y)` is true. */
function clip(m: Surface, keep: (x: number, y: number) => boolean): Surface {
  const out = mask();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m.opaque(x, y) && keep(x, y)) out.set(x, y, WHITE);
  return out;
}

function merge(...ms: Surface[]): Surface {
  const out = mask();
  for (const m of ms) out.blit(m, 0, 0);
  return out;
}

/** Paints a shape with a light edge on the upper-left and a shadow on the lower-right (what makes it look round). */
function paint(fig: Surface, m: Surface, color: string, depth = 2): void {
  const dark = mix(shade(color, 0.8), "#5a3480", 0.2);
  const light = mix(shade(color, 1.14), "#fff2c0", 0.2);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!m.opaque(x, y)) continue;
      const inShadow = !m.opaque(x + 1, y + 1) || (depth > 1 && !m.opaque(x + 2, y + 2)) || (depth > 1 && !m.opaque(x + 2, y));
      const inLight = !inShadow && (!m.opaque(x - 1, y - 1) || !m.opaque(x, y - 1));
      fig.set(x, y, inShadow ? dark : inLight ? light : color);
    }
  }
}

/** Soft outline: each contour pixel takes a deep shade of the colour it touches, so shapes keep their colour. */
function softOutline(fig: Surface): void {
  const edge: [number, number, string][] = [];
  const near: [number, number][] = [
    [0, 1],
    [-1, 0],
    [1, 0],
    [0, -1],
  ];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (fig.opaque(x, y)) continue;
      for (const [dx, dy] of near) {
        const c = fig.get(x + dx, y + dy);
        if (c[3] > 0) {
          const hexc = `#${[c[0], c[1], c[2]].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
          edge.push([x, y, mix(shade(hexc, 0.52), "#4a2048", 0.4)]);
          break;
        }
      }
    }
  }
  for (const [x, y, c] of edge) fig.set(x, y, c);
}

// ------------------------------------------------------------------ hair

interface HairStyle {
  /** Where the fringe ends (y) at column x (front and back views share the cap). */
  fringe: (x: number) => number;
  /** How low the locks at the sides go. */
  sides: number;
  /** Hair falling behind the shoulders (y of its end), 0 for none. */
  longTo: number;
  spikes?: boolean;
  tail?: boolean;
  bun?: boolean;
  curly?: boolean;
  /** A little tuft sticking up on top. */
  ahoge?: boolean;
}

const HAIR: HairStyle[] = [
  { fringe: (x) => 13 + [0, 1, 2, 1][x % 4], sides: 19, longTo: 0, ahoge: true }, // 0 short
  { fringe: (x) => 13 + ((x >> 1) % 2 ? 2 : 0), sides: 18, longTo: 0, spikes: true }, // 1 spiky
  { fringe: (x) => 14 + [0, 1, 2, 1, 0][x % 5], sides: 25, longTo: 28 }, // 2 medium
  { fringe: (x) => 14 + [0, 1, 2, 1, 0][x % 5], sides: 31, longTo: 37 }, // 3 long
  { fringe: (x) => 13 + [0, 1, 2, 1][x % 4], sides: 20, longTo: 0, tail: true }, // 4 ponytail
  { fringe: (x) => 13 + [0, 1, 2, 1][x % 4], sides: 20, longTo: 0, bun: true }, // 5 bun
  { fringe: (x) => 12 + (27 - x) * 0.33, sides: 22, longTo: 0, ahoge: true }, // 6 swoop over the left eye
  { fringe: (x) => 15 + ((x * 5) % 7 < 2 ? 1 : 0), sides: 23, longTo: 0, curly: true }, // 7 curly
];

interface Hair {
  /** Behind the head and the body. */
  behind: Surface;
  /** On top of the head. */
  top: Surface;
}

function hairFront(st: HairStyle): Hair {
  const big = st.curly ? 1.5 : 0;
  const back = st.longTo ? clip(ell(mask(), 16, 25, 13, 12), (_x, y) => y >= 16 && y < st.longTo) : mask();
  if (st.tail) ell(back, 27, 22, 3.5, 8);
  const cap = clip(ell(mask(), 16, 16, 12 + big, 11.5 + big), (x, y) => y < st.fringe(x) || (y < st.sides && Math.abs(x + 0.5 - 16) > 9));
  const extras = mask();
  if (st.bun) ell(extras, 16, 5.5, 4.5, 4);
  if (st.ahoge) tuft(extras, 15);
  if (st.spikes) for (const sx of [8, 12, 16, 20, 24]) tri(extras, sx, 8, 5, sx === 16 ? 7 : 5);
  if (st.curly) for (const [cx, cy] of [[7, 9], [11, 6], [16, 5], [21, 6], [25, 9], [4, 15], [28, 15]]) ell(extras, cx, cy, 3.4, 3.4);
  return { behind: back, top: merge(cap, extras) };
}

/** A small shine on the hair (a lighter curved stroke on the upper left of the head): what makes it look glossy and rounded. */
function glint(fig: Surface, m: Surface, x0: number, color: string): void {
  let r = -1;
  for (let y = 0; y < H && r < 0; y++) if (m.opaque(x0 + 2, y)) r = y;
  if (r < 0) return;
  const c = shade(color, 1.38);
  for (const [dx, dy] of [[0, 4], [0, 3], [1, 3], [1, 2], [2, 2], [3, 2], [4, 2], [4, 3], [5, 3], [6, 4], [8, 3], [9, 3], [10, 4]]) if (m.opaque(x0 + dx, r + dy)) fig.set(x0 + dx, r + dy, c);
}

/** A little curled tuft on top of the head, x = its left end. */
function tuft(m: Surface, x: number): void {
  box(m, x, 3, 2, 4);
  box(m, x + 1, 1, 2, 2);
  box(m, x + 3, 2, 1, 2);
}

/** The mask moved by (dx, dy). */
function shift(m: Surface, dx: number, dy: number): Surface {
  if (!dx && !dy) return m;
  const out = mask();
  out.blit(m, dx, dy);
  return out;
}

function hairBack(st: HairStyle): Hair {
  const big = st.curly ? 1.5 : 0;
  const back = st.longTo ? clip(ell(mask(), 16, 25, 13, 12), (_x, y) => y >= 16 && y < st.longTo) : mask();
  if (st.tail) ell(back, 16, 31, 3, 7);
  const cap = clip(ell(mask(), 16, 16.5, 12 + big, 11.5 + big), (_x, y) => y < (st.longTo || st.sides >= 24 ? 26 : 24));
  const extras = mask();
  if (st.bun) ell(extras, 16, 5.5, 4.5, 4);
  if (st.ahoge) tuft(extras, 15);
  if (st.spikes) for (const sx of [8, 12, 16, 20, 24]) tri(extras, sx, 8, 5, sx === 16 ? 7 : 5);
  if (st.curly) for (const [cx, cy] of [[7, 9], [11, 6], [16, 5], [21, 6], [25, 9], [4, 16], [28, 16], [6, 23], [26, 23]]) ell(extras, cx, cy, 3.4, 3.4);
  return { behind: back, top: merge(cap, extras) };
}

function hairSide(st: HairStyle): Hair {
  const big = st.curly ? 1.5 : 0;
  const back = mask();
  if (st.longTo) clip(ell(back, 20, 25, 7.5, 12), (_x, y) => y >= 16 && y < st.longTo);
  if (st.tail) ell(back, 25, 21, 3.5, 8);
  // the hair covers the top and the back of the head; the ear and the cheek stay free
  const cap = clip(ell(mask(), 15, 16, 11 + big, 11.5 + big), (x, y) => y < 26 && (x >= (y < 17 ? 12 : 19.5) || y < st.fringe(x + 10)));
  const extras = mask();
  if (st.bun) ell(extras, 19, 5.5, 4.5, 4);
  if (st.ahoge) tuft(extras, 13);
  if (st.spikes) for (const sx of [9, 13, 17, 21]) tri(extras, sx, 8, 5, 5);
  if (st.curly) for (const [cx, cy] of [[8, 9], [13, 6], [18, 6], [23, 10], [24, 17], [22, 23]]) ell(extras, cx, cy, 3.4, 3.4);
  return { behind: back, top: merge(cap, extras) };
}

// ------------------------------------------------------------------ the character

interface Parts {
  skin: string;
  skinShade: string;
  top: string;
  bottom: string;
  hair: string;
  extras: Map<string, string | true>;
}

/** Softer, pastel version of a colour (the chibi references are light and sweet). */
const pastel = (c: string, k = 0.16): string => mix(c, "#fff6f0", k);

function partsOf(look: Look): Parts {
  const extras = new Map<string, string | true>();
  for (const e of look.extras ?? []) {
    const [k, v] = e.split(":");
    extras.set(k, v ?? true);
  }
  const skin = SKINS[look.skin] ?? SKINS[0];
  return { skin, skinShade: shade(skin, 0.84), top: pastel(TOP_COLORS[look.top] ?? TOP_COLORS[0]), bottom: pastel(BOTTOM_COLORS[look.bottom] ?? BOTTOM_COLORS[0], 0.1), hair: pastel(HAIR_COLORS[look.hairColor] ?? HAIR_COLORS[0], 0.1), extras };
}

/** One frame of one character (32x48), outlined. frame: 0 standing, 1 and 2 walking. */
export function drawCuteCharacter(look: Look, facing: Facing, frame: number): Surface {
  if (facing === "right") return drawCuteCharacter(look, "left", frame).flipH();
  const p = partsOf(look);
  const fig = new Surface(W, H);
  const side = facing === "left";
  const back = facing === "up";
  const A = p.extras;
  const hairSt = HAIR[look.hair % HAIR.length];
  const bob = frame === 0 ? 0 : -1;
  const lift = (n: number) => (frame === n ? 2 : 0);
  const hairShape = side ? hairSide(hairSt) : back ? hairBack(hairSt) : hairFront(hairSt);
  const hasHair = !A.has("bald");
  const swing = frame === 1 ? 1 : frame === 2 ? -1 : 0;
  const longCoat = A.has("coat");
  const coatColor = A.get("coat") === true || !A.has("coat") ? shade(p.top, 0.88) : (A.get("coat") as string);

  // ---- hair that falls behind everything
  // the hair moves with the walk: what hangs (long hair, ponytail) sways, the rest follows the bobbing head
  const sway = frame === 0 ? 0 : side ? frame : frame === 1 ? 1 : -1;
  const hangs = shift(hairShape.behind, sway, 0);
  if (hasHair && !back) paint(fig, hangs, p.hair);

  // ---- legs and shoes
  if (side) {
    const far = frame === 0 ? 1 : frame === 1 ? 4 : -4;
    const near = frame === 0 ? -1 : frame === 1 ? -4 : 4;
    for (const [dx, isFar] of [[far, true], [near, false]] as const) {
      const x = 15 + dx;
      const col = isFar ? shade(p.bottom, 0.8) : p.bottom;
      const m = box(mask(), x - 2, 36, 5, 8);
      const skinLegs = look.bottomStyle !== 0;
      const pantsEnd = look.bottomStyle === 1 ? 40 : look.bottomStyle === 2 ? 38 : 44;
      if (skinLegs) paint(fig, m, isFar ? shade(p.skin, 0.85) : p.skin, 1);
      paint(fig, clip(m, (_x, y) => y < pantsEnd), col, 1);
      paint(fig, box(mask(), x - (dx < 0 && !isFar ? 3 : 2), 44, dx < 0 && !isFar ? 7 : 6, 3), isFar ? shade(SHOE, 0.85) : SHOE, 1);
    }
  } else {
    for (const [x, n] of [[11, 1], [17, 2]] as const) {
      const l = lift(n);
      const m = box(mask(), x, 36, 5, 8 - l);
      const skinLegs = look.bottomStyle !== 0;
      const pantsEnd = look.bottomStyle === 1 ? 40 : look.bottomStyle === 2 ? 38 : 44 - l;
      if (skinLegs) paint(fig, m, p.skin, 1);
      paint(fig, clip(m, (_x, y) => y < pantsEnd), p.bottom, 1);
      paint(fig, box(mask(), x - 1, 44 - l, 7, 3), SHOE, 1);
    }
  }

  // ---- body: skirt, arms, torso
  const ty = 27 + bob; // top of the torso
  if (side) {
    // far arm behind the torso, then torso, then near arm
    const farX = 15 + swing * 3;
    paint(fig, ell(mask(), farX, 33 + bob, 2.5, 5), shade(p.top, 0.7), 1);
    paint(fig, clip(ell(mask(), 16, 33 + bob, 6.5, 7.5), (_x, y) => y >= ty), p.top);
    if (look.bottomStyle === 2) paint(fig, clip(ell(mask(), 16, 38, 8.5, 4), (_x, y) => y >= 36), p.bottom);
    const nearX = 15 - swing * 3;
    paint(fig, ell(mask(), nearX, 33 + bob, 3, 5.5), shade(p.top, 1.06));
    paint(fig, ell(mask(), nearX, 38 + bob, 2.2, 2.2), p.skin, 1);
  } else {
    if (look.bottomStyle === 2) paint(fig, clip(ell(mask(), 16, 37, 10, 5), (_x, y) => y >= 34 && y < 41), p.bottom);
    const armL = swing * 1; // the arms swing the other way from the legs
    const armR = -swing * 1;
    paint(fig, ell(mask(), 7.5, 33 + bob + armL, 2.8, 5.2), shade(p.top, 0.94));
    paint(fig, ell(mask(), 24.5, 33 + bob + armR, 2.8, 5.2), shade(p.top, 0.86));
    paint(fig, ell(mask(), 7.5, 38 + bob + armL, 2.1, 2.1), p.skin, 1);
    paint(fig, ell(mask(), 24.5, 38 + bob + armR, 2.1, 2.1), p.skin, 1);
    paint(fig, clip(ell(mask(), 16, 33 + bob, 7.5, 7.5), (_x, y) => y >= ty), p.top);
  }
  if (!side && !back) {
    // neck and a light collar
    fig.rect(14, ty, 4, 1, p.skinShade);
    fig.rect(13, ty, 1, 2, shade(p.top, 1.3));
    fig.rect(18, ty, 1, 2, shade(p.top, 1.3));
    fig.rect(14, ty + 1, 4, 1, shade(p.top, 1.12));
  }
  if (longCoat && !A.has("coat:none")) {
    const skirt = side ? clip(ell(mask(), 16, 39, 8, 6), (_x, y) => y >= 34 && y < 44) : clip(ell(mask(), 16, 39, 10, 6), (_x, y) => y >= 34 && y < 44);
    paint(fig, skirt, coatColor);
    if (!side && !back) fig.rect(15, 35, 1, 9, "#00000030");
  }
  if (A.has("jacket") && !side && !back) {
    paint(fig, box(mask(), 14, ty + 1, 4, 10), "#f1efe8", 1);
    fig.rect(15, ty + 1, 2, 10, shade("#f1efe8", 0.9));
  }
  if (A.has("apron")) {
    const col = A.get("apron") === true ? "#f1d9e0" : (A.get("apron") as string);
    if (back) paint(fig, box(mask(), 11, ty + 3, 10, 1), col, 1);
    else if (side) paint(fig, box(mask(), 11, ty + 5, 4, 12), col, 1);
    else {
      paint(fig, clip(box(mask(), 11, ty + 4, 10, 14), (x, y) => y < ty + 13 || (x > 11 && x < 20)), col, 1);
      paint(fig, box(mask(), 12, ty, 1, 5), col, 1);
      paint(fig, box(mask(), 19, ty, 1, 5), col, 1);
    }
  }
  if (A.has("backpack")) {
    const c = A.get("backpack") === true ? "#8a5a34" : (A.get("backpack") as string);
    if (back) paint(fig, clip(ell(mask(), 16, 36 + bob, 8, 7), (_x, y) => y >= 28), c);
    else if (side) paint(fig, ell(mask(), 22, 35 + bob, 3.6, 6), c);
    else {
      paint(fig, box(mask(), 12, ty, 2, 9), shade(c, 0.85), 1);
      paint(fig, box(mask(), 18, ty, 2, 9), shade(c, 0.85), 1);
    }
  }
  if (A.has("cane")) {
    const x = side ? 8 : 27;
    paint(fig, box(mask(), x, 36, 2, 12), "#7a5a34", 1);
    paint(fig, box(mask(), x - 1, 35, 4, 2), "#7a5a34", 1);
  }

  // ---- head
  const hy = 17 + bob; // centre of the head (the head bobs a little when walking)
  // big eye with a coloured iris: dark lash on top, two dark rows, the iris, a pale row, and two glints (Hetalia-like chibi)
  const iris = ["#5a7ad0", "#8a5a34", "#3f9a6a", "#7a5ad0"][(look.skin + look.hair + look.hairColor) % 4];
  const drawEye = (ex: number, ey: number): void => {
    fig.rect(ex, ey - 1, 3, 1, EYE);
    fig.rect(ex, ey, 3, 2, shade(iris, 0.62));
    fig.rect(ex, ey + 2, 3, 1, iris);
    fig.rect(ex, ey + 3, 3, 1, shade(iris, 1.4));
    fig.set(ex, ey, WHITE);
    fig.set(ex + 1, ey, "#ffffffb0");
    fig.set(ex + 2, ey + 3, "#ffffff");
    if (look.sex === "f" && !side) fig.set(ex === 10 ? ex - 1 : ex + 3, ey - 1, EYE);
  };
  if (side) {
    // profile: round head, a small round nose in front, one big eye well inside the face, the ear is drawn after the hair
    paint(fig, ell(mask(), 15, hy, 10.5, 10.5), p.skin);
    paint(fig, ell(mask(), 5.4, hy + 3, 1.2, 1.4), p.skin, 1);
    drawEye(8, hy);
    fig.rect(8, hy - 3, 3, 1, shade(p.hair, 0.7));
    fig.rect(9, hy + 6, 2, 1, "#9a4a46");
  } else {
    paint(fig, ell(mask(), 16, hy, 11.6, 10.5), p.skin);
    if (!back && !hairSt.tail) {
      paint(fig, ell(mask(), 5.2, hy + 3, 1.6, 2.2), p.skinShade, 1);
      paint(fig, ell(mask(), 26.8, hy + 3, 1.6, 2.2), p.skinShade, 1);
    }
  }
  if (!side && !back) {
    for (const ex of [10, 19]) {
      drawEye(ex, hy);
    }
    fig.rect(15, hy + 6, 2, 1, "#9a4a46");
    fig.set(14, hy + 5, "#9a4a46");
    fig.set(17, hy + 5, "#9a4a46");
    // eyebrows (little, they give an expression)
    fig.rect(10, hy - 3, 3, 1, shade(p.hair, 0.7));
    fig.rect(19, hy - 3, 3, 1, shade(p.hair, 0.7));
  }

  // ---- hair on top
  if (hasHair) {
    const top = shift(back ? merge(hairShape.top, hangs) : hairShape.top, 0, bob);
    paint(fig, top, p.hair);
    if (!back) {
      // the edge of the fringe is a little darker, so the locks read one by one
      const edgeC = mix(shade(p.hair, 0.78), "#5a3480", 0.2);
      for (let y = 4; y < hy - 1; y++) for (let x = 6; x < 26; x++) if (top.opaque(x, y) && !top.opaque(x, y + 1) && !hairShape.behind.opaque(x, y + 1)) fig.set(x, y, edgeC);
    }
    if (!back && !hairSt.tail) {
      // the fringe throws a little shadow on the forehead
      const sh = shade(p.skin, 0.86);
      for (let y = 0; y < hy - 2; y++) for (let x = 7; x < 25; x++) if (top.opaque(x, y) && !top.opaque(x, y + 1) && fig.opaque(x, y + 1) && !hairShape.behind.opaque(x, y + 1)) {
        const c = fig.get(x, y + 1);
        const sk = shade(p.skin, 1);
        if (c[3] > 0 && Math.abs(c[0] - parseInt(sk.slice(1, 3), 16)) < 40) fig.set(x, y + 1, sh);
      }
    }
    glint(fig, top, side ? 9 : back ? 9 : 9, p.hair);
  }
  if (A.has("bow") && hasHair) {
    const c = pastel(A.get("bow") === true ? "#ff7aa8" : (A.get("bow") as string), 0.05);
    const bx = side ? 21 : 24;
    const bow = merge(ell(mask(), bx - 2.4, hy - 5.5, 2.6, 2.2), ell(mask(), bx + 2.4, hy - 5.5, 2.6, 2.2));
    paint(fig, shift(bow, 0, 0), c, 1);
    paint(fig, box(mask(), bx - 1, hy - 6.5, 2, 3), shade(c, 0.8), 1);
  }
  if (side) {
    paint(fig, ell(mask(), 17, hy + 3, 1.8, 2.8), p.skin, 1);
    fig.set(17, hy + 3, p.skinShade);
    fig.set(17, hy + 4, p.skinShade);
  }

  // ---- things on the face and on the head
  if (!back && A.has("glasses")) {
    const g = "#2a2230";
    if (side) {
      fig.rect(7, hy - 2, 7, 1, g);
      fig.rect(7, hy + 4, 7, 1, g);
      fig.rect(7, hy - 2, 1, 7, g);
      fig.rect(13, hy - 2, 1, 7, g);
      fig.rect(8, hy - 1, 5, 5, "#bfe6ff40");
      fig.rect(14, hy - 1, 5, 1, g);
    } else {
      for (const ex of [8, 17]) {
        fig.rect(ex, hy - 2, 7, 1, g);
        fig.rect(ex, hy + 4, 7, 1, g);
        fig.rect(ex, hy - 2, 1, 7, g);
        fig.rect(ex + 6, hy - 2, 1, 7, g);
        fig.rect(ex + 1, hy - 1, 5, 5, "#bfe6ff40");
      }
      fig.rect(15, hy, 2, 1, g);
      for (const ex of [10, 19]) drawEye(ex, hy);
    }
  }
  if (!back && A.has("mustache")) {
    const c = "#e4e4ea";
    if (side) paint(fig, box(mask(), 6, hy + 4, 4, 2), c, 1);
    else {
      paint(fig, ell(mask(), 13, hy + 5.5, 3.2, 1.6), c, 1);
      paint(fig, ell(mask(), 19, hy + 5.5, 3.2, 1.6), c, 1);
    }
  }
  if (!back && A.has("beard")) {
    const c = "#e4e4ea";
    if (side) paint(fig, clip(ell(mask(), 11, hy + 7, 5, 4), (_x, y) => y >= hy + 4), c, 1);
    else paint(fig, clip(ell(mask(), 16, hy + 7, 8.5, 5.5), (_x, y) => y >= hy + 5), c, 1);
    if (!side) fig.rect(15, hy + 6, 2, 1, "#9a4a46");
  }
  if (A.has("cap")) {
    const c = A.get("cap") === true ? "#d8453d" : (A.get("cap") as string);
    const dome = clip(ell(mask(), side ? 15 : 16, hy - 4, 12, 9), (_x, y) => y < hy - 2);
    paint(fig, dome, c);
    if (side) paint(fig, box(mask(), 1, hy - 3, 9, 2), shade(c, 0.78), 1);
    else if (!back) paint(fig, clip(ell(mask(), 16, hy - 2, 12.5, 2.4), (_x, y) => y >= hy - 3), shade(c, 0.78), 1);
  }

  softOutline(fig);
  return fig;
}
