// Plays the start of the game like a new player and screenshots the acted scenes (no narrator). Needs `npm run dev`.
import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
const wait = (ms) => page.waitForTimeout(ms);
await page.goto("http://127.0.0.1:5173/"); await wait(800);
await page.locator('[data-act="title-new"]').click(); await wait(600);
const ok = page.locator('button:has-text("Oui"), button:has-text("Confirmer")'); if (await ok.count()) await ok.first().click().catch(() => {});
await wait(1200);
// intro: skip with Enter presses until the name screen, noting the music state
for (let i = 0; i < 40 && !(await page.locator("#name, input").count()); i++) { await page.keyboard.press("Enter"); await wait(450); }
await page.screenshot({ path: "scripts/shots/new-1-name.png" });
console.log(errors.join("\n") || "no errors so far");
await browser.close();
