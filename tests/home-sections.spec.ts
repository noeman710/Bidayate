import { articlePanels, guidePanels } from "../content/pages";
import { storyPhotos } from "@/content/about";
import { business, businessSteps } from "@/content/business";
import { expect, test } from "@playwright/test";
import { seedPosts } from "../content/posts";
import { latestArticles } from "../lib/articles";
import { serviceIndex } from "../content/dial";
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
      if ((await trigger.getAttribute("aria-expanded")) === "false") await trigger.click();
      await expect(section.getByText(text(l, a))).toBeVisible();
    }
    await expect(page).toHaveURL(href(l, 1));
    await section.getByRole("link", { name: text(l, "readAllFaq") }).click();
    await expect(page).toHaveURL(href(l, 25));
    await expect(page.locator(".faq button")).toHaveCount(questions.length);
  });

  test(`${l}: Home shows guides and articles, and each article has its page`, async ({ page }) => {
    const expected = latestArticles(l, seedPosts, articlePanels);
    await page.goto(href(l, 1));
    const guides = page.locator(".guides");
    await expect(guides.getByRole("heading", { level: 2 })).toHaveText(text(l, "blogTitle"));
    await expect(guides.locator(".tile")).toHaveCount(guidePanels);
    const section = page.locator(".blog-preview");
    await expect(section.getByRole("heading", { level: 2 })).toHaveText(text(l, "latestArticles"));
    await expect(section.getByRole("link", { name: text(l, "allArticles") })).toHaveAttribute("href", href(l, 20));
    await expect(section.locator("h3")).toHaveText(expected.map((a) => a.title));
    // Every article opens a page of its own.
    await section.locator(".featured-link").first().click();
    await expect(page).toHaveURL(expected[0].href);
    await expect(page.locator("h1")).toHaveText(expected[0].title);
    await expect(page.locator(".article-hero img")).toBeVisible();
    await expect(page.locator(".reader h2").first()).toBeVisible();
  });
}

test("blog preview responds to pointer and keyboard", async ({ page }) => {
  await page.goto("/");
  const lead = page.locator(".blog-preview .featured-link").first();
  await lead.hover();
  await expect(lead.locator("img")).toHaveCSS("transform", "matrix(1.045, 0, 0, 1.045, 0, 0)");
  await expect(lead.locator("h3")).toHaveCSS("color", "rgb(10, 109, 189)");
  await page.mouse.move(5, 500);
  await lead.focus();
  await page.keyboard.press("Tab");
  const next = page.locator(".blog-preview .featured-link").nth(1);
  await expect(next).toBeFocused();
  await expect(next.locator("h3")).toHaveCSS("color", "rgb(10, 109, 189)");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(next.locator("img")).toHaveCSS("transform", "none");
});

test("articles are swiped sideways on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const row = page.locator(".blog-preview .sideways-view");
  await expect(row.locator("li")).toHaveCount(articlePanels);
  await expect(page.locator(".sideways")).not.toHaveAttribute("data-pinned");
  await expect(row).toHaveCSS("overflow-x", "auto");
  expect(await row.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeGreaterThan(375);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

for (const l of ["en", "ar"] as const) {
  test(`${l}: articles travel sideways while the page scrolls`, async ({ page }) => {
    await page.goto(href(l, 1));
    const track = page.locator(".blog-preview .sideways"),
      cards = track.locator("li");
    await expect(track).toHaveAttribute("data-pinned");
    const to = (share: number) =>
      track.evaluate((el, part) => {
        const { top, height } = el.getBoundingClientRect(),
          stage = el.firstElementChild as HTMLElement;
        const stick = parseFloat(getComputedStyle(stage).top);
        scrollTo({ top: top + scrollY - stick + (height - stage.offsetHeight) * part, behavior: "instant" });
      }, share);
    const inside = (index: number) =>
      cards.nth(index).evaluate((el) => {
        const card = el.getBoundingClientRect(),
          frame = el.closest(".sideways")!.getBoundingClientRect();
        return card.left >= frame.left - 1 && card.right <= frame.right + 1;
      });
    await expect(async () => {
      await to(0);
      expect(await inside(0)).toBe(true);
      expect(await inside(articlePanels - 1)).toBe(false);
    }).toPass();
    await expect(async () => {
      await to(1);
      expect(await inside(articlePanels - 1)).toBe(true);
    }).toPass();
    // Keyboard users reach every article too.
    await expect(async () => {
      await to(0);
      expect(await inside(0)).toBe(true);
    }).toPass();
    await cards.first().locator("a").focus();
    for (let i = 1; i < articlePanels; i++) await page.keyboard.press("Tab");
    await expect.poll(() => inside(articlePanels - 1)).toBe(true);
  });
}

test("the header floats only after scrolling", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/about/");
  const surface = () =>
    page.locator(".site-header").evaluate((el) => {
      const s = getComputedStyle(el, "::before");
      return [s.top, s.left, s.right, s.borderTopLeftRadius].map((v) => Math.round(parseFloat(v)));
    });
  expect(await surface()).toEqual([0, 0, 0, 0]);
  await page.evaluate(() => scrollTo(0, 400));
  await expect.poll(surface).toEqual([8, 28, 28, 32]);
  await page.locator('.mast [data-nav="2"]').click();
  const shell = (await page.locator(".mega-shell").boundingBox())!;
  expect([shell.x, shell.width].map(Math.round)).toEqual([28, 1384]);
  const inner = (await page.locator("#menu-2 .mega-side").boundingBox())!,
    photo = (await page.locator("#menu-2 .mega-feature").boundingBox())!;
  expect(
    [
      photo.y - 70,
      shell.x + shell.width - photo.x - photo.width,
      shell.y + shell.height - photo.y - photo.height,
      inner.x - shell.x,
    ].map(Math.round),
  ).toEqual([24, 24, 24, 24]);
  await page.keyboard.press("Escape");
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(surface).toEqual([0, 0, 0, 0]);
});

test("the floating header keeps equal padding on every side", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/about/");
  await page.evaluate(() => scrollTo(0, 400));
  await expect(page.locator(".site-header")).toHaveAttribute("data-scrolled", "true");
  for (const [width, pad] of [
    [1440, 8],
    [1024, 8],
    [390, 6],
  ]) {
    await page.setViewportSize({ width, height: 900 });
    const sides = await page.locator(".site-header").evaluate((el) => {
      const s = getComputedStyle(el, "::before");
      const [t, r, b, l] = [s.top, s.right, s.bottom, s.left].map(parseFloat);
      const logo = el.querySelector(".logo")!.getBoundingClientRect();
      const end = el.querySelector(".actions")!.getBoundingClientRect();
      const top = el.getBoundingClientRect().top;
      return [end.top - top - t, innerWidth - r - end.right, top + el.clientHeight - b - end.bottom, logo.left - l].map(
        Math.round,
      );
    });
    expect(sides, `${width}px`).toEqual([pad, pad, pad, pad]);
  }
});

test("links on navy are white", async ({ page }) => {
  await page.goto("/");
  // The page fades to navy once the section is on screen.
  const link = page.locator(".setup .text-link").first();
  await expect(async () => {
    await link.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(page.locator("body")).toHaveAttribute("data-tone", "dark", { timeout: 500 });
  }).toPass();
  await expect
    .poll(() =>
      link.evaluate((el) =>
        (getComputedStyle(el).color.match(/[\d.]+/g) ?? [])
          .slice(0, 3)
          .map(Number)
          .map((n) => (getComputedStyle(el).color.startsWith("rgb") ? n / 255 : n)),
      ),
    )
    .toEqual([1, 1, 1]);
});

for (const l of locales) {
  test(`${l}: the about section leads to the About page`, async ({ page }) => {
    await page.goto(href(l, 1));
    const about = page.locator(".about-section");
    await expect(about.getByRole("heading", { level: 2 })).toHaveText(text(l, "aboutPreview"));
    await expect(about.locator(".story-text")).toHaveText(text(l, "office"));
    await expect(about.locator("img")).toHaveCount(storyPhotos.length);
    await about.getByRole("link", { name: text(l, "learnMore") }).click();
    await expect(page).toHaveURL(href(l, 26));
  });
}

for (const l of locales) {
  test(`${l}: the service index keeps text and photographs apart`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(href(l, 1));
    const rows = page.locator(".service-row");
    await expect(rows.locator("h3")).toHaveText(serviceIndex(l).map((item) => item.title));
    for (const [width, height] of [
      [1920, 1080],
      [1440, 900],
      [1024, 768],
      [768, 1024],
      [390, 844],
      [360, 740],
    ]) {
      await page.setViewportSize({ width, height });
      const clashes = await rows.evaluateAll((all) =>
        all.flatMap((row, i) => {
          const parts = ["h3", ".service-row-number", ".service-row-photo", ".service-row-text"].map((part) => {
            const range = document.createRange(),
              el = row.querySelector(part)!;
            range.selectNodeContents(el);
            return (part.endsWith("photo") ? el : range).getBoundingClientRect();
          });
          const outside = parts.some((p) => p.left < -1 || p.right > innerWidth + 1);
          const hit = parts.some((a, x) =>
            parts
              .slice(x + 1)
              .some(
                (b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1,
              ),
          );
          return outside || hit ? [i + 1] : [];
        }),
      );
      expect.soft(clashes, `${width}px`).toEqual([]);
    }
  });
}

test("the page scrolls without a visible scrollbar", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveCSS("scrollbar-width", "none");
  await page.mouse.move(700, 500);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(300);
});

test("every title capitalizes its words", async ({ page }) => {
  for (const path of ["/", "/about/", "/faq/", "/services/visas/", "/destinations/france/", "/fr/contact/"]) {
    await page.goto(path);
    const plain = await page
      .locator(":is(h1, h2, h3, h4, [role=heading]), h3 button")
      .evaluateAll((all) =>
        all.filter((el) => getComputedStyle(el).textTransform !== "capitalize").map((el) => el.textContent),
      );
    expect(plain, path).toEqual([]);
  }
  await expect(page).toHaveTitle(/^\P{Ll}/u);
});

for (const l of locales) {
  test(`${l}: agencies and companies have their own section, page and request`, async ({ page }) => {
    await page.goto(href(l, 1));
    const setup = page.locator(".setup");
    await expect(setup.getByRole("heading", { level: 2 })).toHaveText(text(l, "setupTitle"));
    await expect(setup.locator(".setup-steps h3")).toHaveText(businessSteps(l).map((step) => step.title));
    await setup.getByRole("link", { name: text(l, "setupMore") }).click();
    await expect(page).toHaveURL(href(l, business.route));
    await page.goto(href(l, 1));
    await setup.getByRole("link", { name: text(l, "discussBusiness") }).click();
    await expect(page).toHaveURL(href(l, 28));
    expect(await page.evaluate(() => JSON.stringify({ ...sessionStorage }))).toContain(business.intent.purpose);
  });

  test(`${l}: the introduction stays clear of its photographs while it holds`, async ({ page }) => {
    await page.goto(href(l, 1));
    for (const [width, height] of [
      [1920, 1080],
      [1440, 900],
      [1366, 768],
      [1280, 700],
      [1280, 640],
      [1024, 768],
      [768, 1024],
      [390, 844],
      [360, 740],
      [360, 640],
    ]) {
      await page.setViewportSize({ width, height });
      const clashes = await page.locator(".story-track").evaluate(async (track) => {
        const box = track.getBoundingClientRect();
        scrollTo({ top: box.top + scrollY + box.height - innerHeight, behavior: "instant" });
        await new Promise((done) => setTimeout(done, 250));
        const parts = [...track.querySelectorAll(".story-copy > :not(.sr-only)")].map((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          return range.getBoundingClientRect();
        });
        const over = [...track.querySelectorAll(".story-photo")].filter((photo) => {
          const a = photo.getBoundingClientRect();
          return parts.some(
            (b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1,
          );
        }).length;
        return { over, wide: document.documentElement.scrollWidth > innerWidth };
      });
      expect(clashes, `${width}x${height}`).toEqual({ over: 0, wide: false });
      const title = (await page.locator(".story-text").boundingBox())!;
      if (height >= 700) expect(title.y, `${width}x${height}`).toBeGreaterThan(80);
    }
  });
}

test("the introduction fills with navy word by word", async ({ page }) => {
  await page.goto("/");
  const words = page.locator(".story-text span");
  const levels = async (share: number) => {
    await page.locator(".story-track").evaluate((el, share) => {
      const r = el.getBoundingClientRect();
      scrollTo({ top: r.top + scrollY + (r.height - innerHeight) * share, behavior: "instant" });
    }, share);
    await page.waitForTimeout(200);
    return words.evaluateAll((all) =>
      all.map((el) => Number(getComputedStyle(el, "::before").getPropertyValue("--wave"))),
    );
  };
  expect(new Set(await levels(0))).toEqual(new Set([0]));
  const half = await levels(0.45);
  expect(half[0]).toBe(1);
  expect(half.at(-1)).toBe(0);
  expect(half.filter((level) => level > 0 && level < 1).length).toBeGreaterThan(1);
  expect(new Set(await levels(1))).toEqual(new Set([1]));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(words.last()).toHaveCSS("color", "rgb(7, 31, 67)");
});

for (const path of ["/", "/ar/"]) {
  test(`${path}: the page turns navy around the business section and shows one step at a time`, async ({ page }) => {
    await page.goto(path);
    const body = page.locator("body"),
      setup = page.locator(".setup"),
      steps = setup.locator(".setup-copy");
    const navy = "rgb(7, 31, 67)",
      white = "rgb(255, 255, 255)";
    const place = (selector: string, share: number, extra = 0) =>
      page.locator(selector).evaluate(
        (el, [share, extra]) => {
          const r = el.getBoundingClientRect();
          scrollTo({
            top: r.top + scrollY - innerHeight * share + (r.height - innerHeight) * extra,
            behavior: "instant",
          });
        },
        [share, extra],
      );
    await place(".setup", 0.8);
    await expect(body).toHaveAttribute("data-tone", "light");
    await expect(setup.locator("h2")).toHaveCSS(
      "color",
      /rgb\(7, 31, 67\)|color\(srgb 0\.027\d* 0\.121\d* 0\.262\d*\)/,
    );
    await place(".setup", 0.4);
    await expect(body).toHaveCSS("background-color", navy);
    await expect(page.locator(".process")).toHaveCSS("opacity", "0");
    for (let i = 0; i < 4; i++) {
      await place(".setup-track", 0, (i + 0.45) / 4);
      await expect
        .poll(() =>
          steps.evaluateAll((all) =>
            all.map(
              (el) =>
                Number(getComputedStyle(el).opacity) * Number(getComputedStyle(el.querySelector("h3")!).opacity) > 0.99,
            ),
          ),
        )
        .toEqual([0, 1, 2, 3].map((n) => n === i));
    }
    await place(".about-story", 0.6);
    await expect(body).toHaveCSS("background-color", white);
    await expect(page.locator(".about-story")).toHaveCSS("opacity", "1");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(body).not.toHaveAttribute("data-tone");
    await expect(setup.locator(".setup-photo").last()).toBeVisible();
    await expect(setup.locator(".setup-stage")).toHaveCSS("position", "static");
  });
}

test("only the business section and the closing card have a navy background", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const id of [1, 2, 17, 26, 27]) {
    await page.goto(href("en", id));
    const navy = await page
      .locator("main section, footer, .contact-panel, .hero-globe")
      .evaluateAll((all) =>
        all
          .filter(
            (el) =>
              [getComputedStyle(el), getComputedStyle(el, "::before")].some(
                (s) => s.backgroundColor === "rgb(7, 31, 67)" && s.display !== "none",
              ) && !el.matches(".home-hero-track, .home-hero, .setup, .closing"),
          )
          .map((el) => el.className),
      );
    expect(navy, href("en", id)).toEqual([]);
    await expect(page.locator(".closing-split")).toHaveCSS("background-color", "rgb(7, 31, 67)");
  }
});
