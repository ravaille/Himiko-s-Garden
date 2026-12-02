import type { Look } from "../../core/look";
import { CHAR_H, CHAR_W, characterFrame, characterOverride, drawProp, type Facing } from "./chars";
import { NPC_LOOKS, PROP_LOOKS } from "./looks";
import { Surface } from "./surface";
import { TILE, renderTile, type TileCtx } from "./tiles";

/** Assembling a picture of the world from tiles, characters and objects (shared by the game and the PNG export). */

/** What a map looks like to the painters: its rows of characters. */
export type Rows = string[];

export function tileCtx(rows: Rows, x: number, y: number, frame: number): TileCtx {
  return { x, y, f: frame, nb: (dx, dy) => rows[y + dy]?.[x + dx] ?? " " };
}

export interface Actor {
  /** Position in tiles (may be fractional while walking). */
  x: number;
  y: number;
  facing: Facing;
  /** 0 standing, 1 and 2 walking. */
  frame: number;
  /** A person's look, or the name of an object ("vending", "pc", "box", "sign"). */
  look: Look | string;
}

export function actorSprite(a: Actor): Surface {
  if (typeof a.look !== "string") return characterFrame(a.look, a.facing, a.frame);
  if (PROP_LOOKS.has(a.look)) return drawProp(a.look);
  return characterOverride(a.look, a.facing, a.frame) ?? characterFrame(NPC_LOOKS[a.look] ?? NPC_LOOKS.villager, a.facing, a.frame);
}

const SHADOW = "#00000040";

/** Draws one actor with its feet on the bottom of its tile; people get a soft oval shadow. */
export function paintActor(target: Surface, a: Actor, ox: number, oy: number): void {
  const px = Math.round(ox + a.x * TILE);
  const py = Math.round(oy + a.y * TILE);
  const isProp = typeof a.look === "string" && PROP_LOOKS.has(a.look);
  if (!isProp) {
    for (let y = 0; y < 8; y++) for (let x = 0; x < TILE; x++) if (((x - TILE / 2 + 0.5) / 9) ** 2 + ((y - 3.5) / 3.6) ** 2 <= 1) target.set(px + x, py + TILE - 8 + y, SHADOW);
  }
  target.blit(actorSprite(a), px + (TILE - CHAR_W) / 2, py + TILE - CHAR_H + (isProp ? 0 : 2));
}

/** Tiles of a map region and actors on top (sorted by row so that the ones further south hide the others). */
export function paintScene(target: Surface, rows: Rows, actors: Actor[], cx: number, cy: number, frame: number): void {
  const ox = -Math.round(cx * TILE);
  const oy = -Math.round(cy * TILE);
  const w = Math.ceil(target.w / TILE) + 1;
  const h = Math.ceil(target.h / TILE) + 1;
  for (let y = Math.floor(cy); y < Math.floor(cy) + h; y++) {
    for (let x = Math.floor(cx); x < Math.floor(cx) + w; x++) {
      const ch = rows[y]?.[x];
      if (ch === undefined) continue;
      target.blit(renderTile(ch, tileCtx(rows, x, y, frame)), ox + x * TILE, oy + y * TILE);
    }
  }
  for (const a of [...actors].sort((p, q) => p.y - q.y)) paintActor(target, a, ox, oy);
}

/** The "!" bubble above a trainer who has spotted the player (px, py: top-left of the 16x24 sprite area). */
export function drawAlert(target: Surface, px: number, py: number): void {
  const small = new Surface(11, 13);
  small.rect(1, 0, 9, 10, "#ffffff");
  small.rect(0, 1, 11, 8, "#ffffff");
  small.rect(4, 10, 3, 2, "#ffffff");
  small.rect(5, 12, 1, 1, "#ffffff");
  small.rect(5, 2, 1, 4, "#d8453d");
  small.rect(5, 7, 1, 1, "#d8453d");
  const b = small.scale2x();
  b.outline("#1d1a2b");
  target.blit(b, px + 4, py);
}

let vignetteTable: Float32Array | null = null;
let vignetteSize = "";

/** Darkens the corners a little, to give the picture some depth. */
export function vignette(target: Surface, strength: number): void {
  const key = `${target.w}x${target.h}`;
  if (!vignetteTable || vignetteSize !== key) {
    vignetteTable = new Float32Array(target.w * target.h);
    for (let y = 0; y < target.h; y++) {
      for (let x = 0; x < target.w; x++) {
        const dx = (x / target.w - 0.5) * 2;
        const dy = (y / target.h - 0.5) * 2;
        vignetteTable[y * target.w + x] = Math.max(0, (dx * dx + dy * dy) / 2 - 0.25);
      }
    }
    vignetteSize = key;
  }
  const d = target.data;
  for (let i = 0; i < vignetteTable.length; i++) {
    const k = 1 - Math.min(0.6, vignetteTable[i] * strength * 2.2);
    d[i * 4] *= k;
    d[i * 4 + 1] *= k;
    d[i * 4 + 2] *= k;
  }
}
