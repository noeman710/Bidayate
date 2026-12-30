import assert from "node:assert/strict";
import test from "node:test";
import { seedPosts } from "../content/posts";
import { latestArticles } from "../lib/articles";

// The first articles share one launch date, so give each its own day here.
const posts = seedPosts.map((post, i) => ({
  ...post,
  published: true,
  publishedAt: new Date(Date.UTC(2026, 11, 30) - i * 86_400_000).toISOString(),
}));
const en = posts.filter((p) => p.locale === "en");

test("the newest published articles come first, once each", () => {
  const fresh = { ...en[1], id: "new", slug: "fresh", publishedAt: "2027-01-01T00:00:00Z" };
  const draft = { ...en[1], id: "draft", slug: "draft", published: false, publishedAt: "2027-02-01T00:00:00Z" };
  const list = latestArticles("en", [...posts.toReversed(), draft, fresh, { ...fresh, id: "copy" }]);
  assert.equal(list.length, 4);
  assert.equal(list[0].href, "/blog/fresh/");
  assert.equal(list[1].id, en[0].id);
  assert.equal(new Set(list.map((a) => a.href)).size, 4);
});

test("few or no articles are handled", () => {
  assert.deepEqual(latestArticles("en", []), []);
  const [only] = latestArticles("en", [{ ...en[0], publishedAt: undefined }]);
  assert.equal(only.date, undefined);
  assert.equal(
    latestArticles("en", [en[0], { ...en[1], publishedAt: undefined, updatedAt: "2027-01-01T00:00:00Z" }])[0].id,
    en[1].id,
  );
});
