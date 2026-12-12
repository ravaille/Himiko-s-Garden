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
  /** Where the fringe ends (y) at column x. */
  fringe: (x: number) => number;
  /** How low the locks at the sides go. */
  sides: number;
  /** Hair falling behind the shoulders (y of its end), 0 for none. */
  longTo: number;
  /** Extra volume around the head. */
  vol?: number;
  spikes?: boolean;
  /** Ponytail at the back. */
  tail?: boolean;
  /** Two high tails, one on each side. */
  twin?: boolean;
  /** ... short ones (little pigtails). */
  minitwin?: boolean;
  /** A tail high on one side. */
  sideTail?: boolean;
  bun?: boolean;
  /** Two buns (odango). */
  buns2?: boolean;
  curly?: boolean;
  /** A very big round head of hair. */
  afro?: boolean;
  /** A braid over the shoulder. */
  braid?: boolean;
  mohawk?: boolean;
  /** Shaved: a tiny cap. */
  buzz?: boolean;
  /** Chin-length, rounded in at the ends. */
  bob?: boolean;
  /** A little tuft sticking up on top. */
  ahoge?: boolean;
}

const pointed = (b: number) => (x: number) => b + [0, 1, 2, 1][x % 4];
const pointed5 = (b: number) => (x: number) => b + [0, 1, 2, 1, 0][x % 5];
const straight = (b: number) => (x: number) => b + (x % 7 === 3 ? 1 : 0);

/** The 18 hairstyles, in the order of HAIR_NAMES (core/look.ts). */
const HAIR: HairStyle[] = [
  { fringe: pointed(13), sides: 19, longTo: 0, ahoge: true }, // 0 short
  { fringe: (x) => 13 + ((x >> 1) % 2 ? 2 : 0), sides: 18, longTo: 0, spikes: true }, // 1 spiky
  { fringe: pointed5(14), sides: 25, longTo: 28 }, // 2 medium
  { fringe: pointed5(14), sides: 31, longTo: 37 }, // 3 long
  { fringe: pointed(13), sides: 20, longTo: 0, tail: true }, // 4 ponytail
  { fringe: pointed(13), sides: 20, longTo: 0, bun: true }, // 5 bun
  { fringe: (x) => 12 + (27 - x) * 0.33, sides: 22, longTo: 0, ahoge: true }, // 6 swept fringe
  { fringe: (x) => 15 + ((x * 5) % 7 < 2 ? 1 : 0), sides: 23, longTo: 0, curly: true }, // 7 curly
  { fringe: straight(15), sides: 27, longTo: 27, bob: true }, // 8 bob
  { fringe: pointed(13), sides: 21, longTo: 0, twin: true }, // 9 twin tails
  { fringe: pointed(14), sides: 20, longTo: 0, buns2: true }, // 10 two buns
  { fringe: pointed5(14), sides: 22, longTo: 0, braid: true }, // 11 braid
  { fringe: (x) => 9 + (x - 5) * 0.42, sides: 29, longTo: 31 }, // 12 side-swept
  { fringe: (x) => 14 + ((x * 3) % 5 < 2 ? 1 : 0), sides: 22, longTo: 0, afro: true, vol: 2.5 }, // 13 big round
  { fringe: () => 12, sides: 0, longTo: 0, mohawk: true }, // 14 mohawk
  { fringe: pointed(13), sides: 20, longTo: 0, twin: true, minitwin: true }, // 15 little pigtails
  { fringe: pointed(13), sides: 21, longTo: 0, sideTail: true }, // 16 side tail
  { fringe: () => 11, sides: 0, longTo: 0, buzz: true }, // 17 buzz cut
];

/** Each row from y0 down moves sideways a little more than the one above (a pendulum): the hair swings but keeps exactly the same number of pixels. */
function shear(m: Surface, amp: number, y0: number): Surface {
  if (!amp) return m;
  const out = mask();
  for (let y = 0; y < H; y++) {
    const off = y > y0 ? Math.round((amp * (y - y0)) / 20) : 0;
    for (let x = 0; x < W; x++) if (m.opaque(x, y)) out.set(x + off, y, WHITE);
  }
  return out;
}

interface Hair {
  /** A tail seen from the side, drawn whole on top of the hair around it. */
  tail?: Surface;
  /** Behind the head and the body. */
  behind: Surface;
  /** On top of the head. */
  top: Surface;
}

type View = "front" | "back" | "side";

/** A column of overlapping lobes (a braid) from (x, y0), n lobes long. */
function braid(m: Surface, x: number, y0: number, n: number): void {
  for (let i = 0; i < n; i++) ell(m, x + (i % 2 ? 0.9 : -0.9), y0 + i * 2.8, 2.5, 2.2);
}

/** The big round head of hair (bumps all around the upper head). */
function afroBumps(m: Surface, cx: number): void {
  for (let i = 0; i < 13; i++) {
    const a = (Math.PI * (i + 0.5)) / 13 + Math.PI * 0.04;
    ell(m, cx - Math.cos(a) * 12.4, 14.5 - Math.sin(a) * 10.5, 3.4, 3.4);
  }
}

/** Side view: where the hair starts, going diagonally from the top of the forehead to the back (short hair stops above the ear). */
function hairline(st: HairStyle, y: number): number {
  return st.sides >= 22 ? 7 + Math.max(0, y - 11) * 0.6 : Math.min(19.5, 7 + Math.max(0, y - 11) * 1.4);
}

function buildHair(st: HairStyle, view: View): Hair {
  const big = st.vol ?? 0;
  const behind = mask();
  const extras = mask();
  let sideTailShape: Surface | undefined;
  const front = view === "front";
  const back = view === "back";
  const side = view === "side";
  const cx = side ? 15 : 16;

  // ---- hair behind the head and the shoulders
  if (st.bob) clip(ell(behind, front ? 16 : side ? 20 : 16, 21, front || back ? 13.5 : 8, 8), (_x, y) => y >= 15);
  else if (st.longTo) clip(ell(behind, side ? 20 : 16, 25, side ? 7.5 : 13, 12), (_x, y) => y >= 16 && y < st.longTo);
  if (st.tail) ell(behind, front ? 27 : back ? 16 : 25, front ? 22 : back ? 31 : 21, front ? 3.5 : back ? 3 : 3.5, front ? 8 : back ? 7 : 8);
  if (st.twin) {
    const ry = st.minitwin ? 5.5 : 11;
    const cy = st.minitwin ? 18.5 : 23;
    if (side) {
      // seen from the side the tail sticks out behind the head, tied high
      sideTailShape = ell(mask(), 26, cy, st.minitwin ? 2.6 : 3, ry);
    } else for (const tx of [3, 29]) ell(behind, tx, cy, st.minitwin ? 2.6 : 2.9, ry);
  }
  if (st.sideTail) ell(behind, side ? 24 : back ? 25 : 27, 19, 3.5, 9);

  // ---- the cap on the skull
  const skull = ell(mask(), cx, back ? 16.5 : 16.3, (side ? 11 : 12) + big, 11.5 + big);
  let cap: Surface;
  if (st.mohawk) cap = side ? clip(skull, (x, y) => y < 9 && x >= 10 && x <= 21) : clip(skull, (x, y) => Math.abs(x + 0.5 - 16) < 4.5 && y < (back ? 22 : 13));
  else if (st.buzz) cap = side ? clip(skull, (x, y) => y < 12 || (x >= 14 && y < 18)) : clip(skull, (x, y) => y < (back ? 20 : 11 + (Math.abs(x + 0.5 - 16) > 8 ? 3 : 0)));
  else if (front) cap = clip(skull, (x, y) => y < st.fringe(x) || (y < st.sides && Math.abs(x + 0.5 - 16) > 9));
  else if (back) cap = clip(skull, (_x, y) => y < (st.longTo || st.bob || st.sides >= 24 ? 26 : 24));
  else cap = clip(skull, (x, y) => y < 26 && (x >= hairline(st, y) || y < st.fringe(x + 10)));

  // seen from the side, long locks fall over the ear and the cheek
  const lock = side && st.sides >= 22 && !st.buzz && !st.mohawk ? clip(ell(mask(), 17.5, 19, 9.5, 12.5), (x, y) => x >= hairline(st, y) && y < st.sides) : mask();

  // ---- on top: buns, spikes, curls, tufts, braid
  if (st.bun) ell(extras, cx + (side ? 4 : 0), 5.5, 4.5, 4);
  if (st.buns2) {
    if (side) ell(extras, 18, 6, 4, 3.8);
    else for (const bx of [6.5, 25.5]) ell(extras, bx, 7, 4, 3.8);
  }
  if (st.spikes) for (const sx of side ? [9, 13, 17, 21] : [8, 12, 16, 20, 24]) tri(extras, sx, 8, 5, !side && sx === 16 ? 7 : 5);
  if (st.mohawk) {
    if (side) for (const sx of [12, 16, 20]) tri(extras, sx, 9, 6, sx === 16 ? 11 : 8);
    else tri(extras, 16, 12, 9, 12);
  }
  if (st.curly) {
    const pts = side ? [[8, 9], [13, 6], [18, 6], [23, 10], [24, 17], [22, 23]] : front ? [[7, 9], [11, 6], [16, 5], [21, 6], [25, 9], [4, 15], [28, 15]] : [[7, 9], [11, 6], [16, 5], [21, 6], [25, 9], [4, 16], [28, 16], [6, 23], [26, 23]];
    for (const [px, py] of pts) ell(extras, px, py, 3.4, 3.4);
  }
  if (st.afro) afroBumps(extras, cx);
  if (st.ahoge) tuft(extras, side ? 13 : 15);
  if (st.braid) {
    if (front) braid(extras, 26, 21, 8);
    else if (back) braid(extras, 16, 25, 7);
    else braid(behind, 23, 22, 7);
  }
  return { behind, top: merge(cap, extras, lock), tail: sideTailShape };
}

const hairFront = (st: HairStyle): Hair => buildHair(st, "front");
const hairBack = (st: HairStyle): Hair => buildHair(st, "back");
const hairSide = (st: HairStyle): Hair => buildHair(st, "side");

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
  const swayAmp = hairSt.twin || frame === 0 ? 0 : side ? (frame === 1 ? 2 : 1) : frame === 1 ? 2 : -2;
  const hangsBase = shear(hairShape.behind, swayAmp, 14); // swings, same pixels
  const hangs = shift(hangsBase, 0, hairSt.twin ? bob : 0); // twin tails follow the head
  // seen from the side, long hair lies on the back: it is drawn over the body
  const hangsOverBody = side && !!(hairSt.longTo || hairSt.bob || hairSt.braid);
  if (hasHair && !back && !hangsOverBody) paint(fig, hangs, p.hair);

  // ---- legs and shoes: thin legs, light socks, small dark shoes
  const SOCK = "#f6f1ea";
  const skinLegs = look.bottomStyle !== 0;
  const leg = (x: number, l: number, far: boolean, shoeX: number, shoeW: number): void => {
    const m = box(mask(), x, 37, 4, 7 - l);
    const pantsEnd = look.bottomStyle === 1 ? 41 : look.bottomStyle === 2 ? 38 : 44 - l;
    if (skinLegs) {
      paint(fig, m, far ? shade(p.skin, 0.72) : p.skin, 1);
      paint(fig, clip(m, (_x, y) => y >= 41 - l), far ? shade(SOCK, 0.85) : SOCK, 1);
    }
    paint(fig, clip(m, (_x, y) => y < pantsEnd), far ? shade(p.bottom, 0.7) : p.bottom, 1);
    paint(fig, box(mask(), shoeX, 44 - l, shoeW, 3), far ? shade(SHOE, 0.7) : SHOE, 1);
  };
  if (side) {
    // seen from the side: the legs scissor a few pixels, the foot in front points forward (left)
    const nearX = frame === 0 ? 14 : frame === 1 ? 12 : 16;
    const farX = frame === 0 ? 15 : frame === 1 ? 16 : 12;
    const nearL = 0; // both feet stay on the ground: a moderate stride, one leg then the other in front
    const farL = 0;
    if (look.bottomStyle < 2) paint(fig, box(mask(), 12, 36, 8, 3), look.bottomStyle === 0 ? p.bottom : p.skin, 1); // hips
    leg(farX, farL, true, farX - 2, 6);
    leg(nearX, nearL, false, nearX - 2, 6);
  } else {
    leg(12, lift(1), false, 11, 5);
    leg(16, lift(2), false, 16, 5);
  }

  // ---- body: a small torso with straight lines, thin sleeves, a skirt or trousers (no round blob)
  const ty = 28 + bob; // top of the torso
  const sleeve = (x: number, y: number, h: number, c: string): void => {
    paint(fig, clip(box(mask(), x, y, 3, h), (xx, yy) => !(yy === y && xx === (x < 16 ? x : x + 2))), c, 1);
  };
  const hand = (x: number, y: number): void => paint(fig, box(mask(), x, y, 2, 2), p.skin, 1);
  const skirt = (half: number): void => {
    for (let j = 0; j < 6; j++) paint(fig, box(mask(), 16 - half - j, 35 + j, 2 * half + 2 * j, 1), p.bottom, 1);
  };
  if (side) {
    const farX = 14 + swing * 3;
    sleeve(farX, ty + 1, 7, shade(p.top, 0.72));
    paint(fig, clip(box(mask(), 12, ty, 8, 9), (x, y) => !(y === ty && (x === 12 || x === 19))), p.top, 1);
    fig.rect(12, ty + 8, 8, 1, shade(p.top, 0.8));
    if (look.bottomStyle === 2) skirt(4);
    const nearX = 14 - swing * 3;
    sleeve(nearX, ty + 1, 7, shade(p.top, 1.06));
    hand(nearX + 1, ty + 8);
    // long hair lies on the back, in front of the body and the arm, but only behind the shoulder line
    if (hasHair && hangsOverBody) paint(fig, clip(hangs, (x) => x >= 17), p.hair);
  } else {
    const armL = swing;
    const armR = -swing;
    sleeve(7, ty + 1 + armL, 7, shade(p.top, 0.96));
    sleeve(22, ty + 1 + armR, 7, shade(p.top, 0.86));
    hand(8, ty + 8 + armL);
    hand(22, ty + 8 + armR);
    paint(fig, clip(box(mask(), 10, ty, 12, 10), (x, y) => !(y === ty && (x === 10 || x === 21)) && !(y >= ty + 8 && (x === 10 || x === 21))), p.top, 1);
    if (look.bottomStyle !== 2) fig.rect(11, ty + 8, 10, 1, shade(p.bottom, 0.92)); // belt
    if (look.bottomStyle === 2) skirt(5);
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
    fig.rect(ex, ey, 4, 1, EYE);
    fig.rect(ex, ey + 1, 4, 2, shade(iris, 0.6));
    fig.rect(ex, ey + 3, 4, 1, iris);
    fig.rect(ex, ey + 4, 4, 1, shade(iris, 1.4));
    fig.rect(ex, ey + 1, 2, 2, WHITE);
    fig.set(ex + 3, ey + 3, "#ffffff");
    if (look.sex === "f" && !side) fig.set(ex === 9 ? ex - 1 : ex + 4, ey, EYE);
  };
  
  const headShape = (cx: number, rx: number): Surface => {
    const m = mask();
    for (let y = Math.floor(hy - 11); y <= Math.ceil(hy + 11); y++) {
      const t = (y + 0.5 - hy) / 10.6;
      if (Math.abs(t) > 1) continue;
      let hw = rx * Math.sqrt(1 - t * t);
      if (t > 0.2) hw *= 1 - 0.22 * ((t - 0.2) / 0.8); // a small soft chin
      for (let x = Math.ceil(cx - hw); x < Math.floor(cx + hw); x++) m.set(x, y, WHITE);
    }
    return m;
  };
  if (side) {
    // the face front is a straight plane with a small triangular nose (gentle slope underneath), not the round outline of the head
    const face = mask();
    const front: Record<number, number> = { [-3]: 5, [-2]: 5, [-1]: 5, 0: 5, 1: 5, 2: 5, 3: 5, 4: 5, 5: 4, 6: 4, 7: 5, 8: 6, 9: 8 };
    for (const [dy, x0] of Object.entries(front)) box(face, x0, hy + Number(dy), 12 - x0, 1);
    paint(fig, merge(headShape(15, 10.6), face), p.skin);
    drawEye(7, hy + 1);
    fig.rect(7, hy - 1, 4, 1, shade(p.hair, 0.7));
  } else {
    paint(fig, headShape(16, 12), p.skin);
    if (!back && !hairSt.tail) {
      paint(fig, ell(mask(), 4.8, hy + 3, 1.6, 2.2), p.skinShade, 1);
      paint(fig, ell(mask(), 27.2, hy + 3, 1.6, 2.2), p.skinShade, 1);
    }
  }
  if (!side && !back) {
    drawEye(9, hy + 1);
    drawEye(19, hy + 1);
    fig.rect(15, hy + 8, 2, 1, "#b0605a");
    fig.rect(9, hy - 1, 4, 1, shade(p.hair, 0.7));
    fig.rect(19, hy - 1, 4, 1, shade(p.hair, 0.7));
  }

  // ---- hair on top
  if (hasHair) {
    const top = shift(back ? merge(hairShape.top, hangsBase) : hairShape.top, 0, bob);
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
    if (hairShape.tail) {
      // the tail is drawn whole, a little darker, with a thin dark rim where it lies on the hair
      const tl = shift(hairShape.tail, 0, bob);
      paint(fig, tl, shade(p.hair, 0.94));
      const rim = mix(shade(p.hair, 0.55), "#4a2048", 0.3);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (!tl.opaque(x, y)) continue;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!tl.opaque(x + dx, y + dy) && fig.opaque(x + dx, y + dy)) fig.set(x + dx, y + dy, rim);
      }
    }
    glint(fig, top, side ? 9 : back ? 9 : 9, p.hair);
  }
  if (hairSt.twin && hasHair) {
    // the hair ties, a pastel pink band where each tail leaves the head
    const tie = pastel(A.get("tie") === true || !A.has("tie") ? "#ff7aa8" : (A.get("tie") as string), 0.05);
    const rects: number[][] = side ? [] : [[1, hy - 4, 4, 2], [27, hy - 4, 4, 2]];
    if (side) {
      // a diagonal band around the top of the tail, across the way it leaves the head
      for (let i = 0; i < 5; i++) {
        fig.set(23 + i, hy - 3 - i, tie);
        fig.set(23 + i, hy - 2 - i, tie);
        fig.set(23 + i, hy - 1 - i, shade(tie, 0.8));
      }
    }
    for (const [rx, ry2, rw, rh] of rects) {
      fig.rect(rx, ry2, rw, rh, tie);
      fig.rect(rx, ry2 + rh - 1, rw, 1, shade(tie, 0.8));
    }
  }
  if (A.has("bow") && hasHair) {
    const c = pastel(A.get("bow") === true ? "#ff7aa8" : (A.get("bow") as string), 0.05);
    const bx = side ? 21 : 24;
    const bow = merge(ell(mask(), bx - 2.4, hy - 5.5, 2.6, 2.2), ell(mask(), bx + 2.4, hy - 5.5, 2.6, 2.2));
    paint(fig, shift(bow, 0, 0), c, 1);
    paint(fig, box(mask(), bx - 1, hy - 6.5, 2, 3), shade(c, 0.8), 1);
  }
  if (side && !(hasHair && hairSt.sides >= 22 && !hairSt.buzz && !hairSt.mohawk)) {
    paint(fig, ell(mask(), 17, hy + 3, 1.8, 2.8), p.skin, 1);
    fig.set(17, hy + 3, p.skinShade);
    fig.set(17, hy + 4, p.skinShade);
  }

  // ---- things on the face and on the head
  if (!back && A.has("glasses")) {
    const g = "#2a2230";
    const ring = (x: number): void => {
      fig.rect(x + 1, hy + 1, 4, 6, "#bfe6ff40");
      fig.rect(x, hy, 6, 1, g);
      fig.rect(x, hy + 7, 6, 1, g);
      fig.rect(x, hy, 1, 8, g);
      fig.rect(x + 5, hy, 1, 8, g);
    };
    if (side) {
      ring(6);
      fig.rect(12, hy + 2, 6, 1, g);
    } else {
      ring(8);
      ring(18);
      fig.rect(14, hy + 3, 4, 1, g);
    }
  }
  if (!back && A.has("mustache")) {
    const c = "#e4e4ea";
    if (side) paint(fig, box(mask(), 5, hy + 6, 4, 2), c, 1);
    else {
      paint(fig, ell(mask(), 13, hy + 7, 3.2, 1.4), c, 1);
      paint(fig, ell(mask(), 19, hy + 7, 3.2, 1.4), c, 1);
    }
  }
  if (!back && A.has("beard")) {
    const c = "#e4e4ea";
    if (side) paint(fig, clip(ell(mask(), 10.5, hy + 8, 5, 4), (_x, y) => y >= hy + 6), c, 1);
    else paint(fig, clip(ell(mask(), 16, hy + 8, 8.5, 5.5), (_x, y) => y >= hy + 6), c, 1);
    if (!side) fig.rect(15, hy + 8, 2, 1, "#9a4a46");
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
