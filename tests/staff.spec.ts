import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { choose, control } from "./helpers";
import { paths, ui } from "../components/admin/content";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function login(page: Page, account = "editor") {
  await page.goto(paths.login);
  await choose(control(page, "account"), account);
  await button(page, "Sign in").click();
  await expect(page.locator("main h1")).toHaveText("Submitted requests");
}

test("staff access, recovery, filters, record state and sign out", async ({ page }) => {
  for (const path of [
    paths.inbox,
    paths.submission("sample-1"),
    paths.blog,
    paths.create,
    paths.edit("sample"),
    paths.admins,
  ]) {
    await page.goto(path);
    await expect(page).toHaveURL(paths.login);
  }
  await page.getByRole("link", { name: "Forgot password?" }).click();
  await choose(control(page, "account"), "editor");
  await button(page, "Send reset instructions").click();
  await page.getByRole("link", { name: ui.startReset }).click();
  await button(page, "Save new password").click();
  await expect(page.locator("main")).toContainText("The account can sign in again");
  await login(page);
  await expect(page.locator("aside nav a")).toHaveCount(2);
  await page.goto(paths.admins);
  await expect(page.locator("main [role=alert]")).toContainText("You don't have permission");
  await page.locator("[name=search]").fill("Nora Sample");
  await button(page, ui.filter).click();
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await page.getByText("Nora Sample", { exact: true }).click();
  await button(page, ui.markRead).click();
  await expect(button(page, ui.markUnread)).toBeVisible();
  await page.getByText(ui.back).click();
  await expect(page.locator("[name=search]")).toHaveValue("Nora Sample");
  await expect(page.locator("tbody")).toContainText(ui.read);
  await button(page, ui.signOut).click();
  await expect(page.locator("main")).toContainText("Signed out");
  await page.goto(paths.inbox);
  await expect(page).toHaveURL(paths.login);
});

test("Arabic draft, preview, publish, public metadata, unpublish and delete", async ({ page, request }) => {
  await login(page);
  await page.locator("aside nav a[href='/admin/blog/']").click();
  await page.getByText(ui.newPost).click();
  const slug = `qa-${randomUUID()}`;
  const url = `/ar/blog/${slug}/`;
  await choose(control(page, "locale"), "ar");
  await choose(control(page, "topic"), "family");
  await choose(control(page, "cover"), "family");
  await choose(control(page, "service"), "6");
  await expect(page.locator("[name=body]")).toHaveAttribute("dir", "rtl");
  const fields = {
    title: "دليل تجريبي للأسرة",
    slug,
    body: "الاستعداد\nأسئلة للموعد",
    sources: "مثال محلي",
    alt: "صورة عائلية",
    seoTitle: "دليل للأسرة",
    description: "مثال للاستشارة",
  };
  for (const [key, value] of Object.entries(fields)) await page.locator(`[name=${key}]`).fill(value);
  await button(page, ui.preview).click();
  await expect(page.locator("article[dir=rtl]")).toContainText(fields.title);
  await page.keyboard.press("Escape");
  await button(page, ui.save).click();
  await expect(page.locator("main")).toContainText("Draft saved");
  expect((await request.get(url)).status()).toBe(404);
  await button(page, ui.publish).click();
  await expect(page.locator("main")).toContainText("Article published.");
  const edit = page.url();
  await page.getByText(ui.view).click();
  await expect(page).toHaveURL(url);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("h1")).toHaveText(fields.title);
  await expect(page).toHaveTitle(`${fields.seoTitle} | Bidayate`);
  await page.goto("/ar/blog/category/family/");
  await expect(page.locator(`main a[href="${url}"]`)).toBeVisible();
  await page.goto(edit);
  await button(page, ui.unpublish).click();
  await expect(page.locator("main")).toContainText("Article unpublished.");
  expect((await request.get(url)).status()).toBe(404);
  await button(page, ui.delete).click();
  await button(page, ui.confirm).click();
  await expect(page.locator("main")).toContainText("Article deleted");
  await expect(page.locator("tbody")).not.toContainText(fields.title);
});

test("super admin can invite, detect duplicate, cancel and keep last active super admin", async ({ page }) => {
  await login(page, "office");
  await expect(page.locator("aside nav a")).toHaveCount(3);
  await page.setViewportSize({ width: 360, height: 800 });
  await button(page, ui.menu).click();
  await page.getByRole("dialog").getByText("Administrators", { exact: true }).click();
  await expect(page).toHaveURL(paths.admins);
  const email = "demo-invitation@example.test";
  for (const notice of ["Administrator added", "already exists"]) {
    await button(page, ui.invite).click();
    await page.locator("[name=email]").fill(email);
    await choose(page.locator("[role=dialog] [data-field=role]"), "editor");
    await button(page, ui.addStaff).click();
    await expect(page.locator("main")).toContainText(notice);
  }
  await expect(page.locator("tbody")).toContainText(ui.last);
  await page.locator("tr").filter({ hasText: email }).getByText(ui.remove).click();
  await button(page, ui.confirm).click();
  await expect(page.locator("tbody")).not.toContainText(email);
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
});
