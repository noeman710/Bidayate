import { expect, test } from "@playwright/test";
import manifest from "./routes.json";
import { href, locales, routeId } from "../content/routes";
import { text } from "../messages/site";

test("inner pages share one hero and the Home closing design", async ({ page }) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const shapes = new Set<string>();
  for (const route of [...manifest.publicRoutes, { id: 33, example: "/sitemap/" }]) {
    if (route.id === 1 || route.id === 32 || route.id === 28 || route.id === 22 || [5, 16].includes(route.id)) continue;
    await page.goto(route.example, { waitUntil: "domcontentloaded" });
    const media = page.locator(".page-hero .hero-media");
    await expect(media, route.example).toBeVisible();
    shapes.add(
      await media.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return [
          Math.round(r.x),
          Math.round(r.width),
          getComputedStyle(el.firstElementChild!).borderRadius,
          getComputedStyle(document.querySelector("h1")!).fontSize,
        ].join();
      }),
    );
    if (route.id === 28 || route.id === 29) await expect(page.locator(".closing")).toHaveCount(0);
    else {
      await expect(page.locator(".closing-split .closing-media img"), route.example).toHaveCount(1);
      await expect(page.locator(".closing-split .action.inverse.large")).toHaveCount(1);
      await expect(page.locator(".closing-split .text-link")).toHaveCount(1);
    }
  }
  expect([...shapes]).toHaveLength(1);
});

test("header and its dropdowns cast a shadow only after scrolling", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/services/");
  const bar = () => page.locator(".site-header").evaluate((el) => getComputedStyle(el, "::before").boxShadow);
  const language = page.locator(".mast .language-panel");
  expect(await bar()).toBe("none");
  await expect(language).toHaveCSS("box-shadow", "none");
  await page.evaluate(() => scrollTo(0, 400));
  await expect.poll(bar).not.toBe("none");
  await expect(language).not.toHaveCSS("box-shadow", "none");
  await page.locator('.mast [data-nav="2"]').click();
  await expect(page.locator(".mega-shell")).not.toHaveCSS("box-shadow", "none");
});

test("service index, shared choices and back to top", async ({ page }) => {
  await page.goto("/services/");
  await expect(page.locator('.service-row[href="/services/residence-permits/"]')).toBeVisible();
  await expect(page.locator(".setup")).toHaveCount(1);

  await page.goto("/services/student-visa/");
  await page.locator("[role=radio][value=admitted]").check();
  await page.locator('.page-hero a[href="/consultation/"]').click();
  await expect(page).toHaveURL("/consultation/");
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("bidayate-draft"))).toContain("admitted");

  await page.goto("/contact/");
  await page.getByRole("button", { name: text("en", "backToTop") }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test("the office address is in the footer and on the Contact page in every language", async ({ page }) => {
  for (const l of locales) {
    await page.goto(href(l, routeId.contact));
    await expect(page.locator(".contact-street")).toHaveText(text(l, "street"));
    await expect(page.locator(".foot-street")).toHaveText(text(l, "street"));
  }
});
