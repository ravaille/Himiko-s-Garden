// Screenshot of the legend scene (Himiko vs the Demon) of the intro. Needs `npm run dev`.
import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = []; page.on("pageerror", (e) => errors.push(e.message));
const wait = (ms) => page.waitForTimeout(ms);
await page.goto("http://127.0.0.1:5173/"); await wait(800);
await page.locator('[data-act="title-new"]').click(); await wait(600);
const ok = page.locator('button:has-text("Oui"), button:has-text("Nouvelle"), button:has-text("Confirmer")');
if (await ok.count()) await ok.first().click().catch(() => {});
await wait(2500);
await page.locator(".cine canvas").screenshot({ path: "scripts/shots/legend.png" });
console.log(errors.join("\n") || "no errors");
await browser.close();
