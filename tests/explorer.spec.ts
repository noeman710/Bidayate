import { expect, test } from "@playwright/test";
import { countries, regions, worldwideDirectory } from "../content/destinations";
import { href, locales } from "../content/routes";
import { directory } from "../lib/motion";
import { formText } from "../messages/forms";

test("every country has a region, a flag and a place on the globe", async ({ request }) => {
  const items = worldwideDirectory("en");
  const centers = (await import("../content/country-centers.json", { with: { type: "json" } })).default;
  const map = await request.get("/map/countries.json");
  expect(map.status()).toBe(200);
  expect((await map.json()).map((country: { code: string }) => country.code)).toContain("MA");
  for (const item of items) {
    expect(regions).toContain(item.region);
    expect(Object.keys(centers), item.name).toContain(item.code);
  }
  for (const item of [items[0], items.at(-1)!]) expect((await request.get(item.flag)).status()).toBe(200);
});

for (const l of locales) {
  test(`${l}: the destinations explorer starts short, filters and searches`, async ({ page }) => {
    await page.goto(href(l, 17));
    const all = page.locator(".country-directory [data-destination]"),
      shown = page.locator(".country-directory [data-destination]:visible");
    const items = worldwideDirectory(l);
    await expect(all).toHaveCount(Object.keys(countries(l)).length);
    await expect(shown).toHaveCount(items.filter((item) => item.popular).length);
    await page
      .locator(".country-regions button")
      .nth(1 + regions.indexOf("africa"))
      .click();
    await expect(shown).toHaveCount(directory.shown);
    await page.locator(".country-side > .action").click();
    await expect(shown).toHaveCount(items.filter((item) => item.region === "africa").length);
    const japan = items.find((item) => item.id === "jp")!;
    await page.getByRole("searchbox", { name: formText(l, "searchCountry") }).fill(japan.name);
    await expect(shown).toHaveCount(1);
    await shown.first().focus();
    await expect(page.locator(".country-now")).toContainText(japan.name);
    await shown.first().click();
    await expect(page).toHaveURL(japan.href);
    await expect(page.locator(".hero-globe .world")).toHaveAttribute("data-ready", "true");
    // The canvas must keep the size of its frame.
    expect(
      await page
        .locator(".hero-globe canvas")
        .first()
        .evaluate((el: HTMLCanvasElement) => el.width),
    ).toBeLessThan(4000);
  });
}
