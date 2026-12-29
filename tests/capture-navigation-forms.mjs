// Run with `node tests/capture-navigation-forms.mjs` against `npm run dev`.
// Uses fictional demo data and submits nothing.
import { chromium } from "@playwright/test";
import fs from "node:fs";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const only = process.argv[2];
fs.mkdirSync("docs/navigation", { recursive: true });
fs.mkdirSync("docs/forms", { recursive: true });
const browser = await chromium.launch();
const errors = [];

async function open(width, height, extra = {}) {
  const mobile = width < 768;
  const context = await browser.newContext({ baseURL: base, viewport: { width, height }, hasTouch: mobile, isMobile: mobile, ...extra });
  const page = await context.newPage();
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
const shot = async (target, name, wait = 300) => {
  await new Promise(r => setTimeout(r, wait));
  const element = typeof target.page === "function";
  await target.screenshot({ path: `docs/${name}.jpg`, quality: 80, caret: "initial", ...(element ? { style: ".site-header{visibility:hidden}" } : {}) });
};
const nav = (page, id, scope = ".mast") => page.locator(`${scope} [data-nav="${id}"]`);

async function navigation() {
  const page = await open(1440, 900);
  await visit(page, "/");
  await shot(page, "navigation/header-1440", 1500);
  await nav(page, 2).hover();
  await shot(page, "navigation/services-1440", 1200);
  await page.locator("#menu-2 .mega-links a").nth(1).hover();
  await shot(page, "navigation/services-preview-1440", 900);
  await nav(page, 17).hover();
  await shot(page, "navigation/destinations-1440", 1400);
  await nav(page, 19).hover();
  await shot(page, "navigation/resources-1440", 1400);
  await page.mouse.move(700, 850);
  await visit(page, "/ar/");
  await nav(page, 2).click();
  await shot(page, "navigation/services-ar-1440", 1200);
  await page.setViewportSize({ width: 1366, height: 768 });
  for (const l of ["fr", "es"]) {
    await visit(page, `/${l}/services/`);
    await nav(page, 19).click();
    await shot(page, `navigation/resources-${l}-1366`, 1200);
  }
  await page.close();
  for (const [w, h, l] of [[1024, 768, ""], [390, 844, ""], [375, 667, "/ar"]]) {
    const m = await open(w, h, { reducedMotion: "reduce" });
    await visit(m, `${l}/`);
    await m.locator(".mobile-menu").click();
    await nav(m, 2, ".drawer").click();
    await shot(m, `navigation/drawer${l.replace("/", "-")}-${w}`, 800);
    await m.locator(".mega-strip").scrollIntoViewIfNeeded();
    await shot(m, `navigation/drawer-strip${l.replace("/", "-")}-${w}`, 600);
    await m.close();
  }

  const rec = await open(1280, 720, { recordVideo: { dir: ".next/cache/video", size: { width: 1280, height: 720 } } });
  await visit(rec, "/");
  const glide = async (target, wait = 900) => {
    const b = await target.boundingBox();
    await rec.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 25 });
    await rec.waitForTimeout(wait);
  };
  await rec.mouse.move(640, 400);
  await rec.waitForTimeout(1200);
  await glide(nav(rec, 2), 1200);
  for (const i of [0, 1, 2]) await glide(rec.locator("#menu-2 .mega-links a").nth(i));
  await glide(rec.locator("#menu-2 .mega-copy a"));
  await glide(nav(rec, 19), 1500);
  await glide(rec.locator("#menu-19 .mega-links a").nth(1));
  await glide(nav(rec, 17), 1500);
  await glide(rec.locator("#menu-17 .mega-links a").first());
  await rec.mouse.down(); await rec.mouse.up();
  await rec.waitForTimeout(1500);
  await rec.context().close();
  fs.renameSync(await rec.video().path(), "docs/navigation/hover.webm");
}

const field = (page, name) => page.locator(`main form [data-field="${name}"], main form :is(input, textarea)[name="${name}"]:not([type=hidden], [aria-hidden])`);
async function pick(page, name, value) {
  const tile = page.locator(`[role=radio][data-field="${name}"][value="${value}"]`);
  if (await tile.count()) return tile.check();
  await field(page, name).click();
  await page.locator(`[data-option="${value}"]`).click();
  await page.getByRole("listbox").waitFor({ state: "detached" });
}

async function forms() {
  for (const l of ["en", "fr", "es", "ar"]) for (const [w, h, size] of [[1440, 900, "desktop"], [390, 844, "mobile"]]) {
    const page = await open(w, h, { reducedMotion: "reduce" });
    const pre = l === "en" ? "" : `/${l}`;
    const form = page.locator("main form");
    const next = () => form.locator('button[type="submit"]').click();
    const full = l === "en" || l === "ar";
    await visit(page, `${pre}/consultation/`);
    await field(page, "name").waitFor();
    await shot(form, `forms/contact-empty-${l}-${size}`);
    if (full) {
      await field(page, "email").focus();
      await shot(page.locator('[data-name="email"]'), `forms/focused-${l}-${size}`);
      await next();
      await shot(form, `forms/contact-invalid-${l}-${size}`);
    }
    await page.locator('[data-field="role"][value="helper"]').check();
    for (const [k, v] of Object.entries({ name: "Salma Demo", email: "salma@example.com", phone: "+1 202 555 0143" })) await page.locator(`[name="${k}"]`).fill(v);
    if (full) await shot(form, `forms/contact-filled-${l}-${size}`);
    await next();
    await pick(page, "category", "visa");
    await pick(page, "purpose", "7");
    await shot(form, `forms/project-study-${l}-${size}`);
    if (full) {
      await field(page, "destination").click();
      await shot(page, `forms/country-search-${l}-${size}`);
      await page.keyboard.press("Escape");
    }
    await pick(page, "category", "digital");
    await pick(page, "stage", "forms");
    await next();
    await pick(page, "profile", "student");
    if (full) await shot(form, `forms/profile-digital-${l}-${size}`);
    await next();
    await next();
    if (full) await shot(page.locator('[data-slot="field-group"]'), `forms/review-${l}-${size}`);
    await visit(page, `${pre}/blog/`);
    await shot(page.locator(".filters"), `forms/blog-search-${l}-${size}`);
    if (full) {
      await visit(page, `${pre}/checklists/`);
      await shot(page.locator(".filters"), `forms/checklist-filters-${l}-${size}`);
      await visit(page, `${pre}/services/appointments/`);
      await shot(page.locator(".decision"), `forms/decision-${l}-${size}`);
    }
    await page.close();
  }

  const page = await open(1440, 900, { reducedMotion: "reduce" });
  await visit(page, "/admin/login/");
  await page.locator('button[type="submit"]').click();
  await shot(page.locator("main section"), "forms/staff-login");
  await pick(page, "account", "office");
  await page.locator('button[type="submit"]').click();
  await page.locator("tbody").waitFor();
  await shot(page.locator(".staff-filters"), "forms/staff-filters");
  await visit(page, "/admin/blog/new/");
  await page.locator('button[value="draft"]').click();
  await shot(page.locator(".staff-fields"), "forms/staff-editor");
  await visit(page, "/admin/admins/");
  await page.locator("main header button").last().click();
  await page.locator('[role=dialog] button[type="submit"]').click();
  await shot(page.getByRole("dialog"), "forms/staff-invite");
  await visit(page, "/dev/components/");
  await shot(page.locator(".pv-section").nth(2), "forms/states-light");
  await shot(page.locator(".pv-panel").nth(2).locator(".pv-section").nth(2), "forms/states-ar");
  await page.close();
}

if (only !== "forms") await navigation();
if (only !== "navigation") await forms();
await browser.close();
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
