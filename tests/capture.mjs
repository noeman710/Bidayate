// Run with `node tests/capture.mjs` against `npm run dev`. Nothing is submitted.
// The grid overlay exists only in development.
import { chromium } from "@playwright/test";
import fs from "node:fs";

const baseURL = "http://localhost:3000";
const root = "docs/redesign/after";
fs.mkdirSync(root, { recursive: true });
const browser = await chromium.launch();
const errors = [];

// Same pages as docs/redesign/before.
const pages = { home: "/", services: "/services/", family: "/services/family-reunification/", blog: "/blog/", contact: "/contact/", consultation: "/consultation/", faq: "/faq/" };
const grids = {
  home: "/", services: "/services/", visas: "/services/visas/", family: pages.family, spain: "/destinations/spain/",
  resources: "/resources/", blog: "/blog/", article: "/blog/preparing-for-a-family-consultation/",
  checklist: "/checklists/family-reunification/", faq: "/faq/", about: "/about/", contact: "/contact/",
  consultation: "/consultation/", privacy: "/privacy/", "arabic-family": "/ar/services/family-reunification/",
};

async function open(width, height, options = {}) {
  const mobile = width < 768;
  const context = await browser.newContext({ baseURL, viewport: { width, height }, hasTouch: mobile, isMobile: mobile, ...options });
  await context.addInitScript(() => addEventListener("DOMContentLoaded", () => {
    const style = document.createElement("style");
    style.textContent = "nextjs-portal{display:none!important}";
    document.head.append(style);
  }));
  const page = await context.newPage();
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(`${page.url()} ${m.text()}`); });
  page.on("response", r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  return { context, page };
}
const visit = async (page, path) => {
  await page.goto(path, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
};
const shot = async (page, name, options = {}) => {
  await page.evaluate(() => Promise.all([...document.images].filter(img => {
    const r = img.getBoundingClientRect();
    return r.width && r.top < innerHeight && r.bottom > 0;
  }).map(img => { img.loading = "eager"; return img.decode().catch(() => 0); })));
  await page.screenshot({ path: `${root}/${name}.jpg`, quality: 80, caret: "initial", ...options });
};
const still = { reducedMotion: "reduce" };

async function layout() {
  const { context, page } = await open(1440, 900, still);
  const edges = {};
  for (const [name, path] of Object.entries(pages)) {
    await visit(page, path);
    await shot(page, `${name}-1440`);
    edges[name] = await page.evaluate(() => Object.fromEntries([".mast .logo", ".crumb", "main h1", "footer"].map(s => [s, Math.round(document.querySelector(s)?.getBoundingClientRect().left ?? -1)])));
  }
  fs.writeFileSync(`${root}/edges.json`, JSON.stringify(edges, null, 1));
  await visit(page, "/services/");
  await page.evaluate(() => scrollTo(0, 400));
  await shot(page, "header-scrolled-1440");
  await visit(page, "/");
  await page.locator(".faq").scrollIntoViewIfNeeded();
  await shot(page, "home-faq-1440");
  await page.locator(".closing").evaluate(el => el.scrollIntoView({ block: "center" }));
  await shot(page, "closing-1440");
  await visit(page, "/ar/");
  await shot(page, "arabic-home-1440");
  for (const [w, h] of [[1920, 1080], [1366, 768], [1280, 800], [1024, 768], [768, 1024]]) {
    await page.setViewportSize({ width: w, height: h });
    await visit(page, "/");
    await shot(page, `home-${w}`);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [name, path] of Object.entries(grids)) {
    await visit(page, `${path}?grid=1`);
    await page.locator("[data-grid-overlay]").waitFor();
    await page.evaluate(async () => {
      for (const img of document.images) img.loading = "eager";
      await Promise.all([...document.images].map(img => img.decode().catch(() => 0)));
    });
    await shot(page, `grid-${name}-1440`);
  }
  await page.setViewportSize({ width: 768, height: 1024 });
  await visit(page, "/services/?grid=1");
  await shot(page, "grid-services-768");
  await context.close();

  const mobile = await open(390, 844, still);
  await visit(mobile.page, "/");
  await shot(mobile.page, "home-390");
  await mobile.page.locator(".home-hero").screenshot({ path: `${root}/home-hero-full-390.jpg`, quality: 80 });
  await visit(mobile.page, "/ar/");
  await shot(mobile.page, "arabic-home-390");
  await visit(mobile.page, "/services/?grid=1");
  await shot(mobile.page, "grid-services-390");
  await mobile.page.setViewportSize({ width: 375, height: 812 });
  await visit(mobile.page, "/?grid=0");
  await shot(mobile.page, "home-375");
  await mobile.context.close();
}

// Pauses in recordings only let a viewer follow along.
async function record(name, width, height, run) {
  const { context, page } = await open(width, height, { recordVideo: { dir: ".next/cache/video", size: { width, height } } });
  await page.addInitScript(() => addEventListener("DOMContentLoaded", () => {
    const dot = document.createElement("div");
    dot.style.cssText = "position:fixed;left:0;top:0;width:16px;height:16px;margin:-8px;border-radius:50%;background:rgb(255 80 60/.7);z-index:999;pointer-events:none;translate:-50px -50px";
    document.body.append(dot);
    for (const type of ["pointermove", "pointerdown"]) addEventListener(type, e => { dot.style.translate = `${e.clientX}px ${e.clientY}px`; }, true);
  }));
  const pause = (ms = 700) => page.waitForTimeout(ms);
  const glide = async (target, steps = 20) => {
    const b = await target.boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps });
    return b;
  };
  await run(page, pause, glide);
  await context.close();
  fs.renameSync(await page.video().path(), `${root}/${name}.webm`);
}

async function recordings() {
  await record("cta", 1280, 800, async (page, pause, glide) => {
    await visit(page, "/");
    await pause(1300);
    const cta = page.locator(".home-hero .action");
    const b = await glide(cta);
    await pause();
    await page.mouse.down(); await pause(400);
    await page.mouse.move(b.x - 100, b.y, { steps: 12 });
    await page.mouse.up(); await pause();
    await glide(page.locator(".service-photo[data-service=travel]")); await pause();
    await glide(page.locator(".mast .primary")); await pause();
    await glide(cta); await pause(400);
    await cta.click();
    await page.waitForURL("**/consultation/"); await pause();
  });
  await record("menu", 1280, 800, async (page, pause, glide) => {
    await visit(page, "/");
    const services = page.locator('.mast [data-nav="2"]');
    const t = await services.boundingBox();
    await page.mouse.move(t.x + 20, t.y + 120);
    await page.mouse.move(t.x + 20, t.y + 22, { steps: 5 });
    await page.mouse.move(t.x + 20, t.y + 200, { steps: 5 });
    await pause();
    await glide(services);
    await page.locator('#menu-2[data-state="open"]').waitFor();
    await pause();
    await glide(page.locator("#menu-2 .mega-links a").last(), 30); await pause();
    await glide(page.locator('.mast [data-nav="17"]')); await pause(1000);
    await glide(page.locator(".mast .language")); await pause(400);
    await page.mouse.down(); await page.mouse.up(); await pause();
    await glide(page.locator('.mast [data-locale="ar"]')); await pause(400);
    await page.mouse.down(); await page.mouse.up();
    await page.waitForURL("**/ar/"); await pause(1200);
  });
  await record("drawer", 390, 844, async (page, pause) => {
    await visit(page, "/");
    await page.locator(".mobile-menu").tap(); await pause();
    await page.locator('.drawer [data-nav="2"]').tap(); await pause();
    await page.locator('.drawer [data-nav="2"]').tap(); await pause(500);
    await page.locator('.drawer [data-nav="17"]').tap(); await pause();
    await page.locator('#drawer-17 a[href="/destinations/spain/"]').tap();
    await page.waitForURL("**/spain/"); await pause(1000);
  });
  await record("form", 1280, 800, async (page, pause) => {
    await visit(page, "/consultation/");
    const next = page.locator('main form button[type="submit"]');
    const pick = async (field, value) => {
      const tile = page.locator(`[role=radio][data-field="${field}"][value="${value}"]`);
      if (await tile.count()) return tile.check();
      await page.locator(`[data-field="${field}"]`).click(); await pause(500);
      await page.locator(`[role=listbox] [data-option="${value}"]`).click(); await pause(500);
    };
    await next.click(); await pause(1000);
    await page.locator('[data-field="role"][value="applicant"]').check(); for (const [k, v] of Object.entries({ name: "Salma Demo", email: "salma@example.com", phone: "+1 202 555 0143" })) await page.locator(`[name="${k}"]`).fill(v); await pause(500);
    await pick("language", "fr");
    await next.click(); await pause();
    await pick("category", "visa");
    await pick("purpose", "6");
    await page.locator("[name=destination]").pressSequentially("canad", { delay: 90 }); await pause(500);
    await page.keyboard.press("Enter");
    await pick("visa", "no");
    await next.click(); await pause();
    await page.locator("main form .action.secondary").click(); await pause(1000);
  });
}

// Records a performance trace of the Home entrance and reports frame and layout cost.
async function trace() {
  const { context, page } = await open(1440, 900);
  await page.addInitScript(() => {
    window.__qa = { shift: 0, long: [], frames: [] };
    new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) window.__qa.shift += e.value; })).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver(l => l.getEntries().forEach(e => window.__qa.long.push(Math.round(e.duration)))).observe({ type: "longtask", buffered: true });
    let last = performance.now();
    const frame = now => { window.__qa.frames.push(now - last); last = now; requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
  });
  await browser.startTracing(page, { path: `${root}/home-trace.json`, categories: ["devtools.timeline", "blink.user_timing"] });
  await visit(page, "/");
  await page.locator(".home-hero .action").hover();
  await page.locator('.mast [data-nav="2"]').hover();
  await page.locator('#menu-2[data-state="open"]').waitFor();
  await page.mouse.move(700, 600);
  for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 300); await page.waitForTimeout(150); }
  await page.waitForTimeout(800);
  const qa = await page.evaluate(() => window.__qa);
  await browser.stopTracing();
  const frames = qa.frames.slice(1).sort((a, b) => a - b);
  const report = {
    layoutShift: Number(qa.shift.toFixed(4)), longTasksMs: qa.long, frames: frames.length,
    medianFrameMs: Number(frames[frames.length >> 1].toFixed(1)), p95FrameMs: Number(frames[Math.floor(frames.length * .95)].toFixed(1)),
  };
  fs.writeFileSync(`${root}/performance.json`, JSON.stringify(report, null, 1));
  console.log(report);
  await context.close();
}

try {
  const only = process.argv[2];
  if (!only || only === "layout") await layout();
  if (!only || only === "video") await recordings();
  if (!only || only === "trace") await trace();
  if (errors.length) throw Error(JSON.stringify(errors.slice(0, 8)));
} finally {
  await browser.close();
}
