import { expect, test, type Locator } from "@playwright/test";

const opacity = (target: Locator) => target.evaluate(el => Number(getComputedStyle(el).opacity));

test("the logo opens the top of Home from anywhere", async ({ page }) => {
  for (const [path, logo] of [["/", ".mast .logo"], ["/", "footer .logo"], ["/about/", ".mast .logo"], ["/about/", "footer .logo"]]) {
    await page.goto(path);
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    await page.evaluate(() => scrollTo(0, 3000));
    await page.locator(logo).click();
    await expect(page).toHaveURL("/");
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    await expect(page.locator(".home-hero h1")).toBeInViewport();
  }
});

test("content below the fold arrives in a stagger and settles", async ({ page }) => {
  await page.goto("/");
  const values = page.locator(".about-values li");
  await expect.poll(() => opacity(values.first())).toBe(0);
  await values.first().evaluate(el => scrollTo(0, el.getBoundingClientRect().top + scrollY - 300));
  await expect.poll(() => values.evaluateAll(all => all.map(el => Number(el.getAnimations()[0]?.effect?.getTiming().delay ?? -1)).join())).toMatch(/^\d/);
  const delays = await values.evaluateAll(all => all.map(el => Number(el.getAnimations()[0]?.effect?.getTiming().delay)));
  expect(delays[1]).toBeGreaterThan(delays[0]);
  expect(delays[2]).toBeGreaterThan(delays[1]);
  await expect.poll(() => values.evaluateAll(all => all.every(el => !el.getAnimations().length && getComputedStyle(el).opacity === "1"))).toBe(true);

  const last = page.locator(".faq-more");
  await expect.poll(() => opacity(last)).toBe(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => opacity(last)).toBe(1);
});

test("the logo on navy is entirely white", async ({ page, request }) => {
  await page.goto("/contact/");
  const src = await page.locator("footer .logo img").getAttribute("src");
  const svg = await (await request.get(src!)).text();
  expect([...new Set([...svg.matchAll(/fill="(#[^"]+)"/g)].map(m => m[1].toUpperCase()))]).toEqual(["#FFFFFF"]);
});
