/**
 * Pixel-art drawing surface: a plain RGBA buffer with no DOM, so art can be generated, tested and exported to PNG in Node
 * (scripts/art-export.ts) as well as shown in the browser (ui/art/canvas.ts). All the game's code-drawn art uses it.
 */

export type RGBA = [number, number, number, number];

const parsed = new Map<string, RGBA>();

/** "#rgb", "#rrggbb" or "#rrggbbaa" to [r, g, b, a]. */
export function rgba(c: string): RGBA {
  const hit = parsed.get(c);
  if (hit) return hit;
  let h = c.slice(1);
  if (h.length === 3) h = h.replace(/./g, (x) => x + x);
  const v: RGBA = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length >= 8 ? parseInt(h.slice(6, 8), 16) : 255];
  parsed.set(c, v);
  return v;
}

const to2 = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
export const hex = (r: number, g: number, b: number): string => `#${to2(r)}${to2(g)}${to2(b)}`;

/** Lighter (f > 1) or darker (f < 1) version of a colour. */
export function shade(c: string, f: number): string {
  const [r, g, b] = rgba(c);
  return f >= 1 ? hex(r + (255 - r) * (f - 1), g + (255 - g) * (f - 1), b + (255 - b) * (f - 1)) : hex(r * f, g * f, b * f);
}

/** Linear mix: t = 0 gives a, t = 1 gives b. */
export function mix(a: string, b: string, t: number): string {
  const x = rgba(a);
  const y = rgba(b);
  return hex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
}

/** Small deterministic hash in [0, 1) for noise and variants. */
export function noise(x: number, y: number, salt = 0): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt | 0, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export class Surface {
  readonly data: Uint8ClampedArray;

  constructor(
    readonly w: number,
    readonly h: number,
  ) {
    this.data = new Uint8ClampedArray(w * h * 4);
  }

  /** Sets a pixel; a colour with alpha below 255 is blended over what is there. */
  set(x: number, y: number, c: string): void {
    x |= 0;
    y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const [r, g, b, a] = rgba(c);
    const i = (y * this.w + x) * 4;
    if (a === 255) {
      this.data[i] = r;
      this.data[i + 1] = g;
      this.data[i + 2] = b;
      this.data[i + 3] = 255;
    } else if (a > 0) {
      const old = this.data[i + 3];
      const t = a / 255;
      this.data[i] = this.data[i] * (1 - t) + r * t;
      this.data[i + 1] = this.data[i + 1] * (1 - t) + g * t;
      this.data[i + 2] = this.data[i + 2] * (1 - t) + b * t;
      this.data[i + 3] = Math.max(old, a);
    }
  }

  get(x: number, y: number): RGBA {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return [0, 0, 0, 0];
    const i = (y * this.w + x) * 4;
    return [this.data[i], this.data[i + 1], this.data[i + 2], this.data[i + 3]];
  }

  opaque(x: number, y: number): boolean {
    return this.get(x, y)[3] > 0;
  }

  rect(x: number, y: number, w: number, h: number, c: string): void {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  }

  /** Draws a copy of `src` with its top-left corner at (dx, dy); transparent pixels are skipped. */
  blit(src: Surface, dx: number, dy: number): void {
    for (let j = 0; j < src.h; j++) {
      for (let i = 0; i < src.w; i++) {
        const k = (j * src.w + i) * 4;
        const a = src.data[k + 3];
        if (a === 0) continue;
        const x = dx + i;
        const y = dy + j;
        if (x < 0 || y < 0 || x >= this.w || y >= this.h) continue;
        const o = (y * this.w + x) * 4;
        if (a === 255) {
          this.data[o] = src.data[k];
          this.data[o + 1] = src.data[k + 1];
          this.data[o + 2] = src.data[k + 2];
          this.data[o + 3] = 255;
        } else {
          const t = a / 255;
          this.data[o] = this.data[o] * (1 - t) + src.data[k] * t;
          this.data[o + 1] = this.data[o + 1] * (1 - t) + src.data[k + 1] * t;
          this.data[o + 2] = this.data[o + 2] * (1 - t) + src.data[k + 2] * t;
          this.data[o + 3] = Math.max(this.data[o + 3], a);
        }
      }
    }
  }

  /** A part of this surface, as a new surface. */
  crop(x: number, y: number, w: number, h: number): Surface {
    const out = new Surface(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) out.data.set(this.data.subarray(((y + j) * this.w + x + i) * 4, ((y + j) * this.w + x + i) * 4 + 4), (j * w + i) * 4);
    return out;
  }

  /** Mirrored left-right copy. */
  flipH(): Surface {
    const out = new Surface(this.w, this.h);
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) out.data.set(this.data.subarray((j * this.w + i) * 4, (j * this.w + i) * 4 + 4), (j * this.w + (this.w - 1 - i)) * 4);
    return out;
  }

  /** Dark 1-pixel contour around every opaque shape (on the transparent pixels touching it). */
  outline(c: string): void {
    const edge: [number, number][] = [];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (this.opaque(x, y)) continue;
        if (this.opaque(x - 1, y) || this.opaque(x + 1, y) || this.opaque(x, y - 1) || this.opaque(x, y + 1)) edge.push([x, y]);
      }
    }
    for (const [x, y] of edge) this.set(x, y, c);
  }

  /** Integer-scaled copy (for previews). */
  scaled(k: number): Surface {
    const out = new Surface(this.w * k, this.h * k);
    for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) out.data.set(this.data.subarray((((y / k) | 0) * this.w + ((x / k) | 0)) * 4, (((y / k) | 0) * this.w + ((x / k) | 0)) * 4 + 4), (y * out.w + x) * 4);
    return out;
  }
}
