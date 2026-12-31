import assert from "node:assert/strict";
import test from "node:test";

process.env.BIDAYATE_DEMO_DB = ":memory:";

/** Any implementation of `Backend` has to pass these. */
test("the backend keeps its contract", async () => {
  const { backend } = await import("../lib/backend");
  const id = "11111111-1111-4111-8111-111111111111";
  const before = (await backend.submissions.list()).length;
  await backend.submissions.add(id, { name: "Test" });
  await backend.submissions.add(id, { name: "Test" });
  const requests = await backend.submissions.list();
  assert.equal(requests.length, before + 1);
  assert.deepEqual(requests.find((item) => item.id === id)?.fields, { name: "Test" });
  assert.deepEqual((await backend.submissions.get(id))?.fields, { name: "Test" });
  assert.equal(await backend.submissions.get("missing"), undefined);
  assert.equal(await backend.submissions.mark(id, false), true);
  assert.equal(await backend.submissions.mark("missing", false), false);

  const published = await backend.posts.published();
  assert.ok(published.length && published.every((post) => post.published));
  assert.ok((await backend.posts.all()).length >= published.length);
  const [post] = published;
  assert.equal(await backend.posts.save({ ...post, id: "copy" }, true), "duplicate");
  assert.equal(await backend.posts.save({ ...post, id: "missing" }, false), "missing");
  assert.equal(
    await backend.posts.save({ ...post, id: "new", slug: "a-new-article", published: false }, true),
    "saved",
  );
  assert.equal(
    (await backend.posts.published()).some((item) => item.id === "new"),
    false,
  );
  assert.equal((await backend.posts.get("new"))?.published, false);
  await backend.posts.remove("new");
  assert.equal(await backend.posts.get("new"), undefined);
  assert.equal(
    (await backend.posts.all()).some((item) => item.id === "new"),
    false,
  );

  assert.equal(await backend.staff.invite("new@example.test", "editor"), true);
  assert.equal(await backend.staff.invite("new@example.test", "editor"), false);
  const active = (await backend.staff.list()).find((person) => !person.pending && person.role === "super")!;
  assert.equal(await backend.staff.remove(active.id), false);
  const token = await backend.access.issue(active.id, "session", 60);
  assert.equal((await backend.access.session(token!))?.id, active.id);
  await backend.access.revoke(token!);
  assert.equal(await backend.access.session(token!), null);
});
