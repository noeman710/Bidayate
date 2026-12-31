import { paths } from "../content/staff";
import manifest from "./routes.json";
import { expect, test, type Page } from "@playwright/test";
import { href, locales } from "../content/routes";
import { signIn } from "./helpers";

const screens = {
  home: href("en", 1),
  services: href("en", 2),
  family: href("en", 6),
  destinations: href("en", 17),
  resources: href("en", 19),
  article: href("en", 24, "family-reunification"),
  consultation: href("en", 28),
  "arabic-home": href("ar", 1),
  "arabic-form": href("ar", 28),
};

async function checkLayout(page: Page, name: string, width: number) {
  await page.setViewportSize({ width, height: width > 700 ? 960 : 844 });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      Array.from(document.images)
        .filter((img) => {
          const r = img.getBoundingClientRect();
          // Lazy images outside a horizontal rail never load.
          return r.top < innerHeight && r.left < innerWidth && r.right > 0 && img.clientWidth;
        })
        // Resizing can swap the chosen source mid-decode; a broken image fails twice.
        .map((img) => img.decode().catch(() => img.decode())),
    );
  });
  await expect(page.locator("main h1")).toBeVisible();
  // Charts need a frame to redraw at the new width.
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth), {
      message: `${name} at ${width}px`,
      timeout: 2000,
    })
    .toBeLessThanOrEqual(0);
}

test("responsive public templates, Arabic and staff inbox render without browser errors", async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("response", (response) => {
    if (response.status() >= 400) errors.push(response.url());
  });
  const widths = [1440, 1024, 390, 360];
  for (const [name, path] of Object.entries(screens)) {
    await page.goto(path);
    if (path.endsWith("/consultation/")) await expect(page.locator("input[name=name]")).toBeVisible();
    for (const width of widths) await checkLayout(page, name, width);
  }
  for (const locale of locales) {
    await page.goto(href(locale, 15));
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    for (const width of [360, 720, 1280]) await checkLayout(page, `${locale}-service`, width);
  }
  await signIn(page);
  for (const path of [paths.overview, paths.inbox, paths.create]) {
    await page.goto(path);
    for (const width of widths) await checkLayout(page, path, width);
  }
  expect(errors).toEqual([]);
});

test("one gap separates sections on every page, from 80px on phones to 144px on desktop", async ({ page }) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of [...new Set(manifest.publicRoutes.map((route) => route.example)), "/destinations/france/"]) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    for (const [width, gap] of [
      [1920, 144],
      [1440, 144],
      [820, 107],
      [390, 82],
      [360, 80],
    ]) {
      await page.setViewportSize({ width, height: 900 });
      const gaps = await page.evaluate((gap) => {
        const shown = [...document.querySelectorAll("main > *")].filter((el) => {
          const style = getComputedStyle(el);
          return style.display !== "none" && style.position !== "fixed" && el.getBoundingClientRect().height > 0;
        });
        return shown
          .slice(1)
          .map((el, i) => Math.round(el.getBoundingClientRect().top - shown[i].getBoundingClientRect().bottom))
          .filter((size) => Math.abs(size - gap) > 1);
      }, gap);
      expect(gaps, `${path} at ${width}px`).toEqual([]);
    }
  }
});

test("the uploaded mark is the site icon", async ({ page, request }) => {
  await page.goto("/");
  for (const rel of ["icon", "apple-touch-icon"]) {
    const links = page.locator(`link[rel="${rel}"]`);
    expect(await links.count()).toBeGreaterThan(0);
    for (const link of await links.all()) {
      const icon = await request.get((await link.getAttribute("href"))!);
      expect(icon.status()).toBe(200);
      expect(icon.headers()["content-type"]).toMatch(/^image\//);
    }
  }
});
