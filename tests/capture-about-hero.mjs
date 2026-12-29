// Usage: node tests/capture-about-hero.mjs [baseURL] [outDir]
import fs from "node:fs";
import { chromium } from "@playwright/test";

const base = process.argv[2] || "http://localhost:3000";
const out = process.argv[3] || "docs/about-hero";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const open = async (l, width, height, reducedMotion = "no-preference") => {
  const page = await browser.newPage({ baseURL: base, viewport: { width, height }, reducedMotion });
  page.on("pageerror", e => console.log(l, width, e.message));
  await page.goto(l === "en" ? "/" : `/${l}/`);
  await page.evaluate(() => document.fonts.ready);
  return page;
};
const settle = async (page, y) => {
  await page.evaluate(y => scrollTo(0, y), y);
  await page.waitForTimeout(500);
};

for (const [l, width] of [["en", 1440], ["en", 390], ["ar", 1440], ["fr", 1280], ["es", 800]]) {
  const page = await open(l, width, 900, "reduce");
  const about = page.locator(".about-section");
  await about.evaluate(async el => { for (const i of el.querySelectorAll("img")) { i.loading = "eager"; await i.decode(); } });
  await about.screenshot({ path: `${out}/about-${l}-${width}.jpg`, quality: 82, style: ".site-header{visibility:hidden}" });
  await page.close();
}

for (const [width, height, stops] of [[1440, 900, [0, 240, 540, 900]], [390, 844, [0, 260]]]) {
  const page = await open("en", width, height);
  await page.locator(".home-hero-track[data-expand]").waitFor();
  await page.waitForTimeout(1400);
  for (const y of stops) {
    await settle(page, y);
    await page.screenshot({ path: `${out}/hero-${width}-${y}.jpg`, quality: 80 });
  }
  await settle(page, 1600);
  await page.screenshot({ path: `${out}/header-${width}.jpg`, quality: 88, clip: { x: 0, y: 0, width, height: 110 } });
  if (width > 1000) {
    await settle(page, 0);
    const cta = page.locator(".home-hero .action");
    const b = await cta.boundingBox();
    await cta.hover();
    for (const [i, t] of [0, 150, 230, 330, 560].entries()) {
      await cta.locator("svg").evaluate((svg, t) => { const [a] = svg.getAnimations(); a.pause(); a.currentTime = t; }, t);
      await page.screenshot({ path: `${out}/arrow-${i}.jpg`, quality: 90, clip: { x: b.x + b.width - 80, y: b.y - 8, width: 88, height: b.height + 16 } });
    }
  }
  await page.close();
}
await browser.close();
