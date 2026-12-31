import { tab } from "./helpers";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { menus } from "../content/navigation";
import { href, locales } from "../content/routes";
import { text } from "../messages/site";

const box = async (target: Locator) => (await target.boundingBox())!;
const trigger = (page: Page, id: number) => page.locator(`.mast [data-nav="${id}"]`);
const shown = (page: Page, id: number) => page.locator(`#menu-${id} .mega-layer[data-shown]`);
const shell = (page: Page) => page.locator(".mega-shell");

async function glide(page: Page, from: Locator, to: Locator) {
  const [a, b] = [await box(from), await box(to)];
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, {
    steps: Math.max(8, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 60)),
  });
}

test("header triggers are text only and form chevrons remain", async ({ page }) => {
  await page.goto("/consultation/");
  await expect(page.locator(".site-header .down")).toHaveCount(0);
  await expect(page.locator(".mast .language .glyph")).toHaveCount(1);
  await expect(page.locator(".mast .actions .action-circle")).toHaveCount(1);
  await expect(page.locator('main [data-field="language"] .down')).toHaveCount(1);
  await expect(page.locator("footer .language .down")).toHaveCount(1);
  const bare = await page.locator(".mast [data-nav]").evaluateAll((all) =>
    all.every((el) => {
      const s = getComputedStyle(el);
      const label = el.firstElementChild!.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return (
        el.children.length === 1 &&
        s.paddingLeft === s.paddingRight &&
        r.height >= 44 &&
        Math.abs(label.left - r.left - (r.right - label.right)) < 1 &&
        // Only the hover fill may exist, and it stays hidden at rest.
        getComputedStyle(el, "::after").content === "none" &&
        (getComputedStyle(el, "::before").content === "none" || getComputedStyle(el, "::before").opacity === "0")
      );
    }),
  );
  expect(bare).toBe(true);
});

test("hover journey: dissolve, diagonal travel, category switch and selection", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".sideways")).toHaveAttribute("data-pinned");
  const main = await box(page.locator("main"));
  const services = trigger(page, 2);
  await services.locator("span").hover();
  await expect(services).toHaveAttribute("aria-expanded", "true");
  await expect(services).toHaveCSS("background-color", "rgb(105, 183, 248)");
  await expect(services).toHaveCSS("color", "rgb(7, 31, 67)");
  await expect(shell(page)).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(shell(page)).toHaveCSS("border-bottom-left-radius", "32px");
  await expect(shell(page)).toHaveCSS("box-shadow", "none");
  await expect.poll(async () => Math.round((await box(shell(page))).height)).toBe(550);
  expect(await box(shell(page))).toMatchObject({ x: 0, y: 80, width: 1440 });
  expect(await box(page.locator("main"))).toEqual(main);
  const photo = await box(page.locator("#menu-2 .mega-feature"));
  expect([photo.x, photo.width, photo.height].map(Math.round)).toEqual([496, 920, 518]);

  const copy = await page.locator("#menu-2 .mega-copy").innerText();
  await expect(shown(page, 2)).toHaveAttribute("data-photo", menus[2].feature.photo.name);
  const links = page.locator("#menu-2 .mega-links a");
  for (const [i, item] of menus[2].items.entries()) {
    await links.nth(i).hover();
    await expect(shown(page, 2)).toHaveAttribute("data-photo", item.photo.name);
  }
  await expect(shown(page, 2)).toHaveCSS("opacity", "1");
  expect(await page.locator("#menu-2 .mega-copy").innerText()).toBe(copy);

  const action = page.locator("#menu-2 .mega-copy a");
  await glide(page, links.last(), action);
  await expect(services).toHaveAttribute("aria-expanded", "true");
  await expect(shown(page, 2)).toHaveAttribute("data-photo", menus[2].feature.photo.name);

  await page.evaluate(() => {
    const el = document.querySelector(".mega-shell")!;
    const seen: number[] = [];
    (window as unknown as { seen: number[] }).seen = seen;
    const tick = () => {
      seen.push(el.getBoundingClientRect().height);
      if (seen.length < 90) requestAnimationFrame(tick);
    };
    tick();
  });
  await trigger(page, 19).hover();
  await expect(trigger(page, 19)).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#menu-2")).toHaveAttribute("inert", "");
  await expect(page.locator("#menu-2")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("#menu-2 .mega-links a").first()).toBeHidden();
  await expect(page.locator("#menu-19 .mega-side")).toHaveCSS("opacity", "1");
  expect(await page.evaluate(() => Math.min(...(window as unknown as { seen: number[] }).seen))).toBeGreaterThanOrEqual(
    549,
  );
  await expect(page).toHaveURL("/");

  // Rapid switching leaves exactly one panel.
  for (const id of [17, 2, 19, 17]) {
    await trigger(page, id).hover();
    await expect(trigger(page, id)).toHaveAttribute("aria-expanded", "true");
  }
  await expect(page.locator('.mega[data-phase="leaving"]')).toHaveCount(0);
  await expect(shown(page, 17)).toHaveAttribute("data-photo", menus[17].feature.photo.name);
  await page.locator('#menu-17 a[href="/destinations/spain/"]').click();
  await expect(page).toHaveURL("/destinations/spain/");
  await expect(shell(page)).toHaveAttribute("data-state", "closed");
});

test("re-entry, keyboard access, outside click and a scrolled inner page", async ({ page }) => {
  await page.goto("/services/visas/");
  await page.evaluate(() => scrollTo(0, 500));
  const resources = trigger(page, 19);
  await resources.hover();
  await expect(resources).toHaveAttribute("aria-expanded", "true");
  await page.mouse.move(700, 900);
  await resources.hover();
  await page.waitForTimeout(400);
  await expect(resources).toHaveAttribute("aria-expanded", "true");
  await page.mouse.click(700, 900);
  await expect(resources).toHaveAttribute("aria-expanded", "false");

  await resources.focus();
  await page.keyboard.press("Enter");
  const links = page.locator("#menu-19 a");
  for (let i = 0; i < (await links.count()); i++) {
    await tab(page);
    await expect(links.nth(i)).toBeFocused();
    if (i < menus[19].items.length)
      await expect(shown(page, 19)).toHaveAttribute("data-photo", menus[19].items[i].photo.name);
  }
  await tab(page);
  await expect(resources).toHaveAttribute("aria-expanded", "false");
  await resources.press("Enter");
  await tab(page);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/blog/");
});

test("reduced motion changes state at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await trigger(page, 2).click();
  expect((await box(shell(page))).height).toBeGreaterThan(400);
  await trigger(page, 19).click();
  await expect(page.locator("#menu-19")).toHaveAttribute("data-phase", "open");
  await expect(page.locator("#menu-2")).toBeHidden();
  await page.locator("#menu-19 .mega-links a").first().hover();
  expect(await shown(page, 19).evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
});

for (const l of locales) {
  test(`${l}: menus fit and mirror`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const [width, height] of [
      [1440, 900],
      [1366, 768],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto(href(l, 1));
      for (const menu of Object.values(menus)) {
        await trigger(page, menu.id).click();
        const panel = page.locator(`#menu-${menu.id}`);
        await expect(panel.locator(".mega-overview")).toHaveText(text(l, menu.overview));
        await expect(panel.locator(".mega-title")).toHaveText(text(l, menu.feature.title));
        const [side, photo, frame] = await Promise.all(
          [panel.locator(".mega-side"), panel.locator(".mega-feature"), shell(page)].map(box),
        );
        const [left, right] = l === "ar" ? [photo, side] : [side, photo];
        expect(
          [
            photo.y - 64,
            frame.x + frame.width - right.x - right.width,
            frame.y + frame.height - photo.y - photo.height,
            left.x - frame.x,
          ].map(Math.round),
        ).toEqual([24, 24, 24, 24]);
        expect(photo.y + photo.height).toBeLessThan(height);
        expect(
          await panel.locator(".mega-scroll").evaluate((el) => el.scrollHeight - el.clientHeight),
        ).toBeLessThanOrEqual(1);
      }
    }
  });

  test(`${l}: drawer accordion and feature strip`, async ({ browser, baseURL }) => {
    const page = await browser.newPage({
      baseURL,
      hasTouch: true,
      isMobile: true,
      viewport: { width: 375, height: 667 },
      reducedMotion: "reduce",
    });
    await page.goto(href(l, 1));
    await page.locator(".mobile-menu").tap();
    const drawer = page.getByRole("dialog");
    await expect(drawer.locator(".down")).toHaveCount(0);
    await drawer.locator('[data-nav="2"]').tap();
    await expect(drawer.locator('[data-nav="2"] .minus')).toBeVisible();
    await drawer.locator('[data-nav="19"]').tap();
    await expect(drawer.locator('.nav-list [aria-expanded="true"]')).toHaveCount(1);
    await expect(drawer.locator("#drawer-19 .overview")).toBeVisible();
    const strip = drawer.locator(".mega-strip");
    await expect(strip).toHaveCSS("scroll-snap-type", "x mandatory");
    expect(await strip.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    expect(await drawer.locator(".drawer-body").evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(
      0,
    );
    await strip.locator('[data-card="19"] a').tap();
    await expect(page).toHaveURL(href(l, 20));
    await page.close();
  });
}
