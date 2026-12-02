import { Surface, mix, noise, shade } from "./surface";

/**
 * Code-drawn pixel art for the world's tiles: a modern town (streets, sidewalks, houses, trees, cars) and furnished
 * interiors, drawn on a `Surface`.
 * Drawn on a 16 px grid, then doubled to 32 px with a smoothing rule (see Surface.scale2x).
 * Tiles may look at their neighbours (roof edges, joined sofas...). Replaceable by PNG files (docs/design/23).
 */

/** Size of a tile on screen (pixels). The drawings are made on a 16 px grid and enlarged to 32 (4 times the pixels, smoothed). */
export const TILE = 32;
const NATIVE = 16;

export interface TileCtx {
  /** Character of the neighbour at (dx, dy); " " outside the map. */
  nb(dx: number, dy: number): string;
  /** Map position (for variety: same place always looks the same). */
  x: number;
  y: number;
  /** Animation frame (0-3) for tiles that move (water). */
  f: number;
}

type Painter = (s: Surface, c: TileCtx) => void;

const OUT = "#1d1a2b";
const rnd = (c: TileCtx, salt = 0) => noise(c.x, c.y, salt);
const is = (chars: string) => (ch: string) => chars.includes(ch) && ch !== " ";
const isRoad = is("raemnzCO");
const isRoof = is("YX");
const isWall = is("HJD");
const isWater = is("~");
const isRug = is("u");

/** Looks alike for the same set of neighbours: used as the cache key. */
export const SELF_VARIANT = new Set(["."]);

// ------------------------------------------------------------------ base materials

function grass(s: Surface, c: TileCtx): void {
  s.rect(0, 0, 16, 16, "#5ea84e");
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const n = noise(x + c.x * 16, y + c.y * 16, 3);
      if (n < 0.1) s.set(x, y, "#4f9742");
      else if (n > 0.94) s.set(x, y, "#7cc263");
    }
  }
  // a few tufts
  for (let i = 0; i < 2; i++) {
    const tx = 2 + Math.floor(noise(c.x, c.y, 10 + i) * 12);
    const ty = 3 + Math.floor(noise(c.x, c.y, 20 + i) * 11);
    s.set(tx, ty, "#6fb858");
    s.set(tx, ty - 1, "#8fd072");
    s.set(tx + 2, ty, "#4a8f3e");
  }
}

function sidewalk(s: Surface, c: TileCtx): void {
  s.rect(0, 0, 16, 16, "#cbc7bf");
  for (let by = 0; by < 2; by++) {
    for (let bx = 0; bx < 2; bx++) {
      const off = by * 4;
      const t = noise(c.x * 2 + bx, c.y * 2 + by, 5);
      const col = t < 0.33 ? "#d2cec6" : t > 0.66 ? "#c3bfb7" : "#cbc7bf";
      s.rect((bx * 8 + off) % 16, by * 8, 8, 8, col);
      if (off) s.rect(0, by * 8, off, 8, col);
    }
  }
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const off = (y >> 3) * 4;
      if (y % 8 === 7 || (x + off) % 8 === 7) s.set(x, y, "#aeaaa1");
      else if (y % 8 === 0 || (x + off) % 8 === 0) s.set(x, y, "#dedad2");
    }
  }
}

function road(s: Surface, c: TileCtx): void {
  s.rect(0, 0, 16, 16, "#50535d");
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const n = noise(x + c.x * 16, y + c.y * 16, 7);
      if (n < 0.12) s.set(x, y, "#494c55");
      else if (n > 0.93) s.set(x, y, "#5c5f69");
    }
  }
  // curbs where the road ends
  if (!isRoad(c.nb(0, -1))) {
    s.rect(0, 0, 16, 1, "#b9b5ac");
    s.rect(0, 1, 16, 2, "#3b3e46");
  }
  if (!isRoad(c.nb(0, 1))) {
    s.rect(0, 15, 16, 1, "#b9b5ac");
    s.rect(0, 13, 16, 2, "#3b3e46");
  }
  if (!isRoad(c.nb(-1, 0))) {
    s.rect(0, 0, 1, 16, "#b9b5ac");
    s.rect(1, 0, 2, 16, "#3b3e46");
  }
  if (!isRoad(c.nb(1, 0))) {
    s.rect(15, 0, 1, 16, "#b9b5ac");
    s.rect(13, 0, 2, 16, "#3b3e46");
  }
}

const dashes = (s: Surface, horizontal: boolean, at: number) => {
  for (let i = 0; i < 16; i++) if (i % 8 < 5) horizontal ? s.set(i, at, "#e8e4d6") : s.set(at, i, "#e8e4d6");
};

function water(s: Surface, c: TileCtx): void {
  s.rect(0, 0, 16, 16, "#3f86cf");
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (noise(x + c.x * 16, y + c.y * 16, 9) < 0.08) s.set(x, y, "#3a7cc2");
  for (const row of [3, 8, 13]) {
    const o = (c.f * 2 + row * 5 + c.x * 3) % 16;
    for (let i = 0; i < 4; i++) s.set((o + i) % 16, row, i % 3 === 1 ? "#cfe6fa" : "#7fb6e8");
  }
  // stone rim where the pond stops
  if (!isWater(c.nb(0, -1))) {
    s.rect(0, 0, 16, 2, "#cbc7bf");
    s.rect(0, 2, 16, 1, "#2f6aa8");
  }
  if (!isWater(c.nb(0, 1))) {
    s.rect(0, 14, 16, 2, "#9d998f");
    s.rect(0, 13, 16, 1, "#2f6aa8");
  }
  if (!isWater(c.nb(-1, 0))) s.rect(0, 0, 2, 16, "#cbc7bf");
  if (!isWater(c.nb(1, 0))) s.rect(14, 0, 2, 16, "#9d998f");
}

// ------------------------------------------------------------------ vegetation

function canopy(s: Surface, circles: [number, number, number][], light = "#86d36a", mid = "#5aa84a", dark = "#3b8040"): void {
  const t = new Surface(16, 16);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      for (const [cx, cy, r] of circles) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        if (dx * dx + dy * dy <= r * r) {
          const l = (-dx - dy) / (r * 1.6); // light from the top left
          const n = noise(x, y, 31);
          t.set(x, y, l > 0.35 - n * 0.2 ? light : l < -0.25 + n * 0.2 ? dark : mid);
          break;
        }
      }
    }
  }
  t.outline("#2b5a33");
  s.blit(t, 0, 0);
}

function tree(s: Surface, c: TileCtx): void {
  grass(s, c);
  s.rect(3, 13, 10, 2, "#00000033"); // shadow
  s.rect(7, 9, 3, 6, "#6b4a2a");
  s.rect(7, 9, 1, 6, "#8a6038");
  s.rect(9, 9, 1, 6, "#503820");
  canopy(s, [[5.2, 7, 4.8], [10.8, 7, 4.8], [8, 4.8, 4.8], [8, 8, 5.4]]);
  // blossom accents on some trees
  if (rnd(c, 2) > 0.6) for (const [x, y] of [[5, 5], [10, 4], [8, 8], [11, 8], [4, 9]]) s.set(x, y, "#f4b6c8");
}

function bush(s: Surface, c: TileCtx): void {
  grass(s, c);
  s.rect(2, 13, 12, 2, "#00000033");
  canopy(s, [[5.5, 10, 4.2], [10.5, 10, 4.2], [8, 8.5, 4.4]]);
}

function flowers(s: Surface, c: TileCtx): void {
  grass(s, c);
  const cols = ["#f28bb1", "#ffe066", "#ffffff", "#b79cf2"];
  for (let i = 0; i < 6; i++) {
    const x = 1 + Math.floor(noise(c.x, c.y, 40 + i) * 13);
    const y = 2 + Math.floor(noise(c.x, c.y, 50 + i) * 12);
    s.set(x, y + 1, "#3f8a3a");
    s.set(x, y, cols[i % 4]);
    s.set(x - 1, y, shade(cols[i % 4], 0.85));
    s.set(x + 1, y, shade(cols[i % 4], 0.85));
    s.set(x, y - 1, shade(cols[i % 4], 1.1));
  }
}

function hedge(s: Surface, c: TileCtx): void {
  grass(s, c);
  const t = new Surface(16, 16);
  const left = c.nb(-1, 0) !== "K";
  const right = c.nb(1, 0) !== "K";
  const x0 = left ? 1 : 0;
  const x1 = right ? 14 : 15;
  for (let y = 3; y < 14; y++) {
    for (let x = x0; x <= x1; x++) {
      const corner = (y === 3 || y === 13) && ((left && x === x0) || (right && x === x1));
      if (corner) continue;
      const n = noise(x + c.x * 16, y, 61);
      t.set(x, y, y < 6 ? (n > 0.5 ? "#4f9a45" : "#5aa84a") : n > 0.7 ? "#356b34" : "#3f7f3b");
    }
  }
  t.outline("#2b5a33");
  s.rect(0, 14, 16, 2, "#00000026");
  s.blit(t, 0, 0);
}

function fence(s: Surface, c: TileCtx): void {
  grass(s, c);
  s.rect(0, 13, 16, 2, "#00000026");
  s.rect(0, 7, 16, 2, "#d9d5cc");
  s.rect(0, 11, 16, 2, "#d9d5cc");
  for (const x of [1, 5, 9, 13]) {
    s.rect(x, 4, 2, 10, "#f4f1ea");
    s.rect(x + 1, 4, 1, 10, "#cbc7bd");
    s.set(x, 3, "#f4f1ea");
    s.rect(x, 4, 2, 1, "#ffffff");
  }
}

// ------------------------------------------------------------------ street furniture

function streetlight(s: Surface, c: TileCtx): void {
  sidewalk(s, c);
  s.rect(5, 13, 6, 2, "#00000030");
  s.rect(7, 4, 2, 10, "#454952");
  s.rect(7, 4, 1, 10, "#6b707b");
  s.rect(6, 13, 4, 1, "#33363d");
  s.rect(4, 1, 8, 4, "#33363d");
  s.rect(5, 2, 6, 2, "#fff1a8");
  s.rect(5, 2, 6, 1, "#ffffff");
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x - 8) ** 2 + (y - 4) ** 2 <= 30 && !s.opaque(x, y)) s.set(x, y, "#fff1a822");
}

function car(s: Surface, c: TileCtx, right: boolean): void {
  road(s, c);
  const xl = right ? c.x - 1 : c.x;
  const palette = ["#d8453d", "#3d72d8", "#e9e9ef", "#e2b53a", "#3aa57a"];
  const body = palette[Math.floor(noise(xl, c.y, 70) * palette.length)];
  const t = new Surface(32, 16);
  t.rect(1, 7, 30, 6, body);
  t.rect(1, 7, 30, 1, shade(body, 1.25));
  t.rect(1, 12, 30, 1, shade(body, 0.7));
  t.rect(7, 3, 17, 5, body);
  t.rect(7, 3, 17, 1, shade(body, 1.25));
  t.rect(9, 4, 6, 3, "#9fd0f2");
  t.rect(16, 4, 6, 3, "#9fd0f2");
  t.rect(9, 4, 6, 1, "#d8efff");
  t.rect(15, 3, 1, 5, shade(body, 0.8));
  t.rect(1, 9, 2, 2, "#e04a3a"); // tail light
  t.rect(29, 9, 2, 2, "#ffe58a"); // headlight
  t.rect(13, 9, 5, 1, shade(body, 0.8)); // door line
  t.outline(OUT);
  for (const wx of [8, 24]) {
    t.rect(wx - 2, 11, 5, 4, "#22222a");
    t.rect(wx - 1, 12, 3, 2, "#6b707b");
    t.set(wx, 12, "#cfd3d8");
  }
  t.rect(2, 15, 28, 1, "#00000040");
  s.blit(t.crop(right ? 16 : 0, 0, 16, 16), 0, 0);
}

// ------------------------------------------------------------------ buildings

function roof(base: string): Painter {
  return (s, c) => {
    const dark = shade(base, 0.72);
    const light = shade(base, 1.18);
    s.rect(0, 0, 16, 16, base);
    for (let row = 0; row < 4; row++) {
      const y = row * 4;
      s.rect(0, y + 3, 16, 1, dark); // shingle row joint
      const off = (row % 2) * 4 + ((c.x * 3) % 4);
      for (let x = off % 8; x < 16; x += 8) s.rect(x, y, 1, 3, dark);
      s.rect(0, y, 16, 1, shade(base, 1.08));
    }
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (noise(x + c.x * 16, y + c.y * 16, 81) > 0.93) s.set(x, y, light);
    if (!isRoof(c.nb(0, -1))) {
      s.rect(0, 0, 16, 2, light);
      s.rect(0, 2, 16, 1, dark);
    }
    if (!isRoof(c.nb(0, 1))) {
      s.rect(0, 12, 16, 2, dark);
      s.rect(0, 14, 16, 2, "#3a3340"); // eave shadow on the wall
    }
    if (!isRoof(c.nb(-1, 0))) s.rect(0, 0, 2, 16, dark);
    if (!isRoof(c.nb(1, 0))) s.rect(14, 0, 2, 16, dark);
  };
}

function wallBase(s: Surface, c: TileCtx, col = "#eadfc8"): void {
  s.rect(0, 0, 16, 16, col);
  for (let y = 0; y < 16; y++) if (y % 4 === 3) s.rect(0, y, 16, 1, shade(col, 0.96));
  s.rect(0, 0, 16, 2, "#00000030"); // shadow under the eave
  s.rect(0, 13, 16, 3, "#9b9080"); // foundation
  s.rect(0, 13, 16, 1, "#b3a994");
  if (!isWall(c.nb(-1, 0))) s.rect(0, 0, 2, 16, shade(col, 0.82));
  if (!isWall(c.nb(1, 0))) s.rect(14, 0, 2, 16, shade(col, 0.82));
}

function windowAt(s: Surface, x: number, y: number, w: number, h: number): void {
  s.rect(x - 1, y - 1, w + 2, h + 2, "#f6f3ec");
  s.rect(x, y, w, h, "#79b4e4");
  s.rect(x, y, w, 2, "#a9d4f2");
  for (let i = 0; i < Math.min(w, h) - 3; i++) s.set(x + 1 + i, y + h - 3 - i, "#d6eefb"); // reflection
  s.rect(x + (w >> 1), y, 1, h, "#f6f3ec");
  s.rect(x, y + (h >> 1), w, 1, "#f6f3ec");
  s.rect(x - 2, y + h + 1, w + 4, 2, "#c9c0ae"); // sill
}

function wall(s: Surface, c: TileCtx): void {
  wallBase(s, c);
  let n = 0;
  while (isWall(c.nb(-n - 1, 0)) && n < 8) n++;
  if (n % 2 === 0) windowAt(s, 4, 4, 8, 7);
  else {
    // a small flower box under a smaller window
    windowAt(s, 5, 4, 6, 6);
  }
}

function door(s: Surface, c: TileCtx): void {
  wallBase(s, c);
  s.rect(3, 2, 10, 14, "#f6f3ec"); // frame
  s.rect(4, 3, 8, 13, "#8a5a34");
  s.rect(4, 3, 8, 1, "#a8743f");
  s.rect(5, 4, 6, 4, "#79b4e4"); // door glass
  s.rect(5, 4, 6, 1, "#a9d4f2");
  s.rect(5, 9, 6, 5, "#7a4e2c");
  s.rect(5, 9, 6, 1, "#9a6a3c");
  s.set(10, 10, "#f2d36a"); // handle
  s.rect(2, 15, 12, 1, "#bdb9b0"); // step
}

/** 5x5 pixel letters for the shop sign. */
const LETTERS: Record<string, string[]> = {
  S: [".####", "#....", ".###.", "....#", "####."],
  H: ["#...#", "#...#", "#####", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "####.", "#....", "#...."],
};

/** A trading card seen from the front, as shown in the window. */
function miniCard(s: Surface, x: number, y: number, col: string): void {
  s.rect(x, y, 5, 7, "#f4f1ea");
  s.rect(x + 1, y + 1, 3, 3, col);
  s.rect(x + 1, y + 1, 3, 1, shade(col, 1.3));
  s.rect(x + 1, y + 5, 3, 1, shade(col, 0.8));
  s.rect(x, y + 6, 5, 1, "#c9c3b4");
}

function shopFront(s: Surface, c: TileCtx): void {
  wallBase(s, c, "#d8dbe2");
  // sign "SHOP" over the door: one letter per window tile (the door tile has none)
  let idx = 0;
  for (let n = 1; isWall(c.nb(-n, 0)); n++) if (c.nb(-n, 0) === "J") idx++;
  s.rect(0, 0, 16, 7, "#2a3050");
  s.rect(0, 6, 16, 1, "#12162c");
  const letter = LETTERS["SHOP"[idx]];
  if (letter) {
    letter.forEach((row, y) => [...row].forEach((ch, x) => ch === "#" && s.set(5 + x, 1 + y, "#ffe58a")));
  }
  // striped awning under the sign
  for (let x = 0; x < 16; x++) {
    const stripe = (Math.floor((x + c.x * 16) / 4) % 2) === 0;
    s.rect(x, 7, 1, 3, stripe ? "#d8453d" : "#f4f1ea");
  }
  // the window: trading cards on display, nothing else
  s.rect(1, 10, 14, 5, "#2f3340");
  s.rect(2, 11, 12, 4, "#8fc4ea");
  s.rect(2, 11, 12, 1, "#bfe2f7");
  const cols = ["#e8587a", "#ffd24a", "#6ab8ff", "#9be07a"];
  miniCard(s, 3, 11, cols[(c.x + idx) % 4]);
  miniCard(s, 9, 11, cols[(c.x + idx + 2) % 4]);
}

// ------------------------------------------------------------------ interiors

function floorWood(s: Surface, c: TileCtx): void {
  s.rect(0, 0, 16, 16, "#c9a06b");
  for (let row = 0; row < 2; row++) {
    const y = row * 8;
    const tone = noise(c.x, c.y * 2 + row, 90);
    s.rect(0, y, 16, 7, tone > 0.5 ? "#cfa772" : "#c49a64");
    s.rect(0, y + 7, 16, 1, "#9c774a");
    s.rect(0, y, 16, 1, "#dab685");
    const joint = ((c.x * 5 + c.y * 3 + row * 7) % 14) + 1;
    s.rect(joint, y, 1, 7, "#a98150");
    for (let i = 0; i < 3; i++) s.set(Math.floor(noise(c.x, c.y, 100 + row * 3 + i) * 16), y + 2 + (i % 3), "#b88f5c");
  }
}

function floorTile(s: Surface, c: TileCtx): void {
  for (let by = 0; by < 2; by++) for (let bx = 0; bx < 2; bx++) s.rect(bx * 8, by * 8, 8, 8, (bx + by + c.x + c.y) % 2 === 0 ? "#e9e7e1" : "#cdd3d8");
  s.rect(0, 7, 16, 1, "#b8bec4");
  s.rect(7, 0, 1, 16, "#b8bec4");
}

function rug(s: Surface, c: TileCtx): void {
  floorWood(s, c);
  const base = "#b24b5a";
  s.rect(0, 0, 16, 16, base);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x + y) % 4 === 0 && noise(x + c.x * 16, y + c.y * 16, 111) > 0.3) s.set(x, y, "#c25f6c");
  const edge = (dx: number, dy: number) => !isRug(c.nb(dx, dy));
  if (edge(0, -1)) {
    s.rect(0, 0, 16, 3, "#e8c26a");
    s.rect(0, 1, 16, 1, "#b88a2e");
  }
  if (edge(0, 1)) {
    s.rect(0, 13, 16, 3, "#e8c26a");
    s.rect(0, 14, 16, 1, "#b88a2e");
  }
  if (edge(-1, 0)) {
    s.rect(0, 0, 3, 16, "#e8c26a");
    s.rect(1, 0, 1, 16, "#b88a2e");
  }
  if (edge(1, 0)) {
    s.rect(13, 0, 3, 16, "#e8c26a");
    s.rect(14, 0, 1, 16, "#b88a2e");
  }
}

/** The wall as seen from the room: wallpaper, crown moulding on top, baseboard at the bottom. */
function wallFace(s: Surface, win: boolean): void {
  s.rect(0, 0, 16, 16, "#dcc9ac");
  for (let x = 0; x < 16; x += 4) s.rect(x, 0, 2, 16, "#d6c2a3");
  s.rect(0, 0, 16, 2, "#f4eadb");
  s.rect(0, 2, 16, 1, "#b79f7f");
  s.rect(0, 12, 16, 4, "#8a6a4a");
  s.rect(0, 12, 16, 1, "#b08a62");
  s.rect(0, 15, 16, 1, "#6b4f35");
  if (win) {
    s.rect(3, 3, 10, 8, "#f6f3ec");
    s.rect(4, 4, 8, 6, "#9ed0f4");
    s.rect(4, 4, 8, 2, "#c9e6f9");
    s.rect(7, 4, 2, 6, "#f6f3ec");
    s.rect(2, 3, 2, 9, "#c24a5a"); // curtains
    s.rect(12, 3, 2, 9, "#c24a5a");
    s.rect(2, 3, 12, 1, "#8a2e3c");
  }
}

/** The wall below the room: only its top edge shows, then the dark outside. */
function wallFront(s: Surface): void {
  s.rect(0, 0, 16, 16, "#14121c");
  s.rect(0, 0, 16, 2, "#b08a62");
  s.rect(0, 2, 16, 4, "#8a6a4a");
  s.rect(0, 6, 16, 1, "#6b4f35");
}

/**
 * Walls of a room: the back wall shows its face, the side walls are that same face turned by 90 degrees (so the
 * baseboard runs along the floor on each side), the front wall only shows its edge.
 */
function indoorWall(s: Surface, c: TileCtx, win = false): void {
  const outsideBelow = c.nb(0, 1) === " ";
  const outsideAbove = c.nb(0, -1) === " ";
  if (outsideBelow && !outsideAbove) return wallFront(s);
  const face = new Surface(NATIVE, NATIVE);
  wallFace(face, win && outsideAbove);
  if (!outsideAbove && c.nb(-1, 0) === " ") return void s.blit(face.rotate(false), 0, 0); // left wall
  if (!outsideAbove && c.nb(1, 0) === " ") return void s.blit(face.rotate(true), 0, 0); // right wall
  s.blit(face, 0, 0);
}

function indoorDoor(s: Surface, c: TileCtx): void {
  wallFront(s);
  void c;
  s.rect(4, 0, 8, 16, "#e8d9a0"); // the way out, in the daylight
  s.rect(4, 0, 8, 2, "#c9b27a");
  s.rect(3, 0, 1, 16, "#6b4f35");
  s.rect(12, 0, 1, 16, "#6b4f35");
  s.rect(4, 9, 8, 6, "#4a6a8a"); // doormat
  s.rect(4, 9, 8, 1, "#6a8aaa");
}

/** Floor under a piece of furniture. */
const onFloor = (inner: Painter): Painter => (s, c) => {
  (c.nb(0, 0) === "q" || c.nb(0, 0) === "R" ? floorTile : floorWood)(s, c);
  inner(s, c);
};

/** A rolled-up futon, tied with two straps, leaning in a corner. */
function futon(s: Surface): void {
  const t = new Surface(16, 16);
  t.rect(3, 6, 11, 8, "#8aa7d8");
  t.rect(3, 6, 11, 2, "#b5c9ec");
  t.rect(3, 12, 11, 2, "#6b86b8");
  t.rect(1, 7, 3, 6, "#dde6f6"); // the rolled end
  t.rect(2, 8, 1, 4, "#aebfe0");
  t.rect(5, 6, 1, 8, "#d8453d"); // straps
  t.rect(10, 6, 1, 8, "#d8453d");
  t.outline(OUT);
  s.rect(1, 14, 14, 2, "#00000030");
  s.blit(t, 0, 0);
}

function sofa(s: Surface, c: TileCtx): void {
  const t = new Surface(16, 16);
  const l = c.nb(-1, 0) !== "s";
  const r = c.nb(1, 0) !== "s";
  t.rect(l ? 1 : 0, 3, 16 - (l ? 1 : 0) - (r ? 1 : 0), 6, "#9c4a5a");
  t.rect(l ? 1 : 0, 3, 16 - (l ? 1 : 0) - (r ? 1 : 0), 1, "#c06070");
  t.rect(l ? 3 : 0, 8, 16 - (l ? 3 : 0) - (r ? 3 : 0), 5, "#b8586a");
  t.rect(l ? 3 : 0, 8, 16 - (l ? 3 : 0) - (r ? 3 : 0), 1, "#d27a8a");
  if (l) t.rect(1, 5, 3, 9, "#8a3e4e");
  if (r) t.rect(12, 5, 3, 9, "#8a3e4e");
  t.rect(7, 8, 1, 5, "#a04a5a");
  t.outline(OUT);
  s.rect(0, 14, 16, 2, "#00000030");
  s.blit(t, 0, 0);
}

function table(s: Surface, c: TileCtx): void {
  const t = new Surface(16, 16);
  const l = c.nb(-1, 0) !== "t";
  const r = c.nb(1, 0) !== "t";
  const x0 = l ? 1 : 0;
  const x1 = r ? 14 : 15;
  t.rect(x0, 4, x1 - x0 + 1, 6, "#dcb67c");
  t.rect(x0, 4, x1 - x0 + 1, 1, "#efd2a0");
  t.rect(x0, 10, x1 - x0 + 1, 3, "#a9824f");
  if (l) t.rect(2, 13, 2, 2, "#8a6a40");
  if (r) t.rect(12, 13, 2, 2, "#8a6a40");
  t.outline(OUT);
  s.rect(0, 14, 16, 2, "#00000028");
  s.blit(t, 0, 0);
  if (noise(c.x, c.y, 120) > 0.5) {
    s.rect(6, 2, 4, 3, "#f4f1ea"); // a mug
    s.rect(7, 2, 2, 1, "#8a5a34");
    s.set(10, 3, "#f4f1ea");
  }
}

function bookshelf(s: Surface, c: TileCtx): void {
  const t = new Surface(16, 16);
  t.rect(0, 0, 16, 16, "#8a5a34");
  for (let row = 0; row < 3; row++) {
    const y = 1 + row * 5;
    t.rect(1, y, 14, 4, "#5a3a22");
    let x = 1;
    let i = 0;
    while (x < 15) {
      const w = 1 + Math.floor(noise(c.x + i, c.y + row, 130) * 2);
      const cols = ["#c24a5a", "#4f7fd0", "#e8c26a", "#5aa84a", "#9a6ad0", "#e8e4d6"];
      const col = cols[Math.floor(noise(c.x + i, c.y * 3 + row, 131) * cols.length)];
      const hh = 3 + Math.floor(noise(c.x + i, c.y * 3 + row, 132) * 2);
      t.rect(x, y + 4 - hh, Math.min(w, 15 - x), hh, col);
      t.set(x, y + 4 - hh, shade(col, 1.25));
      x += w;
      i++;
    }
  }
  t.outline(OUT);
  s.blit(t, 0, 0);
}

function plant(s: Surface): void {
  const t = new Surface(16, 16);
  t.rect(5, 10, 6, 5, "#b8613a");
  t.rect(5, 10, 6, 1, "#d97a4a");
  t.rect(6, 14, 4, 1, "#8a4a2a");
  canopy(t, [[8, 6, 4.6], [5.5, 8, 3.2], [10.5, 8, 3.2]], "#7fd06a", "#4f9a46", "#2f7a3e");
  t.outline(OUT);
  s.rect(3, 14, 10, 2, "#00000028");
  s.blit(t, 0, 0);
}

function counter(s: Surface, c: TileCtx): void {
  const t = new Surface(16, 16);
  t.rect(0, 3, 16, 5, "#e8e6e0");
  t.rect(0, 3, 16, 1, "#ffffff");
  t.rect(0, 8, 16, 7, "#b8845a");
  t.rect(0, 8, 16, 1, "#8a5f3a");
  t.rect(3, 10, 4, 1, "#e8d9b8");
  t.rect(9, 10, 4, 1, "#e8d9b8");
  const kind = Math.floor(noise(c.x, c.y, 140) * 3);
  if (kind === 0) {
    t.rect(4, 4, 8, 3, "#9aa3ad");
    t.rect(5, 5, 6, 1, "#c9d1d8");
    t.rect(7, 1, 2, 3, "#cfd3d8"); // tap
  } else if (kind === 1) {
    for (const [x, y] of [[3, 4], [9, 4], [3, 6], [9, 6]]) t.rect(x, y, 3, 1, "#33363d");
  }
  t.outline(OUT);
  s.blit(t, 0, 0);
}

function fridge(s: Surface): void {
  const t = new Surface(16, 16);
  t.rect(2, 0, 12, 16, "#e4e8ec");
  t.rect(2, 0, 12, 1, "#ffffff");
  t.rect(2, 5, 12, 1, "#9aa3ad");
  t.rect(11, 2, 1, 3, "#9aa3ad");
  t.rect(11, 8, 1, 5, "#9aa3ad");
  t.rect(4, 8, 3, 3, "#e8587a"); // magnet / drawing
  t.outline(OUT);
  s.blit(t, 0, 0);
}

function shopCounter(s: Surface, c: TileCtx): void {
  const t = new Surface(16, 16);
  t.rect(0, 3, 16, 3, "#e8d9b8");
  t.rect(0, 3, 16, 1, "#f6ecd2");
  t.rect(0, 6, 16, 9, "#5b6b8a");
  t.rect(0, 6, 16, 1, "#7a8aa8");
  t.rect(2, 8, 12, 5, "#8fc4ea");
  t.rect(2, 8, 12, 1, "#cfe9f8");
  const cols = ["#e8587a", "#ffd24a", "#6ab8ff", "#9be07a"];
  const x0 = 2 + ((c.x * 3) % 5);
  t.rect(x0, 1, 3, 3, cols[c.x % 4]); // booster packs on the counter
  t.rect(x0, 1, 3, 1, "#ffffffaa");
  t.rect(x0 + 5, 1, 3, 3, cols[(c.x + 2) % 4]);
  t.outline(OUT);
  s.blit(t, 0, 0);
}

function shopShelf(s: Surface, c: TileCtx): void {
  const t = new Surface(16, 16);
  t.rect(0, 0, 16, 16, "#6b7488");
  const cols = ["#e8587a", "#ffd24a", "#6ab8ff", "#9be07a", "#c79bff"];
  for (let row = 0; row < 3; row++) {
    const y = 1 + row * 5;
    t.rect(1, y + 4, 14, 1, "#4a5266");
    for (let i = 0; i < 4; i++) {
      const col = cols[Math.floor(noise(c.x + i, c.y * 3 + row, 150) * cols.length)];
      t.rect(2 + i * 3, y, 3, 4, col);
      t.rect(2 + i * 3, y, 3, 1, shade(col, 1.3));
      t.rect(2 + i * 3, y + 3, 3, 1, shade(col, 0.75));
    }
  }
  t.outline(OUT);
  s.blit(t, 0, 0);
}

function tvUnit(s: Surface): void {
  const t = new Surface(16, 16);
  t.rect(1, 9, 14, 6, "#7a5232");
  t.rect(1, 9, 14, 1, "#9a6c42");
  t.rect(3, 1, 10, 8, "#23242c");
  t.rect(4, 2, 8, 6, "#4a8ad0");
  t.rect(4, 2, 8, 2, "#7fb4ea");
  t.set(5, 3, "#ffffff");
  t.rect(6, 15, 4, 1, "#23242c");
  t.outline(OUT);
  s.blit(t, 0, 0);
}

function chair(s: Surface): void {
  const t = new Surface(16, 16);
  t.rect(4, 2, 8, 6, "#a9824f");
  t.rect(4, 2, 8, 1, "#c9a06b");
  t.rect(4, 8, 8, 4, "#c9a06b");
  t.rect(5, 12, 2, 3, "#7a5232");
  t.rect(9, 12, 2, 3, "#7a5232");
  t.outline(OUT);
  s.rect(3, 14, 10, 2, "#00000028");
  s.blit(t, 0, 0);
}

// ------------------------------------------------------------------ the alphabet

/** Every painter, by the character used in the map rows (core/world.ts TILES gives the rules: walkable or not). */
export const PAINTERS: Record<string, Painter> = {
  ".": grass,
  ",": sidewalk,
  r: road,
  a: (s, c) => {
    road(s, c);
    dashes(s, true, 15);
  },
  e: (s, c) => {
    road(s, c);
    dashes(s, true, 0);
  },
  m: (s, c) => {
    road(s, c);
    dashes(s, false, 15);
  },
  n: (s, c) => {
    road(s, c);
    dashes(s, false, 0);
  },
  z: (s, c) => {
    road(s, c);
    for (let x = 1; x < 16; x += 4) s.rect(x, 1, 2, 14, "#e8e4d6");
  },
  "~": water,
  T: tree,
  B: bush,
  F: flowers,
  K: hedge,
  P: fence,
  U: streetlight,
  C: (s, c) => car(s, c, false),
  O: (s, c) => car(s, c, true),
  Y: roof("#6f7f9a"),
  X: roof("#b8553a"),
  H: wall,
  J: shopFront,
  D: door,
  // interiors
  "#": (s, c) => indoorWall(s, c),
  w: (s, c) => indoorWall(s, c, true),
  d: indoorDoor,
  f: floorWood,
  k: floorTile,
  u: rug,
};

// Furniture is drawn on a floor (wood, or tiles in the kitchen).
PAINTERS.g = onFloor((s) => chair(s));
PAINTERS.s = onFloor(sofa);
PAINTERS.t = onFloor(table);
PAINTERS.h = onFloor(bookshelf);
PAINTERS.p = onFloor((s) => plant(s));
PAINTERS.q = onFloor(counter);
PAINTERS.R = onFloor((s) => fridge(s));
PAINTERS.x = onFloor(shopCounter);
PAINTERS.i = onFloor(shopShelf);
PAINTERS.v = onFloor((s) => tvUnit(s));
PAINTERS.b = onFloor((s) => futon(s));

/** Characters whose look changes with their neighbours (so the cache key must include them). */
const NEIGHBOUR_AWARE = new Set(["r", "a", "e", "m", "n", "z", "~", "K", "Y", "X", "H", "J", "D", "u", "s", "t", "q", "x", "O", "C", "w", "#", "d"]);
const ANIMATED = new Set(["~"]);

const cache = new Map<string, Surface>();

/** A fine grain at the full resolution (a few pixels a little lighter or darker), so surfaces do not look flat or blocky. */
function grain(s: Surface, tx: number, ty: number): void {
  for (let y = 0; y < s.h; y++) {
    for (let x = 0; x < s.w; x++) {
      const n = noise(x + tx * s.w, y + ty * s.h, 200);
      if (n > 0.9 || n < 0.1) {
        const [r, g, b, a] = s.get(x, y);
        if (a < 255) continue;
        const k = n > 0.9 ? 1.05 : 0.95;
        s.set(x, y, `#${[r * k, g * k, b * k].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`);
      }
    }
  }
}
const overrides = new Map<string, Surface>();

/** A picture (from a PNG sheet) that replaces the drawn tile, whatever its neighbours. */
export function setTileOverride(ch: string, s: Surface | null): void {
  if (s) overrides.set(ch, s);
  else overrides.delete(ch);
}

/** The picture of a tile (cached). */
export function renderTile(ch: string, c: TileCtx): Surface {
  const over = overrides.get(ch);
  if (over) return over;
  const aware = NEIGHBOUR_AWARE.has(ch) ? `${c.nb(0, -1)}${c.nb(0, 1)}${c.nb(-1, 0)}${c.nb(1, 0)}` : "";
  const run = ch === "H" ? `${leftRun(c)}` : "";
  const key = `${ch}|${aware}|${run}|${c.x},${c.y}|${ANIMATED.has(ch) ? c.f : 0}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const drawn = new Surface(NATIVE, NATIVE);
  (PAINTERS[ch] ?? grass)(drawn, c);
  const s = drawn.scale2x(true);
  grain(s, c.x, c.y);
  cache.set(key, s);
  return s;
}

const leftRun = (c: TileCtx): number => {
  let n = 0;
  while (isWall(c.nb(-n - 1, 0)) && n < 8) n++;
  return n;
};

/** Mixing helper re-exported for the other art modules. */
export { mix };
