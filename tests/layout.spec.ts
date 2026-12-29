import { expect, test, type Page } from "@playwright/test";
import { href, locales } from "../content/routes";
import { choose, control } from "./helpers";

const screens = {
  home: href("en", 1),
  services: href("en", 2),
  family: href("en", 6),
  destinations: href("en", 17),
  resources: href("en", 19),
  article: href("en", 22, "preparing-for-a-family-consultation"),
  consultation: href("en", 28),
  "arabic-home": href("ar", 1),
  "arabic-form": href("ar", 28),
};

async function checkLayout(page: Page, name: string, width: number) {
  await page.setViewportSize({ width, height: width > 700 ? 960 : 844 });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images)
      .filter(img => {
        const r = img.getBoundingClientRect();
        // Lazy images outside a horizontal rail never load.
        return r.top < innerHeight && r.left < innerWidth && r.right > 0 && img.clientWidth;
      })
      // Resizing can swap the chosen source mid-decode; a broken image fails twice.
      .map(img => img.decode().catch(() => img.decode())));
  });
  await expect(page.locator("main h1")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect.soft(overflow, `${name} at ${width}px`).toBeLessThanOrEqual(0);
  if (process.env.CAPTURE_QA) {
    await page.screenshot({ path: `docs/qa/${name}-${width}.jpg`, quality: 82 });
  }
}

test("responsive public templates, Arabic and staff inbox render without browser errors", async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  page.on("response", response => { if (response.status() >= 400) errors.push(response.url()); });
  const widths = [1440, 1024, 390, 360];
  for (const [name, path] of Object.entries(screens)) {
    await page.goto(path);
    if (path.endsWith("/consultation/")) await expect(page.locator("input[name=name]")).toBeVisible();
    for (const width of widths) await checkLayout(page, name, width);
  }
  for (const locale of locales) {
    await page.goto(href(locale, 15));
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    for (const width of [360, 720, 1280]) await checkLayout(page, `${locale}-service`, width);
  }
  await page.goto("/admin/login/");
  await choose(control(page, "account"), "editor");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("tbody")).toBeVisible();
  for (const width of widths) await checkLayout(page, "inbox", width);
  expect(errors).toEqual([]);
});
