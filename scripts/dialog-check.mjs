// Screenshots of the speech bubbles and the living text. Needs `npm run dev`.
import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
const wait = (ms) => page.waitForTimeout(ms);
await page.goto("http://127.0.0.1:5173/#act1"); await wait(900);
const maps = await page.evaluate(() => JSON.parse(JSON.stringify(window.__himiko.MAPS)));
const WALK = new Set(await page.evaluate(async () => { const { TILES } = await import("/src/core/world.ts"); return Object.entries(TILES).filter(([, t]) => t.walkable).map(([k]) => k); }));
async function beside(mapId, npcId) {
  const m = maps[mapId]; const npc = m.npcs.find((x) => x.id === npcId);
  const d = [[0, 1, "up"], [0, -1, "down"], [-1, 0, "right"], [1, 0, "left"]].find(([dx, dy]) => WALK.has(m.rows[npc.y + dy]?.[npc.x + dx]) && !m.npcs.some((o) => o.x === npc.x + dx && o.y === npc.y + dy));
  await page.evaluate((s) => { localStorage.setItem("himiko.world.v1", JSON.stringify(s)); localStorage.setItem("himiko.intro.v1", "1"); }, { map: mapId, x: npc.x + d[0], y: npc.y + d[1], dir: d[2], defeated: [] });
  await page.goto("about:blank"); await page.goto("http://127.0.0.1:5173/"); await wait(700);
  await page.locator('[data-act="title-continue"]').click(); await wait(900);
}
await beside("downtown", "downtown-talk");
await page.keyboard.press("Enter"); await wait(700);
await page.screenshot({ path: "scripts/shots/bubble-typing.png" });
await wait(5000);
await page.screenshot({ path: "scripts/shots/bubble-done.png" });
await beside("home", "mom");
await page.keyboard.press("Enter"); await wait(3500);
await page.screenshot({ path: "scripts/shots/bubble-mom.png" });
// tones, in a test box
await page.evaluate(async () => {
  const { typeInto, voiceOf } = await import("/src/ui/dialogfx.ts");
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;left:20px;top:20px;z-index:99;width:900px;background:#000;padding:14px;font:700 1.4rem 'Courier New',monospace;letter-spacing:.05em;color:#fff;display:grid;gap:10px";
  const lines = [
    ["<angry>Well, excuse me! How rude! No, I will NOT shut up until you {y|show me your ID}!", "angry"],
    ["<cheer>{o|I} {g|remember} {y|you}! You're that cosplayer! Couldn't find it! {c|Uguu...}", "cheer"],
    ["<calm>O-oh... How {r|disappointing.} I love card games for children. {!|Passion} of mine!", "calm"],
    ["<nervous>Je... je ne sais pas, vraiment ! Ça fait 50 H€ ?", "nervous"],
    ["<solemn>Le monde est plus vaste que tu ne le crois.", "solemn"],
  ];
  document.body.appendChild(box);
  for (const [t] of lines) { const p = document.createElement("div"); box.appendChild(p); typeInto(p, t, voiceOf("x")); }
});
await wait(900); await page.screenshot({ path: "scripts/shots/tones-mid.png" });
await wait(5000); await page.screenshot({ path: "scripts/shots/tones-end.png" });
console.log(errors.length ? errors.join("\n") : "no errors");
await browser.close();
