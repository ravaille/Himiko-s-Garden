// Screenshot of the arena scene of the intro (3rd beat). Needs `npm run dev`.
import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
const errors = []; page.on("pageerror", (e) => errors.push(e.message));
const wait = (ms) => page.waitForTimeout(ms);
await page.goto("http://127.0.0.1:5173/"); await wait(800);
await page.locator('[data-act="title-new"]').click(); await wait(600);
const ok = page.locator('button:has-text("Oui"), button:has-text("Nouvelle"), button:has-text("Confirmer")');
if (await ok.count()) await ok.first().click().catch(() => {});
await wait(1500);
for (let i = 0; i < Number(process.argv[2] ?? 4); i++) { await page.keyboard.press("Enter"); await wait(150); await page.keyboard.press("Enter"); await wait(300); }
await wait(2500);
await page.addStyleTag({ content: ".cine-text{display:none!important}" });
for (let k = 0; k < 3; k++) { await page.locator(".cine canvas").screenshot({ path: `scripts/shots/arena${k}.png` }); await wait(1000); }
console.log(errors.join("\n") || "no errors");
await browser.close();
