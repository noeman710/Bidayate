import assert from "node:assert/strict";
import test from "node:test";
import { pageSections } from "../content/page-sections";
import { routeId, routes } from "../content/routes";
import { questions } from "../messages/site";

test("page names, routes and sections agree", () => {
  assert.deepEqual(
    Object.values(routeId).sort((a, b) => a - b),
    Object.keys(routes)
      .map(Number)
      .sort((a, b) => a - b),
  );
  const known = new Set<string>(questions.map(([key]) => key));
  for (const [id, sections] of Object.entries(pageSections)) {
    assert.ok(routes[Number(id)], id);
    assert.equal(sections!.filter((spec) => spec.type === "hero" || spec.type === "homeHero").length, 1, id);
    for (const spec of sections!)
      if (spec.type === "faq") for (const key of spec.keys ?? []) assert.ok(known.has(key), key);
  }
});
