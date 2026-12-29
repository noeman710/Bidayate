import { expect, test, type Page } from "@playwright/test";
import { fillContact, choose, control, hasValue, switchLanguage } from "./helpers";
import { intake } from "../messages/intake";

const article = "/blog/preparing-for-a-family-consultation/";
const go = (page: Page, url: string) => page.locator(`main a[href="${url}"]`).first().click();
const advance = (page: Page) => page.locator('main form button[type=submit]').click();

test("header links navigate, shortcuts stay in place and Escape returns focus", async ({ page }) => {
  await page.goto(article);
  await page.locator('.mast [data-nav="2"]').hover();
  await page.locator('.mast a[href="/services/"]').click();
  await expect(page).toHaveURL("/services/");
  await page.goBack();
  await expect(page).toHaveURL(article);
  for (const id of [17, 19, 2]) {
    const toggle = page.locator(`.mast [data-nav="${id}"]`);
    await toggle.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(page).toHaveURL(article);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Escape");
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  }
  await page.locator('.mast [data-nav="2"]').click();
  await page.locator('#menu-2 a[href="/services/visas/"]').click();
  await expect(page).toHaveURL("/services/visas/");
  await go(page, "/services/work-visa/");
  await expect(page).toHaveURL("/services/work-visa/");
  await page.locator(".mast .logo").click();
  await expect(page).toHaveURL("/");
  await page.locator(".faq button").nth(1).click();
  await expect(page.locator(".faq button").nth(1)).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator('.faq button[aria-expanded="true"]')).toHaveCount(1);
  await go(page, "/faq/");
  await expect(page).toHaveURL("/faq/");
});

test("mobile RTL drawer, history, localized 404 and recovery", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ar/");
  await page.locator(".mobile-menu").click();
  for (const id of [2, 17, 19]) {
    await page.locator(`.drawer [data-nav="${id}"]`).click();
    await expect(page.locator(`#drawer-${id}`)).toBeVisible();
    if (id !== 19) {
      await page.locator(`.drawer [data-nav="${id}"]`).click();
      await expect(page.locator(`#drawer-${id}`)).toBeHidden();
    }
  }
  await page.locator('#drawer-19 a[href="/ar/blog/"]').click();
  await expect(page).toHaveURL("/ar/blog/");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL("/ar/");
  expect((await page.goto("/ar/blog/missing-demo-article/"))?.status()).toBe(404);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await go(page, "/ar/services/");
  await expect(page).toHaveURL("/ar/services/");
});

test("family checklist keeps progress private and sends the helper choice to a single inbox entry", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/services/");
  await go(page, "/services/visas/");
  await go(page, "/services/family-reunification/");
  await page.locator('[role=radio][value="helper"]').check();
  await page.locator('.decision a[href*="/checklists/"]').click();
  await expect(page.locator('[role=radio][value="helper"]')).toBeChecked();
  const task = page.locator('.tasks [role=checkbox]').first();
  await task.check();
  await page.reload();
  await expect(task).toBeChecked();
  await page.locator(".tasks .btn.secondary").click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(
    new URL("/checklists/family-reunification/", page.url()).href,
  );
  await go(page, "/consultation/");
  await expect(page.locator('[role=radio][value="helper"]')).toBeChecked();
  await fillContact(page);
  await page.locator('[name="name"]').fill("Family QA");
  await advance(page);
  await hasValue(control(page, "purpose"), "6");
  await expect(page.locator("[name=destination]")).toHaveValue("");
  await page.locator("[name=destination]").fill("canad");
  await page.locator('[data-option="ca"]').click();
  await choose(control(page, "visa"), "no");
  await switchLanguage(page, "ar", ".mast");
  await expect(page).toHaveURL("/ar/consultation/");
  await advance(page);
  await choose(control(page, "profile"), "employee");
  await choose(control(page, "stage"), "partner");
  await advance(page);
  await page.locator("[data-field=consent]").check();
  await advance(page);
  await expect(page.locator("main h1")).toHaveText(intake.ar.received);
  await page.goto("/admin/login/");
  await choose(control(page, "account"), "editor");
  await page.getByRole("button", { name: "Sign in" }).click();
  const link = page.getByRole("link", { name: "Family QA" });
  await expect(link).toHaveCount(1);
  await link.click();
  await expect(page.locator("dl").nth(0)).toContainText(intake.en.role.helper);
  await expect(page.locator("dl").nth(1)).toContainText("Family reunification");
});

test("article search survives Back; student sponsor and local business links carry the correct fields", async ({ page }) => {
  await page.goto("/blog/");
  await page.locator("[name=q]").fill("family");
  await choose(control(page, "topic"), "family");
  await expect(page).toHaveURL(/q=family&topic=family/);
  await go(page, article);
  await expect(page).toHaveURL(article);
  await page.goBack();
  await expect(page).toHaveURL(/q=family&topic=family/);
  await expect(page.locator("[name=q]")).toHaveValue("family");
  await hasValue(control(page, "topic"), "family");
  await page.goto("/blog/from-course-search-to-admission/");
  await page.locator('[role=radio][value="admitted"]').check();
  await page.locator('.decision a[href*="role=sponsor"]').click();
  await go(page, "/consultation/");
  await fillContact(page);
  await expect(page.locator('[role=radio][value="helper"]')).toBeChecked();
  await advance(page);
  await page.locator("[name=destination]").fill("canad");
  await page.locator('[data-option="ca"]').click();
  await choose(control(page, "visa"), "no");
  await advance(page);
  await hasValue(control(page, "stage"), "admitted");
  await page.goto("/services/business-creation/");
  await go(page, "/consultation/");
  await fillContact(page);
  await advance(page);
  await hasValue(control(page, "purpose"), "14");
  await expect(page.locator("[name=destination], [name=visa], [name=income]")).toHaveCount(0);
});

test("sticky process releases before About and reduced motion restores native scrolling", async ({ page }) => {
  await page.goto("/");
  const sticky = page.locator(".process-panel");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await expect(sticky).toHaveCSS("position", "sticky");
  for (const i of [0, 1, 2]) {
    await page.locator(".process-step").nth(i).evaluate(node => node.scrollIntoView({ block: "center" }));
    await expect(sticky.locator(".process-layer").nth(i)).toHaveAttribute("data-active", "true");
  }
  await page.locator("main .about-section").evaluate(node => node.scrollIntoView({ block: "start" }));
  const released = (await sticky.boundingBox())!;
  const about = (await page.locator("main .about-section").boundingBox())!;
  expect(released.y + released.height).toBeLessThan(about.y);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).not.toHaveClass(/\blenis\b/);
  await expect(page.locator(".process-stage")).toBeHidden();
  await expect(page.locator(".process-photo:visible")).toHaveCount(3);
});

test("Spain directory leads to an admitted student request", async ({ page }) => {
  await page.goto("/destinations/");
  await go(page, "/destinations/spain/");
  await go(page, "/services/student-visa/");
  await page.locator('[role=radio][value="admitted"]').check();
  await go(page, "/consultation/");
  await fillContact(page);
  await advance(page);
  await hasValue(control(page, "purpose"), "7");
  await expect(page.locator("[name=destination]")).toHaveValue("Spain");
  await choose(control(page, "visa"), "no");
  await advance(page);
  await hasValue(control(page, "stage"), "admitted");
});
