// Plays the intro up to Mum's first line: the creator opens over the cinematic, then the created player appears on the sofa,
// and the story starts when the cinematic ends. Needs `npm run dev`.
import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const wait = (ms) => page.waitForTimeout(ms);
await page.goto("http://127.0.0.1:5173/");
await wait(800);
await page.locator('[data-act="title-new"]').click();
await wait(600);
const ok = page.locator('button:has-text("Oui"), button:has-text("Nouvelle"), button:has-text("Confirmer")');
if (await ok.count()) await ok.first().click().catch(() => {});
await wait(1200);
for (let i = 0; i < 40; i++) {
  if (await page.locator(".cine-creator:not(.hidden)").count()) break;
  await page.keyboard.press("Enter");
  await wait(1100);
}
await wait(900);
console.log("creator open:", await page.locator(".cine-creator:not(.hidden)").count());
await page.screenshot({ path: "scripts/shots/room-creator.png" });
await page.locator('[data-look="hair"][data-d="1"]').click();
await page.locator('[data-look="hairColor"]').nth(6).click();
await page.fill("#namein", "Test");
await page.locator('[data-act="name-ok"]').click();
await wait(800);
await page.screenshot({ path: "scripts/shots/room-player.png" });
for (let i = 0; i < 12; i++) {
  if (await page.locator(".cine-choice button").count()) break;
  await page.keyboard.press("Enter");
  await wait(150);
  await page.keyboard.press("Enter");
  await wait(300);
}
await wait(1500);
await page.screenshot({ path: "scripts/shots/room-end.png" });
await page.locator(".cine-choice button").first().click();
await wait(3000);
await page.screenshot({ path: "scripts/shots/room-world.png" });
console.log("after Ok:", (await page.locator("body").innerText()).split("\n").join(" | ").slice(0, 120));
console.log(errors.join("\n") || "no errors");
await browser.close();
