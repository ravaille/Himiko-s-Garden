import { MAPS, START } from "../src/data/world";
import { validateMaps, isWalkable, DIRS, type Dir } from "../src/core/world";
console.log(validateMaps(MAPS, START));
// reachability: BFS inside each map from every arrival point; every npc front tile and warp must be reachable
const arrivals: Record<string, [number, number][]> = {};
for (const m of Object.values(MAPS)) for (const w of m.warps) (arrivals[w.to] ??= []).push([w.tx, w.ty]);
arrivals[START.map] = [...(arrivals[START.map] ?? []), [START.x, START.y]];
for (const m of Object.values(MAPS)) {
  const seen = new Set<string>(); const q: [number, number][] = [];
  for (const [x, y] of arrivals[m.id] ?? []) { q.push([x, y]); seen.add(`${x},${y}`); }
  while (q.length) { const [x, y] = q.shift()!; for (const d of Object.values(DIRS)) { const nx = x + d.dx, ny = y + d.dy; const k = `${nx},${ny}`; if (!seen.has(k) && isWalkable(m, nx, ny, { olgaMet: false })) { seen.add(k); q.push([nx, ny]); } } }
  const bad: string[] = [];
  for (const n of m.npcs) { const ok = (Object.values(DIRS) as {dx:number;dy:number}[]).some((d) => seen.has(`${n.x + d.dx},${n.y + d.dy}`)); if (!ok) bad.push(`npc ${n.id}`); }
  for (const w of m.warps) if (!seen.has(`${w.x},${w.y}`)) bad.push(`warp ${w.x},${w.y}`);
  if (!(arrivals[m.id]?.length)) bad.push("NO ARRIVAL");
  if (bad.length) console.log(m.id, bad.join(" | "));
}
console.log("maps:", Object.keys(MAPS).length);
