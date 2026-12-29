import { expect, test } from "@playwright/test";
import { seedPosts } from "../content/posts";
import { latestArticles } from "../lib/articles";
import { href, locales } from "../content/routes";
import { questions, text } from "../messages/site";

for (const l of locales) {
  test(`${l}: five answers open in place and the button leads to all of them`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(href(l, 1));
    const section = page.locator(".faq-section");
    await expect(section.locator(".faq button")).toHaveCount(5);
    for (const [, q, a] of questions.slice(0, 5)) {
      const trigger = section.getByRole("button", { name: text(l, q) });
      if (await trigger.getAttribute("aria-expanded") === "false") await trigger.click();
      await expect(section.getByText(text(l, a))).toBeVisible();
    }
    await expect(page).toHaveURL(href(l, 1));
    await section.getByRole("link", { name: text(l, "readAllFaq") }).click();
    await expect(page).toHaveURL(href(l, 25));
    await expect(page.locator(".faq button")).toHaveCount(questions.length);
  });

  test(`${l}: blog preview leads with the newest article and opens another`, async ({ page }) => {
    const expected = latestArticles(l, seedPosts);
    await page.goto(href(l, 1));
    const section = page.locator(".blog-preview");
    await expect(section.getByRole("heading", { level: 2 })).toHaveText(text(l, "blogTitle"));
    await expect(section.locator("h3")).toHaveText(expected.map(a => a.title));
    await expect(section.locator("time")).toHaveCount(expected.length);
    await expect(section.getByRole("link", { name: text(l, "allArticles") })).toHaveAttribute("href", href(l, 20));
    const lead = (await section.locator(".featured-link .article-image").boundingBox())!;
    const first = (await section.locator(".compact-link").first().boundingBox())!;
    expect(Math.abs(lead.y - first.y)).toBeLessThan(1);
    expect(lead.x > first.x).toBe(l === "ar");
    const link = section.locator(".compact-link").first();
    await link.click();
    await expect(page).toHaveURL(expected[1].href);
  });
}

test("blog preview responds to pointer and keyboard", async ({ page }) => {
  await page.goto("/");
  const lead = page.locator(".featured-link");
  await lead.hover();
  await expect(lead.locator("img")).toHaveCSS("transform", "matrix(1.045, 0, 0, 1.045, 0, 0)");
  await expect(lead.locator("h3")).toHaveCSS("color", "rgb(10, 109, 189)");
  await page.mouse.move(5, 500);
  await lead.focus();
  await page.keyboard.press("Tab");
  const next = page.locator(".compact-link").first();
  await expect(next).toBeFocused();
  await expect(next.locator("h3")).toHaveCSS("color", "rgb(10, 109, 189)");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(next.locator("img")).toHaveCSS("transform", "none");
});

test("blog preview stacks on mobile with the button last", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const list = (await page.locator(".compact-list").boundingBox())!;
  const all = (await page.locator(".blog-all").boundingBox())!;
  expect(all.y).toBeGreaterThan(list.y + list.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("the header floats only after scrolling", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/about/");
  const surface = () => page.locator(".site-header").evaluate(el => {
    const s = getComputedStyle(el, "::before");
    return [s.top, s.left, s.right, s.borderTopLeftRadius].map(v => Math.round(parseFloat(v)));
  });
  expect(await surface()).toEqual([0, 0, 0, 0]);
  await page.evaluate(() => scrollTo(0, 400));
  await expect.poll(surface).toEqual([4, 52, 52, 36]);
  await page.locator('.mast [data-nav="2"]').click();
  const shell = (await page.locator(".mega-shell").boundingBox())!;
  expect([shell.x, shell.width].map(Math.round)).toEqual([52, 1336]);
  const inner = (await page.locator("#menu-2 .mega-side").boundingBox())!, photo = (await page.locator("#menu-2 .mega-feature").boundingBox())!;
  expect([photo.y - 64, shell.x + shell.width - photo.x - photo.width, shell.y + shell.height - photo.y - photo.height, inner.x - shell.x].map(Math.round)).toEqual([24, 24, 24, 24]);
  await page.keyboard.press("Escape");
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(surface).toEqual([0, 0, 0, 0]);
});

test("the floating header keeps equal padding on every side", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/about/");
  await page.evaluate(() => scrollTo(0, 400));
  await expect(page.locator(".site-header")).toHaveAttribute("data-scrolled", "true");
  for (const [width, pad] of [[1440, 12], [1024, 12], [390, 8]]) {
    await page.setViewportSize({ width, height: 900 });
    const sides = await page.locator(".site-header").evaluate(el => {
      const s = getComputedStyle(el, "::before");
      const [t, r, b, l] = [s.top, s.right, s.bottom, s.left].map(parseFloat);
      const logo = el.querySelector(".logo")!.getBoundingClientRect();
      const end = el.querySelector(".actions")!.getBoundingClientRect();
      return [end.top - t, innerWidth - r - end.right, el.clientHeight - b - end.bottom, logo.left - l].map(Math.round);
    });
    expect(sides, `${width}px`).toEqual([pad, pad, pad, pad]);
  }
});

test("links on navy are white", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".closing-split .text-link")).toHaveCSS("color", "rgb(255, 255, 255)");
});

for (const l of locales) {
  test(`${l}: the about section leads to the About page`, async ({ page }) => {
    await page.goto(href(l, 1));
    const about = page.locator(".about-section");
    await expect(about.getByRole("heading", { level: 2 })).toHaveText(text(l, "about"));
    await expect(about.locator("img")).toHaveCount(1);
    await about.getByRole("link", { name: text(l, "learnMore") }).click();
    await expect(page).toHaveURL(href(l, 26));
  });
}
