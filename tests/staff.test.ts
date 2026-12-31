import assert from "node:assert/strict";
import test from "node:test";
import { seedPosts } from "../content/posts";
import { staffAreas } from "../content/staff";
import { articleSchema, articleSections, draftSchema, isBodyComplete, isSlug, slugFrom } from "../lib/article-rules";
import * as data from "../lib/admin/data";
import { locales } from "../content/routes";
import { isWritten } from "../lib/admin/names";
import { areas, leads } from "../messages/staff";

test("staff can edit and save every article the site ships with", () => {
  for (const post of seedPosts) {
    const result = articleSchema.safeParse(post);
    assert.ok(result.success, `${post.id}: ${result.error?.issues.map((issue) => issue.path).join()}`);
    assert.ok(isBodyComplete(post.body), post.id);
  }
});

test("article rules", () => {
  assert.ok(isSlug("a-good-slug-2"));
  for (const slug of ["", "Upper", "two--hyphens", "-edge", "category"]) assert.equal(isSlug(slug), false);
  assert.deepEqual(articleSections("One\nFirst\n\n\nTwo\nSecond"), [
    { heading: "One", paragraph: "First" },
    { heading: "Two", paragraph: "Second" },
  ]);
  assert.equal(isBodyComplete("Heading only"), false);
  const cover = (value: string) => articleSchema.safeParse({ ...seedPosts[0], cover: value }).success;
  assert.ok(cover("data:image/jpeg;base64,/9j/4AAQ=="));
  for (const value of [
    "unknown",
    "data:text/html;base64,AAAA",
    'data:image/jpeg;base64,"onerror=',
    "https://example.com/a.jpg",
  ])
    assert.equal(cover(value), false, value);
});

test("every staff area has a label and a description", () => {
  for (const { id } of staffAreas) assert.ok(areas[id] && leads[id]);
});

test("content screens start from complete, uniquely identified website content", () => {
  const lists = {
    questions: data.questionItems(),
    checklists: data.checklists(),
  };
  for (const [name, items] of Object.entries(lists)) {
    assert.ok(items.length, name);
    assert.equal(new Set(items.map(({ id }) => id)).size, items.length, `${name}: repeated id`);
  }
  for (const { id, question, answer } of lists.questions)
    for (const l of locales) assert.ok(question[l] && answer[l], `${id} in ${l}`);
  for (const { id, name } of lists.checklists) for (const l of locales) assert.ok(name[l], `${id} in ${l}`);
});

test("overview and notifications sort requests by how long they waited", () => {
  const now = Date.parse("2026-06-30T12:00:00Z");
  const request = (id: string, daysAgo: number, unread: boolean) => ({
    id,
    unread,
    created: new Date(now - daysAgo * 86_400_000).toISOString(),
    fields: { name: id, purpose: "7", destination: "spain" },
  });
  const requests = [request("fresh", 0.5, true), request("late", 4, true), request("old", 40, false)];
  const person = { id: "p", email: "p@example.test", role: "editor", pending: true } as const;
  const items = data.alerts(requests, [], [person], now);
  assert.deepEqual(
    items.map(({ id, kind }) => [id, kind]),
    [
      ["late", "urgent"],
      ["fresh", "request"],
      ["p", "invited"],
    ],
  );
  const view = data.overview(requests, seedPosts, now);
  assert.deepEqual([view.unread, view.recent, view.previous, view.countries], [2, 2, 1, 1]);
  assert.equal(view.days.at(-1)?.count, 1);
  assert.equal(
    view.unreadTrend.reduce((all, count) => all + count),
    2,
  );
});

test("the overview works before anything has happened", () => {
  const view = data.overview([], []);
  assert.deepEqual([view.unread, view.recent, view.countries, view.articles], [0, 0, 0, 0]);
  assert.deepEqual([view.byService, view.activity, data.alerts([], [], [])], [[], [], []]);
  assert.ok(view.days.every(({ count }) => count === 0));
});

test("articles are grouped by address, with the language staff wrote first", () => {
  const groups = data.articles(seedPosts);
  assert.equal(groups.flat().length, seedPosts.length);
  assert.ok(groups.every(([first]) => first.locale === "en"));
  const post = seedPosts[0];
  const [versions] = data.articles([
    { ...post, id: "en", locale: "en", translatedFrom: "ar" },
    { ...post, id: "ar", locale: "ar" },
  ]);
  assert.deepEqual(
    versions.map(({ id }) => id),
    ["ar", "en"],
  );
});

test("drafts need only a title, and addresses come from it", () => {
  const draft = { ...seedPosts[0], topic: "", cover: "", service: 0, body: "" };
  assert.ok(draftSchema.safeParse(draft).success);
  assert.ok(!articleSchema.safeParse(draft).success);
  assert.ok(!draftSchema.safeParse({ ...draft, title: "" }).success);
  assert.equal(slugFrom("Préparer votre Première consultation !", "x"), "preparer-votre-premiere-consultation");
  assert.equal(slugFrom("دليل الأسرة", "family-1"), "family-1");
  assert.equal(slugFrom("Category", "family-1"), "family-1");
});

test("an entry needs one complete language", () => {
  const all = { en: "a", ar: "b", fr: "c", es: "d" };
  const none = { en: "", ar: "", fr: "", es: "" };
  assert.ok(isWritten({}, [all, all]));
  assert.ok(
    isWritten({ pending: ["ar", "fr", "es"] }, [
      { ...none, en: "a" },
      { ...none, en: "b" },
    ]),
  );
  // Emptied in the language being written, while the old translations are still there.
  assert.ok(!isWritten({ pending: ["ar", "fr", "es"] }, [{ ...all, en: "" }, all]));
  assert.ok(!isWritten({}, [none, none]));
});
