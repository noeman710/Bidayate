import { expect, type Locator, type Page } from "@playwright/test";
import { paths } from "../content/staff";
import { sample } from "../lib/intake";
import { access, areas } from "../messages/staff";

/** The visible control for a form field, whether native or a styled select. */
export const control = (page: Page, name: string) =>
  page.locator(
    `main form :is(input:not([type="hidden"], [aria-hidden="true"]), textarea)[name="${name}"], main form [data-field="${name}"]`,
  );

const isTiles = (target: Locator) => target.first().evaluate((el) => el.getAttribute("role") === "radio");

export async function choose(target: Locator, value: string) {
  if (await isTiles(target)) return target.and(target.page().locator(`[value="${value}"]`)).check();
  await target.click();
  const list = target.page().getByRole("listbox");
  await list.locator(`[data-option="${value}"]`).click();
  await expect(list).toHaveCount(0);
}

export async function hasValue(target: Locator, value: string) {
  const shown = (await isTiles(target)) ? target.first().locator('xpath=ancestor::*[@role="radiogroup"]') : target;
  await expect(shown).toHaveAttribute("data-value", value);
}

export async function switchLanguage(page: Page, locale: string, scope = ".mast") {
  await page.locator(`${scope} .language`).click();
  await page.locator(`${scope} [data-locale="${locale}"]`).click();
}

/** Fills the contact step by hand, keeping a role the visitor already chose. */
export async function fillContact(page: Page) {
  await control(page, "name").waitFor();
  if (!(await page.locator('main form [data-field="role"][aria-checked="true"]').count()))
    await choose(control(page, "role"), "applicant");
  for (const [name, value] of Object.entries(sample)) {
    const target = control(page, name);
    if (await isTiles(target)) await choose(target, value);
    else await target.fill(value);
  }
}

/** The questions about the traveller on the profile step. */
export async function fillTraveller(page: Page, nationality = "ma", residence = "ma") {
  await choose(control(page, "nationality"), nationality);
  await choose(control(page, "residence"), residence);
}

/** Safari only tabs to links with Option held down, unless its owner changed that setting. */
export const tab = (page: Page) =>
  page.keyboard.press(page.context().browser()?.browserType().name() === "webkit" ? "Alt+Tab" : "Tab");

/** Positions as people see them: engines differ in the last fraction of a pixel. */
export const rounded = async (target: Locator) => {
  const { x, y, width, height } = (await target.boundingBox())!;
  return [x, y, width, height].map(Math.round);
};

/** Signs in to the staff area with one of the sample accounts. Any password works while sign-in is simulated. */
export async function signIn(page: Page, account: "editor" | "office" = "editor") {
  await page.goto(paths.login);
  await control(page, "email").fill(`${account}@example.test`);
  await control(page, "password").fill("sample");
  await page.getByRole("button", { name: access.login.button, exact: true }).click();
  await expect(page.locator("main h1")).toHaveText(areas.overview);
}
