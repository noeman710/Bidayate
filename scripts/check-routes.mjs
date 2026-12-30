import { readFile } from "node:fs/promises";
import { strict as assert } from "node:assert";
const {
  publicRoutes: routes,
  staffRoutes,
  locales,
} = JSON.parse(await readFile(new URL("../tests/routes.json", import.meta.url), "utf8"));
assert.equal(routes.length, 32);
assert.deepEqual(locales, ["en", "ar", "fr", "es"]);
for (const key of ["id", "name", "path", "example"]) assert.equal(new Set(routes.map((x) => x[key])).size, 32, key);
assert.equal(routes.filter((x) => x.template === "service").length, 11);
assert.equal(routes.filter((x) => x.template === "category").length, 3);
assert.equal(staffRoutes.length, 9);
const names = new Map(routes.map((r) => [r.name, r]));
for (const route of routes) {
  assert(route.example.startsWith("/") && !/[{}#?]/.test(route.example));
  assert(route.example.endsWith("/") && route.behavior);
  if (route.id !== 1) assert(names.has(route.parent));
  const visited = new Set();
  let item = route;
  while (item.parent) {
    assert(!visited.has(item.name), "Parent cycle");
    visited.add(item.name);
    item = names.get(item.parent);
    assert(item);
  }
  assert.equal(item.name, "Home");
}
console.log("Manifest OK. 32 public page types, 11 service details, 4 locales and 9 staff paths.");
const arg = process.argv[2];
if (!arg || arg === "--manifest") process.exit(0);
const base = new URL(arg);
assert(
  ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname) && /^https?:$/.test(base.protocol),
  "Supply a local preview origin only",
);
assert(!base.username && !base.password && base.pathname === "/" && !base.search && !base.hash);
const failures = [];
let count = 0;
for (const locale of locales) {
  const prefix = locale === "en" ? "" : "/" + locale;
  for (const row of [...routes, { example: "/no-such-bidayate-route-test/", id: 0 }]) {
    const path = prefix + row.example;
    count++;
    try {
      let url = new URL(path, base),
        res;
      for (let i = 0; i < 5; i++) {
        res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(25000) });
        if (![301, 302, 303, 307, 308].includes(res.status)) break;
        const location = res.headers.get("location");
        assert(location, "Redirect missing Location");
        url = new URL(location, url);
        assert.equal(url.origin, base.origin, "Unexpected external redirect");
        assert.equal(url.pathname.replace(/\/$/, ""), path.replace(/\/$/, ""), "Unexpected page redirect");
      }
      const ok = row.id === 0 ? [404] : row.id === 32 ? [200, 404] : [200];
      assert(ok.includes(res.status), "HTTP " + res.status);
      assert(res.headers.get("content-type")?.includes("text/html"), "Expected HTML");
      const doc = await res.text();
      const tag = doc.match(/<html\b[^>]*>/i)?.[0] ?? "";
      const lang = tag.match(/\slang=["']([^"']+)/i)?.[1]?.split("-")[0];
      const dir = tag.match(/\sdir=["']([^"']+)/i)?.[1] ?? "ltr";
      assert.equal(lang, locale, "Unexpected html language " + lang);
      assert.equal(dir, locale === "ar" ? "rtl" : "ltr", "Wrong text direction");
    } catch (e) {
      failures.push([path, e.message]);
      console.error(path, e.message);
      if (e.cause?.code === "ECONNREFUSED") {
        console.error("Start the local preview first.");
        process.exit(1);
      }
    }
  }
}
console.log(count + " HTML requests, " + failures.length + " failures. Browser tests are separate.");
if (failures.length) process.exitCode = 1;
