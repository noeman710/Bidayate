import { expect, test, type Page } from "@playwright/test";
import { titleCase } from "../lib/title";
import { fillContact, fillTraveller, choose, control, hasValue, switchLanguage } from "./helpers";
import { countries } from "../content/destinations";
import { listedOffers, registry } from "../content/registry";
import { href, locales, translate } from "../content/routes";
import { change, initialFields, project, sample, validate } from "../lib/intake";
import { intake } from "../messages/intake";
import { text } from "../messages/site";

const field = control;
const next = (page: Page) => page.locator('main form button[type="submit"]').click();

test("every listed offer produces a valid request and switching flows drops stale answers", () => {
  const answers = {
    ...sample,
    role: "applicant",
    profile: "other",
    consent: "yes",
    nationality: "ma",
    residence: "ma",
    timing: "quarter",
    visa: "no",
    goal: "work",
    details: "Demo",
  };
  for (const l of locales) {
    expect(Object.keys(countries(l)).length).toBeGreaterThan(190);
    for (const category of registry) {
      for (const offer of listedOffers(category)) {
        const fields = initialFields(l, { ...offer.intent, destination: "jp" });
        expect(fields.category).toBe(category.id);
        const sent = project({
          ...answers,
          stage: category.id === "residency" ? "first" : fields.purpose === "6" ? "child" : "exploring",
          ...fields,
        });
        expect(validate(sent), offer.id).toEqual({});
        if (!category.travels) expect(sent).not.toHaveProperty("destination");
      }
    }
  }
  const visa = { ...initialFields("en", { purpose: "tourist", destination: "ca" }), visa: "yes" };
  const residency = { ...change(visa, "category", "residency"), goal: "study" };
  expect(residency).toMatchObject({ purpose: "10", destination: "ca" });
  expect(residency).not.toHaveProperty("visa");
  const digital = change(residency, "category", "digital");
  expect(digital).toEqual({ language: "en", category: "digital", purpose: "15" });
  expect(change({ ...digital, details: "x" }, "category", "visa")).toEqual({ language: "en", category: "visa" });
  expect(validate({ category: "visa" }, 1)).toHaveProperty("purpose");
});

for (const l of locales) {
  test(`${l}: categories, metadata and chooser are consistent`, async ({ page }) => {
    await page.goto(href(l, 1));
    await expect(page).toHaveTitle(titleCase(l, text(l, "homeTitle")));
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", text(l, "heroLead"));
    await page.locator('.mast [data-nav="2"]').hover();
    for (const category of registry) {
      const label = translate(l, category.label);
      const url = href(l, category.route);
      await expect(page.locator(`#menu-2 a[href="${url}"]`)).toHaveText(label);
      await expect(page.locator(`.service-row[href="${url}"]`)).toHaveCount(1);
      await expect(page.locator(`footer a[href="${url}"]`)).toHaveText(label);
    }
    await page.goto(href(l, 17));
    await expect(page.locator("h1")).toHaveText(text(l, "exploreDestinations"));
    await page.goto(href(l, 3));
    await page.locator('[data-offer="transit"] a').click();
    await fillContact(page);
    await next(page);
    await hasValue(field(page, "category"), "visa");
    await hasValue(field(page, "purpose"), "transit");
    await expect(field(page, "destination")).toHaveValue("");
  });
}

test("country search, residency flow and language switching", async ({ page }) => {
  await page.goto(href("en", 10));
  await page.locator('[data-offer="renewal"] a').click();
  await fillContact(page);
  await next(page);
  await hasValue(field(page, "category"), "residency");
  await next(page);
  const country = field(page, "destination");
  await expect(country).toBeFocused();
  await country.click();
  await expect(page.locator("[data-option]").first()).toHaveText(intake.en.destination.unsure);
  await country.fill("zzzz");
  await expect(page.locator("[data-option]")).toHaveCount(0);
  await country.fill("germ");
  await country.press("Enter");
  await expect(country).toHaveValue("Germany");
  await choose(field(page, "goal"), "work");
  await choose(field(page, "timing"), "unsure");
  await switchLanguage(page, "fr", ".mast");
  await expect(country).toHaveValue("Allemagne");
  await hasValue(field(page, "goal"), "work");
  await next(page);
  await hasValue(field(page, "stage"), "renewal");
  await fillTraveller(page);
  await choose(field(page, "profile"), "employee");
  await next(page);
  await expect(page.locator("form dl").nth(1)).toContainText("Allemagne");
});

test("digital flow never asks about visas", async ({ page }) => {
  await page.goto(href("en", 15));
  await page.locator('[data-offer="forms"] a').click();
  await fillContact(page);
  await next(page);
  await hasValue(field(page, "stage"), "forms");
  await expect(page.locator("[name=visa],[name=destination],[name=purpose]")).toHaveCount(0);
  await choose(field(page, "timing"), "month");
  await next(page);
  await choose(field(page, "profile"), "other");
  await field(page, "details").fill("Help with an online form");
  await next(page);
  await expect(page.locator("form")).toContainText("Help with an online form");
  await expect(page.locator("form")).not.toContainText(/visa/i);
});

test("no unverified social proof or pricing", async ({ page, request }) => {
  for (const id of [1, 26]) {
    await page.goto(href("en", id));
    await expect(page.locator("main")).not.toContainText(/meet the team|testimonial|success rate|% |award|certified/i);
  }
  expect((await request.get("/pricing/")).status()).toBe(404);
});
