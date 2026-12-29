import { expect, test, type Page } from "@playwright/test";
import { countries, directoryFor } from "../content/destinations";
import { dialEntries, dialHref } from "../content/dial";
import { href, locales } from "../content/routes";
import { text } from "../messages/site";
import { choose, control, fillContact, hasValue } from "./helpers";

const current = (page: Page) => page.locator(".dial-item[aria-current]");
const seek = (page: Page, i: number) => page.evaluate(([i, last]) => {
  const track = document.querySelector<HTMLElement>(".dial-track")!;
  scrollTo(0, track.getBoundingClientRect().top + scrollY + ((track.offsetHeight - innerHeight) * i) / last);
}, [i, dialEntries.length - 1]);
const open = async (page: Page, path = "/") => {
  await page.goto(path);
  await expect(page.locator(".service-dial")).toHaveAttribute("data-ready", "true");
};

test("the dial fills the viewport and scrolling walks through every service", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await open(page);
  await expect(page.locator(".home-hero-track + .dial-track")).toHaveCount(1);
  expect(await page.locator(".site-header").evaluate(el => getComputedStyle(el, "::before").boxShadow)).toBe("none");
  await seek(page, 0);
  await expect(page.locator(".site-header")).toHaveAttribute("data-scrolled", "true");
  await expect.poll(() => page.locator(".site-header").evaluate(el => getComputedStyle(el, "::before").boxShadow)).not.toBe("none");
  const dial = page.locator(".service-dial");
  await expect(dial).toHaveCSS("background-color", "rgb(255, 255, 255)");
  for (const [i, entry] of dialEntries.entries()) {
    await seek(page, i);
    await expect(current(page)).toHaveAttribute("data-service", entry.id);
    await expect(page.locator(".dial-explore")).toHaveAttribute("href", dialHref("en", entry));
    await expect(page.locator(".dial-explore")).toHaveAccessibleName(`${text("en", "dialExplore")}: ${text("en", entry.translationKey)}`);
    await expect(page.locator(".dial-media > .dial-layer[data-active] img")).toHaveAttribute("alt", text("en", entry.imageAlt));
    const box = (await dial.boundingBox())!;
    expect([box.x, Math.round(box.y) + 0, box.width, box.height]).toEqual([0, 0, 1440, 960]);
  }
  await page.mouse.move(1000, 500);
  await page.mouse.wheel(0, 900);
  await expect.poll(async () => (await dial.boundingBox())!.y).toBeLessThan(-300);
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  expect(errors).toEqual([]);
});

test("buttons, clicks, keys and drags move the pinned dial", async ({ page }) => {
  await open(page);
  await seek(page, 0);
  const next = page.locator('[data-dial-step="1"]');
  await expect(page.locator('[data-dial-step="-1"]')).toHaveAttribute("aria-disabled", "true");
  await next.click(); await next.click(); await next.click();
  await expect(current(page)).toHaveAttribute("data-service", "travel");
  await page.keyboard.press("ArrowUp");
  await expect(current(page)).toHaveAttribute("data-service", "family");
  await page.locator('[data-service="residency"]').click();
  await expect(current(page)).toHaveAttribute("data-service", "residency");
  await expect(page).toHaveURL("/");
  await page.waitForTimeout(1500);
  await page.mouse.move(1300, 300);
  await page.mouse.down();
  await page.mouse.move(1300, 420, { steps: 8 });
  await page.waitForTimeout(150);
  await page.mouse.up();
  await expect(current(page)).toHaveAttribute("data-service", "travel");
  await current(page).focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator('[data-service="residency"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(href("en", 10));
});

test("the unsure entry starts the right consultation", async ({ page }) => {
  await open(page);
  await seek(page, dialEntries.length - 1);
  await expect(current(page)).toHaveAttribute("data-service", "unsure");
  await page.locator(".dial-explore").click();
  await expect(page).toHaveURL(href("en", 28));
  await fillContact(page);
  await page.locator('main form button[type="submit"]').click();
  await hasValue(control(page, "category"), "unsure");
});

for (const l of locales) {
  test(`${l}: dial labels fit at every width`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, href(l, 1));
    for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 800], [1024, 768], [768, 1024], [430, 932], [390, 844], [375, 667]]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      const issues = await page.evaluate(() => {
        const rect = (s: string) => document.querySelector(s)!.getBoundingClientRect();
        const panel = rect(".dial-panel"), media = rect(".dial-media"), btn = rect(".dial-explore");
        const found: string[] = [];
        const rtl = document.documentElement.dir === "rtl";
        if (innerWidth >= 768) {
          if ((media.left > panel.left) !== rtl) found.push("side");
          if (Math.abs(btn.left + btn.width / 2 - (rtl ? media.left : media.right)) > 1) found.push("button x");
          const t = rect(".dial-item[aria-current] .dial-title");
          if (Math.abs(t.top + t.height / 2 - (panel.top + panel.height / 2)) > 1) found.push("center");
        } else if (Math.abs(btn.top + btn.height / 2 - media.bottom) > 1) found.push("button y");
        const boxes = [...document.querySelectorAll<HTMLElement>(".dial-item")].filter(i => i.style.visibility === "visible")
          .map(i => i.querySelector(".dial-title")!.getBoundingClientRect());
        boxes.push(rect(".dial-item[aria-current] .dial-note"));
        const hit = (a: DOMRect, b: DOMRect) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
        const fixed = [btn, ...[...document.querySelectorAll(".dial-controls button")].map(b => b.getBoundingClientRect())];
        boxes.forEach((b, i) => {
          if (b.left < panel.left || b.right > panel.right || b.top < panel.top || b.bottom > panel.bottom) found.push(`clipped ${i}`);
          if ([...fixed, ...boxes.slice(i + 1)].some(o => hit(b, o))) found.push(`overlap ${i}`);
        });
        return found;
      });
      expect.soft(issues, `${width}px`).toEqual([]);
    }
  });
}

test("every destination opens its page or the form with that country", async ({ page }) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const items = directoryFor("en");
  expect(new Set(items.map(i => i.id)).size).toBe(items.length);
  await page.goto("/");
  const section = page.locator(".destinations");
  await expect(section.locator(".destination-name")).toHaveText(items.map(i => i.name));
  await expect(section.getByRole("link", { name: text("en", "allDestinations") })).toHaveAttribute("href", href("en", 17));
  for (const item of items) {
    await page.goto("/");
    await section.getByRole("link", { name: item.name, exact: true }).click();
    await expect(page).toHaveURL(item.href);
    if (!item.intent) { expect(item.href).toBe(href("en", 18)); continue; }
    await fillContact(page);
    await page.locator('main form button[type="submit"]').click();
    await choose(control(page, "category"), "residency");
    await expect(control(page, "destination")).toHaveValue(countries("en")[item.id]);
  }
});

for (const l of ["en", "ar"] as const) {
  test(`${l}: the floating preview follows the pointer clear of the names`, async ({ page }) => {
    await page.goto(href(l, 1));
    const list = page.locator(".destination-list"), frame = page.locator(".destination-frame");
    await list.evaluate(el => el.scrollIntoView({ block: "center" }));
    const rows = page.locator(".destination-row");
    const a = (await rows.nth(1).boundingBox())!, b = (await rows.nth(3).boundingBox())!;
    const x = (f: number) => a.x + a.width * (l === "ar" ? 1 - f : f);
    await page.mouse.move(x(0.1), a.y + a.height / 2);
    await expect(frame).toHaveCSS("opacity", "1");
    await expect(rows.nth(1).locator(".destination-arrow")).toBeVisible();
    await expect(rows.nth(0).locator(".destination-arrow")).toBeHidden();
    await page.waitForTimeout(600);
    const first = (await frame.boundingBox())!;
    for (const name of await page.locator(".destination-name").all()) {
      const n = (await name.boundingBox())!;
      if (l === "ar") expect(first.x + first.width).toBeLessThan(n.x); else expect(first.x).toBeGreaterThan(n.x + n.width);
    }
    await frame.evaluate(el => el.setAttribute("data-kept", ""));
    await page.mouse.move(x(0.8), b.y + b.height / 2, { steps: 10 });
    await expect(rows.nth(3)).toHaveAttribute("data-active", "");
    await expect(page.locator(".destination-shot").nth(3)).toBeVisible();
    await expect(page.locator(".destination-shot").nth(1)).toBeHidden();
    await expect(frame).toHaveAttribute("data-kept", "");
    expect((await frame.boundingBox())!.y).toBeGreaterThan(first.y);
    await page.mouse.move(5, 500);
    await expect(frame).toBeHidden();
    await page.mouse.move(x(0.5), 300);
    await list.evaluate(el => scrollTo(0, el.getBoundingClientRect().top + scrollY - 400));
    await expect(frame).toBeHidden();
    await list.evaluate(el => scrollTo(0, el.getBoundingClientRect().top + scrollY - 250));
    await expect(rows.nth(0)).toHaveAttribute("data-active", "");
    await expect(frame).toHaveCSS("opacity", "1");
    await page.mouse.move(5, 500);
    await expect(frame).toBeHidden();
    await rows.nth(0).focus();
    await page.keyboard.press("Tab");
    await expect(rows.nth(1)).toHaveAttribute("data-active", "");
  });
}

test("touch layouts show thumbnails and keep the dial pinned", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  await open(page, href("ar", 1));
  await seek(page, 2);
  await expect(current(page)).toHaveAttribute("data-service", "family");
  await page.locator('[data-dial-step="1"]').tap();
  await expect(current(page)).toHaveAttribute("data-service", "travel");
  await expect(page.locator(".destination-preview")).toBeHidden();
  await expect(page.locator(".destination-thumb:visible")).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.locator('[data-destination="spain"]').tap();
  await expect(page).toHaveURL(href("ar", 18));
  await page.close();
});
