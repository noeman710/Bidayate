import { expect, test } from "@playwright/test";
import type { Answers } from "../lib/intake";
import { choose, control } from "./helpers";

const next = 'main form button[type="submit"]';
const local = { nationality: "ma", residence: "ma" };
const typed = new Set(["name", "phone", "email", "details", "notes"]);

/** One realistic visitor per service. Each list holds only what that person has to answer, step by step. */
const personas: Record<string, [Answers, Answers, Answers]> = {
  "student without an email": [
    { role: "applicant", name: "Yassine Demo", contact: "whatsapp", phone: "0612345678" },
    { category: "visa", purpose: "7", destination: "fr", timing: "half" },
    { ...local, profile: "student", visa: "no", stage: "exploring" },
  ],
  "worker with an offer": [
    { role: "applicant", name: "Omar Demo", contact: "phone", phone: "0712345678" },
    { category: "visa", purpose: "8", destination: "spain", timing: "quarter" },
    { ...local, profile: "employee", visa: "no", stage: "offer" },
  ],
  "daughter helping her mother": [
    { role: "helper", name: "Salma Demo", contact: "whatsapp", phone: "+33 6 12 34 56 78" },
    { category: "visa", purpose: "6", destination: "fr", timing: "later" },
    { ...local, profile: "other", visa: "refused", stage: "parent" },
  ],
  "tourist who wants an email": [
    { role: "applicant", name: "Nadia Demo", contact: "email", phone: "0522123456", email: "nadia@example.com" },
    { category: "visa", purpose: "tourist", destination: "it", timing: "month" },
    { ...local, profile: "employee", visa: "yes" },
  ],
  "resident renewing a permit": [
    { role: "applicant", name: "Aicha Demo", contact: "phone", phone: "+34 612 345 678" },
    { category: "residency", destination: "spain", goal: "work", timing: "month" },
    { nationality: "ma", residence: "spain", profile: "employee", stage: "renewal" },
  ],
  "older person with online paperwork": [
    { role: "applicant", name: "محمد مثال", contact: "phone", phone: "٠٦١٢٣٤٥٦٧٨" },
    { category: "digital", stage: "paper", timing: "unsure" },
    { profile: "other" },
  ],
  "owner opening a company": [
    { role: "applicant", name: "Karim Demo", contact: "phone", phone: "0661234567" },
    { category: "legacy", timing: "quarter" },
    { profile: "entrepreneur", stage: "planning" },
  ],
  "undecided visitor": [
    { role: "applicant", name: "Hamza Demo", contact: "whatsapp", phone: "0612345678" },
    { category: "unsure", timing: "unsure" },
    { profile: "student" },
  ],
};

for (const [who, steps] of Object.entries(personas)) {
  test(`${who} can send a request from a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/consultation/");
    for (const answers of steps) {
      for (const [name, value] of Object.entries(answers)) {
        const target = control(page, name);
        if (typed.has(name)) await target.fill(value);
        else await choose(target, value);
      }
      await page.locator(next).click();
      await expect(page.locator("main .field-error")).toHaveCount(0);
    }
    await control(page, "consent").check();
    const sent = page.waitForRequest((request) => request.url().endsWith("/api/consultation/"));
    await page.locator(next).click();
    expect((await sent).postDataJSON().fields).toMatchObject(Object.assign({}, ...steps));
    await expect(page).toHaveURL("/consultation/confirmation/");
  });
}
