// Screenshots of the intro cinematic with the living text. Needs `npm run dev`.
import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
const wait = (ms) => page.waitForTimeout(ms);
await page.goto("http://127.0.0.1:5173/"); await wait(800);
await page.locator('[data-act="title-new"]').click(); await wait(600);
const ok = page.locator('button:has-text("Oui"), button:has-text("Nouvelle"), button:has-text("Confirmer")');
if (await ok.count()) await ok.first().click().catch(() => {});
await wait(1500);
await page.screenshot({ path: "scripts/shots/intro-1.png" });
// advance to the commentator line
for (let i = 0; i < 6; i++) { await page.keyboard.press("Enter"); await wait(150); await page.keyboard.press("Enter"); await wait(500); if ((await page.locator(".cine-text b").textContent()) === "COMMENTATEUR 1") break; }
await wait(1800); await page.screenshot({ path: "scripts/shots/intro-commentator.png", clip: { x: 160, y: 440, width: 960, height: 110 } });
for (let k = 0; k < 2; k++) { await page.keyboard.press("Enter"); await wait(200); await page.keyboard.press("Enter"); await wait(300); }
await wait(2600); await page.screenshot({ path: "scripts/shots/intro-commentator-end.png", clip: { x: 160, y: 440, width: 960, height: 110 } });
console.log(errors.join("\n") || "no errors");
await browser.close();
