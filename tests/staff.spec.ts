import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { photoSrc } from "../content/photos";
import { seedPosts } from "../content/posts";
import { createActions, paths, staffAreas } from "../content/staff";
import {
  access,
  articleSteps,
  areas,
  common,
  creating,
  fill,
  guidance,
  notices,
  panel,
  password,
  postExamples,
  stepLabels,
  translation,
  ui,
  upload,
} from "../messages/staff";
import { choose, control, signIn } from "./helpers";

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: true });
const toast = (page: Page) => page.locator("[data-sonner-toast]").last();
const title = (page: Page) => page.locator("main h1");

/** Tries a weak and a mistyped password first, then a good one. */
async function newPassword(page: Page, submit: string) {
  await control(page, "next").fill("short");
  await button(page, submit).click();
  await expect(control(page, "next")).toHaveAccessibleDescription(password.weak);
  await expect(page.getByRole("meter")).toHaveAttribute("aria-valuetext", password.levels[0]);
  await control(page, "next").fill("Long enough 1!");
  await expect(page.getByRole("meter")).toHaveAttribute("aria-valuetext", password.levels[4]);
  await control(page, "again").fill("Long enough 2!");
  await button(page, submit).click();
  await expect(control(page, "again")).toHaveAccessibleDescription(password.different);
  await control(page, "again").fill("Long enough 1!");
  await button(page, submit).click();
}
const unnamed = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("main :is(a, button, input:not([type=hidden]), textarea)")]
      .filter((el) => el.checkVisibility() && !el.closest("[aria-hidden=true]"))
      .filter((el) => {
        const labels = "labels" in el ? [...((el as HTMLInputElement).labels ?? [])] : [];
        return !(el.getAttribute("aria-label") || el.textContent?.trim() || labels.length);
      })
      .map((el) => el.outerHTML.slice(0, 120)),
  );

test("access, recovery and sign out", async ({ page }) => {
  for (const path of [...staffAreas.map(({ id }) => paths[id]), paths.submission("sample-1"), paths.create]) {
    await page.goto(path);
    await expect(page).toHaveURL(paths.login);
  }
  await button(page, access.login.button).click();
  await expect(control(page, "email")).toHaveAccessibleDescription(guidance.email.error);
  await expect(control(page, "email")).toBeFocused();
  await control(page, "email").fill("nobody@example.test");
  await control(page, "password").fill("sample");
  await button(page, password.show).click();
  await expect(control(page, "password")).toHaveAttribute("type", "text");
  await button(page, access.login.button).click();
  await expect(page.locator("main")).toContainText(notices.inactive.text);
  await page.getByRole("link", { name: access.login.linkText }).click();
  await button(page, "Use administrator").click();
  await button(page, access.forgot.button).click();
  await page.getByRole("link", { name: ui.startReset }).click();
  await newPassword(page, access.reset.button);
  await expect(page.locator("main")).toContainText(notices.reset.text);
  await signIn(page);
  // Editors do not see or open the team screen.
  await expect(page.locator("[data-slot=sidebar-container] nav a")).toHaveCount(
    staffAreas.filter((area) => !area.superOnly).length,
  );
  await page.goto(paths.admins);
  await expect(page.locator("main [role=alert]")).toContainText("You don't have permission");
  await button(page, ui.account).click();
  await page.getByRole("menuitem", { name: ui.signOut }).click();
  await expect(page.locator("main")).toContainText("Signed out");
  await page.goto(paths.inbox);
  await expect(page).toHaveURL(paths.login);
});

test("every screen opens, names its controls and fits phones, tablets and computers", async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await signIn(page, "office");
  await expect(page.locator("[data-slot=sidebar-container] nav a")).toHaveCount(staffAreas.length);
  for (const { id } of staffAreas) {
    await page.goto(paths[id]);
    await expect(title(page)).toHaveText(areas[id]);
    await expect(page.locator('nav a[aria-current="page"]:visible')).toHaveText(new RegExp(`^${areas[id]}`));
    expect(await unnamed(page), id).toEqual([]);
    for (const width of [360, 820, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      // The chart needs a frame to redraw at the new width.
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth), {
          message: `${id} at ${width}`,
        })
        .toBeLessThanOrEqual(0);
    }
  }
  await page.goto(paths.submission("missing"));
  await expect(page.locator("h1")).toHaveText(ui.notFound);
  expect(errors).toEqual([]);
});

test("requests: search, filters, steps and notes", async ({ page }) => {
  await signIn(page);
  await page.locator("nav").getByRole("link", { name: areas.inbox }).click();
  const rows = page.locator("tbody tr");
  await expect(rows).toHaveCount(10);
  await button(page, common.nextPage).click();
  await expect(page.locator("main")).toContainText("Page 2 of");
  await page.getByRole("searchbox").fill("Nora Sample");
  await expect(rows).toHaveCount(1);
  await page.getByRole("link", { name: /Nora Sample/ }).click();
  const step = page.getByRole("combobox", { name: panel.requests.next });
  await expect(step).toHaveText(stepLabels.new);
  await choose(step, "contacted");
  await expect(toast(page)).toContainText(common.previewOnly);
  await page.getByLabel(panel.requests.addNote).fill("Called on Monday");
  await button(page, panel.requests.addNote).click();
  await expect(page.locator("main li")).toHaveText("Called on Monday");
  // The list still has its search, and shows the new step.
  await page.getByRole("link", { name: ui.backInbox }).click();
  await expect(page.getByRole("searchbox")).toHaveValue("Nora Sample");
  await expect(rows).toContainText(stepLabels.contacted);
  await page.getByRole("searchbox").fill("");
  await choose(page.locator('[data-filter="step"]'), "contacted");
  await expect(rows).toHaveCount(1);
  await button(page, common.clearFilters).click();
  await page.getByRole("searchbox").fill("nobody by this name");
  await expect(page.locator("main")).toContainText(common.noResults);
});

test("an Arabic article, step by step: draft, publish, public page, unpublish and delete", async ({
  page,
  request,
}) => {
  const step = (name: string) => page.locator(`[data-step="${name}"]`);
  const next = () => button(page, panel.articles.next).click();
  const heading = page.locator("[data-step-title]");
  await signIn(page);
  await page.locator("nav").getByRole("link", { name: areas.blog }).click();
  await page.getByRole("link", { name: ui.newPost }).click();
  await next();
  await expect(control(page, "title")).toHaveAccessibleDescription(guidance.post.title.error);
  await expect(control(page, "title")).toBeFocused();
  await choose(control(page, "locale"), "ar");
  await expect(control(page, "title")).toHaveAttribute("placeholder", postExamples.ar.title);
  await expect(control(page, "title")).toHaveAttribute("dir", "rtl");
  const name = `دليل تجريبي للأسرة ${Date.now()}`;
  const slug = `qa-${randomUUID()}`;
  const url = `/ar/blog/${slug}/`;
  await control(page, "title").fill(name);
  await choose(control(page, "topic"), "family");
  await choose(control(page, "service"), "6");
  await next();
  await expect(heading).toBeFocused();
  await expect(heading).toContainText(articleSteps.write.title);
  await next();
  await expect(page.getByLabel(panel.articles.heading)).toBeFocused();
  await expect(page.locator("main")).toContainText(ui.invalidBody);
  await page.getByLabel(panel.articles.heading).fill("الاستعداد");
  await page.getByLabel(panel.articles.text, { exact: true }).fill("أسئلة للموعد\n\nفقرة ثانية");
  await button(page, panel.articles.addSection).click();
  await page.getByLabel(panel.articles.heading).last().fill("بعد الموعد");
  await page.getByLabel(panel.articles.text, { exact: true }).last().fill("احتفظ بملاحظاتك");
  await control(page, "sources").fill("مثال محلي");

  // A draft can be saved at any step, and a new article survives a look at another screen.
  await page.locator("nav").getByRole("link", { name: areas.inbox }).click();
  await expect(title(page)).toHaveText(areas.inbox);
  await page.goBack();
  await expect(page.getByLabel(panel.articles.heading).first()).toHaveValue("الاستعداد");
  await button(page, ui.save).click();
  await expect(page.locator("main")).toContainText("Draft saved");
  await expect(heading).toContainText(articleSteps.review.title);
  await expect(page.locator("article[dir=rtl]")).toContainText(name);
  await expect(page.locator("main")).toContainText(translation.missing);

  // Publishing leads to the first step that is not complete.
  await button(page, ui.publish).click();
  await expect(heading).toContainText(articleSteps.write.title);
  await expect(control(page, "description")).toBeFocused();
  await step("photo").click();
  // Only pictures are accepted; a large one is made smaller.
  const picture = page.locator("main input[type=file]");
  await picture.setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("text") });
  await expect(page.locator("main")).toContainText(upload.problems.type);
  await picture.setInputFiles({ name: "broken.jpg", mimeType: "image/jpeg", buffer: Buffer.from("text") });
  await expect(page.locator("main")).toContainText(upload.problems.unreadable);
  await picture.setInputFiles(`public${photoSrc("family")}`);
  await expect(page.locator("[data-drop] img")).toHaveAttribute("src", /^data:image\/jpeg/);
  await expect(page.locator("main")).not.toContainText(upload.problems.unreadable);
  await button(page, upload.remove).click();
  await expect(button(page, upload.choose)).toBeVisible();
  await picture.setInputFiles(`public${photoSrc("family")}`);
  await expect(button(page, upload.replace)).toBeVisible();
  await control(page, "alt").fill("صورة عائلية");
  await next();
  // The search step previews the result and leads back to the summary.
  await expect(heading).toContainText(articleSteps.seo.title);
  const google = page.locator("[data-google]");
  await expect(google).toContainText(name.slice(0, 20));
  await expect(google).toContainText(panel.articles.noSummary);
  await button(page, panel.articles.googleEdit).click();
  await expect(control(page, "description")).toBeFocused();
  await control(page, "description").fill("مثال للاستشارة");
  await step("seo").click();
  await expect(google).toContainText("مثال للاستشارة");
  await control(page, "slug").fill("Bad Slug");
  await next();
  await expect(control(page, "slug")).toHaveAccessibleDescription(new RegExp(ui.invalidSlug.slice(0, 30)));
  await control(page, "slug").fill("preparing-for-a-family-consultation");
  await next();
  await button(page, ui.publish).click();
  await expect(control(page, "slug")).toHaveAccessibleDescription(new RegExp(ui.duplicateSlug));
  await control(page, "slug").fill(slug);
  await step("review").click();
  await button(page, ui.publish).click();
  await expect(page.locator("main")).toContainText("Article published.");
  const edit = page.url();
  await expect(page.getByRole("link", { name: ui.view })).toHaveAttribute("href", url);
  await page.goto(url);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("h1")).toHaveText(name);
  await expect(page).toHaveTitle(`${name} | Bidayate`);
  const cover = page.getByAltText("صورة عائلية").first();
  await expect(cover).toHaveAttribute("src", /^data:image\/jpeg/);
  expect(await cover.evaluate((img: HTMLImageElement) => img.decode().then(() => img.naturalWidth))).toBe(1600);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\.webp$/);
  await expect(page.locator("main")).toContainText("فقرة ثانية");
  await expect(page.locator("main")).toContainText("بعد الموعد");
  await page.goto("/ar/blog/category/family/");
  await expect(page.locator(`main a[href="${url}"]`)).toBeVisible();
  await page.goto(edit);
  await button(page, ui.unpublish).click();
  await expect(page.locator("main")).toContainText("Article unpublished.");
  expect((await request.get(url)).status()).toBe(404);
  await button(page, ui.delete).click();
  await button(page, ui.confirm).click();
  await expect(page.locator("main")).toContainText("Article deleted");
  await expect(page.locator("tbody")).not.toContainText(name);
});

test("an article is one entry in the list, and unpublishing it covers every language", async ({ page, request }) => {
  await signIn(page);
  await page.goto(paths.blog);
  const rows = page.locator("tbody tr");
  await expect(rows).toHaveCount(new Set(seedPosts.map((post) => post.slug)).size);
  const slug = seedPosts[0].slug;
  const statuses = () =>
    Promise.all(["", "/ar", "/fr"].map(async (l) => (await request.get(`${l}/blog/${slug}/`)).status()));
  await page
    .getByRole("link", { name: seedPosts.find((post) => post.slug === slug && post.locale === "en")!.title })
    .click();
  await button(page, ui.unpublish).click();
  await expect(page.locator("main")).toContainText("Article unpublished.");
  expect(await statuses()).toEqual([404, 404, 404]);
  await button(page, ui.publish).click();
  await expect(page.locator("main")).toContainText("Article published.");
  expect(await statuses()).toEqual([200, 200, 200]);
  // A translation can be corrected on its own.
  await page.getByRole("link", { name: fill(translation.check, { language: "French" }) }).click();
  await expect(page.locator("main")).toContainText(fill(translation.correcting, { language: "French" }));
});

test("super admin can invite, detect duplicate, cancel and keep last active super admin", async ({ page }) => {
  await signIn(page, "office");
  await page.setViewportSize({ width: 360, height: 800 });
  await button(page, common.moreMenu).click();
  await page.getByRole("dialog").getByRole("link", { name: areas.admins }).click();
  await expect(page).toHaveURL(paths.admins);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const email = "demo-invitation@example.test";
  for (const notice of ["Administrator added", "already exists"]) {
    await button(page, ui.invite).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: ui.addStaff }).click();
    await expect(dialog.locator("[name=email]")).toBeFocused();
    await expect(dialog.getByRole("alert")).toHaveCount(2);
    await dialog.locator("[name=email]").fill(email);
    await choose(dialog.locator("[data-field=role]"), "editor");
    await dialog.getByRole("button", { name: ui.addStaff }).click();
    await expect(page.locator("main")).toContainText(notice);
    await expect(dialog).toHaveCount(0);
  }
  await expect(page.locator("tbody")).toContainText(ui.last);
  const invitation = page.getByRole("link", { name: `${ui.openInvitation}: ${email}` });
  const guest = await page.context().newPage();
  await guest.goto((await invitation.getAttribute("href"))!);
  await expect(title(guest)).toHaveText(access.invitation.title);
  await expect(guest.getByLabel(ui.email)).toHaveValue(email);
  await newPassword(guest, access.invitation.button);
  await expect(guest.getByRole("status")).toContainText(password.done);
  await guest.goto(paths.invitation("missing"));
  await expect(guest.locator("h1")).toHaveText(password.expired);
  await guest.close();
  await button(page, `${ui.remove}: ${email}`).click();
  await button(page, ui.confirm).click();
  await expect(page.locator("tbody")).not.toContainText(email);
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
});

test("content is written in one language, and can be removed and reordered", async ({ page }) => {
  await signIn(page);
  await page.goto(paths.questions);
  await page.getByRole("button", { name: /^Edit/ }).first().click();
  const sheet = page.getByRole("dialog");
  await sheet.getByLabel(panel.questions.question).fill("");
  await button(page, common.save).click();
  await expect(sheet).toContainText(common.required);
  await sheet.getByLabel(panel.questions.question).fill("What do you offer?");
  await button(page, common.save).click();
  const first = page.locator("main li").first();
  await expect(first).toContainText("What do you offer?");
  await expect(first).toContainText(translation.waiting);
  await expect(sheet).toHaveCount(0);
  // Another language can be corrected without touching the rest.
  await page.getByRole("button", { name: /^Edit/ }).nth(1).click();
  await choose(sheet.getByRole("combobox", { name: translation.write }), "ar");
  await expect(sheet.getByLabel(panel.questions.question)).toHaveAttribute("dir", "rtl");
  await sheet.getByRole("switch", { name: translation.all }).click();
  await sheet.getByLabel(panel.questions.question).fill("سؤال");
  await button(page, common.save).click();
  await expect(page.locator("main li").nth(1)).not.toContainText(translation.waiting);

  // The changes are still there after visiting another screen.
  await page.locator("nav").getByRole("link", { name: areas.checklists }).click();
  await expect(title(page)).toHaveText(areas.checklists);
  await page.locator("nav").getByRole("link", { name: areas.questions }).click();
  await expect(title(page)).toHaveText(areas.questions);
  const names = page.locator("main li h2");
  await expect(names.first()).toBeVisible();
  const before = await names.allTextContents();
  const grip = button(page, fill(common.drag, { name: before[0] }));
  await grip.focus();
  await page.keyboard.press("Space");
  const said = (message: string, position: number) =>
    expect(page.locator("[id^=DndLiveRegion]")).toHaveText(
      fill(message, { name: before[0], position, count: before.length }),
    );
  await said(common.dragOver, 1);
  // The arrow keys start working a moment after the row is picked up.
  await page.waitForTimeout(100);
  await page.keyboard.press("ArrowDown");
  await said(common.dragOver, 2);
  await page.keyboard.press("Space");
  await expect(names.first()).toHaveText(before[1]);
  await page
    .getByRole("button", { name: /^Remove/ })
    .first()
    .click();
  await button(page, ui.confirm).click();
  await expect(names).toHaveCount(before.length - 1);
});

test("the overview creates new entries and lists what needs attention", async ({ page }) => {
  await signIn(page, "office");
  const create = async (name: keyof typeof creating.actions) => {
    await page.goto(paths.overview);
    await button(page, creating.button).click();
    await page.getByRole("menuitem", { name: creating.actions[name].title }).click();
  };
  await create("article");
  await expect(title(page)).toHaveText(ui.newPost);
  // The form opens by itself, and only once.
  for (const [name, area, heading] of [
    ["question", "questions", panel.questions.add],
    ["checklist", "checklists", panel.checklists.add],
    ["admin", "admins", ui.invite],
  ] as const) {
    await create(name);
    await expect(page.getByRole("dialog").getByRole("heading")).toHaveText(heading);
    await expect(page).toHaveURL(paths[area]);
    await page.reload();
    await expect(title(page)).toHaveText(areas[area]);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  const email = `waiting-${Date.now()}@example.test`;
  await button(page, ui.invite).click();
  await page.getByRole("dialog").locator("[name=email]").fill(email);
  await choose(page.getByRole("dialog").locator("[data-field=role]"), "editor");
  await page.getByRole("dialog").getByRole("button", { name: ui.addStaff }).click();
  await expect(page.locator("tbody")).toContainText(email);

  await page.goto(paths.overview);
  const tasks = page.locator("[data-tasks]");
  await tasks.getByRole("tab", { name: panel.tasks.groups.invitations }).click();
  await expect(tasks.getByRole("listitem").filter({ hasText: email })).toBeVisible();
  await tasks.getByRole("tab", { name: panel.tasks.groups.requests }).click();
  await expect(tasks).not.toContainText(email);
  // A request leaves the list once someone moves it on.
  const first = tasks.getByRole("listitem").first();
  const name = (await first.locator("bdi").first().textContent())!;
  await first.getByRole("link").click();
  await expect(page).toHaveURL(/submissions\/.+/);
  await choose(page.getByRole("combobox", { name: panel.requests.next }), "read");
  await expect(async () => {
    await page.goto(paths.overview);
    await expect(tasks).not.toContainText(name, { timeout: 1000 });
  }).toPass();
  await page.goto(paths.admins);
  await button(page, `${ui.remove}: ${email}`).click();
  await button(page, ui.confirm).click();
  await expect(page.locator("tbody")).not.toContainText(email);

  // Editors cannot add administrators.
  await button(page, ui.account).click();
  await page.getByRole("menuitem", { name: ui.signOut }).click();
  await signIn(page);
  await button(page, creating.button).click();
  await expect(page.getByRole("menuitem")).toHaveCount(createActions.filter((item) => !item.superOnly).length);
});

test("checklists can be added, extended and removed", async ({ page }) => {
  await signIn(page);
  await page.goto(paths.checklists);
  const cards = page.locator("main li h2");
  const before = await cards.count();
  await button(page, panel.checklists.add).click();
  const sheet = page.getByRole("dialog");
  const people = sheet.locator("[data-role]");
  await sheet.getByLabel(panel.checklists.name).fill("Opening a shop");
  await sheet.getByLabel(panel.checklists.lead).fill("What to prepare before we meet.");
  await sheet.getByLabel(panel.checklists.who).fill("Owner");
  await sheet.getByLabel(panel.checklists.group).fill("The plan");
  await sheet.getByLabel(panel.checklists.tasks).fill("Describe the shop\nChoose a street");
  await button(page, panel.checklists.addGroup).click();
  await button(page, common.save).click();
  await expect(sheet).toContainText(common.required);
  await button(page, fill(panel.checklists.removeGroup, { number: 2 })).click();
  await button(page, panel.checklists.addRole).click();
  await expect(people).toHaveCount(2);
  await button(page, fill(panel.checklists.removeRole, { number: 2 })).click();
  await expect(people).toHaveCount(1);
  await button(page, common.save).click();
  await expect(sheet).toHaveCount(0);
  await expect(cards).toHaveCount(before + 1);
  const card = page.locator("main li").filter({ has: page.getByRole("heading", { name: "Opening a shop" }) });
  await expect(card).toContainText(fill(panel.checklists.count, { groups: 1, tasks: 2 }));
  await expect(card).toContainText(translation.waiting);
  await button(page, fill(common.removeItem, { name: "Opening a shop" })).click();
  await button(page, ui.confirm).click();
  await expect(cards).toHaveCount(before);
});

test("the side menu shrinks to icons and stays that way", async ({ page }) => {
  await signIn(page);
  const menu = page.locator("[data-slot=sidebar-container]"),
    toggle = button(page, common.toggleMenu),
    logo = page.getByRole("link", { name: ui.workspace });
  const box = async (item: typeof menu) => (await item.boundingBox())!;
  // Beside the logo while open, under it when minimised.
  expect((await box(toggle)).x).toBeGreaterThan((await box(logo)).x + (await box(logo)).width);
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect.poll(async () => (await box(menu)).width).toBeLessThan(90);
  expect((await box(toggle)).y).toBeGreaterThanOrEqual((await box(logo)).y + (await box(logo)).height);
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await page.locator("nav").getByRole("link", { name: areas.blog }).click();
  await expect(title(page)).toHaveText(areas.blog);
  await button(page, ui.account).click();
  await expect(page.getByRole("menuitem", { name: ui.signOut })).toBeVisible();
  await page.keyboard.press("Escape");
  await toggle.click();
  await expect.poll(async () => (await box(menu)).width).toBeGreaterThan(200);
});

test("lists without entries explain themselves and offer the next step", async ({ page }) => {
  test.setTimeout(120000);
  await signIn(page);
  for (const { path, copy } of [
    { path: paths.checklists, copy: panel.checklists },
    { path: paths.questions, copy: panel.questions },
  ]) {
    await page.goto(path);
    const removals = page.locator("main").getByRole("button", { name: /^Remove/ });
    for (let left = await removals.count(); left; left--) {
      await removals.first().click();
      await button(page, ui.confirm).click();
      await expect(removals).toHaveCount(left - 1);
    }
    await expect(page.locator("[data-nothing]")).toContainText(copy.empty);
    // One button, in the middle of the screen.
    await button(page, copy.add).click();
    await expect(page.getByRole("dialog").getByRole("heading")).toHaveText(copy.add);
  }
  await page.goto(paths.submission("sample-1"));
  await expect(page.locator("[data-nothing]")).toContainText(panel.requests.noNotes);
});

test("screens show their shape while they load", async ({ page }) => {
  await signIn(page);
  await page.waitForLoadState("networkidle");
  // Holds the data back, not the prefetched shape.
  await page.route(
    (url) => url.pathname === paths.inbox,
    async (route) => {
      const { rsc, "next-router-prefetch": prefetch } = route.request().headers();
      if (rsc && !prefetch) await new Promise((done) => setTimeout(done, 1500));
      await route.continue();
    },
  );
  await page.locator("nav").getByRole("link", { name: areas.inbox }).click();
  await expect(page.locator("[data-loading] [data-slot=skeleton]").first()).toBeVisible();
  await expect(title(page)).toHaveText(areas.inbox);
  await expect(page.locator("tbody tr")).toHaveCount(10);
  await expect(page.locator("[data-loading]")).toHaveCount(0);
});

test("notifications list what needs attention and lead to it", async ({ page }) => {
  await signIn(page, "office");
  await page.getByRole("button", { name: /^Notifications, \d+ waiting$/ }).click();
  const items = page.getByRole("menuitem");
  await expect(items.first()).toBeVisible();
  await items.first().click();
  await expect(page).toHaveURL(/submissions\/.+/);
});

test("the jump box and the chart's table view work from the keyboard", async ({ page }) => {
  await signIn(page);
  await button(page, panel.overview.table).press("Enter");
  await expect(page.locator("main table").first()).toContainText("From");
  await page.keyboard.press("Control+k");
  await page.getByPlaceholder(common.jumpLead).fill("quest");
  await page.keyboard.press("Enter");
  await expect(title(page)).toHaveText(areas.questions);
});

test("the number cards swipe sideways on phones and form a grid on wider screens", async ({ page }) => {
  await signIn(page);
  const row = page.locator("[data-card-row]"),
    cards = row.locator("> li");
  const tops = () =>
    cards.evaluateAll((all) => new Set(all.map((el) => Math.round(el.getBoundingClientRect().top))).size);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(tops).toBe(1);
  expect(await row.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  // The next card peeks in, and the last one can be reached, also from the keyboard.
  expect((await cards.nth(1).boundingBox())!.x).toBeLessThan(390 - 24);
  await cards.last().locator("a").focus();
  await expect(cards.last()).toBeInViewport({ ratio: 0.95 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.setViewportSize({ width: 820, height: 900 });
  await expect.poll(tops).toBe(2);
});

test("phones get a bottom bar like an app instead of the side menu", async ({ page }) => {
  await signIn(page);
  const bar = page.locator("[data-bottom-bar]");
  await expect(bar).toBeHidden();
  for (const size of [
    { width: 320, height: 640 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(size);
    await page.goto(paths.overview);
    await expect(page.locator("[data-slot=sidebar-container]")).toHaveCount(0);
    // At the bottom of the screen, with room to tap.
    const box = (await bar.boundingBox())!;
    expect(box.y + box.height).toBeCloseTo(size.height, 0);
    for (const item of await bar.locator("a, button").all()) {
      const { width, height } = (await item.boundingBox())!;
      expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
      expect(await item.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
    await bar.getByRole("link", { name: areas.blog }).click();
    await expect(title(page)).toHaveText(areas.blog);
    await expect(bar.locator("[aria-current=page]")).toHaveText(areas.blog);
    // The end of the page is not under the bar.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const end = await page.locator("main table").evaluate((el) => el.getBoundingClientRect().bottom);
    expect(end).toBeLessThanOrEqual(box.y);
    // The other screens are behind "More".
    await button(page, common.moreMenu).click();
    const more = page.getByRole("dialog");
    await expect(more.getByRole("button", { name: ui.signOut })).toBeVisible();
    await more.getByRole("link", { name: areas.settings }).click();
    await expect(more).toHaveCount(0);
    await expect(title(page)).toHaveText(areas.settings);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(size.width);
  }
});
