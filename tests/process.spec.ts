import { rounded } from "./helpers";
import { expect, test, type Page } from "@playwright/test";
import { processEntries, processFor } from "../content/process";
import { href, locales } from "../content/routes";
import { text } from "../messages/site";

const seek = (page: Page, f: number, extra = 0) =>
  page.evaluate(
    ([f, extra]) => {
      const s = document.querySelector<HTMLElement>(".process")!,
        panel = s.querySelector<HTMLElement>(".process-panel")!;
      const top = parseFloat(getComputedStyle(panel).top);
      scrollTo(0, s.getBoundingClientRect().top + scrollY - top + (s.offsetHeight - panel.offsetHeight) * f + extra);
    },
    [f, extra],
  );
const fills = (page: Page) =>
  page
    .locator(".progress-fill")
    .evaluateAll((all) => all.map((f) => Number((f as HTMLElement).style.getPropertyValue("--fill"))));
const open = async (page: Page, path = "/") => {
  await page.goto(path);
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await seek(page, 0, 2);
  const loaded = () =>
    page
      .locator(".process-stage img")
      .evaluateAll((all) => all.every((i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth));
  await expect.poll(loaded).toBe(true);
};

for (const l of locales) {
  test(`${l}: the process sits on the grid and fits below the header`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await open(page, href(l, 1));
    const s = page.locator(".process");
    await expect(s.locator("h2")).toHaveText(text(l, "processTitle"));
    await expect(s.locator(".process-number")).toHaveText(["01", "02", "03"]);
    await expect(s.locator("h3")).toHaveText(processFor(l).map((p) => p.title));
    await expect(s.locator("a")).toHaveCount(1);
    for (const [width, height] of [
      [1920, 1080],
      [1440, 960],
      [1280, 720],
      [1024, 700],
    ]) {
      await page.setViewportSize({ width, height });
      await seek(page, 0);
      await expect
        .poll(
          () =>
            s.evaluate((el) => {
              const r = (q: string) => el.querySelector(q)!.getBoundingClientRect();
              const box = el.getBoundingClientRect(),
                panel = r(".process-panel"),
                list = r(".process-steps"),
                step = r(".process-step");
              const rtl = document.documentElement.dir === "rtl";
              const half = (box.width - 24) / 2;
              return [
                Math.round(panel.width - half),
                Math.round(list.width - half),
                Math.round(rtl ? box.right - panel.right : panel.left - box.left),
                Math.round(rtl ? list.left - box.left : box.right - list.right),
                Math.round(step.top - panel.top),
                panel.bottom <= innerHeight ? 0 : 1,
              ].map((n) => n || 0);
            }),
          `${width}px`,
        )
        .toEqual([0, 0, 0, 0, 0, 0]);
    }
    expect(errors).toEqual([]);
  });
}

test("scrolling drives the photograph and progress in both directions", async ({ page }) => {
  await open(page);
  const panel = page.locator(".process-panel"),
    active = page.locator(".process-step[data-active]"),
    layers = page.locator(".process-layer");
  const header = (await page.locator(".site-header").boundingBox())!.height;
  expect(Math.round((await panel.boundingBox())!.y)).toBe(Math.round(header + 24));
  await expect(active).toHaveAttribute("data-step", processEntries[0].id);
  const stage = await rounded(page.locator(".process-stage"));

  await seek(page, 0.55);
  await expect(active).toHaveAttribute("data-step", processEntries[1].id);
  expect(await layers.nth(1).evaluate((el) => (el as HTMLElement).style.clipPath)).toMatch(/^inset\([\d.]+% 0% 0%/);
  await expect(layers.nth(0)).toBeHidden();
  await expect.poll(async () => (await fills(page))[0]).toBe(1);
  expect(await rounded(page.locator(".process-stage"))).toEqual(stage);

  await seek(page, 1);
  await expect(active).toHaveAttribute("data-step", processEntries[2].id);
  await expect.poll(() => fills(page)).toEqual([1, 1, 1]);
  await expect(layers.nth(1)).toBeHidden();

  await seek(page, 0.55);
  await expect(active).toHaveAttribute("data-step", processEntries[1].id);
  expect(await layers.nth(1).evaluate((el) => (el as HTMLElement).style.clipPath)).toMatch(/^inset\(0% 0% [\d.]+%/);

  await seek(page, 1, 300);
  expect((await panel.boundingBox())!.y).toBeLessThan(header - 200);
});

test("segments scroll to their step and the button opens the form", async ({ page }) => {
  await open(page);
  const segments = page.locator(".progress-segment");
  await segments.nth(2).click();
  await expect(segments.nth(2)).toHaveAttribute("aria-current", "step");
  await expect.poll(() => fills(page)).toEqual([1, 1, 1]);
  await segments.nth(1).focus();
  await page.keyboard.press("Enter");
  await expect(segments.nth(1)).toHaveAttribute("aria-current", "step");
  await expect.poll(async () => (await fills(page))[2]).toBe(0);
  await page
    .locator(".process")
    .getByRole("link", { name: text("en", "processStart") })
    .click();
  await expect(page).toHaveURL(href("en", 28));
});

for (const [width, reducedMotion] of [
  [390, "no-preference"],
  [820, "no-preference"],
  [1440, "reduce"],
] as const) {
  test(`static process at ${width}px with ${reducedMotion} motion`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion });
    await page.goto(href("ar", 1));
    await expect(page.locator(".process-stage")).toBeHidden();
    await expect(page.locator(".process-progress")).toBeHidden();
    await expect(page.locator(".process-photo:visible")).toHaveCount(3);
    const last = (await page.locator(".process-step").last().boundingBox())!;
    expect((await page.locator(".process a").boundingBox())!.y).toBeGreaterThan(last.y + last.height);
  });
}
