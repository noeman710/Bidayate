import { expect, test, type Locator, type Page } from "@playwright/test";
import fs from "node:fs";
import manifest from "./routes.json";
import { paths, ui } from "../components/admin/content";
import { href, languages, locales, prefix } from "../content/routes";
import { intake } from "../messages/intake";
import { text } from "../messages/site";
import { fillContact, choose, control, hasValue } from "./helpers";

type Entry = { role: string; name: string; owner: string; evidence: string };
const inventory: Record<string, Entry[]> = {};
const failures = new Set<string>();
const box = async (target: Locator) => (await target.boundingBox())!;
const next = (page: Page) => page.locator('main form button[type="submit"]').click();

/** Runs in the page. Judges each visible control by its computed style. */
function inspect() {
  const entries: Entry[] = [];
  const issues: string[] = [];
  const owners: [string, string][] = [
    [".action[data-shape=round]", "IconButton/Pagination"],
    [".action", "Button"],
    [".language", "LanguageSwitcher"],
    [".nav-trigger", "Trigger"],
    [".radio", "RadioGroup"],
    [".checkbox", "Checkbox"],
    [".select-trigger", "Select/DatePicker"],
    ["[data-slot=combobox-input]", "Combobox"],
    [".control", "Input/Textarea"],
    [".option", "Option"],
    [".rdp-root button", "DatePicker"],
    [".accordion-trigger", "Accordion"],
    [".text-link", "TextLink"],
    [".skip", "SkipLink"],
    [".logo", "Logo"],
    [".crumb a, .crumb button, .crumb-menu a", "Breadcrumb"],
    [".dial-link", "DialLink"],
    [".progress-segment", "ProgressSegment"],
    [".hero-card, .article-link, .tile-link", "CardLink"],
  ];
  const selector =
    "a[href], button, input, select, textarea, summary, [contenteditable], [role=button], [role=link], [role=checkbox], [role=radio], [role=switch], [role=combobox], [role=option], [role=tab], [role=slider], [role=menuitem]";
  for (const el of document.querySelectorAll<HTMLElement>(selector)) {
    const input = el as HTMLInputElement;
    if (input.type === "hidden") continue;
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    if (el.getAttribute("aria-hidden") === "true" && el.matches("input, select")) {
      // Library form proxy: acceptable only beside an accessible custom control.
      const custom = el.parentElement?.querySelector<HTMLElement>(
        ":scope > :is([role=radio], [role=checkbox], [role=combobox])",
      );
      if (!custom) issues.push(`orphan proxy ${input.name}`);
      if (style.opacity !== "0" && rect.width > 1) issues.push(`visible proxy ${input.name}`);
      continue;
    }
    if (!rect.width || !rect.height || style.visibility === "hidden" || el.closest("[inert]")) continue;
    const labelled = el
      .getAttribute("aria-labelledby")
      ?.split(" ")
      .map((id) => document.getElementById(id)?.textContent)
      .join(" ");
    const name = (el.getAttribute("aria-label") || labelled || input.labels?.[0]?.textContent || el.textContent || "")
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 80);
    const role =
      el.getAttribute("role") ??
      (
        {
          A: "link",
          SELECT: "native-select",
          TEXTAREA: "textbox",
          INPUT: input.type === "search" ? "searchbox" : "textbox",
        } as Record<string, string>
      )[el.tagName] ??
      el.tagName.toLowerCase();
    const owner = owners.find(([s]) => el.matches(s))?.[1] ?? "";
    const painted = el.querySelector<HTMLElement>(":scope > .action-surface") ?? el;
    const look = getComputedStyle(painted);
    const radius = parseFloat(look.borderTopLeftRadius);
    const evidence = `${Math.round(rect.width)}x${Math.round(rect.height)} r=${Math.min(radius, 999)} bg=${look.backgroundColor}`;
    const fail = (why: string) => issues.push(`${owner || el.outerHTML.slice(0, 90)} "${name}": ${why}`);
    entries.push({ role, name, owner, evidence });

    if (!name) fail("no accessible name");
    if (el.tagName === "SELECT") fail("native select");
    if (el.tagName === "INPUT" && ["radio", "checkbox", "date", "range", "file", "color"].includes(input.type))
      fail(`native ${input.type}`);
    if (!owner) {
      fail("no brand component");
      continue;
    }
    if (!/DM Sans|IBM Plex/.test(style.fontFamily)) fail(`font ${style.fontFamily}`);
    if (el.querySelectorAll(".down").length > 1 || el.querySelectorAll(".tick").length > 1) fail("duplicate indicator");
    if (el.matches(".action, .nav-trigger") && radius < (el.closest(".drawer .nav-list") ? 12 : 20))
      fail("not rounded");
    if (
      el.matches(".control") &&
      (radius !== 14 || rect.height < 51.5 || style.fontSize !== "16px" || style.appearance !== "none")
    )
      fail(`field ${evidence}`);
    if (el.matches(".radio, .checkbox") && (Math.round(rect.width) !== 20 || Math.round(rect.height) !== 20))
      fail(`mark ${evidence}`);
    if (el.matches(".checkbox") && radius !== 6) fail(`checkbox ${evidence}`);
    if (el.matches(".option") && (radius !== 12 || rect.height < 43.5)) fail(`option ${evidence}`);
    if (el.matches(".mast :is(.action, .nav-trigger)") && rect.height < 43.5) fail(`target ${evidence}`);
  }
  for (const panel of document.querySelectorAll<HTMLElement>(".popover, .select-sheet, .modal")) {
    const style = getComputedStyle(panel);
    const r = panel.getBoundingClientRect();
    if (style.visibility === "hidden" || panel.closest("[inert], .disclosure")) continue;
    if (panel.matches(".popover") && style.borderTopLeftRadius !== "20px")
      issues.push(`popup radius ${style.borderTopLeftRadius}`);
    if (style.backgroundColor !== "rgb(255, 255, 255)") issues.push(`popup background ${style.backgroundColor}`);
    if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1)
      issues.push(`popup outside viewport ${panel.className}`);
  }
  return { entries, issues };
}

async function audit(page: Page, state = "") {
  const key = `${new URL(page.url()).pathname} @${page.viewportSize()!.width}${state ? ` ${state}` : ""}`;
  const { entries, issues } = await page.evaluate(inspect);
  inventory[key] = entries;
  for (const issue of issues) failures.add(`${key} ${issue}`);
}
async function openAll(page: Page, scope = "main") {
  const triggers = page.locator(`${scope} [data-slot=select-trigger]`);
  for (let i = 0; i < (await triggers.count()); i++) {
    await triggers.nth(i).click();
    await expect(page.getByRole("listbox")).toBeVisible();
    await audit(page, `open ${await triggers.nth(i).getAttribute("data-field")}`);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("listbox")).toHaveCount(0);
  }
}

test.beforeEach(async ({ page }) => {
  failures.clear();
  await page.emulateMedia({ reducedMotion: "reduce" });
});
test.afterEach(() => expect([...failures]).toEqual([]));
test.afterAll(() => {
  if (process.env.CONTROL_INVENTORY) fs.writeFileSync(process.env.CONTROL_INVENTORY, JSON.stringify(inventory));
});

test("the audit rejects unbranded controls", async ({ page }) => {
  await page.goto("/about/");
  await page.evaluate(() =>
    document.body.insertAdjacentHTML(
      "beforeend",
      '<select><option>x</option></select><input type="radio"><button>raw</button>',
    ),
  );
  const { issues } = await page.evaluate(inspect);
  for (const why of ["native select", "native radio", "no brand component"]) expect(issues.join()).toContain(why);
});

test("the component preview is absent from production", async ({ request }) => {
  expect((await request.get("/dev/components/")).status()).toBe(404);
});

for (const l of locales) {
  test(`every public template in ${l} uses branded controls`, async ({ page }) => {
    test.setTimeout(240000);
    for (const route of manifest.publicRoutes) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(prefix(l) + route.example, { waitUntil: "domcontentloaded" });
      await page.locator("[data-closing]").first().waitFor();
      await audit(page);
      if (l === "en" || l === "ar") await openAll(page);
      await page.setViewportSize({ width: 375, height: 812 });
      await audit(page);
      if (l === "ar") await openAll(page);
    }
  });
}

test("menus, drawer and every consultation branch", async ({ page }) => {
  test.setTimeout(180000);
  await page.goto("/");
  for (const id of [2, 17, 19]) {
    await page.locator(`.mast [data-nav="${id}"]`).click();
    await audit(page, `menu ${id}`);
  }
  await page.locator(".mast .language").click();
  await expect(page.locator(".mast .language")).toHaveCSS("background-color", "rgb(105, 183, 248)");
  await audit(page, "language");
  await page.keyboard.press("Escape");

  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/consultation/");
  await next(page);
  await expect(control(page, "name")).toHaveAttribute("aria-invalid", "true");
  await audit(page, "errors");
  await fillContact(page);
  await next(page);
  for (const category of ["visa", "residency", "digital", "unsure"]) {
    await choose(control(page, "category"), category);
    await audit(page, category);
    await openAll(page);
    const country = control(page, "destination");
    if (await country.count()) {
      await country.click();
      await expect(page.getByRole("listbox")).toBeVisible();
      await audit(page, `${category} countries`);
      await country.fill("zzzz");
      await audit(page, `${category} no country`);
      await country.press("Escape");
    }
  }
  for (const purpose of ["12", "16"]) {
    await page.evaluate((p) => {
      sessionStorage.setItem("bidayate-intent", JSON.stringify({ purpose: p }));
      dispatchEvent(new Event("bidayate-start"));
    }, purpose);
    await fillContact(page);
    for (let step = 1; step <= 4; step++) {
      await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", String(step));
      await audit(page, `${purpose} step ${step}`);
      if (step === 4) break;
      for (const empty of await page
        .locator('main [data-slot=select-trigger][data-value=""]')
        .all()
        .then((all) => Promise.all(all.map((e) => e.getAttribute("data-field"))))) {
        await control(page, empty!).click();
        await page.locator("[data-option]").first().click();
      }
      const groups = page.locator('main [role=radiogroup][data-value=""]');
      while (await groups.count()) await groups.first().getByRole("radio").first().check();
      if (await control(page, "details").count()) await control(page, "details").fill("Demo details");
      await next(page);
    }
  }
  // Hold the request to inspect the busy state, then fail it.
  let release = () => {};
  const held = new Promise<void>((r) => {
    release = r;
  });
  await page.route("**/api/consultation/", async (route) => {
    await held;
    await route.fulfill({ status: 503, json: { ok: false } });
  });
  await control(page, "consent").check();
  await next(page);
  await expect(page.locator('main button[aria-busy="true"]')).toBeVisible();
  await audit(page, "sending");
  release();
  await expect(page.locator('form [role="alert"]')).toBeVisible();
  await audit(page, "failed");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/services/family-reunification/");
  await page.locator(".crumb-short button").click();
  await audit(page, "crumb");
  await page.keyboard.press("Escape");
  await page.locator(".mobile-menu").click();
  await page.locator('.drawer [data-nav="2"]').click();
  await page.locator(".drawer .language").click();
  await audit(page, "drawer");
});

test("staff screens, filters, calendar and dialogs", async ({ page }) => {
  test.setTimeout(120000);
  for (const path of [paths.forgot, paths.reset, paths.login]) {
    await page.goto(path);
    await audit(page);
    await openAll(page);
  }
  await choose(control(page, "account"), "office");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("tbody")).toBeVisible();
  await audit(page);
  await openAll(page);

  const total = await page.locator("tbody tr").count();
  await control(page, "date").click();
  await audit(page, "calendar");
  await page.locator(".rdp-day:not(.rdp-outside) button").first().click();
  await expect(page.locator("input[name=date]")).toHaveValue(/^\d{4}-\d\d-01$/);
  await choose(control(page, "status"), "unread");
  await page.getByRole("button", { name: ui.filter }).click();
  await expect(page.getByText(ui.noRecords)).toBeVisible();
  await hasValue(control(page, "status"), "unread");
  await expect(page.locator("input[name=date]")).toHaveValue(/-01$/);
  await audit(page, "filtered");
  await page.getByRole("button", { name: ui.clear }).click();
  await expect(page.locator("tbody tr")).toHaveCount(total);
  await hasValue(control(page, "status"), "");
  await hasValue(control(page, "date"), "");
  await choose(control(page, "status"), "read");
  await page.getByRole("button", { name: ui.clear }).click();
  await hasValue(control(page, "status"), "");

  for (const path of [
    paths.submission("sample-1"),
    paths.blog,
    paths.create,
    paths.admins,
    "/admin/submissions/missing/",
  ]) {
    await page.goto(path);
    await audit(page);
    await openAll(page);
  }
  await page.goto(paths.admins);
  await page.getByRole("button", { name: ui.invite }).click();
  await audit(page, "dialog");
  await choose(page.locator("[role=dialog] [data-field=role]"), "super");
  await expect(page.locator("input[name=role]")).toHaveValue("super");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: ui.restore }).click();
  await audit(page, "confirm");
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: ui.menu }).click();
  await audit(page, "sheet");
});

test("radios, checkboxes and the mobile sheet respond to label, keyboard and touch", async ({
  browser,
  baseURL,
  page,
}) => {
  await page.goto("/consultation/");
  const helper = page.getByRole("radio", { name: intake.en.role.helper });
  await page.getByText(intake.en.role.helper, { exact: true }).click();
  await expect(helper).toBeChecked();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
  await helper.focus();
  await page.keyboard.down("ArrowLeft");
  await expect(page.getByRole("radio", { name: intake.en.role.applicant })).toBeChecked();
  await page.keyboard.up("ArrowLeft");

  const touch = await browser.newPage({
    baseURL,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  await touch.goto("/checklists/family-reunification/");
  const task = touch.getByRole("checkbox").first();
  const label = touch.locator(".check-item > span").first();
  await label.tap();
  await expect(task).toBeChecked();
  await label.tap();
  await expect(task).not.toBeChecked();
  await task.tap();
  await expect(task).toBeChecked();
  await task.press("Space");
  await expect(task).not.toBeChecked();

  await touch.goto("/consultation/");
  const language = control(touch, "language");
  await language.tap();
  const sheet = touch.getByRole("dialog");
  const area = await box(sheet);
  expect(Math.round(area.y + area.height)).toBe(844);
  await sheet.getByRole("button", { name: text("en", "close") }).tap();
  await expect(sheet).toHaveCount(0);
  await expect(language).toBeFocused();
  await expect(touch.locator("body")).not.toHaveAttribute("data-scroll-locked");
  await touch.close();
});

test("mobile language switching from home and an inner page", async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  for (const id of [1, 6]) {
    await page.goto(href("en", id));
    await page.locator(".mobile-menu").tap();
    await page.locator(".drawer .language").tap();
    await page.locator('.drawer [data-locale="ar"]').tap();
    await expect(page).toHaveURL(href("ar", id));
    const trigger = page.locator(".mast .language");
    await expect(trigger).toHaveText(languages.ar);
    await trigger.tap();
    const current = page.locator('.mast [data-locale="ar"]');
    await expect(current).toHaveAttribute("aria-current", "true");
    await expect(current.locator("[lang=ar]")).toHaveAttribute("dir", "rtl");
    expect((await box(current.locator(".tick"))).x).toBeLessThan((await box(current.locator(".option-label"))).x);
    await audit(page, "arabic language");
  }
  await page.close();
});

test("200% zoom, tablet and forced colors keep controls usable", async ({ page }) => {
  for (const [width, height] of [
    [1024, 768],
    [720, 450],
    [640, 400],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/fr/checklists/");
    await audit(page);
    await openAll(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/checklists/family-reunification/");
  const task = page.getByRole("checkbox").first();
  await task.check();
  const [fill, page_] = await task.evaluate((el) => [
    getComputedStyle(el).backgroundColor,
    getComputedStyle(document.body).backgroundColor,
  ]);
  expect(fill).not.toBe(page_);
});
