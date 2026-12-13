import { Surface, mix, rgba, shade } from "./surface";

/**
 * Himiko and the Demon of the legend scene (ui/cinematic.ts), drawn in the same chibi style as the game's characters
 * (ui/art/cute.ts: big head, large shiny eyes, light on the upper-left, shadow on the lower-right, soft coloured outline),
 * but bigger: Himiko is 96 px tall and the Demon 124 px on the 384x216 picture. Both are DATA-free drawings made of shapes
 * ("masks") painted one after the other; `t` only moves the hair/cape (sway) and the glow of the Demon's eyes.
 */

const WHITE = "#ffffff";
const INK = "#2b2233";

// ------------------------------------------------------------------ shape tools (white-on-transparent masks, any size)

const mk = (w: number, h: number): Surface => new Surface(w, h);

function ell(m: Surface, cx: number, cy: number, rx: number, ry: number): Surface {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) m.set(x, y, WHITE);
  return m;
}

const box = (m: Surface, x: number, y: number, w: number, h: number): Surface => (m.rect(x, y, w, h, WHITE), m);

/** A band from row y0 to y1 whose left and right edges move linearly (a skirt, a sleeve, a horn...). */
function trap(m: Surface, y0: number, y1: number, l0: number, r0: number, l1: number, r1: number): Surface {
  for (let y = y0; y <= y1; y++) {
    const k = y1 === y0 ? 0 : (y - y0) / (y1 - y0);
    const l = Math.round(l0 + (l1 - l0) * k);
    const r = Math.round(r0 + (r1 - r0) * k);
    for (let x = l; x <= r; x++) m.set(x, y, WHITE);
  }
  return m;
}

/** A curved horn: from a wide base to a tip, bending sideways. */
function horn(m: Surface, bx: number, by: number, tx: number, ty: number, baseW: number, bend: number): Surface {
  const n = Math.abs(by - ty);
  for (let j = 0; j <= n; j++) {
    const k = j / n;
    const y = by - j;
    const cx = bx + (tx - bx) * k + bend * Math.sin(k * Math.PI);
    const half = Math.max(0.5, (baseW / 2) * (1 - k * 0.92));
    for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) m.set(x, y, WHITE);
  }
  return m;
}

function clip(m: Surface, keep: (x: number, y: number) => boolean): Surface {
  const out = mk(m.w, m.h);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.opaque(x, y) && keep(x, y)) out.set(x, y, WHITE);
  return out;
}

function merge(w: number, h: number, ...ms: Surface[]): Surface {
  const out = mk(w, h);
  for (const m of ms) out.blit(m, 0, 0);
  return out;
}

/** Rows slid sideways by `amp * (y - y0) / span`: the pixel count of every row stays the same (hair that sways). */
function shear(m: Surface, amp: number, y0: number, span: number): Surface {
  const out = mk(m.w, m.h);
  for (let y = 0; y < m.h; y++) {
    const dx = y <= y0 ? 0 : Math.round((amp * (y - y0)) / span);
    for (let x = 0; x < m.w; x++) if (m.opaque(x, y)) out.set(x + dx, y, WHITE);
  }
  return out;
}

/** Paints a mask with a light upper-left edge and a shadow lower-right edge (what makes it look round). */
function paint(fig: Surface, m: Surface, color: string, depth = 2): void {
  const dark = mix(shade(color, 0.78), "#5a3480", 0.22);
  // very dark colours (hair) get a violet sheen instead of a pale edge, which would turn grey under the outline
  const [r, g, b] = rgba(color);
  const light = r + g + b < 260 ? mix(color, "#7a62c0", 0.4) : mix(shade(color, 1.16), "#fff2c0", 0.2);
  for (let y = 0; y < m.h; y++) {
    for (let x = 0; x < m.w; x++) {
      if (!m.opaque(x, y)) continue;
      let shadow = !m.opaque(x + 1, y + 1);
      for (let d = 2; d <= depth + 1 && !shadow; d++) shadow = !m.opaque(x + d, y + d) || !m.opaque(x + d, y);
      const lit = !shadow && (!m.opaque(x - 1, y - 1) || !m.opaque(x, y - 1) || !m.opaque(x - 2, y - 2));
      fig.set(x, y, shadow ? dark : lit ? light : color);
    }
  }
}

/** Soft outline: each contour pixel takes a deep shade of the colour it touches. */
function softOutline(fig: Surface): void {
  const edge: [number, number, string][] = [];
  for (let y = 0; y < fig.h; y++) {
    for (let x = 0; x < fig.w; x++) {
      if (fig.opaque(x, y)) continue;
      for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
        const c = fig.get(x + dx, y + dy);
        if (c[3] > 0) {
          const hexc = `#${[c[0], c[1], c[2]].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
          edge.push([x, y, mix(shade(hexc, 0.5), "#3a1840", 0.45)]);
          break;
        }
      }
    }
  }
  for (const [x, y, c] of edge) fig.set(x, y, c);
}

/** The moon is on one side: contour pixels facing it catch a pale light. */
function rimLight(fig: Surface, side: 1 | -1, color: string): void {
  const hits: [number, number, string][] = [];
  for (let y = 0; y < fig.h; y++) {
    for (let x = 0; x < fig.w; x++) {
      const c = fig.get(x, y);
      if (c[3] === 0 || fig.opaque(x + side, y) || fig.opaque(x + side, y - 1)) continue;
      const hexc = `#${[c[0], c[1], c[2]].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
      // not on the dark outline itself, only on the coloured edge just inside it
      hits.push([x, y, mix(hexc, color, 0.5)]);
    }
  }
  for (const [x, y, c] of hits) fig.set(x, y, c);
}

/** A big shiny eye (facing us): dark rim, coloured iris, pupil, two highlights. */
function eye(fig: Surface, cx: number, cy: number, iris: string, w = 3, h = 4): void {
  const m = ell(mk(fig.w, fig.h), cx, cy, w, h);
  paint(fig, m, INK, 0);
  const ir = ell(mk(fig.w, fig.h), cx, cy + 1, w - 1, h - 1);
  for (let y = 0; y < fig.h; y++) for (let x = 0; x < fig.w; x++) if (ir.opaque(x, y)) fig.set(x, y, y > cy + h - 3 ? mix(iris, "#ffffff", 0.45) : y < cy - 1 ? shade(iris, 0.75) : iris);
  fig.rect(cx - 1, cy - 1, 2, 3, "#1a1226"); // pupil
  fig.rect(cx - w + 1, cy - h + 1, 2, 2, "#ffffff"); // big highlight
  fig.set(cx + w - 2, cy + h - 2, "#ffffff"); // small highlight
  fig.rect(cx - w, cy - h, w * 2 + 1, 1, "#1a1226"); // upper lash line
}

// ------------------------------------------------------------------ Himiko (looks right, towards the Demon)

export const HIMIKO_W = 76;
export const HIMIKO_H = 96;

const KIMONO = "#e0587c";
const OBI = "#f2c44a";
const HAIR = "#2c1f45";
const SKIN = "#f8dcc8";

/** Himiko with a card raised in her right hand. `sway` is -2..2 (hair and ribbon). */
export function drawHimiko(sway: number): Surface {
  const W = HIMIKO_W;
  const H = HIMIKO_H;
  const fig = mk(W, H);

  // long hair behind everything: a full head of hair falling down to the knees, swaying
  const backHair = merge(W, H, ell(mk(W, H), 31, 33, 22, 22), trap(mk(W, H), 34, 84, 9, 53, 12, 50), ell(mk(W, H), 31, 84, 19, 5));
  paint(fig, shear(backHair, sway, 40, 44), HAIR, 3);

  // feet: white tabi in wooden geta
  for (const x of [22, 36]) {
    paint(fig, box(mk(W, H), x, 89, 9, 4), "#fff6f0", 1);
    paint(fig, box(mk(W, H), x - 1, 92, 11, 3), "#7a4a30", 1);
  }

  // far sleeve hanging on the left (wide furisode sleeve)
  paint(fig, merge(W, H, trap(mk(W, H), 50, 78, 14, 25, 11, 23), ell(mk(W, H), 17, 78, 6, 3)), shade(KIMONO, 0.88), 2);
  paint(fig, trap(mk(W, H), 70, 78, 12, 23, 11, 23), "#fff0f0", 1); // pale inner hem

  // obi bow behind the back (left)
  paint(fig, merge(W, H, ell(mk(W, H), 19, 63, 5, 6), trap(mk(W, H), 66, 78, 14, 20, 11, 17)), shade(OBI, 0.9), 2);

  // kimono: shoulders, waist, a wide hem
  const body = merge(W, H, trap(mk(W, H), 49, 62, 22, 42, 23, 41), trap(mk(W, H), 62, 90, 23, 41, 16, 48), ell(mk(W, H), 32, 90, 16, 2));
  paint(fig, body, KIMONO, 3);
  // flowers on the kimono (little pale dots, 2 sizes)
  for (const [x, y] of [[26, 74], [37, 80], [30, 85], [41, 70], [21, 82]]) {
    fig.set(x, y, "#ffd6e0");
    fig.set(x - 1, y, "#ffb0c4");
    fig.set(x + 1, y, "#ffb0c4");
    fig.set(x, y - 1, "#ffb0c4");
    fig.set(x, y + 1, "#ffb0c4");
  }
  // collar: a white V
  paint(fig, trap(mk(W, H), 49, 59, 27, 37, 32, 32), "#fff3f0", 1);
  // obi
  paint(fig, box(mk(W, H), 22, 61, 20, 8), OBI, 2);
  fig.rect(24, 64, 16, 1, mix(OBI, "#c88a20", 0.6)); // a pattern line
  paint(fig, box(mk(W, H), 30, 60, 5, 10), "#e0487a", 1); // obi cord

  // near arm raised, holding the card: big sleeve, small hand
  paint(fig, merge(W, H, ell(mk(W, H), 47, 53, 10, 6), trap(mk(W, H), 49, 55, 50, 58, 52, 58)), KIMONO, 2);
  paint(fig, ell(mk(W, H), 56, 53, 4, 4), "#fff0f0", 1);
  // the card (held up), with a soft glow added by the scene
  paint(fig, box(mk(W, H), 56, 16, 18, 27), "#ffffff", 1);
  fig.rect(58, 18, 14, 23, "#7a68d8");
  fig.rect(58, 18, 14, 4, "#9a88f0");
  fig.rect(58, 36, 14, 5, "#5a48b8");
  paint(fig, ell(mk(W, H), 65, 28, 4, 4), "#ffd24a", 1);
  paint(fig, ell(mk(W, H), 56, 47, 3, 3), SKIN, 1); // hand
  fig.rect(56, 44, 5, 3, SKIN);

  // head
  paint(fig, ell(mk(W, H), 32, 31, 19, 17), SKIN, 3);
  fig.rect(24, 45, 16, 1, mix(SKIN, "#c08a7a", 0.4)); // a shadow under the chin on the collar

  // face: big eyes (3/4 view, looking to the right), tiny nose, small determined smile
  eye(fig, 27, 34, "#7a5ad0");
  eye(fig, 40, 34, "#7a5ad0");
  fig.rect(24, 27, 6, 1, "#3a2050"); // brows, a little determined
  fig.rect(37, 27, 6, 1, "#3a2050");
  fig.set(23, 28, "#3a2050");
  fig.set(43, 26, "#3a2050");
  fig.set(34, 39, mix(SKIN, "#c07878", 0.7));
  fig.rect(32, 42, 4, 1, "#b04a60");
  fig.set(31, 41, "#b04a60");
  fig.set(36, 41, "#b04a60");

  // hair on top: hime cut (straight fringe) and the long side locks in front of the shoulders
  const fringe = (x: number) => 28 + (x % 5 < 2 ? 1 : 0);
  const top = mk(W, H);
  for (let x = 11; x <= 53; x++) for (let y = 8; y <= fringe(x); y++) if (((x + 0.5 - 32) / 22) ** 2 + ((y + 0.5 - 25) / 19) ** 2 <= 1) top.set(x, y, WHITE);
  const locks = merge(W, H, trap(mk(W, H), 22, 58, 9, 16, 11, 16), trap(mk(W, H), 22, 58, 48, 54, 48, 53), ell(mk(W, H), 13, 58, 3, 2), ell(mk(W, H), 51, 58, 3, 2));
  const frontHair = merge(W, H, top, shear(locks, sway, 30, 40));
  paint(fig, frontHair, HAIR, 3);
  // a shine on the hair
  for (let x = 17; x < 47; x++) {
    let y = 0;
    while (y < H && !frontHair.opaque(x, y)) y++;
    if (x % 3 !== 2 && frontHair.opaque(x, y + 4)) fig.set(x, y + 4, mix(HAIR, "#c8b8ff", 0.5));
  }

  // red ribbon bow with tails and a golden hairpin
  const bow = merge(W, H, ell(mk(W, H), 12, 14, 6, 4), ell(mk(W, H), 23, 11, 6, 4), box(mk(W, H), 16, 11, 3, 6));
  paint(fig, bow, "#e8284c", 1);
  paint(fig, shear(trap(mk(W, H), 17, 34, 10, 14, 7, 11), sway, 17, 14), "#e8284c", 1);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    fig.set(49 + Math.round(Math.cos(a) * 3), 13 + Math.round(Math.sin(a) * 3), "#ffd24a");
  }
  fig.rect(48, 12, 3, 3, "#fff2c0");
  fig.rect(49, 16, 1, 9, "#d8a830");
  fig.set(49, 26, "#ffd24a");
  fig.set(49, 27, "#fff2c0");

  rimLight(fig, 1, "#fff2c0");
  softOutline(fig);
  return fig;
}

// ------------------------------------------------------------------ the Demon (looks left, towards Himiko)

export const DEMON_W = 104;
export const DEMON_H = 126;

const DEMON_SKIN = "#c8333f";
const ROBE = "#4a2a72";

/** The Demon (a big, round oni who is more imposing than scary). `sway` -2..2 moves the cape and the mane; `glow` flips the eyes. */
export function drawDemon(sway: number, glow: boolean): Surface {
  const W = DEMON_W;
  const H = DEMON_H;
  const fig = mk(W, H);

  // wide cape behind, rippling at the hem
  const cape = merge(W, H, trap(mk(W, H), 50, 118, 26, 80, 12, 94));
  const waves = mk(W, H);
  for (let x = 0; x < W; x++) if (cape.opaque(x, 118)) for (let y = 118; y <= 120 + ((x + sway * 2) % 6 < 3 ? 1 : 0); y++) waves.set(x, y, WHITE);
  paint(fig, shear(merge(W, H, cape, waves), sway, 50, 70), "#2c1650", 3);

  // legs / feet with claws
  for (const x of [38, 66]) {
    paint(fig, ell(mk(W, H), x, 114, 10, 6), "#2a1830", 2);
    for (const d of [-6, -2, 2, 6]) fig.rect(x + d - 1, 118, 2, 3, "#efe6d4");
  }

  // robe: big rounded body, a gold hem and belt, flame-like pattern
  paint(fig, merge(W, H, ell(mk(W, H), 52, 82, 30, 30), trap(mk(W, H), 88, 112, 24, 80, 22, 82)), ROBE, 4);
  fig.rect(24, 108, 58, 3, "#e8a43a");
  paint(fig, box(mk(W, H), 26, 86, 54, 7), "#e8a43a", 2); // belt
  paint(fig, box(mk(W, H), 48, 84, 10, 11), "#b8283f", 1); // buckle
  fig.rect(51, 87, 4, 5, "#ffd24a");
  for (const [x, y] of [[32, 98], [44, 102], [60, 100], [72, 97], [38, 74], [66, 72], [52, 70]]) {
    fig.rect(x, y, 2, 4, "#e8603a"); // flame marks
    fig.rect(x, y - 2, 1, 2, "#ffb020");
  }
  // collar of dark fur around the neck
  paint(fig, merge(W, H, ell(mk(W, H), 52, 62, 22, 8)), "#1a1024", 2);

  // far arm (right side of the picture), big fist on the hip
  paint(fig, ell(mk(W, H), 84, 82, 7, 10), "#5a3488", 2);
  paint(fig, ell(mk(W, H), 82, 94, 6, 5), DEMON_SKIN, 2);
  // shoulder pads with spikes
  for (const x of [30, 76]) {
    paint(fig, ell(mk(W, H), x, 66, 9, 7), "#8a1830", 2);
    paint(fig, merge(W, H, horn(mk(W, H), x, 62, x + (x < 50 ? -3 : 3), 53, 5, 0)), "#efe6d4", 1);
  }
  // near arm (left of the picture), raised, a clawed hand holding a card at the side
  paint(fig, merge(W, H, trap(mk(W, H), 68, 84, 16, 28, 9, 19)), "#5a3488", 2);
  paint(fig, ell(mk(W, H), 14, 84, 7, 6), DEMON_SKIN, 2);
  for (const dy of [-3, 0, 3]) fig.rect(7, 83 + dy, 3, 1, "#efe6d4");
  paint(fig, box(mk(W, H), 2, 50, 18, 29), "#ffffff", 1); // the card
  fig.rect(4, 52, 14, 25, "#d83a3a");
  fig.rect(4, 52, 14, 4, "#f05a5a");
  fig.rect(4, 72, 14, 5, "#a82828");
  paint(fig, ell(mk(W, H), 11, 64, 4, 4), "#ffd24a", 1);
  fig.rect(9, 78, 5, 5, DEMON_SKIN);

  // mane of wild dark hair behind the head, moving a little
  const mane = merge(W, H, ell(mk(W, H), 52, 36, 29, 26), tri(mk(W, H), 28, 28, 10, 18), tri(mk(W, H), 76, 28, 10, 18), tri(mk(W, H), 40, 14, 8, 14), tri(mk(W, H), 64, 14, 8, 14));
  paint(fig, shear(mane, sway, 20, 30), "#1e1230", 3);

  // horns: two big curved cream horns and two small ones
  paint(fig, horn(mk(W, H), 34, 24, 20, -1, 11, -5), "#efe6d4", 2);
  paint(fig, horn(mk(W, H), 70, 24, 84, -1, 11, 5), "#efe6d4", 2);
  for (const [x, y] of [[26, 14], [78, 14]]) fig.rect(x, y, 3, 1, mix("#efe6d4", "#a89878", 0.6)); // ridges
  for (const [x, y] of [[28, 10], [76, 10]]) fig.rect(x, y, 3, 1, mix("#efe6d4", "#a89878", 0.6));

  // head: big, round, red
  paint(fig, ell(mk(W, H), 52, 42, 26, 22), DEMON_SKIN, 3);
  // brow ridge in shadow, tribal marks on the cheeks
  fig.rect(32, 31, 40, 2, mix(DEMON_SKIN, "#5a1020", 0.5));
  for (const d of [-1, 1]) {
    for (let k = 0; k < 3; k++) fig.rect(52 + d * (19 - k), 46 + k * 3, 1 + k, 1, mix(DEMON_SKIN, "#5a1020", 0.55));
  }
  // angry glowing eyes: heavy dark brows slanting down toward the nose, a glowing slit under each
  const eyeCol = glow ? "#ffe066" : "#ffb020";
  for (const d of [-1, 1]) {
    const cx = 52 + d * 11;
    for (let i = 0; i < 10; i++) fig.rect(cx - 5 + i, 33 + Math.round(((d > 0 ? 9 - i : i)) * 0.3), 1, 3, "#2a0a18"); // brow, slanted
    paint(fig, ell(mk(W, H), cx, 39, 5, 3), "#1a0610", 0);
    fig.rect(cx - 4, 38, 9, 3, eyeCol);
    fig.rect(cx - 1, 38, 3, 3, "#fff6c8");
    fig.rect(cx + (d < 0 ? 1 : -1), 38, 1, 3, "#7a1a10"); // slit pupil
  }
  // nose holes, wide grin with fangs
  fig.set(49, 45, "#7a1a28");
  fig.set(55, 45, "#7a1a28");
  paint(fig, merge(W, H, trap(mk(W, H), 50, 57, 38, 66, 42, 62)), "#240812", 0);
  for (const x of [41, 46, 58, 62]) for (let j = 0; j < 4; j++) fig.rect(x + (j >> 1), 50 + j, 3 - j, 1, "#ffffff"); // fangs from above
  for (const x of [50, 55]) for (let j = 0; j < 3; j++) fig.rect(x, 57 - j, 1, 1, "#ffffff"); // little teeth below
  fig.rect(46, 55, 12, 1, "#a82838"); // tongue

  rimLight(fig, -1, "#ffe8b0");
  softOutline(fig);
  return fig;
}

/** A triangle pointing up. */
function tri(m: Surface, cx: number, baseY: number, w: number, h: number): Surface {
  for (let j = 0; j < h; j++) {
    const half = Math.round((w / 2) * (1 - j / h));
    for (let x = cx - half; x <= cx + half; x++) m.set(x, baseY - j, WHITE);
  }
  return m;
}
