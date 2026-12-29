import { chromium } from "@playwright/test";
import fs from "node:fs";

const base = process.env.BASE_URL ?? "http://localhost:3000";
fs.mkdirSync("docs/home-sections", { recursive: true });
const browser = await chromium.launch();
const runs = [["", 1440, 900], ["", 390, 844], ["/ar", 1440, 900], ["/ar", 390, 844], ["/fr", 1024, 768]];
for (const [pre, width, height] of runs) {
  const page = await browser.newPage({ baseURL: base, viewport: { width, height }, reducedMotion: "reduce" });
  await page.goto(`${pre}/`);
  await page.addStyleTag({ content: ".site-header, nextjs-portal { visibility: hidden !important; }" });
  for (const name of ["blog-preview", "faq-section"]) {
    const section = page.locator(`.${name}`);
    await section.scrollIntoViewIfNeeded();
    await section.locator("img").evaluateAll(all => Promise.all(all.map(img => { img.loading = "eager"; return img.decode(); })));
    const box = await section.evaluate(el => { const r = el.getBoundingClientRect(); return { y: r.top + scrollY, h: r.height }; });
    await page.screenshot({ path: `docs/home-sections/${name}-${pre.slice(1) || "en"}-${width}.jpg`, quality: 82, fullPage: true, clip: { x: 0, y: box.y - 32, width, height: box.h + 64 } });
  }
  await page.close();
}
await browser.close();
