import { expect, test } from "@playwright/test";
import { intent } from "../lib/motion";
import { paths } from "../content/staff";

test("the logo fills on every load, then the page shows and stays", async ({ page }) => {
  // Watches from the first moment: by the time a page has loaded, the logo can be full.
  await page.addInitScript(() => {
    const seen: number[] = [];
    Object.assign(window, { seen });
    const watch = () => {
      const fill = document.querySelector(".loader-fill");
      if (fill) seen.push(Number(getComputedStyle(fill).getPropertyValue("--wave")));
    };
    setInterval(watch, 16);
  });
  const filled = () => page.evaluate(() => (window as unknown as { seen: number[] }).seen);
  await page.goto("/");
  for (const visit of ["first", "reload"]) {
    await expect(page.locator(".loader"), visit).toHaveCount(0);
    const levels = await filled();
    expect(Math.min(...levels), visit).toBeLessThan(0.3);
    expect(Math.max(...levels), visit).toBeGreaterThan(0.8);
    if (visit === "first") await page.reload();
  }
  // Moving around the site does not bring it back.
  const before = (await filled()).length;
  await page.locator('footer a[href="/about/"]').first().click();
  await expect(page).toHaveURL("/about/");
  expect((await filled()).length).toBe(before);
});

test("the loading screen lasts as long as the page takes to load", async ({ browser, baseURL }) => {
  // A new visitor each time, so no picture comes from the cache.
  const visit = async (wait: number) => {
    const page = await browser.newPage({ baseURL });
    await page.route(/\.(webp|jpe?g|png|avif)|_next\/image/, async (route) => {
      await new Promise((done) => setTimeout(done, wait));
      await route.continue().catch(() => {});
    });
    await page.goto("/", { waitUntil: "commit" });
    const start = Date.now();
    await page.locator(".loader").waitFor({ state: "attached" });
    await page.locator(".loader").waitFor({ state: "detached" });
    const time = Date.now() - start;
    await page.close();
    return time;
  };
  const fast = await visit(0);
  expect(await visit(1800)).toBeGreaterThan(fast + 800);
});

test("scripts that arrive late do not bring the loading screen back", async ({ page }) => {
  await page.route(/\/_next\/static\/.*\.js/, async (route) => {
    await new Promise((done) => setTimeout(done, intent.loaderCap + 1500));
    await route.continue().catch(() => {});
  });
  await page.goto("/", { waitUntil: "commit" });
  const loader = page.locator(".loader");
  await expect(loader).toHaveCSS("opacity", "0", { timeout: intent.loaderCap + 1400 });
  const back = await page.evaluate(
    () =>
      new Promise<boolean>((done) => {
        const watch = () => {
          const el = document.querySelector(".loader");
          if (!el) return done(false);
          if (Number(getComputedStyle(el).opacity) > 0) return done(true);
          requestAnimationFrame(watch);
        };
        watch();
      }),
  );
  expect(back).toBe(false);
});

test("the loading screen leaves without scripts, and never shows with reduced motion or in the staff area", async ({
  browser,
  baseURL,
}) => {
  const plain = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await plain.goto("/");
  await expect(plain.locator(".loader")).toBeVisible();
  await expect(plain.locator(".loader")).toHaveCSS("opacity", "0", { timeout: intent.loaderCap + 3000 });
  await plain.close();
  const calm = await browser.newPage({ baseURL, reducedMotion: "reduce" });
  await calm.goto("/", { waitUntil: "commit" });
  await expect(calm.locator(".loader")).toBeHidden();
  await calm.goto(paths.login);
  await expect(calm.locator(".loader")).toHaveCount(0);
  await calm.close();
});
