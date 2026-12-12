// Screenshots of the art viewer (#art) to check it by eye. Needs `npm run dev`. Usage: node scripts/art-check.mjs [who] [zoom]
import { chromium } from "playwright-core";
import fs from "node:fs";
fs.mkdirSync("scripts/shots", { recursive: true });
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
const page = await browser.newPage({ viewport: { width: 1700, height: 1000 } });
const errs = [];
page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
page.on("pageerror", (e) => errs.push(e.message));
await page.goto("http://127.0.0.1:5173/#art");
await page.waitForTimeout(1200);
const who = process.argv[2];
if (who) { await page.selectOption('[data-ctl="who"]', who); await page.waitForTimeout(300); }
await page.screenshot({ path: "scripts/shots/art-1.png" });
await page.locator("section.artbox").nth(1).screenshot({ path: "scripts/shots/art-cute.png" });
await page.locator("section.artbox").nth(0).screenshot({ path: "scripts/shots/art-classic.png" });
console.log(errs.length ? errs.join("\n") : "no errors");
await browser.close();
