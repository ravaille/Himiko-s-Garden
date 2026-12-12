// Checks thought clouds, a choice with its bubble, and mixed tones. Needs `npm run dev`.
import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
const wait = (ms) => page.waitForTimeout(ms);
await page.goto("http://127.0.0.1:5173/#act1"); await wait(900);
// Olga's house at the start of her quest is a long scene: use the choice offer ("Oui/Non") by calling her inside
await page.evaluate(() => { const f = window.__himiko.story.flags; f.olgaMet = true; f.olgaDone = false; f.olgaGone = false; localStorage.setItem("himiko.world.v1", JSON.stringify({ map: "olga", x: 4, y: 4, dir: "up", defeated: [] })); localStorage.setItem("himiko.intro.v1", "1"); });
await page.goto("about:blank"); await page.goto("http://127.0.0.1:5173/"); await wait(700);
await page.locator('[data-act="title-continue"]').click(); await wait(900);
await page.keyboard.press("Enter"); await wait(2500);
await page.screenshot({ path: "scripts/shots/olga-1.png" });
for (let i = 0; i < 40; i++) { if (await page.locator(".dlg [data-opt]").count()) break; await page.keyboard.press("Enter"); await wait(350); }
await wait(400); await page.screenshot({ path: "scripts/shots/olga-choice.png" });
// mixed tones + thought (test box with the same CSS)
await page.evaluate(async () => {
  const { typeInto, voiceOf } = await import("/src/ui/dialogfx.ts");
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;left:20px;top:20px;z-index:99;width:900px;background:#000;padding:14px;font:700 1.4rem 'Courier New',monospace;letter-spacing:.05em;color:#fff;display:grid;gap:10px";
  document.body.appendChild(box);
  const p = document.createElement("div"); box.appendChild(p);
  typeInto(p, "<calm>Bonjour, jeune homme. Entre donc. <angry>Non, pas avec les chaussures sales ! <cheer>Ah, je plaisante, hehehe !</> {y|Viens}.", voiceOf("Olga"));
});
await wait(6500); await page.screenshot({ path: "scripts/shots/mixed.png", clip: { x: 0, y: 0, width: 960, height: 120 } });
console.log(errors.length ? errors.join("\n") : "no errors");
await browser.close();
