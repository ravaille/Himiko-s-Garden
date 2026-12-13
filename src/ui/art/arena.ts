import { HAIR_COLORS, SKINS, TOP_COLORS, type Look } from "../../core/look";
import { mix, noise, shade } from "./surface";

/**
 * People of the championship final (ui/cinematic.ts): the two finalists as characters (same drawing as the game's, ui/art/cute.ts)
 * and a human crowd seen from behind: every spectator has their own skin, hair (short, long, bun, ponytail, afro, cap, bald), top,
 * and some cheer with a raised arm, a glow stick or a flag. Deterministic from the seat number, so the crowd does not flicker.
 */

/** Aglom: the same man as Olga (docs/design/13), in his prime: grey swept hair, a moustache, a champion's coat. No cane, no smile. */
export const AGLOM_LOOK: Look = { sex: "m", hair: 1, hairColor: 4, skin: 0, top: 7, bottom: 1, bottomStyle: 0, extras: ["mustache", "coat"] };
/** LaiShi: a young player like the one the player creates, with a jacket and twin buns. */
export const LAISHI_LOOK: Look = { sex: "f", hair: 10, hairColor: 0, skin: 1, top: 5, bottom: 2, bottomStyle: 0, extras: ["jacket"] };

type C = CanvasRenderingContext2D;
const px = (c: C, col: string, x: number, y: number, w = 1, h = 1) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), w, h);
};

export const SEAT_W = 13;

/**
 * One spectator seen from behind, 13 px wide, about 20 tall; (x, y) = top-left of the head box. `side` -1 = LaiShi's fans (blue),
 * 1 = Aglom's fans (gold), 0 = neutral. `up` raises an arm.
 */
export function spectator(c: C, x: number, y: number, seat: number, side: -1 | 0 | 1, up: boolean, t: number): void {
  const n = (k: number) => noise(seat, k, 7);
  const skin = SKINS[Math.floor(n(1) * 4)];
  const hairCol = HAIR_COLORS[Math.floor(n(2) * HAIR_COLORS.length)];
  const fan = side !== 0 && n(3) > 0.35;
  const top = fan ? (side < 0 ? "#4a7ad8" : "#e8b83a") : TOP_COLORS[Math.floor(n(4) * TOP_COLORS.length)];
  const kind = Math.floor(n(5) * 7); // 0 short, 1 long, 2 bun, 3 ponytail, 4 afro, 5 cap, 6 bald
  const dark = shade(top, 0.72);
  const hairDark = shade(hairCol, 0.72);
  const bob = up ? 0 : Math.sin(t / 300 + seat) > 0.8 ? -1 : 0;
  y += bob;

  // shoulders and back (rounded top corners), a darker lower part and a seam down the middle
  px(c, top, x + 1, y + 11, 11, 9);
  px(c, top, x, y + 13, 13, 7);
  px(c, dark, x, y + 18, 13, 2);
  px(c, dark, x + 6, y + 14, 1, 5);
  // arms: one up (cheering) or both down at the sides
  if (up) {
    const wave = Math.round(Math.sin(t / 130 + seat));
    px(c, top, x + 10, y + 7, 3, 7);
    px(c, skin, x + 10 + wave, y + 2, 3, 6);
    if (n(6) > 0.5) {
      px(c, side < 0 ? "#7ab4ff" : "#ffd24a", x + 11 + wave, y - 7, 1, 9); // glow stick
      px(c, "#ffffff", x + 11 + wave, y - 7, 1, 2);
    } else if (n(6) > 0.25) {
      const flag = side < 0 ? "#3a64c8" : side > 0 ? "#d8a02a" : "#d9486c";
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
