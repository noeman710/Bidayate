import { flagTour } from "../content/destinations";
import { flight } from "@/lib/motion";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { href, locales, title } from "../content/routes";
import { text } from "../messages/site";
import { switchLanguage, tab, rounded } from "./helpers";

const box = async (target: Locator) => (await target.boundingBox())!;
const cta = (page: Page) => page.locator(".home-hero .action");
const near = (a: number, b: number, what = "") =>
  expect(Math.abs(a - b), `${what}: ${a} ≈ ${b}`).toBeLessThanOrEqual(1);
const viewports = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [1280, 800],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [375, 812],
  [375, 667],
];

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
    await expect(hero.locator("a")).toHaveCount(1);
    await expect(hero.locator("button, input, select")).toHaveCount(0);
    await expect(page.locator(".picker-trigger, .home-hero-cities, .home-hero-links, [data-grid-overlay]")).toHaveCount(
      0,
    );
    await expect(hero.locator(".home-hero-stage img")).toHaveAttribute("src", /waterfront.webp/);
    expect(await page.locator(".site-header").evaluate((el) => getComputedStyle(el, "::before").backgroundColor)).toBe(
      "rgb(255, 255, 255)",
    );

    for (const [width, height] of viewports) {
      await page.setViewportSize({ width, height });
      const mobile = width < 768;
      const at = `${width}x${height}`;
      const [h, mast, next, heading, button] = await Promise.all(
        [
          hero,
          page.locator(".mast"),
          page.locator("main > section:not(.dial-track)").first(),
          hero.locator("h1"),
          cta(page),
        ].map(box),
      );
      const inset = mobile ? 16 : width < 1024 ? 8 : 12;
      near(h.x, inset, at);
      near(h.width, width - 2 * inset, at);
      near(h.y, mast.height, at);
      await expect(hero).toHaveCSS("border-radius", mobile ? "24px" : "32px");
      near(heading.x + heading.width / 2, width / 2, at);
      near(button.x + button.width / 2, width / 2, at);
      expect(Math.round(button.height), at).toBeGreaterThanOrEqual(mobile ? 52 : 56);
      expect(button.y + button.height, at).toBeLessThan(h.y + h.height * 0.7);
      near(mast.x, h.x, at);
      near(mast.width, h.width, at);
      const logo = await box(page.locator(".mast .logo"));
      // The artwork starts 32/674 of the way into the logo file.
      const bleed = (logo.width * 32) / 674;
      if (l === "ar") near(logo.x + logo.width - bleed, h.x + h.width, at);
      else near(logo.x + bleed, h.x, at);
      if (width === 1920) near(next.x, 40);
      if (width === 1440) {
        near(next.x, 36);
        near(mast.height, 80);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), at).toBeLessThanOrEqual(0);
      if (width >= 1280) {
        const fits = await page.evaluate(() => {
          const parts = [".mast .logo", ".mast nav", ".mast .actions"]
            .map((s) => document.querySelector(s)!.getBoundingClientRect())
            .sort((x, y) => x.left - y.left);
          return parts[0].right <= parts[1].left && parts[1].right <= parts[2].left && parts[2].height <= 48;
        });
        expect(fits, `header at ${at}`).toBe(true);
      }
    }
    await expect
      .poll(() => hero.locator("img").evaluateAll((all) => all.every((i) => (i as HTMLImageElement).naturalWidth > 0)))
      .toBe(true);
  });
}

test("C: hover moves only card artwork and the header stays put after scrolling", async ({ page }) => {
  await page.goto("/");
  const card = page.locator(".service-row").first();
  await card.scrollIntoViewIfNeeded();
  await expect(page.locator(".service-index li").first()).toHaveCSS("opacity", "1");
  await card.evaluate((el) =>
    Promise.all(
      el
        .getAnimations({ subtree: true })
        .filter((animation) => animation.timeline instanceof DocumentTimeline)
        .map((animation) => animation.finished),
    ),
  );
  const copy = card.locator(".service-row-text");
  const [before, words] = [await box(card), await box(copy)];
  await card.hover();
  await expect(card.locator("img")).toHaveCSS("scale", "1.045");
  expect(await box(card)).toEqual(before);
  const after = await box(copy);
  near(after.x, words.x);
  near(after.y, words.y);
  near(after.width, words.width);
  near(after.height, words.height);
  const header = await box(page.locator(".site-header"));
  const logo = await box(page.locator(".mast .logo"));
  await page.evaluate(() => scrollTo(0, 600));
  await expect.poll(async () => (await box(page.locator(".site-header"))).y).toBe(6);
  await expect.poll(async () => (await box(page.locator(".mast .logo"))).x).toBe(36);
  expect((await box(page.locator(".mast .logo"))).y).toBe(logo.y - header.y + 6);
  await page.locator('.mast [data-nav="2"]').click();
  await tab(page);
  await page.keyboard.press("Escape");
  await tab(page);
  expect(await page.evaluate(() => scrollY)).toBe(600);
});

test("B: one tab stop per control with an unclipped focus ring", async ({ page }) => {
  await page.goto("/");
  const order: string[] = [];
  for (let i = 0; i < 12; i++) {
    await tab(page);
    order.push(
      await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const style = getComputedStyle(el);
        if (style.outlineStyle !== "solid" || parseFloat(style.outlineWidth) < 2 || style.overflow === "hidden")
          return `bad ring on ${el.className}`;
        return el.dataset.nav ?? el.dataset.card ?? el.className.split(" ")[0];
      }),
    );
  }
  expect(order).toEqual([
    "skip",
    "logo",
    "text-link",
    "2",
    "17",
    "19",
    "text-link",
    "text-link",
    "language",
    "btn",
    "btn",
    "text-link",
  ]);
  await expect(page).toHaveURL("/");
});

for (const l of ["en", "ar"] as const) {
  test(`B ${l}: CTA keeps its size through hover, press, cancel and activation`, async ({ page, browserName }) => {
    await page.goto(href(l, 1));
    const button = cta(page);
    const surface = button.locator(".action-surface");
    const rest = await box(button);
    expect(Math.round(rest.height)).toBe(56);
    expect((await rounded(button.locator(".action-circle"))).slice(2)).toEqual([44, 44]);
    await expect(button.locator(".glyph")).toHaveCount(1);
    await button.hover();
    const arrow = button.locator(".glyph svg");
    await expect(arrow).toHaveCSS("animation-name", "arrow-flight");
    const [out, back] = await arrow.evaluate((svg) => {
      const [flight] = svg.getAnimations();
      const disc = svg.closest(".action-circle")!.getBoundingClientRect();
      flight.pause();
      const offset = (t: number) => {
        flight.currentTime = t;
        const r = svg.getBoundingClientRect();
        return [r.x + r.width / 2 - disc.x - disc.width / 2, r.y + r.height / 2 - disc.y - disc.height / 2].map(
          (n) => Math.sign(Math.round(n)) + 0,
        );
      };
      const seen = [offset(180), offset(300)];
      flight.finish();
      return seen;
    });
    const side = l === "ar" ? -1 : 1;
    expect(out).toEqual([side, 0]);
    expect(back).toEqual([-side, 0]);
    await expect.poll(() => surface.evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--wave")))).toBe(1);
    await expect(surface).toHaveCSS("color", "rgb(7, 31, 67)");
    expect(await box(button)).toEqual(rest);
    await page.mouse.down();
    await expect(surface).toHaveCSS("scale", "0.98");
    expect(await box(button)).toEqual(rest);
    await page.mouse.move(rest.x - 80, rest.y);
    await page.mouse.up();
    // Firefox takes this for dragging the link and keeps it pressed until the drag ends.
    if (browserName !== "firefox") await expect(surface).toHaveCSS("scale", "none");
    await expect(page).toHaveURL(href(l, 1));
    await button.click();
    await expect(page).toHaveURL(href(l, 28));
  });
}

test("B: a touch scroll that starts on the CTA does not activate it", async ({ browserName, browser, baseURL }) => {
  test.skip(browserName !== "chromium", "Needs Chromium's developer tools protocol");
  const page = await browser.newPage({
    baseURL,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  await page.goto("/");
  const target = await box(cta(page));
  const session = await page.context().newCDPSession(page);
  const x = target.x + target.width / 2,
    y = target.y + target.height / 2;
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  for (let i = 1; i <= 10; i++)
    await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - i * 20 }] });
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
  const frame = () =>
    page.locator(".home-hero-media").evaluate((el) => {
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
  expect(image.x).toBeLessThanOrEqual(0.5);
  expect(image.y).toBeLessThanOrEqual(0.5);
  expect(image.x + image.width).toBeGreaterThanOrEqual(1439.5);
  expect(image.y + image.height).toBeGreaterThanOrEqual(899.5);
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

const planeAt = (page: Page) =>
  page.locator(".airplane").evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, mode: (el as HTMLElement).dataset.mode };
  });

for (const path of ["/", "/ar/"]) {
  test(`${path}: the airplane circles the hero, then keeps its distance from the pointer`, async ({ page }) => {
    await page.goto(path);
    const plane = page.locator(".airplane");
    await expect(plane).toHaveAttribute("data-ready", "true");
    await expect(plane).toHaveAttribute("aria-hidden", "true");
    const trails = page.locator(".plane-trail");
    await expect(trails).toHaveCount(1);
    for (const layer of [plane, trails, page.locator(".plane-cord")])
      await expect(layer).toHaveCSS("pointer-events", "none");
    // White over the hero, inverted past it.
    await expect(plane).toHaveAttribute("data-over", "hero");
    await expect(plane).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(plane).toHaveCSS("mix-blend-mode", "normal");
    await page.mouse.move(400, 500);
    await expect(plane).toHaveAttribute("data-mode", "route");
    const nose = () =>
      plane.evaluate((el) => {
        const m = new DOMMatrix(getComputedStyle(el).transform);
        return Math.sin(Math.atan2(m.b, m.a));
      });
    const roll = async (by: number) => {
      for (let n = 0; n < 8; n++) {
        await page.mouse.wheel(0, by);
        await page.waitForTimeout(60);
      }
      return nose();
    };
    expect(await roll(200)).toBeGreaterThan(0.8);
    await expect(plane).toHaveAttribute("data-mode", "follow");
    // Engines pace wheel events differently, so this only asks for a clear climb.
    expect(await roll(-90)).toBeLessThan(-0.5);
    await page.mouse.wheel(0, 1200);
    await page.waitForTimeout(1500);
    await expect(plane).toHaveCSS("mix-blend-mode", "difference");
    for (const [x, y] of [
      [1000, 300],
      [420, 620],
    ]) {
      await page.mouse.move(x, y, { steps: 8 });
      // It arrives late, then circles without ever landing on the pointer.
      const { radius, breathe, squash } = flight.orbit;
      const away = async () => {
        const p = await planeAt(page);
        return Math.hypot(p.x - x, p.y - y);
      };
      expect(await away()).toBeGreaterThan(radius * 1.3);
      await expect.poll(away).toBeLessThan(radius + breathe * 2);
      await page.waitForTimeout(1200);
      const sides = new Set<string>();
      for (let n = 0; n < 24; n++) {
        const p = await planeAt(page),
          distance = Math.hypot(p.x - x, p.y - y);
        expect(distance).toBeGreaterThan(radius * squash * 0.6);
        expect(distance).toBeLessThan(radius + breathe * 2);
        sides.add(`${p.x > x}${p.y > y}`);
        await page.waitForTimeout(200);
      }
      expect(sides.size).toBe(4);
    }
    await page.evaluate(() => scrollTo(0, 0));
    await expect(plane).toHaveAttribute("data-mode", "route");
  });
}

test("the airplane stays off phones and tablets", async ({ browser, baseURL }) => {
  for (const [width, height] of [
    [390, 844],
    [820, 1180],
    [1180, 820],
    [1366, 1024],
  ]) {
    const page = await browser.newPage({ baseURL, viewport: { width, height }, hasTouch: true, isMobile: true });
    const flags: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("/flags/")) flags.push(request.url());
    });
    for (const path of ["/", "/ar/consultation/"]) {
      await page.goto(path, { waitUntil: "load" });
      await page.waitForTimeout(400);
      await expect(page.locator(".airplane"), `${path} ${width}`).toBeHidden();
      await expect(page.locator(".airplane")).not.toHaveAttribute("data-ready");
      await expect(page.locator(".plane-trail")).toBeHidden();
    }
    // Nothing is downloaded for it either.
    expect(flags).toEqual([]);
    await page.close();
  }
});

test("the airplane is absent with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".airplane")).toBeHidden();
});

test("the airplane tows the European flag, then one country at a time", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto("/");
  const plane = page.locator(".airplane");
  await expect(plane).toHaveAttribute("data-flag", flagTour[0]);
  const started = Date.now();
  await expect(plane).toHaveAttribute("data-flag", flagTour[1], { timeout: 30000 });
  expect(Date.now() - started).toBeGreaterThan(5000);
});

test("the airplane flies on every page", async ({ page }) => {
  for (const id of [2, 9, 18, 20, 25, 27, 33]) {
    await page.goto(href("en", id));
    await expect(page.locator(".airplane"), href("en", id)).toHaveAttribute("data-ready", "true");
    await expect(page.locator(".airplane")).toHaveCount(1);
  }
});

for (const [width, height, path] of [
  [1440, 900, "/consultation/"],
  [1440, 900, "/ar/consultation/"],
  [1024, 768, "/consultation/"],
] as const) {
  test(`${path} at ${width}px: the airplane stays calm and out of the form`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(path);
    const plane = page.locator(".airplane");
    await expect(plane).toHaveAttribute("data-ready", "true");
    await expect(plane).toHaveAttribute("data-mode", "calm");
    const form = page.locator("[data-plane-quiet]");
    const area = (await form.boundingBox())!;
    await page.mouse.move(area.x + area.width / 2, area.y + 100);
    // Watches every frame, also while the page scrolls, for the plane, its tow line and its flag.
    const { touched, fastest } = await page.evaluate(async () => {
      const plane = document.querySelector<HTMLElement>(".airplane")!,
        zone = document.querySelector("[data-plane-quiet]")!;
      const layers = [...document.querySelectorAll<HTMLCanvasElement>(".plane-trail, .plane-cord")];
      let touched = 0,
        fastest = 0,
        last: { x: number; y: number; t: number; scroll: number } | undefined;
      const began = performance.now();
      while (performance.now() - began < 6000) {
        const t = await new Promise<number>(requestAnimationFrame),
          passed = t - began;
        if (passed > 3000 && passed < 4500) scrollTo({ top: (passed - 3000) / 4, behavior: "instant" });
        const p = plane.getBoundingClientRect(),
          z = zone.getBoundingClientRect(),
          hidden = plane.hasAttribute("data-hidden");
        const x = (p.left + p.right) / 2,
          y = (p.top + p.bottom) / 2;
        if (!hidden && p.right > z.left && p.left < z.right && p.bottom > z.top && p.top < z.bottom) touched++;
        if (!hidden && Math.round(passed / 16) % 12 === 0)
          for (const layer of layers) {
            const k = layer.width / innerWidth,
              left = Math.max(0, z.left) * k,
              top = Math.max(0, z.top) * k;
            const w = Math.min(innerWidth, z.right) * k - left,
              h = Math.min(innerHeight, z.bottom) * k - top;
            if (
              w > 1 &&
              h > 1 &&
              layer
                .getContext("2d")!
                .getImageData(left, top, w, h)
                .data.some((v, i) => i % 4 === 3 && v > 0)
            )
              touched++;
          }
        if (last && passed < 2800)
          fastest = Math.max(fastest, Math.hypot(x - last.x, y - last.y) / Math.max(0.008, (t - last.t) / 1000));
        last = { x, y, t, scroll: scrollY };
      }
      return { touched, fastest };
    });
    expect(touched).toBe(0);
    expect(fastest).toBeLessThan(flight.speed);
  });
}

test("the flag never folds onto the airplane, however it is chased", async ({ page }) => {
  await page.goto("/about/");
  await expect(page.locator(".airplane")).toHaveAttribute("data-ready", "true");
  // Measures every piece of cloth as it is drawn.
  await page.evaluate(() => {
    const plane = document.querySelector(".airplane")!;
    const layer = document.querySelector<HTMLCanvasElement>(".plane-trail")!;
    const context = layer.getContext("2d")!;
    const draw = context.drawImage.bind(context) as (...all: unknown[]) => void;
    const seen = { gap: Infinity, pieces: 0 };
    Object.assign(window, { seen });
    context.drawImage = (...all: unknown[]) => {
      const [x, y, w, h] = all.slice(5) as number[];
      const { left, right, top, bottom } = plane.getBoundingClientRect();
      const matrix = context.getTransform();
      const density = layer.width / innerWidth;
      for (const [cx, cy] of [
        [x, y],
        [x + w, y],
        [x, y + h],
        [x + w, y + h],
        [x, y + h / 2],
      ]) {
        const spot = matrix.transformPoint({ x: cx, y: cy });
        const gap = Math.hypot(spot.x / density - (left + right) / 2, spot.y / density - (top + bottom) / 2);
        seen.gap = Math.min(seen.gap, gap);
      }
      seen.pieces++;
      draw(...all);
    };
  });
  for (let i = 0; i < 40; i++) {
    await page.mouse.move(400 + ((i * 211) % 500), 250 + ((i * 137) % 350));
    await page.mouse.wheel(0, i % 8 < 4 ? 220 : -220);
    await page.waitForTimeout(120);
  }
  const seen = await page.evaluate(() => (window as unknown as { seen: { gap: number; pieces: number } }).seen);
  expect(seen.pieces).toBeGreaterThan(100);
  expect(seen.gap).toBeGreaterThan(flight.plane / 2);
});
