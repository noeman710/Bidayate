import assert from "node:assert/strict";
import test from "node:test";
import { countries, directoryFor, worldwideDirectory } from "../content/destinations";
import { countryRoute, locales } from "../content/routes";
import { resolve } from "../lib/public";
import { change, initialFields } from "../lib/intake";

for (const locale of locales) {
  test(`${locale} worldwide directory carries each country to its page and consultation`, () => {
    const items = worldwideDirectory(locale);
    assert.equal(items.length, 199);
    assert.deepEqual(
      items.map((item) => item.name),
      Object.values(countries(locale)),
    );
    const europe = items.filter((item) => item.region === "europe").map((item) => item.id);
    for (const id of ["gb", "spain", "fr", "de", "va", "xk", "ua", "tr", "cy"]) assert.ok(europe.includes(id));
    const featured = directoryFor(locale).map((item) => item.id);
    for (const id of ["gb", "cn", "us"]) assert.ok(featured.includes(id));
    assert.equal(new Set(items.map((item) => item.href)).size, items.length);
    for (const item of items) {
      const page = resolve(item.href.split("/").filter(Boolean), []);
      assert.equal(page.l, locale);
      assert.equal(page.id, item.id === "spain" ? 18 : countryRoute, item.href);
      if (item.id !== "spain") assert.ok(page.country?.id === item.id && page.heading.includes(item.name));
      const fields = initialFields(locale, { destination: item.id });
      for (const category of ["visa", "residency"]) {
        assert.equal(change(fields, "category", category).destination, item.id);
      }
    }
    for (const slug of ["atlantis", "constructor", "fr"]) assert.equal(resolve(["destinations", slug], []).id, 0);
  });
}
