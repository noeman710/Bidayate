import { expect, test, type Locator, type Page } from "@playwright/test";
import { href, locales, title } from "../content/routes";
import { text } from "../messages/site";
import { switchLanguage } from "./helpers";

const box = async (target: Locator) => (await target.boundingBox())!;
const cta = (page: Page) => page.locator(".home-hero .action");
const near = (a: number, b: number, what = "") => expect(Math.abs(a - b), `${what}: ${a} ≈ ${b}`).toBeLessThanOrEqual(1);
const viewports = [[1920, 1080], [1440, 900], [1366, 768], [1280, 800], [1024, 768], [768, 1024], [390, 844], [375, 812], [375, 667]];

for (const l of locales) {
  test(`C ${l}: hero composition holds at every viewport`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(href(l, 1) + "?grid=1");
    await page.evaluate(() => document.fonts.ready);
    const hero = page.locator(".home-hero");
    await expect(hero.locator("h1")).toHaveText(text(l, "hero").replace("\n", " "));
    await expect(hero.locator("p")).toHaveText([text(l, "heroSubtitle")]);
    await expect(cta(page)).toHaveCount(1);
    await expect(cta(page)).toHaveText(title(l, 28));
    await expect(cta(page)).toHaveAttribute("href", href(l, 28));
    await expect(hero.locator("a")).toHaveCount(2);
    await expect(hero.locator("button, input, select")).toHaveCount(0);
    await expect(page.locator(".picker-trigger, .home-hero-cities, .home-hero-links, [data-grid-overlay]")).toHaveCount(0);
    const cards = hero.locator(".hero-card");
    await expect(cards).toHaveCount(2);
    await expect(cards.first()).toHaveAttribute("href", href(l, 3));
    await expect(cards.last()).not.toHaveCSS("cursor", "pointer");
    expect(await page.locator(".site-header").evaluate(el => getComputedStyle(el, "::before").backgroundColor)).toBe("rgb(255, 255, 255)");

    for (const [width, height] of viewports) {
      await page.setViewportSize({ width, height });
      const mobile = width < 768;
      const at = `${width}x${height}`;
      const [h, mast, next, heading, button, a, b] = await Promise.all(
        [hero, page.locator(".mast"), page.locator("main > section:not(.dial-track)").first(), hero.locator("h1"), cta(page), cards.first(), cards.last()].map(box));
      const inset = mobile ? 16 : width < 1024 ? 8 : 12;
      near(h.x, inset, at); near(h.width, width - 2 * inset, at); near(h.y, mast.height, at);
      await expect(hero).toHaveCSS("border-radius", mobile ? "24px" : "32px");
      near(heading.x + heading.width / 2, width / 2, at);
      near(button.x + button.width / 2, width / 2, at);
      expect(button.height, at).toBeGreaterThanOrEqual(mobile ? 52 : 56);
      expect(a.y, at).toBeGreaterThan(button.y + button.height);
      expect(b.y + b.height, at).toBeLessThan(h.y + h.height);
      near(mast.x, h.x, at); near(mast.width, h.width, at);
      const logo = await box(page.locator(".mast .logo"));
      // The artwork starts 32/674 of the way into the logo file.
      const bleed = logo.width * 32 / 674;
      if (l === "ar") near(logo.x + logo.width - bleed, h.x + h.width, at); else near(logo.x + bleed, h.x, at);
      if (width >= 1024) {
        near(a.y, b.y, at); near(a.height, b.height, at); near(a.width, b.width, at);
        const [left, right] = l === "ar" ? [b, a] : [a, b];
        near(right.x - (left.x + left.width), 24, at);
        near(left.x, next.x, at); near(right.x + right.width, next.x + next.width, at);
        if (width >= 1280 && (l === "en" || height >= 900)) expect(h.y + h.height, at).toBeLessThanOrEqual(height);
      } else {
        near(a.x, b.x, at); near(a.width, b.width, at);
        expect(b.y, at).toBeGreaterThan(a.y + a.height);
      }
      if (width === 1920) near(next.x, 40);
      if (width === 1440) { near(a.width, 672); near(next.x, 36); near(mast.height, 80); }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), at).toBeLessThanOrEqual(0);
      if (width >= 1280) {
        const fits = await page.evaluate(() => {
          const parts = [".mast .logo", ".mast nav", ".mast .actions"].map(s => document.querySelector(s)!.getBoundingClientRect()).sort((x, y) => x.left - y.left);
          return parts[0].right <= parts[1].left && parts[1].right <= parts[2].left && parts[2].height <= 48;
        });
        expect(fits, `header at ${at}`).toBe(true);
      }
    }
    await expect.poll(() => hero.locator("img").evaluateAll(all => all.every(i => (i as HTMLImageElement).naturalWidth > 0))).toBe(true);
  });
}

test("C: hover moves only card artwork and the header stays put after scrolling", async ({ page }) => {
  await page.goto("/");
  const card = page.locator("a.hero-card");
  const copy = card.locator(".hero-card-copy");
  const [before, words] = [await box(card), await box(copy)];
  await card.hover();
  await expect(card.locator("img")).toHaveCSS("scale", "1.025");
  expect(await box(card)).toEqual(before);
  expect(await box(copy)).toEqual(words);
  const still = page.locator(".hero-card").last();
  await still.hover();
  await expect(still.locator("img")).toHaveCSS("scale", "none");
  const header = await box(page.locator(".site-header"));
  const logo = await box(page.locator(".mast .logo"));
  await page.evaluate(() => scrollTo(0, 600));
  expect(await box(page.locator(".site-header"))).toEqual(header);
  await expect.poll(async () => (await box(page.locator(".mast .logo"))).x).toBe(36);
  expect((await box(page.locator(".mast .logo"))).y).toBe(logo.y);
  await page.locator('.mast [data-nav="2"]').click();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => scrollY)).toBe(600);
});

test("B: one tab stop per control with an unclipped focus ring", async ({ page }) => {
  await page.goto("/");
  const order: string[] = [];
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    order.push(await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const style = getComputedStyle(el);
      if (style.outlineStyle !== "solid" || parseFloat(style.outlineWidth) < 2 || style.overflow === "hidden") return `bad ring on ${el.className}`;
      return el.dataset.nav ?? el.dataset.card ?? el.className.split(" ")[0];
    }));
  }
  expect(order).toEqual(["skip", "logo", "text-link", "2", "17", "19", "text-link", "text-link", "language", "btn", "btn", "visa"]);
  await expect(page).toHaveURL("/");
});

for (const l of ["en", "ar"] as const) {
  test(`B ${l}: CTA keeps its size through hover, press, cancel and activation`, async ({ page }) => {
    await page.goto(href(l, 1));
    const button = cta(page);
    const surface = button.locator(".action-surface");
    const rest = await box(button);
    expect(rest.height).toBe(56);
    expect(await box(button.locator(".action-circle"))).toMatchObject({ width: 44, height: 44 });
    await expect(button.locator(".glyph")).toHaveCount(1);
    await button.hover();
    const arrow = button.locator(".glyph svg");
    await expect(arrow).toHaveCSS("animation-name", "arrow-flight");
    const [out, back] = await arrow.evaluate(svg => {
      const [flight] = svg.getAnimations();
      const disc = svg.closest(".action-circle")!.getBoundingClientRect();
      flight.pause();
      const offset = (t: number) => {
        flight.currentTime = t;
        const r = svg.getBoundingClientRect();
        return [r.x + r.width / 2 - disc.x - disc.width / 2, r.y + r.height / 2 - disc.y - disc.height / 2].map(Math.sign);
      };
      const seen = [offset(180), offset(300)];
      flight.finish();
      return seen;
    });
    const side = l === "ar" ? -1 : 1;
    expect(out).toEqual([side, -1]);
    expect(back).toEqual([-side, 1]);
    await expect.poll(() => surface.evaluate(el => getComputedStyle(el, "::before").clipPath)).toContain("150%");
    await expect(surface).toHaveCSS("color", "rgb(7, 31, 67)");
    expect(await box(button)).toEqual(rest);
    await page.mouse.down();
    await expect(surface).toHaveCSS("scale", "0.98");
    expect(await box(button)).toEqual(rest);
    await page.mouse.move(rest.x - 80, rest.y);
    await page.mouse.up();
    await expect(surface).toHaveCSS("scale", "none");
    await expect(page).toHaveURL(href(l, 1));
    await button.click();
    await expect(page).toHaveURL(href(l, 28));
  });
}

test("B: a touch scroll that starts on the CTA does not activate it", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  await page.goto("/");
  const target = await box(cta(page));
  const session = await page.context().newCDPSession(page);
  const x = target.x + target.width / 2, y = target.y + target.height / 2;
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  for (let i = 1; i <= 10; i++) await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - i * 20 }] });
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(50);
  await expect(page).toHaveURL("/");
  await cta(page).tap();
  await expect(page).toHaveURL("/consultation/");
  await page.close();
});

test("hero reads and works without scripts", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await page.goto("/");
  await expect(page.locator("h1")).toHaveCSS("opacity", "1");
  await expect(page.locator(".home-hero-media img")).toBeVisible();
  await cta(page).click();
  await expect(page).toHaveURL("/consultation/");
  await page.close();
});

test("language panel marks the current choice and keeps safe query context", async ({ page }) => {
  await page.goto("/blog/?q=family&utm_source=qa");
  const trigger = page.locator(".mast .language");
  await trigger.click();
  await expect(page.locator('.mast [data-locale="en"]')).toHaveAttribute("aria-current", "true");
  await expect(page.locator(".mast .language-panel .tick")).toHaveCount(1);
  await page.locator('.mast [data-locale="fr"]').hover();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await switchLanguage(page, "en");
  await expect(trigger).toBeFocused();
  await switchLanguage(page, "es");
  await expect(page).toHaveURL("/es/blog/?q=family");
  await page.locator('.mast [data-nav="17"]').hover();
  await page.locator(`#menu-17 a[href="${href("es", 18)}"]`).click();
  await expect(page).toHaveURL(href("es", 18));
  await page.goBack();
  await expect(page).toHaveURL("/es/blog/?q=family");
});

test("scrolling opens the hero photograph to the full viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".home-hero-track")).toHaveAttribute("data-expand", "true");
  const frame = () => page.locator(".home-hero-media").evaluate(el => {
    const r = el.getBoundingClientRect();
    const [edges, round = "0"] = getComputedStyle(el).clipPath.slice(6, -1).split(" round ");
    const [t, x = t, b = t, l = x] = edges.split(" ").map(parseFloat);
    return [r.top + t, r.right - x, r.bottom - b, r.left + l, parseFloat(round)].map(Math.round);
  });
  const rest = await box(page.locator(".home-hero"));
  const start = [80, 1428, Math.round(rest.y + rest.height), 12, 32];
  expect(await frame()).toEqual(start);
  await page.evaluate(() => scrollTo(0, 240));
  await expect.poll(async () => (await frame())[0]).toBeLessThan(70);
  const mid = await frame();
  expect(mid[0]).toBeGreaterThan(10);
  expect(mid[3]).toBeGreaterThan(0);
  await page.evaluate(() => scrollTo(0, 560));
  await expect.poll(frame).toEqual([0, 1440, 900, 0, 0]);
  expect((await box(page.locator(".home-hero"))).y).toBe(80);
  const image = await box(page.locator(".home-hero-media img"));
  expect(image.x).toBeLessThanOrEqual(0.5); expect(image.y).toBeLessThanOrEqual(0.5);
  expect(image.x + image.width).toBeGreaterThanOrEqual(1439.5); expect(image.y + image.height).toBeGreaterThanOrEqual(899.5);
  await page.evaluate(() => scrollTo(0, 1100));
  await expect.poll(async () => (await frame())[2]).toBeLessThan(600);
  expect((await box(page.locator("main > section").first())).y).toBeGreaterThan((await frame())[2]);
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(frame).toEqual(start);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".home-hero-track")).not.toHaveAttribute("data-expand");
  expect(await frame()).toEqual(start);
  await expect(page.locator(".home-hero")).toHaveCSS("position", "relative");
});
