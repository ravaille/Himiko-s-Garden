// Screenshots of the duel screen (wide layout, big card preview, tooltips). Needs `npm run dev`.
import { chromium } from "playwright-core";
const w = Number(process.argv[2] ?? 1280), h = Number(process.argv[3] ?? 800);
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
const page = await browser.newPage({ viewport: { width: w, height: h } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://127.0.0.1:5173/#act1"); await page.waitForTimeout(900);
await page.keyboard.press("Escape"); await page.waitForTimeout(300);
await page.locator('[data-act="menu-duel"]').click(); await page.waitForTimeout(900);
const out = (n) => `scripts/shots/duel-${w}x${h}-${n}.png`;
await page.screenshot({ path: out("start") });
// sacrifice phase: select a card, hover it
const hand = page.locator(".handcard[data-hand]");
await hand.nth(2).click(); await page.waitForTimeout(300);
await page.screenshot({ path: out("selected") });
await page.locator('[data-act="offer"]').click(); await page.waitForTimeout(400);
await hand.nth(1).hover(); await page.waitForTimeout(300);
await page.screenshot({ path: out("hover-hand") });
await page.locator(".king span").first().hover(); await page.waitForTimeout(300);
await page.screenshot({ path: out("tip") });
console.log(errors.length ? errors.join("\n") : "no errors");
await browser.close();
