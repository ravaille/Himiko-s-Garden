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

  /** Turned by 90 degrees (clockwise or counter-clockwise). */
  rotate(clockwise: boolean): Surface {
    const out = new Surface(this.h, this.w);
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const nx = clockwise ? this.h - 1 - y : y;
        const ny = clockwise ? x : this.w - 1 - x;
        out.data.set(this.data.subarray((y * this.w + x) * 4, (y * this.w + x) * 4 + 4), (ny * out.w + nx) * 4);
      }
    }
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

  /**
   * Doubles the resolution (4 times the pixels) with the EPX pixel-art rule: shapes keep their colours but diagonals
   * and curves get finer steps instead of fat squares. `extendEdges`: the outside counts as a copy of the edge pixels.
   */
  scale2x(extendEdges = false): Surface {
    const out = new Surface(this.w * 2, this.h * 2);
    /** The pixel as one comparable number (0 = transparent). */
    const key = (x: number, y: number): number => {
      // for a tile that fills its whole square, the outside is a continuation of the edge (no rounded corners)
      const c = extendEdges ? this.get(Math.max(0, Math.min(this.w - 1, x)), Math.max(0, Math.min(this.h - 1, y))) : this.get(x, y);
      return c[3] === 0 ? 0 : ((c[0] << 24) | (c[1] << 16) | (c[2] << 8) | c[3]) >>> 0;
    };
    const write = (x: number, y: number, k: number, fx: number, fy: number) => {
      if (extendEdges) {
        fx = Math.max(0, Math.min(this.w - 1, fx));
        fy = Math.max(0, Math.min(this.h - 1, fy));
      } else if (fx < 0 || fy < 0 || fx >= this.w || fy >= this.h) return;
      const i = (fy * this.w + fx) * 4;
      out.data.set(this.data.subarray(i, i + 4), ((y * 2 + (k >> 1)) * out.w + x * 2 + (k & 1)) * 4);
    };
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const a = key(x, y - 1);
        const b = key(x + 1, y);
        const c = key(x - 1, y);
        const d = key(x, y + 1);
        // each of the 4 new pixels is the old pixel, unless two neighbours on its corner agree against the others
        write(x, y, 0, c === a && c !== d && a !== b ? x : x, c === a && c !== d && a !== b ? y - 1 : y);
        write(x, y, 1, x, a === b && a !== c && b !== d ? y - 1 : y);
        write(x, y, 2, d === c && d !== b && c !== a ? x - 1 : x, y);
        write(x, y, 3, b === d && b !== a && d !== c ? x + 1 : x, y);
      }
    }
    return out;
  }

  /** Integer-scaled copy (for previews). */
  scaled(k: number): Surface {
    const out = new Surface(this.w * k, this.h * k);
    for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) out.data.set(this.data.subarray((((y / k) | 0) * this.w + ((x / k) | 0)) * 4, (((y / k) | 0) * this.w + ((x / k) | 0)) * 4 + 4), (y * out.w + x) * 4);
    return out;
  }
}
