import { expect, test, type Locator, type Page } from "@playwright/test";
import { href } from "../content/routes";
import { intent } from "../lib/motion";
import { flowText } from "../messages/flows";
import { intake } from "../messages/intake";
import { questions, text } from "../messages/site";
import { fillContact, fillTraveller, choose, control, hasValue, switchLanguage, tab } from "./helpers";

const box = async (target: Locator) => (await target.boundingBox())!;
const center = async (target: Locator) => {
  const b = await box(target);
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};
const trigger = (page: Page, id: number) => page.locator(`.mast [data-nav="${id}"]`);
const expanded = (target: Locator, open: boolean) => expect(target).toHaveAttribute("aria-expanded", String(open));
const submitButton = (page: Page) => page.locator('main form button[type="submit"]');
const next = (page: Page) => submitButton(page).click();

async function frozen(page: Page, path = "/") {
  await page.clock.install();
  await page.goto(path);
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await page.clock.pauseAt(Date.now() + 5000);
}

async function start(page: Page, values: Record<string, string>) {
  await page.goto("/consultation/");
  await expect(control(page, "name")).toBeVisible();
  await page.evaluate((v) => {
    sessionStorage.setItem("bidayate-intent", JSON.stringify(v));
    window.dispatchEvent(new Event("bidayate-start"));
  }, values);
  await fillContact(page);
}

test("A: menus wait for intent, pin on click and respect Escape", async ({ page }) => {
  await frozen(page);
  const services = trigger(page, 2),
    other = trigger(page, 17);
  const t = await box(services);
  await expect(services.locator(".glyph")).toHaveCount(0);
  await expect(services).toHaveCSS("padding-left", "14px");
  await expect(services).toHaveCSS("padding-right", "14px");
  expect(t.height).toBe(44);

  await page.mouse.move(t.x + 20, t.y + 22);
  await expect(services).toHaveCSS("background-color", "rgb(105, 183, 248)");
  await page.clock.runFor(intent.hover - 50);
  await expanded(services, false);
  await page.mouse.move(t.x + 20, 700);
  await page.clock.runFor(1000);
  await expanded(services, false);

  for (const spot of [services.locator("span").first(), services]) {
    const p = spot === services ? { x: t.x + 5, y: t.y + 22 } : await center(spot);
    await page.mouse.move(p.x, p.y);
    await page.clock.runFor(intent.hover);
    await expanded(services, true);
    await expect(services).toHaveCSS("background-color", "rgb(105, 183, 248)");
    await page.mouse.move(t.x - 60, 20);
    await page.clock.runFor(intent.grace - 40);
    await expanded(services, true);
    await page.clock.runFor(40);
    await expanded(services, false);
    await expect(page.locator("#menu-2")).toHaveAttribute("inert", "");
  }

  await services.click();
  await expanded(services, true);
  await page.clock.runFor(1000);
  await page.mouse.move(100, 700);
  await page.clock.runFor(1000);
  await expanded(services, true);
  await other.click();
  await expanded(services, false);
  await expanded(other, true);
  await other.click();
  await expanded(other, false);

  await page.mouse.move(100, 700);
  await services.hover();
  await page.clock.runFor(intent.hover);
  await expanded(services, true);
  await page.keyboard.press("Escape");
  await expanded(services, false);
  await page.mouse.move(t.x + 30, t.y + 20);
  await page.clock.runFor(1000);
  await expanded(services, false);
  await expect(page).toHaveURL("/");

  await services.press("Enter");
  await tab(page);
  await expect(page.locator("#menu-2 a").first()).toBeFocused();
  await expect(page.locator("#menu-2 a").first()).toHaveAttribute("href", "/services/visas/");
  await page.keyboard.press("Escape");
  await expect(services).toBeFocused();
  await expanded(services, false);
});

for (const l of ["en", "ar"] as const) {
  test(`A ${l}: diagonal travel reaches the farthest menu link`, async ({ page }) => {
    await page.goto(href(l, 1));
    const services = trigger(page, 2);
    await services.hover();
    await expanded(services, true);
    await expect(page.locator("#menu-2 .mega-body")).toHaveCSS("opacity", "1");
    const from = await center(services);
    const points = await page.locator("#menu-2 a").evaluateAll(
      (all, o) =>
        all.map((a, i) => {
          const r = a.getBoundingClientRect();
          const x = r.left + r.width / 2,
            y = r.top + r.height / 2;
          return { i, x, y, d: Math.hypot(x - o.x, y - o.y) };
        }),
      from,
    );
    const far = points.sort((a, b) => b.d - a.d)[0];
    for (let i = 1; i <= 12; i++) {
      await page.mouse.move(from.x + ((far.x - from.x) * i) / 12, from.y + ((far.y - from.y) * i) / 12);
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    }
    const link = page.locator("#menu-2 a").nth(far.i);
    await expect
      .poll(() =>
        link.evaluate((a) =>
          a.matches(".action")
            ? getComputedStyle(a.firstElementChild!).backgroundColor
            : getComputedStyle(a, "::before").opacity,
        ),
      )
      .toMatch(/^(1|rgb\(105, 183, 248\))$/);
    await expanded(services, true);
    await expect(page).toHaveURL(href(l, 1));
    const to = (await link.getAttribute("href"))!;
    await page.mouse.click(far.x, far.y);
    await expect(page).toHaveURL(to);
  });
}

test("C: touch menus toggle once and the drawer restores scroll and focus", async ({ browser, baseURL }) => {
  const wide = await browser.newPage({
    baseURL,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 1366, height: 900 },
  });
  await wide.goto("/");
  await trigger(wide, 19).tap();
  await expanded(trigger(wide, 19), true);
  await trigger(wide, 19).tap();
  await expanded(trigger(wide, 19), false);
  await wide.close();

  const page = await browser.newPage({
    baseURL,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  await page.goto("/");
  await page.evaluate(() => scrollTo(0, 500));
  const open = page.locator(".mobile-menu");
  const toggle = await center(open);
  await page.touchscreen.tap(toggle.x, toggle.y);
  const drawer = page.getByRole("dialog");
  await expect(drawer).toBeVisible();
  for (let i = 0; i < 12; i++) {
    await tab(page);
    expect(await drawer.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  }
  await drawer.locator(".icon").tap();
  await expect(drawer).toHaveCount(0);
  await expect(open).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(500);
  await open.tap();
  await drawer.locator('a[href="/contact/"]').tap();
  await expect(page).toHaveURL("/contact/");
  await expect(drawer).toHaveCount(0);
  await expect(page.locator("body")).not.toHaveAttribute("data-scroll-locked");
  await page.close();
});

test("D: a request survives Arabic, a change of purpose, Privacy, failure and double submission", async ({ page }) => {
  const ar = intake.ar;
  const progress = page.getByRole("progressbar");
  await start(page, { purpose: "6", role: "helper", destination: "spain" });
  await choose(control(page, "language"), "fr");
  await next(page);
  await choose(control(page, "timing"), "later");
  await next(page);
  await expect(progress).toHaveAttribute("aria-valuenow", "3");
  await fillTraveller(page);
  await choose(control(page, "visa"), "no");
  await choose(control(page, "profile"), "employee");
  await switchLanguage(page, "ar");
  await expect(page).toHaveURL("/ar/consultation/");
  await expect(progress).toHaveAttribute("aria-valuenow", "3");
  await hasValue(control(page, "profile"), "employee");

  await page.locator(".mast .language").click();
  const [button, panel] = [
    await box(page.locator(".mast .language")),
    await box(page.locator(".mast .language-panel")),
  ];
  expect(Math.abs(button.x - panel.x)).toBeLessThanOrEqual(1);
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: ar.back }).click();
  await expect(page.locator("[data-motion]")).toHaveAttribute("data-motion", "back");
  await choose(control(page, "category"), "digital");
  await expect(control(page, "visa")).toHaveCount(0);
  await next(page);
  await expect(progress).toHaveAttribute("aria-valuenow", "2");
  await expect(control(page, "stage").first()).toBeFocused();
  await choose(control(page, "stage"), "forms");
  await next(page);
  await choose(control(page, "profile"), "entrepreneur");
  await next(page);
  await expect(page.locator("form dl").first()).toContainText(ar.language.fr);

  await page.locator('form a[href="/ar/privacy/"]').click();
  await expect(page).toHaveURL("/ar/privacy/");
  await page.goBack();
  await expect(progress).toHaveAttribute("aria-valuenow", "4");
  await expect(control(page, "consent")).not.toBeChecked();
  await page.getByRole("button", { name: `${ar.edit}: ${ar.steps[0]}` }).click();
  await control(page, "name").fill("Scenario D");
  for (let i = 0; i < 3; i++) await next(page);
  await next(page);
  await expect(control(page, "consent")).toBeFocused();
  await control(page, "consent").check();
  await page.route(
    "**/api/consultation/",
    async (route) => {
      await route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ ok: false }) });
    },
    { times: 1 },
  );
  await next(page);
  await expect(page.locator('form [role="alert"]')).toContainText(ar.failed);

  const sent: Record<string, string>[] = [];
  let release = () => {};
  const held = new Promise<void>((r) => {
    release = r;
  });
  await page.route("**/api/consultation/", async (route) => {
    sent.push(route.request().postDataJSON().fields);
    await held;
    await route.continue();
  });
  const width = (await box(submitButton(page))).width;
  await submitButton(page).dblclick();
  await expect(page.locator("[data-sending]")).toHaveText(ar.sending);
  await expect(page.locator("[aria-busy=true] [data-sending]")).toHaveCount(0);
  await expect(submitButton(page).locator(".spinner")).toBeVisible();
  expect((await box(submitButton(page))).width).toBe(width);
  release();
  await expect(page).toHaveURL("/ar/consultation/confirmation/");
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({ name: "Scenario D", language: "fr", category: "digital" });
  for (const key of ["visa", "destination", "goal"]) expect(sent[0]).not.toHaveProperty(key);
});

test("E: selects flip near the edge and country search handles empty results", async ({ page }) => {
  await start(page, { purpose: "7", destination: "spain" });
  await page.setViewportSize({ width: 1280, height: 720 });
  const language = control(page, "language");
  await language.evaluate((el) => scrollBy(0, el.getBoundingClientRect().bottom - innerHeight + 20));
  await language.press("Enter");
  const list = page.getByRole("listbox");
  await expect(list).toHaveAttribute("data-side", "top");
  const panel = await box(list);
  expect(panel.y).toBeGreaterThanOrEqual(80);
  expect(panel.y + panel.height).toBeLessThanOrEqual(720);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Escape");
  await expect(list).toHaveCount(0);
  await expect(language).toBeFocused();
  await hasValue(language, "en");
  await language.press("Enter");
  await list.locator('[data-option="es"]').hover();
  await hasValue(language, "en");
  await expect(list.locator('[data-option="es"]')).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(list.locator('[data-option="fr"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await hasValue(language, "fr");
  await expect(language).toBeFocused();

  await next(page);
  const country = control(page, "destination");
  await country.click();
  await country.pressSequentially("zz zz");
  await expect(country).toHaveValue("zz zz");
  await expect(page.getByText(flowText("en", "noCountry"))).toBeVisible();
  await country.press("Enter");
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
  await page.getByRole("button", { name: flowText("en", "clearSearch") }).click();
  await expect(country).toBeFocused();
  await expect(country).toHaveValue("");
  await country.fill("jap");
  await country.press("Escape");
  await expect(country).toHaveValue("Spain");
  await country.fill("jap");
  await country.press("Enter");
  await expect(country).toHaveValue("Japan");
});

test("E: Arabic answers, checklist progress, copy feedback and search results", async ({
  page,
  context,
  browserName,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/ar/faq/");
  const longest = [...questions].sort((a, b) => text("ar", b[2]).length - text("ar", a[2]).length)[0];
  const question = page.getByRole("button", { name: text("ar", longest[1]) });
  await question.click();
  const answer = page.locator(`#${await question.getAttribute("aria-controls")}`);
  await expect(answer).toContainText(text("ar", longest[2]));
  await expect
    .poll(() => answer.evaluate((el) => el.getAnimations().length === 0 && el.scrollHeight <= el.clientHeight + 1))
    .toBe(true);
  await question.click();
  await question.click();
  await expanded(question, true);
  await page.reload();
  await expanded(question, true);
  await page.setViewportSize({ width: 1440, height: 900 });

  if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/checklists/family-reunification/?role=helper&utm_source=qa");
  const meter = page.getByRole("progressbar");
  const task = page.locator(".tasks [role=checkbox]").first();
  await task.check();
  await expect(meter).toHaveAttribute("aria-valuenow", "1");
  await expect(page.locator(".meter-group bdi")).toContainText("1 of 6 items reviewed");
  await task.uncheck();
  await expect(meter).toHaveAttribute("aria-valuenow", "0");
  await task.check();
  await page.locator(".task-progress button").click();
  await expect(meter).toHaveAttribute("aria-valuenow", "0");
  await expect(task).not.toBeChecked();

  const share = page.locator(".share button");
  const width = (await box(share)).width;
  await share.click();
  await expect(page.locator('.share [role="status"]')).toHaveText(text("en", "copied"));
  expect((await box(share)).width).toBe(width);
  const clean = new URL("/checklists/family-reunification/", page.url()).href;
  // The other engines ask a person before a page may read the clipboard.
  if (browserName === "chromium") expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(clean);
  await expect(page.locator('.share [role="status"]')).toHaveText("");
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("denied"));
  });
  await share.click();
  await expect(page.getByLabel(text("en", "copyFailed"))).toHaveValue(clean);

  await page.goto("/faq/");
  const search = page.locator("[name=q]");
  await search.fill("zzzzzz");
  await search.press("Enter");
  await expect(page).toHaveURL(/[?&]q=zzzzzz/);
  await expect(page.locator("[data-results]")).toHaveText(text("en", "empty"));
  await expect(search).toBeFocused();
  await page.goBack();
  await expect(search).toHaveValue("");
  await expect(page.locator("[data-results]")).not.toHaveText(text("en", "empty"));
  await expect(page.getByRole("listbox")).toHaveCount(0);
});

test("F: reduced motion mid-entrance and repeated navigation leave nothing behind", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Needs Chromium's developer tools protocol");
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.addInitScript(() => {
    const w = window as unknown as { shift: number };
    w.shift = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[])
        if (!e.hadRecentInput) w.shift += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("/");
  const stage = page.locator(".home-hero-stage");
  await expect(stage).toHaveAttribute("style", /scale/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(stage).toHaveCSS("transform", "none");
  await expect(page.locator("h1")).toHaveCSS("transform", "none");
  await expect(page.locator("html")).not.toHaveClass(/\blenis\b/);
  expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBeLessThan(0.05);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await expect(stage).toHaveCSS("transform", "none");

  const session = await page.context().newCDPSession(page);
  const listeners = async () => {
    const { result } = await session.send("Runtime.evaluate", { expression: "document" });
    const { listeners } = await session.send("DOMDebugger.getEventListeners", { objectId: result.objectId! });
    return listeners.length;
  };
  let baseline = 0;
  for (let i = 0; i < 3; i++) {
    for (const id of [2, 17, 19, 2]) await trigger(page, id).click();
    await page.locator('#menu-2 a[href="/services/"]').click();
    await expect(page).toHaveURL("/services/");
    await page.goBack();
    await expect(page).toHaveURL("/");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    await expect(stage).toHaveCSS("transform", "none");
    await expect(page.locator('.mast [aria-expanded="true"]')).toHaveCount(0);
    if (i === 0) baseline = await listeners();
  }
  expect(await listeners()).toBeLessThanOrEqual(baseline);
  const y = await page.evaluate(() => scrollY);
  await page.mouse.move(700, 500);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(y + 300);
  expect(errors).toEqual([]);
});
