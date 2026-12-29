// Usage: node tests/capture-form-footer.mjs [baseURL] [outDir]
import fs from "node:fs";
import { chromium } from "@playwright/test";

const base = process.argv[2] || "http://localhost:3000";
const out = process.argv[3] || "docs/form-footer";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const contact = { role: "applicant", name: "Salma Demo", email: "salma@example.com", phone: "+1 202 555 0143" };
const visa = { category: "visa", purpose: "7", destination: "spain", visa: "no", profile: "student", stage: "admitted" };

for (const [l, width] of [["en", 1440], ["en", 390], ["ar", 1440], ["fr", 1024]]) {
  const pre = l === "en" ? "" : `/${l}`;
  const page = await browser.newPage({ baseURL: base, viewport: { width, height: 900 }, reducedMotion: "reduce" });
  page.on("pageerror", e => console.log(l, width, e.message));
  const shot = async (name, target) => {
    const keep = l === "en" && width === 1440 ? name !== "profile" : ["footer", "project", "review"].includes(name);
    if (!keep) return;
    await page.evaluate(async () => { await document.fonts.ready; scrollTo(0, 0); });
    await page.mouse.move(0, 0);
    await page.waitForTimeout(200);
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (extra > 0) console.log(name, l, width, "overflow", extra);
    const path = `${out}/${name}-${l}-${width}.jpg`;
    if (target) await page.locator(target).screenshot({ path, quality: 82, style: ".site-header{visibility:hidden}" });
    else await page.screenshot({ path, quality: 82, fullPage: true });
  };
  await page.goto(`${pre}/`);
  await shot("footer", "footer");
  await page.goto(`${pre}/consultation/`);
  await page.locator("[name=name]").waitFor();
  await shot("footer-compact", "footer");
  const steps = [[0, { role: "applicant" }, "contact"], [1, { ...contact, category: "residency", purpose: "10", goal: "work" }, "project"],
    [2, { ...contact, ...visa }, "profile"], [3, { ...contact, ...visa }, "review"]];
  for (const [step, fields, name] of steps) {
    await page.evaluate(([step, fields]) => sessionStorage.setItem("bidayate-draft", JSON.stringify({ id: crypto.randomUUID(), step, fields })), [step, { language: l, ...fields }]);
    await page.reload();
    await page.locator("#step-title").waitFor();
    await shot(name);
  }
  await page.evaluate(() => sessionStorage.setItem("bidayate-receipt", "7"));
  await page.goto(`${pre}/consultation/confirmation/`);
  await page.locator("[data-success]").waitFor();
  await shot("receipt");
  if (l === "en" && width === 1440) {
    await page.goto("/admin/login/");
    await page.locator('[data-field="account"]').click();
    await page.locator('[data-option="office"]').click();
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.locator("tbody").waitFor();
    await page.goto("/admin/submissions/sample-1/");
    await page.locator(".summary").first().waitFor();
    await shot("staff-summary");
  }
  await page.close();
}
await browser.close();
