import { expect, test, type Locator, type Page } from "@playwright/test";
import sharp from "sharp";

const wave = (target: Locator) => target.evaluate(el => Number(getComputedStyle(el).getPropertyValue("--wave")));

/** Holds the fill part-way and reports whether the left and right ends are covered. */
async function midway(page: Page, target: Locator) {
  await target.hover();
  await target.evaluate(el => {
    for (const a of el.getAnimations()) { a.pause(); a.currentTime = (a as CSSTransition).transitionProperty === "--wave" ? 150 : 0; }
  });
  const { data, info } = await sharp(await target.screenshot()).raw().toBuffer({ resolveWithObject: true });
  const sky = (x: number) => {
    const i = (Math.round(info.height * 0.5) * info.width + Math.round(info.width * x)) * info.channels;
    return Math.abs(data[i] - 105) + Math.abs(data[i + 1] - 183) + Math.abs(data[i + 2] - 248) < 24;
  };
  const ends = [sky(0.08), sky(0.92)];
  await target.evaluate(el => el.getAnimations().forEach(a => a.finish()));
  return ends;
}

for (const [path, ends] of [["/about/", [true, false]], ["/ar/about/", [false, true]]] as const) {
  test(`${path}: hover fill travels from the reading start`, async ({ page }) => {
    await page.goto(path);
    for (const target of [page.locator(".mast .nav-list > li > .text-link").first(), page.locator(".mast .primary > .action-surface")]) {
      expect(await midway(page, target)).toEqual(ends);
      await expect(target).toHaveCSS("background-color", "rgb(105, 183, 248)");
      await page.mouse.move(700, 500);
      await expect.poll(() => wave(target)).toBe(0);
    }
  });
}

test("every sky hover surface shares the fill", async ({ page }) => {
  await page.goto("/");
  for (const [control, surface] of [
    [".mast .language", ""], [".dial-controls .action", " .action-surface"], [".dial-explore", ""],
    [".blog-all", " .action-surface"], [".faq button[aria-expanded=false]", " .accordion-plus"],
    [".closing-split .text-link", ""], [".foot .text-link", ""],
  ]) {
    if (control === ".dial-controls .action") await page.goto("/about/");
    if (control === ".blog-all") await page.goto("/");
    const target = page.locator(control).first();
    await target.hover();
    await expect.poll(() => wave(page.locator(control + surface).first()), { message: control }).toBe(1);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  const link = page.locator(".mast .nav-list > li > .text-link").first();
  await link.hover();
  expect(await link.evaluate(el => [getComputedStyle(el).backgroundColor, el.getAnimations().length])).toEqual(["rgb(105, 183, 248)", 0]);
});
