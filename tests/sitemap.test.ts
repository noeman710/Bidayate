import { test } from "node:test";
import assert from "node:assert/strict";
import { seedPosts } from "@/content/posts";
import { isHidden } from "@/content/registry";
import { href, locales, routes, sitemapRoute } from "@/content/routes";
import { config } from "@/lib/config";
import { indexedRoutes, sitemapConfig } from "@/content/sitemap";
import { resolve, sitemapEntries } from "@/lib/public";
import { sitemapDirectory } from "@/lib/sitemap";

const links = (l: (typeof locales)[number], posts = seedPosts) =>
  sitemapDirectory(l, posts).flatMap((group) => group.items.map((item) => item.href));

test("every static public route is accounted for once", () => {
  const configured = sitemapConfig.map((item) => item.route);
  assert.equal(new Set(configured).size, configured.length);
  assert.equal(new Set(sitemapConfig.map((item) => item.id)).size, configured.length);
  const expected = Object.keys(routes)
    .map(Number)
    .filter((id) => !routes[id][0].includes(":slug") && ![29, 32].includes(id));
  assert.deepEqual(
    [...configured].sort((a, b) => a - b),
    expected,
  );
  assert.ok(indexedRoutes().includes(sitemapRoute));
  assert.ok(!indexedRoutes().some(isHidden));
});

for (const l of locales) {
  test(`${l}: directory links are unique, localized, valid and in the XML sitemap`, () => {
    const urls = links(l);
    const xml = new Set(sitemapEntries(seedPosts).map((item) => item.url));
    assert.equal(new Set(urls).size, urls.length);
    assert.ok(!urls.includes(href(l, sitemapRoute)));
    for (const url of urls) {
      const page = resolve(url.split("/").filter(Boolean), seedPosts);
      assert.equal(page.l, l);
      assert.ok(page.id && ![29, 32].includes(page.id) && !isHidden(page.id), url);
      assert.ok(xml.has(config.siteUrl + url), url);
    }
  });

  test(`${l}: drafts are hidden and the blog stays listed without articles`, () => {
    const drafts = seedPosts.map((post) => ({ ...post, published: false }));
    const groups = sitemapDirectory(l, drafts);
    assert.ok(!groups.some((group) => group.id === "articles"));
    assert.ok(links(l, drafts).includes(href(l, 20)));
    assert.ok(sitemapEntries(drafts).some((item) => item.url === config.siteUrl + href(l, 20)));
  });
}
