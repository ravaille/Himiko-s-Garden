// Screenshot of one hairstyle sheet in the cute style. Usage: node scripts/art-one.mjs <hairIndex>
import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
const page = await browser.newPage({ viewport: { width: 1700, height: 1000 } });
await page.goto("http://127.0.0.1:5173/#art");
await page.waitForTimeout(800);
await page.selectOption('[data-ctl="show"]', "cute");
await page.selectOption('[data-ctl="hair"]', process.argv[2] ?? "9");
await page.waitForTimeout(300);
await page.locator("section.artbox").screenshot({ path: "scripts/shots/art-one.png" });
await browser.close();
