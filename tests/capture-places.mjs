// Usage: node tests/capture-places.mjs [baseURL] [outDir]
import fs from "node:fs";
import { chromium } from "@playwright/test";

const base = process.argv[2] || "http://localhost:3000";
const out = process.argv[3] || "docs/places-header";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const [l, width] of [["en", 1440], ["en", 390], ["ar", 1440], ["fr", 1024], ["es", 800]]) {
  const page = await browser.newPage({ baseURL: base, viewport: { width, height: 900 }, reducedMotion: "reduce" });
  page.on("pageerror", e => console.log(l, width, e.message));
  await page.goto(l === "en" ? "/" : `/${l}/`);
  const places = page.locator(".destinations");
  await places.evaluate(async el => { for (const i of el.querySelectorAll("img")) { i.loading = "eager"; await i.decode(); } });
  await places.screenshot({ path: `${out}/places-${l}-${width}.jpg`, quality: 82, style: ".site-header{visibility:hidden}" });
  if (l === "en") {
    await page.evaluate(() => scrollTo(0, 300));
    await page.locator(".site-header[data-scrolled]").waitFor();
    await page.screenshot({ path: `${out}/header-${width}.jpg`, quality: 85, clip: { x: 0, y: 0, width, height: 180 } });
    if (width > 1280) {
      await page.locator('.mast [data-nav="2"]').click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${out}/header-menu-${width}.jpg`, quality: 80 });
    }
  }
  await page.close();
}
await browser.close();
