// Run with `node tests/capture-controls.mjs after` against `npm run dev`.
// Uses fictional demo data and submits no consultation.
import { chromium } from "@playwright/test";
import fs from "node:fs";

const root = `docs/controls/${process.argv[2] ?? "after"}`;
fs.mkdirSync(root, { recursive: true });
const browser = await chromium.launch();
const errors = [];

async function open(width, height) {
  const mobile = width < 768;
  const page = await browser.newPage({ baseURL: "http://localhost:3000", viewport: { width, height }, hasTouch: mobile, isMobile: mobile, reducedMotion: "reduce" });
  page.setDefaultTimeout(10000);
  page.on("pageerror", e => errors.push(e.message));
  await page.addInitScript(() => addEventListener("DOMContentLoaded", () => {
    const style = document.createElement("style");
    style.textContent = "nextjs-portal{display:none!important}";
    document.head.append(style);
  }));
  return page;
}
const visit = async (page, path) => { await page.goto(path, { waitUntil: "networkidle" }); await page.evaluate(() => document.fonts.ready); };
const shot = async (target, name, options = {}) => {
  await new Promise(r => setTimeout(r, 250));
  const element = typeof target.page === "function";
  await target.screenshot({ path: `${root}/${name}.jpg`, quality: 82, caret: "initial", ...(element ? { style: ".site-header{visibility:hidden}" } : {}), ...options });
};
const field = (page, name) => page.locator(`select[name="${name}"]:not([aria-hidden]), [data-field="${name}"]`);
async function expand(page, name) {
  const control = field(page, name);
  if (await control.evaluate(el => el.tagName === "SELECT")) return false;
  await control.click();
  await page.locator("[data-option]").first().waitFor();
  return true;
}
async function pick(page, name, value) {
  const tile = page.locator(`[role=radio][data-field="${name}"][value="${value}"]`);
  if (await tile.count()) return tile.check();
  if (await expand(page, name)) await page.locator(`[data-option="${value}"]`).click();
  else await field(page, name).selectOption(value);
  await page.locator("[data-option]").first().waitFor({ state: "hidden" });
}
const radio = (page, value) => page.locator(`[value="${value}"]:is([type=radio], [role=radio])`).first();
const next = page => page.locator('main form button[type="submit"]').click();

async function desktop() {
  const page = await open(1440, 900);
  await visit(page, "/");
  await shot(page, "home");
  await page.locator(".home-hero .action").hover();
  const cta = await page.locator(".home-hero .action").boundingBox();
  await shot(page, "cta-hover", { clip: { x: 520, y: cta.y - 32, width: 400, height: 120 } });
  await page.evaluate(() => scrollTo(0, 500));
  await shot(page, "header-scrolled", { clip: { x: 0, y: 0, width: 1440, height: 240 } });
  await page.evaluate(() => scrollTo(0, 0));
  await page.locator(".mast .language").click();
  await shot(page, "language-desktop", { clip: { x: 840, y: 0, width: 600, height: 360 } });
  await page.keyboard.press("Escape");
  await page.locator(".mast .primary").hover();
  await shot(page, "button-hover", { clip: { x: 840, y: 0, width: 600, height: 100 } });

  await visit(page, "/services/family-reunification/");
  await shot(page.locator(".decision"), "radio-service");
  await visit(page, "/checklists/family-reunification/");
  await page.locator('.tasks :is([type=checkbox]:not([aria-hidden]), [role=checkbox])').first().click();
  await shot(page.locator(".tasks"), "checklist");
  await visit(page, "/blog/");
  await page.locator("[name=q]").fill("family");
  await expand(page, "topic");
  await shot(page, "filters");

  await visit(page, "/consultation/");
  const form = page.locator("main form");
  await next(page);
  await shot(form, "form-errors");
  for (const [k, v] of Object.entries({ name: "Salma Demo", email: "salma@example.com", phone: "+1 202 555 0143" })) await page.locator(`[name="${k}"]`).fill(v);
  await radio(page, "helper").click();
  await shot(form, "radio-cards");
  await expand(page, "language");
  await shot(page, "select-open");
  await page.locator('[data-option="fr"]').click();
  await next(page);
  await pick(page, "category", "visa");
  await pick(page, "purpose", "6");
  await page.locator("[name=destination]").fill("ca");
  await shot(page, "country-open");
  await page.keyboard.press("Enter");
  await pick(page, "visa", "no");
  await next(page);
  await pick(page, "profile", "employee");
  await pick(page, "stage", "partner");
  await next(page);
  await next(page);
  await page.locator('main form :is([type=checkbox]:not([aria-hidden]), [role=checkbox])').last().click();
  await shot(form, "consent");
  await page.close();
}

async function mobile() {
  const page = await open(390, 844);
  await visit(page, "/");
  await shot(page, "home-mobile");
  await page.evaluate(() => scrollTo(0, 400));
  await shot(page, "header-scrolled-mobile", { clip: { x: 0, y: 0, width: 390, height: 200 } });
  await page.evaluate(() => scrollTo(0, 0));
  await page.locator(".mobile-menu").tap();
  await page.locator(".drawer .language").tap();
  await shot(page, "language-mobile");
  await page.locator('.drawer [data-locale="ar"]').tap();
  await page.waitForURL("**/ar/");
  await page.locator(".mast .language").tap();
  await shot(page, "language-arabic-mobile");
  await visit(page, "/ar/consultation/");
  await radio(page, "helper").tap();
  await shot(page, "form-arabic-mobile");
  await expand(page, "language");
  await shot(page, "select-arabic-mobile");
  await page.close();
}

async function staff() {
  const page = await open(1440, 900);
  await visit(page, "/admin/login/");
  await expand(page, "account");
  await shot(page, "staff-login");
  await page.keyboard.press("Escape");
  await pick(page, "account", "office");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.locator("tbody").waitFor();
  await expand(page, "purpose");
  await shot(page, "staff-inbox");
  await page.keyboard.press("Escape");
  const date = page.locator('[data-field="date"]');
  if (await date.count()) { await date.click(); await shot(page, "staff-date"); await page.keyboard.press("Escape"); }
  await visit(page, "/admin/blog/new/");
  await shot(page, "staff-editor");
  await visit(page, "/admin/admins/");
  await shot(page, "staff-admins");
  await page.locator("main header button").last().click();
  await expand(page, "role");
  await shot(page, "staff-dialog");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.locator("main > div:last-child button").click();
  await shot(page, "staff-confirm");
  await page.setViewportSize({ width: 390, height: 844 });
  await visit(page, "/admin/submissions/");
  await shot(page, "staff-mobile");
  await page.close();
}

try {
  await desktop(); await mobile(); await staff();
  if (process.argv[2] !== "before") {
    const page = await open(1440, 900);
    await visit(page, "/dev/components/");
    const names = ["light-ltr", "dark-ltr", "light-rtl", "dark-rtl"];
    for (const [i, name] of names.entries()) await shot(page.locator(".pv-panel").nth(i), `preview-${name}`);
    await page.close();
  }
  if (errors.length) throw Error(errors.join("\n"));
} finally { await browser.close(); }
