import { expect, test, type Page } from "@playwright/test";
import { fillContact, fillTraveller, choose, control, hasValue, switchLanguage } from "./helpers";
import { randomUUID } from "node:crypto";
import { locales } from "../content/routes";
import { serviceIds } from "../content/services";
import { choices, initialFields, project, sample, validate } from "../lib/intake";
import { formText } from "../messages/forms";
import { intake } from "../messages/intake";

const field = control;
const submit = (page: Page) => page.locator('main form button[type="submit"]').click();
const useSample = (page: Page) => fillContact(page);
const saved = (page: Page) => page.evaluate(() => sessionStorage.getItem("bidayate-draft"));

async function enter(page: Page, intent: Record<string, string>) {
  await page.goto("/consultation/");
  await expect(field(page, "name")).toBeVisible();
  await page.evaluate((value) => {
    sessionStorage.setItem("bidayate-intent", JSON.stringify(value));
    window.dispatchEvent(new Event("bidayate-start"));
  }, intent);
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("bidayate-intent"))).toBeNull();
}

test("service stages round-trip in all four languages without hidden fields", () => {
  for (const locale of locales) {
    for (const purpose of serviceIds.map(String)) {
      const stages = choices(locale, "stage", purpose)!;
      expect(Object.keys(stages).length).toBeGreaterThan(0);
      for (const [stage, label] of Object.entries(stages)) {
        expect(label).toBeTruthy();
        const fields = initialFields(locale, { purpose, stage, role: "helper", destination: "spain" });
        expect(fields.stage).toBe(stage);
        const sent = project({
          ...sample,
          ...fields,
          nationality: "ma",
          residence: "ma",
          timing: "quarter",
          visa: "no",
          goal: "work",
          profile: "employee",
          consent: "yes",
        });
        expect(validate(sent)).toEqual({});
        if (+purpose > 10) {
          expect(sent).not.toHaveProperty("destination");
          expect(sent).not.toHaveProperty("visa");
        }
      }
    }
  }
});

test("direct confirmation has no success claim and the API revalidates", async ({ page, request }) => {
  await page.goto("/consultation/confirmation/");
  await expect(page.locator("main h1")).toHaveText(intake.en.empty);
  await expect(page.locator("main")).not.toContainText(intake.en.received);
  const fields = {
    ...sample,
    role: "helper",
    language: "es",
    profile: "student",
    purpose: "7",
    destination: "spain",
    nationality: "ma",
    residence: "ma",
    timing: "quarter",
    visa: "refused",
    stage: "admitted",
    consent: "yes",
  };
  for (const invalid of [{ email: "invalid" }, { phone: "12" }, { consent: "" }, { stage: "offer" }]) {
    const response = await request.post("/api/consultation/", {
      data: { id: randomUUID(), fields: { ...fields, ...invalid } },
    });
    expect(response.status()).toBe(422);
    expect(await response.json()).toEqual({ ok: false });
  }
});

test("validates the current step, preserves admission on retry and clears the draft on success", async ({ page }) => {
  await enter(page, { purpose: "7", destination: "spain", stage: "admitted" });
  await submit(page);
  await expect(field(page, "role").first()).toBeFocused();
  await expect(field(page, "role").first()).toHaveAccessibleDescription(formText("en", "needRole"));
  await useSample(page);
  await field(page, "email").fill("invalid");
  await submit(page);
  await expect(field(page, "email")).toBeFocused();
  await expect(field(page, "email")).toHaveAccessibleDescription(
    `${intake.en.errors.email} ${formText("en", "emailHint")}`,
  );
  await field(page, "email").fill(sample.email);
  await submit(page);
  await expect(page.locator('main h2[aria-current="step"]')).toBeFocused();
  await hasValue(field(page, "purpose"), "7");
  await expect(field(page, "destination")).toHaveValue("Spain");
  await choose(field(page, "timing"), "half");
  await submit(page);
  await hasValue(field(page, "stage"), "admitted");
  await fillTraveller(page);
  await choose(field(page, "visa"), "no");
  await choose(field(page, "profile"), "student");
  await submit(page);
  await expect(field(page, "consent")).not.toBeChecked();
  await submit(page);
  await expect(field(page, "consent")).toBeFocused();
  await field(page, "notes").fill("Demo admission question");
  await field(page, "consent").check();
  await page.route(
    "**/api/consultation/",
    async (route) => {
      await route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ ok: false }) });
    },
    { times: 1 },
  );
  const responses: number[] = [];
  const ids: string[] = [];
  page.on("response", (response) => {
    if (response.url().endsWith("/api/consultation/") && response.request().method() === "POST") {
      responses.push(response.status());
      ids.push(response.request().postDataJSON().id);
    }
  });
  await submit(page);
  await expect(page.locator('form [role="alert"]')).toContainText(intake.en.failed);
  await expect(field(page, "notes")).toHaveValue("Demo admission question");
  await expect(field(page, "consent")).toBeChecked();
  await page.getByRole("button", { name: intake.en.retry }).click();
  await expect(page).toHaveURL("/consultation/confirmation/");
  await expect(page.locator("main h1")).toHaveText(intake.en.received);
  expect(responses).toEqual([503, 200]);
  expect(new Set(ids).size).toBe(1);
  expect(await saved(page)).toBeNull();
  await page.reload();
  await expect(page.locator("main h1")).toHaveText(intake.en.received);
  for (const path of ["/", "/resources/"]) {
    await expect(page.locator(`main section a[href="${path}"]`).first()).toBeVisible();
  }
});

test("family draft survives Arabic, reload, Privacy and Edit without changing follow-up language", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enter(page, { purpose: "6", role: "helper", destination: "spain" });
  await useSample(page);
  await expect(page.locator("form [data-field=role][value=helper]")).toBeChecked();
  await choose(field(page, "language"), "fr");
  await submit(page);
  await choose(field(page, "timing"), "later");
  await switchLanguage(page, "ar", ".mast");
  await expect(page).toHaveURL("/ar/consultation/");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await hasValue(field(page, "purpose"), "6");
  await expect(field(page, "destination")).toHaveValue(intake.ar.destination.spain);
  await hasValue(field(page, "timing"), "later");
  await submit(page);
  await fillTraveller(page);
  await choose(field(page, "visa"), "unsure");
  await choose(field(page, "profile"), "employee");
  await choose(field(page, "stage"), "partner");
  await submit(page);
  await field(page, "notes").fill("سؤال تجريبي");
  await page.reload();
  await expect(page.locator("form")).toContainText(intake.ar.language.fr);
  await page.locator('form a[href="/ar/privacy/"]').click();
  await expect(page).toHaveURL("/ar/privacy/");
  await page.locator('main a[href="/ar/consultation/"]').last().click();
  await expect(field(page, "notes")).toHaveValue("سؤال تجريبي");
  await page.getByRole("button", { name: `${intake.ar.edit}: ${intake.ar.steps[0]}` }).click();
  await hasValue(field(page, "language"), "fr");
  await field(page, "name").fill("سلمى مثال");
  for (let i = 0; i < 3; i++) await submit(page);
  await expect(page.locator("form")).toContainText("سلمى مثال");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await field(page, "consent").check();
  await submit(page);
  await expect(page).toHaveURL("/ar/consultation/confirmation/");
  await expect(page.locator("main h1")).toHaveText(intake.ar.received);
});

test("replacing a Spain project removes visa, destination and old stage from draft, review and payload", async ({
  page,
}) => {
  await enter(page, { purpose: "7", stage: "admitted", destination: "spain" });
  await useSample(page);
  await submit(page);
  await choose(field(page, "timing"), "month");
  await submit(page);
  await fillTraveller(page);
  await choose(field(page, "visa"), "yes");
  await page.getByRole("button", { name: intake.en.back, exact: true }).click();
  await choose(field(page, "category"), "digital");
  await choose(field(page, "timing"), "month");
  for (const name of ["destination", "visa", "income"]) {
    await expect(field(page, name)).toHaveCount(0);
  }
  expect(await saved(page)).not.toMatch(/destination|visa|income|admitted/);
  await hasValue(field(page, "stage"), "");
  await choose(field(page, "stage"), "forms");
  await submit(page);
  await choose(field(page, "profile"), "entrepreneur");
  await submit(page);
  await expect(page.locator("form")).not.toContainText("Spain");
  await expect(page.locator("form")).not.toContainText("visa");
  await field(page, "consent").check();
  const request = page.waitForRequest((req) => req.url().endsWith("/api/consultation/") && req.method() === "POST");
  await submit(page);
  expect((await request).postDataJSON().fields).toEqual({
    ...sample,
    language: "en",
    role: "applicant",
    category: "digital",
    purpose: "15",
    timing: "month",
    stage: "forms",
    profile: "entrepreneur",
    consent: "yes",
  });
  await expect(page).toHaveURL("/consultation/confirmation/");
});

test("generic same-route CTA and explicit reset start clean", async ({ page }) => {
  await enter(page, { purpose: "14", stage: "planning" });
  await useSample(page);
  await submit(page);
  await hasValue(field(page, "category"), "legacy");
  await expect(field(page, "visa")).toHaveCount(0);
  await page.locator('.mast .actions .action[href="/consultation/"]').click();
  await expect(field(page, "name")).toHaveValue("");
  await useSample(page);
  await submit(page);
  await hasValue(field(page, "category"), "");
  await page.getByRole("button", { name: intake.en.reset }).click();
  await expect(field(page, "name")).toHaveValue("");
  expect(await saved(page)).toBeNull();
});
