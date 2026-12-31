import { expect, test, type Locator, type Page } from "@playwright/test";
import sharp from "sharp";

const wave = (target: Locator) => target.evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--wave")));

/** Holds the fill part-way and reports whether the left and right ends are covered. */
async function midway(page: Page, target: Locator) {
  await target.hover();
  await target.evaluate((el: HTMLElement) => {
    el.style.transition = "none";
    el.style.backgroundColor = getComputedStyle(document.body).backgroundColor;
    el.style.setProperty("--wave", "0.5");
  });
  const { data, info } = await sharp(await target.screenshot())
    .raw()
    .toBuffer({ resolveWithObject: true });
  const sky = (x: number) => {
    const i = (Math.round(info.height * 0.5) * info.width + Math.round(info.width * x)) * info.channels;
    return Math.abs(data[i] - 105) + Math.abs(data[i + 1] - 183) + Math.abs(data[i + 2] - 248) < 24;
  };
  const ends = [sky(0.08), sky(0.92)];
  await target.evaluate((el) => el.removeAttribute("style"));
  return ends;
}

for (const [path, ends] of [
  ["/about/", [true, false]],
  ["/ar/about/", [false, true]],
] as const) {
  test(`${path}: hover fill travels from the reading start`, async ({ page }) => {
    await page.goto(path);
    // The check reads pixels, so the loading screen has to be gone.
    await expect(page.locator(".loader")).toHaveCount(0);
    for (const target of [
      page.locator(".mast .nav-list > li > .text-link").first(),
      page.locator(".mast .primary > .action-surface"),
    ]) {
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
    [".mast .language", ""],
    [".dial-controls .action", " .action-surface"],
    [".dial-explore", ""],
    [".guides .action.secondary", " .action-surface"],
    [".faq button[aria-expanded=false]", " .accordion-plus"],
    [".closing-split .text-link", ""],
    [".foot .text-link", ""],
  ]) {
    if (control === ".dial-controls .action") await page.goto("/about/");
    if (control.startsWith(".guides")) await page.goto("/");
    const target = page.locator(control).first();
    await target.hover();
    await expect.poll(() => wave(page.locator(control + surface).first()), { message: control }).toBe(1);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  const link = page.locator(".mast .nav-list > li > .text-link").first();
  await link.hover();
  expect(await link.evaluate((el) => [getComputedStyle(el).backgroundColor, el.getAnimations().length])).toEqual([
    "rgb(105, 183, 248)",
    0,
  ]);
});

test("primary, white and secondary buttons share one hover, one arrow and one press", async ({ page }) => {
  await page.goto("/");
  const looks = [];
  for (const button of [
    ".mast .action.primary",
    ".home-hero .action.inverse",
    ".setup .action.inverse",
    ".guides .action.secondary",
  ]) {
    const target = page.locator(button).first(),
      surface = target.locator(".action-surface");
    await target.scrollIntoViewIfNeeded();
    await target.hover();
    await expect.poll(() => wave(surface), { message: button }).toBe(1);
    await expect(surface).toHaveCSS("background-color", "rgb(105, 183, 248)");
    looks.push(
      await surface.evaluate((el) => {
        const style = getComputedStyle(el),
          fill = getComputedStyle(el, "::before");
        return [style.getPropertyValue("--wave-t"), style.getPropertyValue("--crest"), fill.maskImage, fill.clipPath];
      }),
    );
    for (const glyph of await target.locator(".action-circle .glyph").all())
      expect(await glyph.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
    await page.mouse.down();
    await expect(surface).toHaveCSS("scale", "0.98");
    await page.mouse.move(2, 500);
    await page.mouse.up();
  }
  for (const look of looks) expect(look).toEqual(looks[0]);
});
