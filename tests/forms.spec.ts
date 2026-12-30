import { expect, test, type Page } from "@playwright/test";
import { guidance, paths, postExamples, ui } from "../components/admin/content";
import { href, locales } from "../content/routes";
import { serviceIds } from "../content/services";
import { guide } from "../lib/guidance";
import { choices, groups, initialFields, sample, validate, type Answers } from "../lib/intake";
import { formCopy, formText } from "../messages/forms";
import { intake } from "../messages/intake";
import { summarize } from "../lib/summary";
import { fillContact, choose, control } from "./helpers";

const next = (page: Page) => page.locator('main form button[type="submit"]').click();

/** Every visible field has a persistent label and a meaningful empty state. */
const inspect = (page: Page) =>
  page.evaluate(() => {
    const issues: string[] = [];
    for (const el of document.querySelectorAll<HTMLInputElement>("main .control")) {
      const name = el.name || el.dataset.field || el.id;
      const label = document.querySelector<HTMLElement>(`label[for="${el.id}"]`);
      if (!label?.textContent?.trim() || !label.getBoundingClientRect().height) issues.push(`${name}: no label`);
      const empty = el.matches("button") ? el.querySelector("[data-placeholder]")?.textContent : el.placeholder;
      const needed = !el.matches("button") || (el.dataset.value === "" && el.getAttribute("aria-required") === "true");
      if (needed && !empty?.trim()) issues.push(`${name}: no placeholder`);
      if (/^(enter text|type here|input value|select (an )?option|your answer)$/i.test(empty ?? ""))
        issues.push(`${name}: generic`);
      if (!el.matches("button")) {
        const s = getComputedStyle(el, "::placeholder");
        if (s.fontSize !== "16px" || s.fontStyle !== "normal" || s.fontWeight !== "400")
          issues.push(`${name}: placeholder style`);
      }
      for (const id of el.getAttribute("aria-describedby")?.split(" ") ?? [])
        if (!document.getElementById(id)) issues.push(`${name}: missing ${id}`);
      const field = el.closest(".field")!;
      for (const note of field.querySelectorAll(".field-hint, .field-error")) {
        if (!el.getAttribute("aria-describedby")?.includes(note.id)) issues.push(`${name}: unlinked ${note.id}`);
        if (getComputedStyle(note).fontSize !== "14px") issues.push(`${name}: note size`);
      }
    }
    for (const group of document.querySelectorAll<HTMLElement>("main [role=radiogroup]")) {
      const label = document.getElementById(group.getAttribute("aria-labelledby") ?? "");
      if (!label?.textContent?.trim()) issues.push("radiogroup: no label");
      for (const note of group.closest(".field")?.querySelectorAll(".field-hint, .field-error") ?? []) {
        if (!group.getAttribute("aria-describedby")?.includes(note.id)) issues.push(`radiogroup: unlinked ${note.id}`);
      }
    }
    if (document.querySelector("main select:not([aria-hidden=true])")) issues.push("native select");
    if (document.documentElement.scrollWidth > innerWidth) issues.push("overflow");
    return issues;
  });

test("guidance covers every field, branch and language", () => {
  for (const [key, values] of Object.entries(formCopy)) {
    expect(
      values.every((v) => v.trim()),
      key,
    ).toBe(true);
    expect(values[1], key).toMatch(/[؀-ۿ]|example\.com|\+212/);
  }
  const purposes = ["", "unsure", "tourist", "business", "visitor", "transit", "other", ...serviceIds.map(String)];
  for (const l of locales)
    for (const purpose of purposes)
      for (const role of ["applicant", "helper"]) {
        const fields: Answers = { ...initialFields(l, { purpose, role }), role };
        const errors = validate(fields);
        for (const key of groups(fields.purpose, fields.category).flat()) {
          const g = guide(l, key, fields, errors[key]);
          expect(g.label).toBeTruthy();
          if (key !== "role" && key !== "consent") expect(g.placeholder, `${l} ${purpose} ${key}`).toBeTruthy();
          if (errors[key]) expect(g.error).not.toBe(intake[l].errors.required);
        }
      }
  const notes = (f: Answers) => guide("en", "notes", f);
  expect(notes({ purpose: "7" }).placeholder).toBe(formText("en", "notesStudyPlaceholder"));
  expect(notes({ purpose: "10" }).placeholder).toBe(formText("en", "notesResidencyPlaceholder"));
  expect(notes({ purpose: "15" }).hint).not.toMatch(/visa|travel/i);
  expect(Object.keys(choices("en", "stage", "15")!)).toContain("paper");
});

test("summaries follow the form order and keep every stored answer for staff", () => {
  const stored = {
    consent: "yes",
    profile: "student",
    destination: "spain",
    nationality: "ma",
    residence: "ma",
    timing: "quarter",
    visa: "no",
    purpose: "7",
    category: "visa",
    stage: "admitted",
    ...sample,
    language: "en",
    role: "applicant",
  };
  const keys = (complete: boolean, fields: Record<string, string> = stored) =>
    summarize("en", fields, complete).flatMap((s) => s.rows.map((r) => r.key));
  expect(keys(false).slice(0, 8)).toEqual([
    "role",
    "name",
    "contact",
    "phone",
    "email",
    "language",
    "category",
    "purpose",
  ]);
  expect(keys(true, { ...stored, tools: "Sheets" })).toContain("tools");
  expect(keys(true, { purpose: "10", goal: "work" })).toEqual(["purpose", "goal"]);
  for (const l of locales)
    for (const s of summarize(l, stored, true)) for (const row of s.rows) expect(row.label).not.toBe(row.key);
});

test("errors wait for blur or Continue and clear when corrected", async ({ page }) => {
  await page.goto("/consultation/");
  const [name, email, phone] = ["name", "email", "phone"].map((n) => control(page, n));
  await expect(name).toHaveAttribute("autocomplete", "name");
  await expect(email).toHaveAttribute("autocomplete", "email");
  await expect(phone).toHaveAttribute("autocomplete", "tel");
  await expect(phone).toHaveAttribute("type", "tel");
  await name.fill(sample.name);
  await email.pressSequentially("salma@");
  await expect(page.locator("main .field-error")).toHaveCount(0);
  await email.press("Tab");
  await expect(email).toHaveAccessibleDescription(`${intake.en.errors.email} ${formText("en", "emailHint")}`);
  await expect(phone).not.toHaveAttribute("aria-invalid", "true");
  await email.fill(sample.email);
  await expect(page.locator("main .field-error")).toHaveCount(0);
  await next(page);
  await expect(phone).toHaveAccessibleDescription(`${formText("en", "needPhone")} ${formText("en", "phoneHint")}`);
  await expect(name).toHaveValue(sample.name);
  await expect(page.getByLabel(intake.en.labels.name)).toBeVisible();

  const gaps = await page.evaluate(() => {
    const r = (s: string) => document.querySelector(s)!.getBoundingClientRect();
    const f = '[data-name="language"]';
    return [
      r(`${f} .control`).top - r(`${f} label`).bottom,
      r(`${f} .field-hint`).top - r(`${f} .control`).bottom,
      r('[data-name="name"]').top - r('[data-name="role"]').bottom,
    ];
  });
  expect(gaps.map(Math.round)).toEqual([8, 6, 24]);
});

test("guidance follows the role and the chosen service", async ({ page }) => {
  await page.goto("/consultation/");
  await page.locator('[data-field="role"][value="helper"]').check();
  await expect(page.locator('[data-name="role"] .field-hint')).toHaveText(formText("en", "helperHint"));
  await fillContact(page);
  await next(page);
  await expect(page.getByRole("radiogroup", { name: guide("en", "category", {}).label })).toBeVisible();
  await choose(control(page, "category"), "visa");
  await choose(control(page, "purpose"), "7");
  await expect(page.locator('[data-name="destination"] .field-hint')).toHaveText(
    formText("en", "destinationStudyHint"),
  );
  await choose(control(page, "purpose"), "8");
  await expect(page.locator('[data-name="destination"] .field-hint')).toHaveText(formText("en", "destinationWorkHint"));
  await choose(control(page, "category"), "residency");
  await expect(page.locator('[data-name="destination"] .field-hint')).toHaveText(
    formText("en", "destinationResidencyHint"),
  );
  await choose(control(page, "category"), "digital");
  await expect(page.locator("main form p").filter({ hasText: /visa|travel/i })).toHaveCount(0);
  await choose(control(page, "stage"), "paper");
  await choose(control(page, "timing"), "unsure");
  await next(page);
  await expect(page.getByRole("radiogroup", { name: formText("en", "profileHelperLabel") })).toBeVisible();
  await expect(control(page, "details")).toHaveAttribute("placeholder", formText("en", "detailsPaperPlaceholder"));
});

for (const l of locales)
  for (const [width, height] of [
    [1440, 900],
    [375, 812],
  ]) {
    test(`${l} @${width}: every public field is labelled and guided`, async ({ page }) => {
      test.setTimeout(120000);
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (const id of [20, 23, 25, 12, 16]) {
        await page.goto(href(l, id));
        expect(await inspect(page), href(l, id)).toEqual([]);
      }
      await page.goto(href(l, 28));
      await expect(control(page, "name")).toHaveAttribute("placeholder", formText(l, "namePlaceholder"));
      for (const n of ["email", "phone"]) await expect(control(page, n)).toHaveCSS("direction", "ltr");
      await expect(control(page, "name")).toHaveCSS("direction", l === "ar" ? "rtl" : "ltr");
      await next(page);
      await expect(page.locator("main .field-error").first()).toBeVisible();
      expect(await inspect(page)).toEqual([]);
      await fillContact(page);
      await next(page);
      for (const category of ["visa", "residency", "digital"]) {
        await choose(control(page, "category"), category);
        await next(page);
        expect(await inspect(page), category).toEqual([]);
      }
      await choose(control(page, "stage"), "forms");
      await choose(control(page, "timing"), "unsure");
      await next(page);
      await choose(control(page, "profile"), "student");
      expect(await inspect(page)).toEqual([]);
      await next(page);
      await expect(control(page, "consent")).not.toBeChecked();
      await next(page);
      await expect(control(page, "consent")).toHaveAccessibleDescription(formText(l, "needConsent"));
      expect(await inspect(page)).toEqual([]);
    });
  }

test("staff forms start empty and validate inline", async ({ page }) => {
  await page.goto(paths.login);
  await expect(control(page, "account")).toHaveText(guidance.account.placeholder);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(control(page, "account")).toHaveAccessibleDescription(guidance.account.error);
  await choose(control(page, "account"), "office");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("tbody")).toBeVisible();
  expect(await inspect(page)).toEqual([]);

  await page.goto(paths.create);
  await expect(control(page, "topic")).toHaveText(guidance.choices.topic.placeholder);
  await control(page, "slug").fill("Bad Slug");
  await control(page, "slug").press("Tab");
  await expect(control(page, "slug")).toHaveAttribute("aria-invalid", "true");
  await control(page, "slug").fill("good-slug");
  await page.getByRole("button", { name: ui.save }).click();
  await expect(control(page, "topic")).toBeFocused();
  await expect(control(page, "slug")).toHaveValue("good-slug");
  expect(await inspect(page)).toEqual([]);
  await choose(control(page, "locale"), "ar");
  await expect(control(page, "title")).toHaveAttribute("placeholder", postExamples.ar.title);

  await page.goto(paths.admins);
  await page.getByRole("button", { name: ui.invite }).click();
  await page.getByRole("button", { name: ui.addStaff }).click();
  await expect(page.locator("[name=email]")).toBeFocused();
  await expect(page.locator("[role=dialog] .field-error")).toHaveCount(2);
});
