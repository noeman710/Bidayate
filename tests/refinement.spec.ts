import { expect, test, type Page } from "@playwright/test";
import { fillContact, choose, control, hasValue, switchLanguage } from "./helpers";
import { href, locales, prefix } from "../content/routes";
import { registry } from "../content/registry";
import manifest from "./routes.json";

const next = (page: Page) => page.locator('main form button[type="submit"]').click();

for (const locale of locales) {
  test(`${locale}: category links navigate directly and unsure starts the right form`, async ({ page }) => {
    const home = href(locale, 1);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(home);
    for (const { route: id } of registry) {
      const link = page.locator(`.service-row[href="${href(locale, id)}"]`);
      await link.click();
      await expect(page).toHaveURL(href(locale, id));
      await page.goBack();
      await expect(page).toHaveURL(home);
    }
    await page.goto(href(locale, 2));
    await page.locator(`.page-hero a[href="${href(locale, 28)}"]`).click();
    await fillContact(page);
    await next(page);
    await hasValue(control(page, "category"), "unsure");
  });
}

test("header menus transfer focus; family role reaches both consultation actions", async ({ page }) => {
  await page.goto("/");
  const services = page.locator(".mast [data-nav='2']");
  const destinations = page.locator(".mast [data-nav='17']");
  const language = page.locator(".mast .language");
  await destinations.click();
  await language.click();
  await expect(destinations).toHaveAttribute("aria-expanded", "false");
  await expect(language).toHaveAttribute("aria-expanded", "true");
  await services.click();
  await expect(language).toHaveAttribute("aria-expanded", "false");
  await expect(services).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Tab");
  await expect(page.locator("#menu-2 a").first()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#menu-2 a").nth(1)).toBeFocused();
  await expect(page).toHaveURL("/");
  await page.keyboard.press("Escape");
  await expect(services).toBeFocused();
  await services.press("Space");
  await page.locator("#menu-2 a[href='/services/']").click();
  await page.locator("main a[href='/services/family-reunification/']").first().click();
  await page.locator("[role=radio][value=helper]").check();
  await expect(page.locator(".decision a[href='/consultation/']")).toHaveCount(1);
  await page.locator(".closing .action").click();
  await expect(page.locator("[role=radio][value=helper]")).toBeChecked();
  await fillContact(page);
  await next(page);
  await hasValue(control(page, "purpose"), "6");
  await expect(page.locator("[name=destination]")).toHaveValue("");
  await page.goto("/services/student-visa/");
  await page.locator("[role=radio][value=admitted]").check();
  await expect(page.locator(".closing h2")).toHaveText("Already have an admission offer?");
  await page.locator(".closing .action").click();
  await fillContact(page);
  await next(page);
  await page.locator("[name=destination]").fill("canad");
  await page.locator('[data-option="ca"]').click();
  await choose(control(page, "timing"), "quarter");
  await next(page);
  await hasValue(control(page, "stage"), "admitted");
});

test("Arabic touch drawer, local business, footer navigation and language continuity", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, hasTouch: true, viewport: { width: 360, height: 800 } });
  try {
    await page.goto("/ar/");
    await page.locator(".mobile-menu").tap();
    await expect(page.locator("body")).toHaveAttribute("data-scroll-locked", /.+/);
    await page.locator('.drawer [data-nav="2"]').tap();
    await page.locator('#drawer-2 a[href="/ar/services/digitalization/"]').tap();
    await expect(page).toHaveURL("/ar/services/digitalization/");
    await expect(page.locator("body")).not.toHaveAttribute("data-scroll-locked");
    await page.goto("/ar/services/business/");
    await expect(page.locator("main h1")).toHaveText("هذه الصفحة غير مدرجة حالياً");
    await page.goto("/ar/services/digitalization/");
    await page.locator(".closing .action").tap();
    await fillContact(page);
    await next(page);
    await hasValue(control(page, "category"), "digital");
    await choose(control(page, "stage"), "paper");
    await expect(page.locator("[name=visa],[name=destination]")).toHaveCount(0);
    await switchLanguage(page, "fr", "footer");
    await expect(page).toHaveURL("/fr/consultation/");
    await hasValue(control(page, "category"), "digital");
    await hasValue(control(page, "stage"), "paper");
    await page.goto("/ar/");
    await page.locator(".service-row[data-service='travel']").tap();
    await expect(page).toHaveURL("/ar/services/visas/");
    await page.locator('footer a[href="/ar/blog/"]').tap();
    await expect(page).toHaveURL("/ar/blog/");
    await switchLanguage(page, "es", "footer");
    await expect(page).toHaveURL("/es/blog/");
    await page.setViewportSize({ width: 800, height: 360 });
    await page.goto("/ar/");
    await page.locator(".mobile-menu").tap();
    await page.locator('.drawer-foot a[href="/ar/consultation/"]').tap();
    await expect(page).toHaveURL("/ar/consultation/");
    await expect(page.locator("body")).not.toHaveAttribute("data-scroll-locked");
  } finally {
    await page.close();
  }
});

test("stable sticky header, overflow menu and reduced motion at a 200% equivalent viewport", async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 480 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr/services/family-reunification/");
  await page.locator(".crumb-short button").click();
  await expect(page.locator(".crumb-menu a")).toHaveAttribute("href", "/fr/services/");
  await page.locator(".mast .language").focus();
  await expect(page.locator(".crumb-menu")).toHaveCount(0);
  await page.evaluate(() => scrollTo(0, 200));
  await expect.poll(() => page.locator(".site-header").boundingBox()).toMatchObject({ y: 6, height: 72 });
  await page.locator(".mobile-menu").click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".mobile-menu")).toBeFocused();
  await expect(page.locator("body")).not.toHaveAttribute("data-scroll-locked");
  await page.goto("/fr/");
  const link = page.locator(".service-row[data-service='travel']");
  await link.focus();
  const cta = page.locator(".home-hero .action");
  await cta.focus();
  await expect(cta.locator(".action-surface")).toHaveCSS("background-color", "rgb(105, 183, 248)");
  await link.focus();
  await expect(link).toHaveCSS("outline-style", "solid");
  await link.press("Enter");
  await expect(page).toHaveURL("/fr/services/visas/");
});

test("every public template has a single closing action, footer, heading and responsive layout", async ({ page }) => {
  test.setTimeout(240000);
  const errors = new Set<string>();
  const links = new Set<string>();
  page.on("pageerror", (e) => errors.add(e.message));
  const missing = new Set(locales.map((l) => href(l, 32)));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    if (m.text().includes("status of 404") && missing.has(new URL(m.location().url, page.url()).pathname)) return;
    errors.add(m.text().slice(0, 240));
  });
  page.on("response", (r) => {
    if (r.status() === 404 && r.request().isNavigationRequest() && missing.has(new URL(r.url()).pathname)) return;
    if (r.status() >= 400) errors.add(`${r.status()}: ${r.url()}`);
  });
  for (const locale of locales) {
    for (const route of [...manifest.publicRoutes, { id: 33, example: "/sitemap/" }]) {
      if (route.id === 22) continue;
      const path = prefix(locale) + route.example;
      const response = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(response?.status(), path).toBe(route.id === 32 ? 404 : 200);
      await page.locator("[data-closing]").first().waitFor({ timeout: 6000 });
      const state = await page.evaluate(async () => {
        await document.fonts.ready;
        const counts = ["h1", "footer", "[data-closing]", ".site-header", ".page-hero", ".crumb"].map(
          (selector) => document.querySelectorAll(selector).length,
        );
        const anchors = [...document.links];
        const fragments = anchors.filter((a) => a.getAttribute("href")?.startsWith("#"));
        return {
          counts,
          broken: fragments.filter((a) => !document.getElementById(a.hash.slice(1))).map((a) => a.hash),
          links: anchors.filter((a) => !fragments.includes(a)).map((a) => a.pathname),
        };
      });
      const inner = Number(route.id !== 1 && route.id !== 32);
      expect.soft(state.counts, path).toEqual([1, 1, 1, 1, inner, inner]);
      expect.soft(state.broken, path).toEqual([]);
      state.links.forEach((url) => links.add(url));
      for (const width of [1920, 1440, 1366, 1280, 1024, 768, 430, 390, 375, 360]) {
        await page.setViewportSize({ width, height: 900 });
        const issues = await page.evaluate(() => {
          const found: string[] = [];
          const overflow = document.documentElement.scrollWidth - innerWidth;
          if (overflow > 0) found.push(`overflow ${overflow}`);
          const mast = document.querySelector(".mast")!.getBoundingClientRect();
          const hero = document.querySelector(".home-hero")?.getBoundingClientRect();
          const page = hero ? document.querySelector("footer")!.getBoundingClientRect() : mast;
          const rtl = document.documentElement.dir === "rtl";
          const start = (r: DOMRect) => (rtl ? r.right : r.left);
          const end = (r: DOMRect) => (rtl ? r.left : r.right);
          const near = (a: number, b: number, what: string) => {
            if (Math.abs(a - b) > 1) found.push(`${what} off by ${Math.round(a - b)}`);
          };
          const logo = document.querySelector(".mast .logo")!.getBoundingClientRect();
          if (hero) {
            near(mast.left, hero.left, "header");
            near(mast.right, hero.right, "header");
          }
          near(start(logo) + (hero ? ((rtl ? -1 : 1) * logo.width * 32) / 674 : 0), start(mast), "logo");
          near(end(document.querySelector(".mast .actions")!.getBoundingClientRect()), end(mast), "header actions");
          for (const node of document.querySelectorAll("footer, main > :not(.home-hero-track, .dial-track)")) {
            const r = node.getBoundingClientRect();
            near(r.left, page.left, node.className);
            near(r.right, page.right, node.className);
          }
          for (const node of document.querySelectorAll(".crumb, .page-hero h1"))
            near(start(node.getBoundingClientRect()), start(mast), node.tagName);
          return found;
        });
        issues.forEach((issue) => errors.add(`${path} ${width}px ${issue}`));
      }
    }
    const unknown = await page.request.get(prefix(locale) + "/missing-public-page/");
    expect(unknown.status()).toBe(404);
    expect(await unknown.text()).toContain('data-closing="recovery"');
    await unknown.dispose();
  }
  for (const path of links) {
    // Language links on the 404 page keep that page.
    if (missing.has(path)) continue;
    const response = await page.request.get(path, { maxRedirects: 0 });
    if (response.status() !== 200) errors.add(`${path} ${response.status()}`);
    await response.dispose();
  }
  expect([...errors]).toEqual([]);
});
