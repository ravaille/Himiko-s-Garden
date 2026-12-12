// Browser check of packs/shop/collection screens: teleports next to the vending machine and a shop, buys, reveals, opens the collection. Needs `npm run dev`.
import { chromium } from "playwright-core";
import fs from "node:fs";
const out = "scripts/shots/shop"; fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const problems = [];
page.on("console", (m) => { if (m.type() === "error") problems.push(`[console] ${m.text()}`); });
page.on("pageerror", (e) => problems.push(`[pageerror] ${e.message}`));
const wait = (ms) => page.waitForTimeout(ms);
let n = 0; const shot = (name) => page.screenshot({ path: `${out}/${String(++n).padStart(2, "0")}-${name}.png` });
await page.goto("http://127.0.0.1:5173/#act1"); await wait(1000);
const maps = await page.evaluate(() => JSON.parse(JSON.stringify(window.__himiko.MAPS)));
const WALK = new Set(await page.evaluate(async () => { const { TILES } = await import("/src/core/world.ts"); return Object.entries(TILES).filter(([, t]) => t.walkable).map(([k]) => k); }));
async function teleportBeside(mapId, npcId) {
  const m = maps[mapId]; const npc = m.npcs.find((x) => x.id === npcId);
  const sides = [[0, 1, "up"], [0, -1, "down"], [-1, 0, "right"], [1, 0, "left"]];
  const d = sides.find(([dx, dy]) => WALK.has(m.rows[npc.y + dy]?.[npc.x + dx]) && !m.npcs.some((o) => o.x === npc.x + dx && o.y === npc.y + dy));
  if (!d) throw new Error("no free tile next to " + npcId);
  const st = { map: mapId, x: npc.x + d[0], y: npc.y + d[1], dir: d[2], defeated: [] };
  await page.evaluate((s) => { localStorage.setItem("himiko.world.v1", JSON.stringify(s)); localStorage.setItem("himiko.intro.v1", "1"); }, st);
  await page.goto("about:blank"); await page.goto("http://127.0.0.1:5173/"); await wait(800); await page.locator('[data-act="title-continue"]').click(); await wait(1000);
}
const report = [];
const ok = (c, m) => { report.push(`${c ? "OK  " : "FAIL"} ${m}`); console.log(report.at(-1)); };
const text = () => page.evaluate(() => document.body.innerText);

// --- vending machine in the hamlet
await teleportBeside("hamlet", "vending");
await shot("world-by-machine");
await page.keyboard.press("Enter"); await wait(400);
for (let i = 0; i < 6 && !(await page.locator(".packs-row").count()); i++) { await page.keyboard.press("Enter"); await wait(250); }
ok(await page.locator(".packs-row").count() > 0, "machine screen opens");
await shot("machine");
const money0 = await page.evaluate(() => window.__himiko.story.money);
const pack = page.locator(".pack:not(.locked)").first();
ok((await page.locator(".pack:not(.locked)").count()) === 3, "3 open sets, " + (await page.locator(".pack.locked").count()) + " locked");
await pack.click(); await wait(600);
await shot("after-click-pack");
// reveal: 5 backs
const backs = await page.locator("[data-flip]").count();
ok(backs === 5, `reveal shows ${backs} card backs`);
await page.locator("[data-flip]").first().click(); await wait(700);
await shot("reveal-1");
await page.locator("[data-flip]").first().click(); await wait(500);
await page.locator('[data-act="flip-all"]').click(); await wait(1500); await shot("reveal-all");
ok((await page.locator(".rv-front").count()) === 5, "5 cards revealed");
const money1 = await page.evaluate(() => window.__himiko.story.money);
ok(money0 - money1 === 100, `pack price charged (${money0} -> ${money1})`);
console.log((await text()).slice(0, 400).replace(/\n+/g, " | "));
await page.keyboard.press("Escape"); await wait(400); await shot("after-machine");

// --- turbo reveal: cards already turned must not replay their animation
await page.keyboard.press("Enter"); await wait(300);
for (let i = 0; i < 6 && !(await page.locator(".packs-row").count()); i++) { await page.keyboard.press("Enter"); await wait(250); }
if (await page.locator(".packs-row").count()) {
  await page.locator('[data-auto="1"]').check();
  await page.locator(".pack:not(.locked)").first().click();
  await wait(2200);
  const fronts = await page.locator(".rv-front").count(), settled = await page.locator(".rv-front.settled").count();
  ok(fronts === 5 && settled >= 4, `turbo: ${fronts} cards, ${settled} settled (no replay)`);
  await shot("turbo-end");
  await page.locator('[data-auto="1"]').uncheck();
  await page.keyboard.press("Escape"); await wait(300);
} else ok(false, "machine did not reopen for the turbo test");

// --- shop in the thermal city
await teleportBeside("thermal", "shop-thermal");
await page.keyboard.press("Enter"); await wait(300);
for (let i = 0; i < 6 && !(await page.locator(".shop-grid").count()); i++) { await page.keyboard.press("Enter"); await wait(250); }
ok(await page.locator(".shop-grid").count() > 0, "shop screen opens");
await shot("shop");
const cards = await page.locator(".shop-grid .handcard, .shop-grid .card").count();
ok(cards > 0, `shop shows ${cards} cards`);
await page.keyboard.press("Escape"); await wait(300);

// --- collection screen
await page.keyboard.press("Escape"); await wait(400); await shot("phone");
await page.locator('[data-act="menu-deck"]').click().catch(() => {}); await wait(800);
await shot("collection");
ok(await page.locator(".settabs, .set-tab, [data-set]").count() > 0, "collection set tabs present");
console.log(problems.length ? "\nPROBLEMS:\n" + [...new Set(problems)].join("\n") : "\nno console errors");
fs.writeFileSync(`${out}/report.txt`, report.join("\n") + "\n" + problems.join("\n"));
await browser.close();
