import { tab, rounded } from "./helpers";
import { expect, test, type Locator } from "@playwright/test";
import { href, locales, prefix, sitemapRoute, title } from "../content/routes";
import { text } from "../messages/site";

const shift = (target: Locator) =>
  target.evaluate((el) => {
    const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
    return { x: m.e, y: m.f };
  });

for (const l of locales) {
  test(`${l}: sitemap is server-rendered and every link resolves`, async ({ page, request }) => {
    const path = href(l, sitemapRoute);
    const html = await (await request.get(path)).text();
    expect(html).toContain(`<link rel="canonical" href="http://localhost:3000${path}"`);
    expect(html).toContain('class="grid-12 sitemap-directory"');

    await page.goto(path);
    await expect(page.locator("main h1")).toHaveText(title(l, sitemapRoute));
    await expect(page.locator(".crumb [aria-current]")).toHaveText(title(l, sitemapRoute));
    await expect(page.locator(`.foot-columns a[href="${path}"]`)).toHaveAttribute("aria-current", "page");
    await expect(page.locator(".closing .action")).toHaveAttribute("href", href(l, 28));
    await expect(page.locator(".closing .action")).toContainText(title(l, 28));

    const urls = await page
      .locator(".sitemap-group ul a")
      .evaluateAll((all) => all.map((a) => a.getAttribute("href")!));
    expect(urls.length).toBeGreaterThan(20);
    expect(new Set(urls).size).toBe(urls.length);
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).toContain(`http://localhost:3000${path}<`);
    expect(xml).not.toMatch(/\/(404|admin|pricing|confirmation)\//);
    for (const url of urls) {
      expect(xml).toContain(`http://localhost:3000${url}<`);
      const response = await request.get(url, { maxRedirects: 0 });
      expect(response.status(), url).toBe(200);
      await response.dispose();
    }
  });
}

test("sitemap columns follow the viewport and the header stays in view", async ({ page }) => {
  await page.goto("/sitemap/");
  for (const [width, count] of [
    [1440, 3],
    [1024, 3],
    [820, 2],
    [390, 1],
  ]) {
    await page.setViewportSize({ width, height: 800 });
    const lefts = await page
      .locator(".sitemap-group")
      .evaluateAll((all) => all.map((g) => Math.round(g.getBoundingClientRect().left)));
    expect(new Set(lefts).size, `${width}px`).toBe(count);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  }
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect(page.locator(".site-header")).toHaveAttribute("data-scrolled", /.*/);
  await expect(page.locator(".mast")).toBeInViewport();
});

for (const [path, x] of [
  ["/sitemap/", 4],
  ["/ar/sitemap/", -4],
] as const) {
  test(`${path}: links respond to hover and keyboard`, async ({ page }) => {
    await page.goto(path);
    const link = page.locator(".sitemap-group a").nth(1);
    const arrow = link.locator(".glyph");
    await expect(arrow).toHaveCSS("opacity", "0");
    // Hovering a link near the fold scrolls the page, so centre it before measuring.
    await link.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const before = (await rounded(link)).slice(2);
    await link.hover();
    await expect(arrow).toHaveCSS("opacity", "1");
    await expect(link).toHaveCSS("color", "rgb(10, 109, 189)");
    await expect.poll(async () => (await shift(link.locator(".link-label"))).x).toBe(x);
    expect((await rounded(link)).slice(2)).toEqual(before);

    await page.mouse.move(0, 400);
    await link.focus();
    await tab(page);
    const next = page.locator(".sitemap-group a").nth(2);
    await expect(next).toBeFocused();
    await expect(next).toHaveCSS("outline-style", "solid");
    await expect(next.locator(".glyph")).toHaveCSS("opacity", "1");
    const target = await next.getAttribute("href");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(target!);
  });
}

test("missing addresses return a localized, unindexed 404", async ({ request }) => {
  for (const l of locales) {
    for (const path of ["/no-such-page/", "/blog/no-such-post/", "/destinations/atlantis/", "/checklists/none/"]) {
      const response = await request.get(prefix(l) + path, { maxRedirects: 0 });
      expect(response.status(), path).toBe(404);
      const html = await response.text();
      expect(html).toContain(`<html lang="${l}"`);
      expect(html).toMatch(/<meta name="robots" content="noindex/);
      expect(html).not.toContain('rel="canonical"');
      expect(html).toContain(text(l, "lostTitle"));
      await response.dispose();
    }
  }
  const unsupported = await request.get("/de/services/", { maxRedirects: 0 });
  expect(unsupported.status()).toBe(404);
  expect(await unsupported.text()).toContain('<html lang="en"');
});

for (const l of ["en", "ar"] as const) {
  test(`${l}: 404 layout and recovery actions`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error" && !m.text().includes("status of 404")) errors.push(m.text());
    });
    const missing = `${prefix(l)}/destinations/atlantis/`;
    await page.goto(missing);
    await expect(page).toHaveURL(missing);
    await expect(page.locator(".closing")).toHaveCount(0);
    await expect(page.locator("footer")).toHaveCount(1);
    const image = page.locator(".error-image");
    await expect(image).toHaveCSS("border-radius", "32px");
    const copy = (await page.locator(".not-found-copy").boundingBox())!;
    const photo = (await image.boundingBox())!;
    expect(Math.abs(copy.width - photo.width)).toBeLessThan(1);
    expect(photo.y + photo.height).toBeLessThanOrEqual(960);
    expect(copy.x < photo.x).toBe(l === "en");
    const digits = await page
      .locator(".error-digit")
      .evaluateAll((all) => all.map((d) => d.getBoundingClientRect().left));
    expect(digits).toEqual([...digits].sort((a, b) => a - b));

    await page.getByRole("link", { name: text(l, "lostSitemap") }).click();
    await expect(page).toHaveURL(href(l, sitemapRoute));
    await page.goto(missing, { waitUntil: "commit" });
    await page.getByRole("link", { name: text(l, "lostHome") }).click({ force: true });
    await expect(page).toHaveURL(href(l, 1));
    expect(errors).toEqual([]);
  });
}

test("404 digits and photograph follow the pointer and settle back", async ({ page }) => {
  await page.goto("/no-such-page/");
  const digit = page.locator(".error-digit-face").nth(1);
  await page.locator(".error-digit").nth(1).hover();
  await expect.poll(async () => (await shift(digit)).y).toBeLessThan(-8);
  const layer = page.locator(".error-image-layer");
  await page.locator(".error-image").hover({ position: { x: 10, y: 10 } });
  await expect.poll(async () => (await shift(digit)).y).toBe(0);
  await expect.poll(async () => (await shift(layer)).x).toBeGreaterThan(8);
  expect((await shift(layer)).x).toBeLessThanOrEqual(12);
  await page.mouse.move(5, 500);
  await expect.poll(async () => (await shift(layer)).x).toBe(0);
});

test("404 stays still with reduced motion and stacks on mobile", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/no-such-page/");
  expect(await page.locator(".not-found").evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
  await page.locator(".error-image").hover({ position: { x: 10, y: 10 } });
  await expect(page.locator(".error-image-layer")).toHaveCSS("transform", "none");

  await page.setViewportSize({ width: 360, height: 740 });
  const order = await page
    .locator(".error-number, .not-found h1, .not-found-copy > p, .error-actions, .error-image")
    .evaluateAll((all) => all.map((el) => el.getBoundingClientRect().top));
  expect(order).toEqual([...order].sort((a, b) => a - b));
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});
