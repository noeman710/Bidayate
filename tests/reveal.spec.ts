import { expect, test, type Locator } from "@playwright/test";

const opacity = (target: Locator) => target.evaluate((el) => Number(getComputedStyle(el).opacity));

test("the logo opens the top of Home from anywhere", async ({ page }) => {
  for (const [path, logo] of [
    ["/", ".mast .logo"],
    ["/", "footer .logo"],
    ["/about/", ".mast .logo"],
    ["/about/", "footer .logo"],
  ]) {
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
  const delays = await values.evaluateAll(async (all) => {
    scrollTo(0, all[0].getBoundingClientRect().top + scrollY - 300);
    for (let i = 0; i < 60; i++) {
      await new Promise(requestAnimationFrame);
      const timings = all.map((el) => el.getAnimations()[0]?.effect?.getTiming());
      if (timings.every((t) => t?.fill === "backwards")) return timings.map((t) => Number(t!.delay));
    }
    return [];
  });
  expect(delays[1]).toBeGreaterThan(delays[0]);
  expect(delays[2]).toBeGreaterThan(delays[1]);
  await expect
    .poll(() =>
      values.evaluateAll((all) =>
        all.every((el) => !el.getAnimations().length && getComputedStyle(el).opacity === "1"),
      ),
    )
    .toBe(true);

  const last = page.locator(".faq-more");
  await expect.poll(() => opacity(last)).toBe(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => opacity(last)).toBe(1);
});

test("the light footer uses the original logo and the navy variant is entirely white", async ({ page, request }) => {
  await page.goto("/contact/");
  await expect(page.locator("footer.foot")).toHaveCSS("background-color", "rgb(243, 247, 250)");
  await expect(page.locator("footer .logo img")).toHaveAttribute("src", "/bidayate.svg");
  const svg = await (await request.get("/bidayate-light.svg")).text();
  expect([...new Set([...svg.matchAll(/fill="(#[^"]+)"/g)].map((m) => m[1].toUpperCase()))]).toEqual(["#FFFFFF"]);
});
