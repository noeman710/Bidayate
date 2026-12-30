import { test } from "node:test";
import assert from "node:assert/strict";
import manifest from "./routes.json";
import { resolve, sitemapEntries } from "@/lib/public";
import { business } from "@/content/business";
import { seedPosts } from "@/content/posts";
import { checklist, listIds } from "@/content/lists";
import { service, stages, serviceIds } from "@/content/services";
import { groups, locales, title, prefix, routes, slugOf } from "@/content/routes";
import { change, groups as fields, initialFields, project, validate } from "@/lib/intake";

for (const l of locales) {
  test(`${l} registry, metadata and content`, () => {
    const published = seedPosts.map((post) => ({ ...post, published: true }));
    for (const route of manifest.publicRoutes) {
      const page = resolve((prefix(l) + route.example).split("/").filter(Boolean), published);
      assert.equal(page.id, route.id);
      assert.equal(page.l, l);
      assert.ok(page.heading && page.description);
      // Business setup sits directly under Services while its former parent stays unlisted.
      if (route.id === business.route) assert.equal(routes[route.id][1], 2);
      else if (route.parent)
        assert.equal(routes[route.id][1], manifest.publicRoutes.find((r) => r.name === route.parent)?.id);
      if (l !== "en" && ![2, 17, 20, 22, 27].includes(route.id))
        assert.notEqual(title(l, route.id), title("en", route.id));
    }
    assert.deepEqual(
      groups[2].flatMap((id) => groups[id]),
      serviceIds,
    );
    for (const id of serviceIds) {
      const data = service(l, id);
      assert.ok(data.lead && data.question && data.help);
      assert.deepEqual(Object.keys(data.tips), Object.keys(stages("en", id)));
      assert.deepEqual(Object.keys(stages(l, id)), Object.keys(data.tips));
    }
    for (const id of listIds) {
      const list = checklist(l, id);
      assert.deepEqual(Object.keys(list.roles), Object.keys(checklist("en", id).roles));
      for (const role of Object.values(list.roles)) assert.ok(role.groups.every((group) => group.tasks.length > 0));
      assert.ok(slugOf(id));
    }
  });
}
test("no private, missing or unpublished content in sitemap", () => {
  const all = seedPosts.map((p, i) => (i ? p : { ...p, published: false }));
  const urls = sitemapEntries(all).map((i) => i.url);
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(urls.every((url) => !/(admin\/|confirmation\/|404\/|\?)/.test(url)));
  assert.equal(resolve(["blog", all[0].slug], all).id, 0);
  assert.equal(resolve(["blog", "missing"], all).id, 0);
  assert.equal(resolve(["ar", "blog", "category", "constructor"], all).id, 0);
  assert.equal(resolve(["es", "checklists", "missing"], all).id, 0);
});
test("changing to local business removes immigration-only data at the boundary", () => {
  const selection = initialFields("en", { purpose: "7", destination: "spain", stage: "admitted" });
  assert.equal(selection.stage, "admitted");
  const local = change({ ...selection, visa: "yes" }, "purpose", "14");
  assert.equal(local.stage, undefined);
  assert.equal(local.destination, undefined);
  assert.deepEqual(fields("14")[1], ["category", "timing"]);
  assert.deepEqual(change({}, "category", "legacy"), { category: "legacy", purpose: "14" });
  assert.equal(project({ ...local, visa: "yes" }).visa, undefined);
  assert.equal(validate(local, 1).destination, undefined);
  assert.equal(initialFields("ar", { purpose: "6", role: "helper" }).role, "helper");
});
