import type { Dir, Npc } from "../core/world";

/** Small drawing kit for the map rows (docs/design/storytelling/30-acte-1-plan-de-la-carte.md). */

export type Grid = string[][];
export const grid = (w: number, h: number, fill: string): Grid => Array.from({ length: h }, () => Array<string>(w).fill(fill));
export const rect = (g: Grid, x: number, y: number, w: number, h: number, ch: string) => {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = ch;
};
export const put = (g: Grid, x: number, y: number, ch: string) => {
  g[y][x] = ch;
};
export const border = (g: Grid, ch: string) => {
  const h = g.length;
  const w = g[0].length;
  rect(g, 0, 0, w, 1, ch);
  rect(g, 0, h - 1, w, 1, ch);
  rect(g, 0, 0, 1, h, ch);
  rect(g, w - 1, 0, 1, h, ch);
};
export const rows = (g: Grid): string[] => g.map((r) => r.join(""));

export const npc = (id: string, name: string, x: number, y: number, dir: Dir, kind: Npc["kind"], look: string, lines: string[], extra: Partial<Npc> = {}): Npc => ({
  id, name, x, y, dir, kind, look, lines, ...extra,
});

/** A street running east-west: sidewalk, two lanes, sidewalk (rows y to y + 3). */
export const street = (g: Grid, y: number, x0 = 0, x1 = g[0].length - 1) => {
  rect(g, x0, y, x1 - x0 + 1, 1, ",");
  rect(g, x0, y + 1, x1 - x0 + 1, 1, "a");
  rect(g, x0, y + 2, x1 - x0 + 1, 1, "e");
  rect(g, x0, y + 3, x1 - x0 + 1, 1, ",");
};

/** A house: two rows of roof and a facade (with its door at `door`). */
export const house = (g: Grid, x: number, y: number, w: number, door: number | null, roof = "Y", front = "H") => {
  rect(g, x, y, w, 2, roof);
  rect(g, x, y + 2, w, 1, front);
  if (door !== null) put(g, door, y + 2, "D");
};

