// Browser playthrough bot for Act 1 (drives the installed Edge, needs `npm run dev`). Usage: node scripts/playthrough.mjs [url]
// Finds paths on the maps (BFS), talks to every NPC, plays duels with a naive bot, checks for console errors and takes screenshots.
import { chromium } from "playwright-core";
import fs from "node:fs";
const url = process.argv[2] ?? "http://127.0.0.1:5173/#act1";
const out = "scripts/shots";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const problems = [];
const log = [];
const say = (m) => { log.push(m); console.log(m); };
page.on("console", (m) => { if (m.type() === "error") problems.push(`[console] ${m.text()}`); });
page.on("pageerror", (e) => problems.push(`[pageerror] ${e.message}`));
let shotN = 0;
const shot = async (name) => page.screenshot({ path: `${out}/${String(++shotN).padStart(2, "0")}-${name}.png` });
const wait = (ms) => page.waitForTimeout(ms);

await page.goto(url);
await wait(1200);

const DIRS = { up: [0, -1, "ArrowUp"], down: [0, 1, "ArrowDown"], left: [-1, 0, "ArrowLeft"], right: [1, 0, "ArrowRight"] };
const world = () => page.evaluate(() => { const h = window.__himiko; return { s: { map: h.state.map, x: h.state.x, y: h.state.y, dir: h.state.dir }, flags: { ...h.story.flags }, money: h.story.money, defeated: [...h.state.defeated] }; });
const maps = await page.evaluate(() => JSON.parse(JSON.stringify(window.__himiko.MAPS)));

const inDuel = () => page.locator(".board").count().then((n) => n > 0);
const dialogOpen = () => page.locator(".dlg:not(.hidden)").count().then((n) => n > 0);

/** Presses action until the dialog is gone; picks option 1 on choices. Returns true if a duel started. */
async function clearDialog(limit = 40) {
  for (let i = 0; i < limit; i++) {
    if (await inDuel()) return true;
    if (!(await dialogOpen())) { await wait(150); if (!(await dialogOpen())) return false; }
    const opt = page.locator(".dlg [data-opt]").first();
    if (await opt.count()) await opt.click(); else await page.keyboard.press("Enter");
    await wait(120);
  }
  return false;
}

async function playDuel(label) {
  say(`  ⚔ duel: ${label}`);
  await shot(`duel-${label}-start`);
  const t0 = Date.now();
  await page.locator('[data-act="speed"]').click().catch(() => {});
  for (let turn = 0; turn < 400 && Date.now() - t0 < 120000; turn++) {
    if (await page.locator('.overlay [data-act="menu-world"]').count()) break;
    const end = page.locator('[data-act="end"]');
    if (!(await end.count()) || (await end.isDisabled())) { await wait(300); continue; }
    // sacrifice one card for energy (the first turns have none), then play every playable card
    const offer = page.locator('[data-act="offer"]');
    if (await offer.count() && !(await offer.isDisabled().catch(() => true)) === false) { /* not available */ }
    const hand = page.locator(".handcard[data-hand]");
    const n = await hand.count();
    if (n > 3) { await hand.last().click(); if (!(await offer.isDisabled())) { await offer.click(); await wait(300); } }
    for (let tries = 0; tries < 12; tries++) {
      const card = page.locator(".handcard:not(.dim)[data-hand]").first();
      if (!(await card.count())) break;
      await card.click();
      const free = page.locator('.slot[data-side="0"]:not(:has(.card))');
      const valid = page.locator(".valid").first();
      if (await valid.count()) await valid.click();
      else if (await free.count()) await free.first().click();
      else break;
      await wait(250);
    }
    await end.click();
    await wait(600);
  }
  await shot(`duel-${label}-end`);
  const won = (await page.locator(".overlay h2").first().textContent().catch(() => "")) ?? "";
  say(`    résultat: ${won.trim()}`);
  const back = page.locator('.overlay [data-act="menu-world"]');
  if (await back.count()) await back.click();
  await wait(500);
  return /victoire|gagn/i.test(won);
}

const WALKABLE = new Set(await page.evaluate(async () => { const { TILES } = await import("/src/core/world.ts"); return Object.entries(TILES).filter(([, t]) => t.walkable).map(([k]) => k); }));

/** Cross-map BFS: shortest key list from the current spot to a tile satisfying goal(map,x,y). */
function route(from, flags, goal) {
  const key = (m, x, y) => `${m}|${x},${y}`;
  const q = [from]; const prev = new Map([[key(from.map, from.x, from.y), null]]);
  const npcAt = (m, x, y) => maps[m].npcs.some((n) => n.x === x && n.y === y && (!n.when || flags[n.when]) && (!n.unless || !flags[n.unless]));
  while (q.length) {
    const c = q.shift();
    if (goal(c.map, c.x, c.y)) { const ks = []; let k = key(c.map, c.x, c.y); while (prev.get(k)) { ks.push(prev.get(k).d); k = prev.get(k).from; } return ks.reverse(); }
    const m = maps[c.map];
    for (const [d, [dx, dy]] of Object.entries(DIRS)) {
      const nx = c.x + dx, ny = c.y + dy; const row = m.rows[ny];
      if (!row || row[nx] === undefined || !WALKABLE.has(row[nx]) || npcAt(c.map, nx, ny)) continue;
      const warp = m.warps.find((w) => w.x === nx && w.y === ny);
      if (warp?.needs && !flags[warp.needs]) continue;
      const n = warp ? { map: warp.to, x: warp.tx, y: warp.ty } : { map: c.map, x: nx, y: ny };
      const k = key(n.map, n.x, n.y); if (prev.has(k)) continue;
      prev.set(k, { from: key(c.map, c.x, c.y), d }); q.push(n);
    }
  }
  return null;
}

async function walk(dirs) {
  for (const d of dirs) {
    await page.keyboard.down(DIRS[d][2]); await wait(40); await page.keyboard.up(DIRS[d][2]);
    await wait(190);
    if (await inDuel() || await dialogOpen()) return "interrupted";
  }
  return "ok";
}

/** Walks next to the NPC, faces it and presses action. */
async function goTalk(npc, mapId) {
  const w = await world();
  const p = route({ ...w.s }, w.flags, (m, x, y) => m === mapId && Math.abs(x - npc.x) + Math.abs(y - npc.y) === 1);
  if (!p) return "no path";
  if ((await walk(p)) === "interrupted") return "interrupted";
  const w2 = await world();
  if (w2.s.map !== mapId) return "wrong map";
  const dx = npc.x - w2.s.x, dy = npc.y - w2.s.y;
  const face = dx === 1 ? "right" : dx === -1 ? "left" : dy === 1 ? "down" : "up";
  if (w2.s.dir !== face) { await page.keyboard.press(DIRS[face][2]); await wait(200); }
  await page.keyboard.press("Enter"); await wait(250);
  return "ok";
}

async function settle() {
  // finish whatever is on screen: duel, dialog, overlay
  for (let i = 0; i < 20; i++) {
    if (await inDuel()) { await playDuel("auto"); continue; }
    if (await dialogOpen()) { await clearDialog(); continue; }
    if (await page.locator(".overlay").count()) { await shot("overlay"); await page.keyboard.press("Escape"); await wait(300); if (await page.locator(".overlay").count()) await page.locator(".overlay [data-act]").first().click().catch(() => {}); continue; }
    break;
  }
}

const done = new Map(); // npc key -> visits
const T0 = Date.now();
const visited = new Set();
for (let step = 0; step < 150 && Date.now() - T0 < 9 * 60000; step++) {
  await settle();
  const w = await world();
  visited.add(w.s.map);
  // candidates: present NPCs not yet handled (script NPCs may be revisited when the flags changed)
  const flagSig = Object.keys(w.flags).filter((k) => w.flags[k]).length;
  const cands = [];
  for (const [mid, m] of Object.entries(maps)) for (const n of m.npcs) {
    if ((n.when && !w.flags[n.when]) || (n.unless && w.flags[n.unless])) continue;
    if (n.kind === "trainer" && w.defeated.includes(n.id)) continue;
    const k = `${mid}:${n.id}`; const seen = done.get(k);
    if (seen && !(n.kind === "script" && seen.sig !== flagSig && seen.n < 4)) continue;
    const p = route({ ...w.s }, w.flags, (mm, x, y) => mm === mid && Math.abs(x - n.x) + Math.abs(y - n.y) === 1);
    if (p) cands.push({ mid, n, k, len: p.length });
  }
  if (!cands.length) { say("Plus rien d'accessible."); break; }
  cands.sort((a, b) => a.len - b.len);
  const c = cands[0];
  const r = await goTalk(c.n, c.mid);
  const prevSeen = done.get(c.k);
  if (r === "interrupted") { say(`(interrompu en route vers ${c.k})`); continue; }
  done.set(c.k, { sig: flagSig, n: (prevSeen?.n ?? 0) + 1 });
  say(`${c.mid} · ${c.n.kind} ${c.n.id}: ${r}`);
  if (r === "ok") {
    const duel = await clearDialog();
    if (duel) { const won = await playDuel(c.n.id); if (!won) say("   (perdu)"); }
    else if (await page.locator(".overlay").count()) await shot(`npc-${c.n.id}`);
  }
}
const wf = await world();
say(`Fin: ${wf.s.map} (${wf.s.x},${wf.s.y}), ${wf.money} H#, cartes: ${await page.evaluate(() => JSON.parse(localStorage.getItem("himiko.inventory.v1") ?? "[]").length)}; cartes maps visitées: ${[...visited].join(", ")}`);
say("flags: " + Object.keys(wf.flags).filter((k) => wf.flags[k]).join(", "));
await shot("end");
const NL = String.fromCharCode(10);
say(problems.length ? NL + "PROBLEMES:" + NL + [...new Set(problems)].join(NL) : NL + "Aucune erreur de console.");
fs.writeFileSync(`${out}/log.txt`, log.join(NL) + NL + problems.join(NL));
await browser.close();
