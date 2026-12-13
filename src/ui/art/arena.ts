import { HAIR_COLORS, SKINS, TOP_COLORS, type Look } from "../../core/look";
import { Surface, mix, noise, shade } from "./surface";

/**
 * People of the championship final (ui/cinematic.ts): the two finalists as characters (same drawing as the game's, ui/art/cute.ts)
 * and a human crowd seen from behind: every spectator has their own skin, hair (short, long, bun, ponytail, afro, cap, bald), top,
 * and some cheer with a raised arm, a glow stick or a flag. Deterministic from the seat number, so the crowd does not flicker.
 */

/** The colour code of the final: LaiShi's fans are blue, Aglom's fans are grey. */
export const FAN_BLUE = "#4a7ad8";
export const FAN_GREY = "#9aa2ae";

/** Aglom: the same man as Olga (docs/design/13), in his prime: grey spiky hair and a moustache, a dark jacket. No cane. */
export const AGLOM_LOOK: Look = { sex: "m", hair: 1, hairColor: 4, skin: 0, top: 7, bottom: 1, bottomStyle: 0, extras: ["mustache", "jacket"] };
/** LaiShi (Romain, 2026-12-13): a well-dressed man with a long red braid: a blue jacket (his colour) and a red tie. */
export const LAISHI_LOOK: Look = { sex: "m", hair: 11, hairColor: 5, skin: 1, top: 5, bottom: 1, bottomStyle: 0, extras: ["jacket", "tie:#d8453d"] };

type C = CanvasRenderingContext2D;
const px = (c: C, col: string, x: number, y: number, w = 1, h = 1) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), w, h);
};

export const SEAT_W = 13;

/** A small speech bubble with its tail pointing down at (x, y): what a fan says to the camera (no sound, only the bubble). */
export function speechBubble(c: C, x: number, y: number, text: string): void {
  c.font = "7px monospace";
  c.textBaseline = "middle";
  c.textAlign = "left";
  const w = Math.ceil(c.measureText(text).width) + 6;
  const h = 11;
  const l = Math.round(x - w / 2);
  px(c, "#0a0612", l - 1, y - h - 1, w + 2, h + 2);
  px(c, "#ffffff", l, y - h, w, h);
  px(c, "#0a0612", x - 2, y + 1, 5, 1);
  px(c, "#0a0612", x - 1, y + 2, 3, 1);
  px(c, "#ffffff", x - 1, y, 3, 1);
  px(c, "#ffffff", x, y + 1, 1, 1);
  c.fillStyle = "#2a2038";
  c.fillText(text, l + 3, y - h / 2 + 0.5);
}

/**
 * One spectator seen from behind, 13 px wide, about 20 tall; (x, y) = top-left of the head box. `side` -1 = LaiShi's fans (blue),
 * 1 = Aglom's fans (gold), 0 = neutral. `up` raises an arm.
 */
export function spectator(c: C, x: number, y: number, seat: number, side: -1 | 0 | 1, up: boolean, t: number, event?: { heart: string; board: string; rise: number }): void {
  const n = (k: number) => noise(seat, k, 7);
  const skin = SKINS[Math.floor(n(1) * 8)];
  const hairCol = HAIR_COLORS[Math.floor(n(2) * HAIR_COLORS.length)];
  const fan = side !== 0 && n(3) > 0.35;
  const top = fan ? (side < 0 ? FAN_BLUE : FAN_GREY) : TOP_COLORS[Math.floor(n(4) * 8)];
  const kind = Math.floor(n(5) * 7); // 0 short, 1 long, 2 bun, 3 ponytail, 4 afro, 5 cap, 6 bald
  const dark = shade(top, 0.72);
  const hairDark = shade(hairCol, 0.72);
  const sign = event ? event.rise > 0.02 : n(8) > 0.94; // a few fans hold a heart sign above their head
  if (sign) up = true;
  const bob = up ? 0 : Math.sin(t / 300 + seat) > 0.8 ? -1 : 0;
  y += bob;

  // shoulders and back (rounded top corners), a darker lower part and a seam down the middle
  px(c, top, x + 1, y + 11, 11, 9);
  px(c, top, x, y + 13, 13, 7);
  px(c, dark, x, y + 18, 13, 2);
  px(c, dark, x + 6, y + 14, 1, 5);
  // arms: one up (cheering) or both down at the sides
  if (sign) {
    // both arms up, holding a board with a heart (a called name: the board rises from the crowd, `lift` is how far it still is)
    const lift = event ? Math.round((1 - event.rise) * 16) : 0;
    px(c, top, x, y + 8, 2, 6);
    px(c, top, x + 11, y + 8, 2, 6);
    px(c, skin, x, y - 2 + lift, 2, 10 - lift);
    px(c, skin, x + 11, y - 2 + lift, 2, 10 - lift);
    const sway = (Math.sin(t / 380 + seat) > 0.3 ? -1 : 0) + lift;
    const board = event?.board ?? (side < 0 ? "#bcd4ff" : side > 0 ? "#e4e8ee" : "#ffe4ec");
    px(c, "#5a4060", x, y - 12 + sway, 13, 10);
    px(c, board, x + 1, y - 11 + sway, 11, 8);
    const heart = [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];
    const col = event?.heart ?? (side > 0 ? "#8a929c" : side < 0 ? "#3a64e8" : n(9) > 0.5 ? "#e8284c" : "#ff6aa0");
    heart.forEach((row, j) => [...row].forEach((ch, i) => ch === "X" && px(c, col, x + 3 + i, y - 10 + j + sway)));
  } else if (up) {
    const wave = Math.round(Math.sin(t / 130 + seat));
    px(c, top, x + 10, y + 7, 3, 7);
    px(c, skin, x + 10 + wave, y + 2, 3, 6);
    if (n(6) > 0.5) {
      px(c, side < 0 ? "#7ab4ff" : side > 0 ? "#d8dde6" : "#ffd24a", x + 11 + wave, y - 7, 1, 9); // glow stick
      px(c, "#ffffff", x + 11 + wave, y - 7, 1, 2);
    } else if (n(6) > 0.25) {
      const flag = side < 0 ? "#3a64c8" : side > 0 ? "#8a929c" : "#d9486c";
      px(c, "#e8e4d6", x + 12 + wave, y - 8, 1, 11); // pole
      px(c, flag, x + 12 + wave + (Math.sin(t / 200 + seat) > 0 ? 1 : 0), y - 8, 5, 4);
    }
  }
  // neck
  px(c, shade(skin, 0.88), x + 5, y + 9, 3, 3);
  // head from behind: it is mostly hair
  px(c, skin, x + 3, y + 3, 7, 7);
  px(c, shade(skin, 0.9), x + 3, y + 9, 7, 1);
  px(c, skin, x + 2, y + 6, 1, 2); // ears
  px(c, skin, x + 10, y + 6, 1, 2);
  switch (kind) {
    case 6: // bald, with a light shine
      px(c, mix(skin, "#ffffff", 0.35), x + 5, y + 4, 2, 1);
      break;
    case 5: // cap
      px(c, hairCol, x + 2, y + 2, 9, 4);
      px(c, hairDark, x + 2, y + 5, 9, 1);
      px(c, mix(hairCol, "#ffffff", 0.3), x + 4, y + 3, 3, 1);
      break;
    case 4: // afro
      px(c, hairCol, x + 1, y, 11, 9);
      px(c, hairCol, x, y + 2, 13, 5);
      px(c, hairDark, x + 2, y + 8, 9, 1);
      break;
    default: {
      px(c, hairCol, x + 2, y + 1, 9, 7); // hair over the back of the head
      px(c, hairCol, x + 3, y, 7, 1);
      px(c, hairDark, x + 2, y + 7, 9, 1);
      px(c, mix(hairCol, "#ffffff", 0.3), x + 4, y + 2, 3, 1);
      if (kind === 1) {
        px(c, hairCol, x + 2, y + 8, 9, 5); // long hair on the back
        px(c, hairDark, x + 2, y + 12, 9, 1);
      } else if (kind === 2) {
        px(c, hairCol, x + 5, y - 3, 4, 4); // bun
        px(c, mix(hairCol, "#ffffff", 0.3), x + 6, y - 2, 1, 1);
      } else if (kind === 3) {
        const sway = Math.round(Math.sin(t / 320 + seat));
        px(c, hairCol, x + 6 + sway, y + 8, 2, 7); // ponytail
        px(c, hairDark, x + 6 + sway, y + 14, 2, 1);
      }
    }
  }
}

/**
 * The finalist's own arm raised in a salute (Romain's idea): the arm on the side AWAY from the opponent, drawn upside down around its
 * shoulder (same attachment point), a bit shorter and stuck to the body. `wave` (-1..1) swings the hand. Front view, 32x48 sprite
 * of ui/art/cute.ts: the left sleeve is at x 7..9, the right one at x 22..24, the shoulder line at y 29, the torso edge at 10 and 21.
 */
export function raisedArm(sprite: Surface, side: "left" | "right", wave: number): Surface {
  const out = new Surface(sprite.w, sprite.h);
  out.blit(sprite, 0, 0);
  const x0 = side === "left" ? 6 : 22;
  const x1 = side === "left" ? 9 : 25;
  const torsoX = side === "left" ? 10 : 21; // the torso column next to the arm
  const gapX = side === "left" ? 9 : 22; // the column the arm covered: it becomes the torso's edge
  const SHOULDER = 29;
  // 1. take the arm out (it hung from the shoulder down to y 39)
  for (let y = SHOULDER; y <= 39; y++) for (let x = x0; x <= x1; x++) out.data.fill(0, (y * out.w + x) * 4, (y * out.w + x) * 4 + 4);
  // 2. the torso gets its dark edge back where the arm was
  for (let y = SHOULDER; y <= 38; y++) {
    const c = sprite.get(torsoX, y);
    if (c[3] === 0) continue;
    const hexc = "#" + [c[0], c[1], c[2]].map((v) => v.toString(16).padStart(2, "0")).join("");
    out.set(gapX, y, mix(shade(hexc, 0.52), "#4a2048", 0.4));
  }
  // 3. put it back upside down, around the shoulder, 7 rows tall instead of 10, swinging a little at the top
  const H = 7;
  for (let k = 0; k <= H; k++) {
    const yd = SHOULDER - k;
    const ys = SHOULDER + Math.round((k * 9) / H);
    const dx = Math.round((wave * k) / H) * 1;
    for (let x = x0; x <= x1; x++) {
      const c = sprite.get(x, ys);
      if (c[3] === 0) continue;
      out.set(x + dx, yd, "#" + [c[0], c[1], c[2]].map((v) => v.toString(16).padStart(2, "0")).join(""));
    }
  }
  return out;
}

/** A little belly for an older man: the middle rows of the torso are one pixel wider on each side. */
export function elderBelly(sprite: Surface): Surface {
  const out = new Surface(sprite.w, sprite.h);
  out.blit(sprite, 0, 0);
  for (let y = 32; y <= 37; y++) {
    for (let x = 10; x <= 15; x++) {
      const c = sprite.get(x, y);
      if (c[3] === 0) continue;
      out.data.set(sprite.data.subarray((y * sprite.w + x) * 4, (y * sprite.w + x) * 4 + 4), (y * out.w + x - 1) * 4);
    }
    for (let x = 16; x <= 21; x++) {
      const c = sprite.get(x, y);
      if (c[3] === 0) continue;
      out.data.set(sprite.data.subarray((y * sprite.w + x) * 4, (y * sprite.w + x) * 4 + 4), (y * out.w + x + 1) * 4);
    }
    // the two middle columns (15, 16) are copied into the gap
    out.data.set(sprite.data.subarray((y * sprite.w + 15) * 4, (y * sprite.w + 15) * 4 + 4), (y * out.w + 15) * 4);
    out.data.set(sprite.data.subarray((y * sprite.w + 16) * 4, (y * sprite.w + 16) * 4 + 4), (y * out.w + 16) * 4);
  }
  return out;
}
