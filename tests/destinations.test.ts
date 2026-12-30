import assert from "node:assert/strict";
import test from "node:test";
import { countries, directoryFor, worldwideDirectory } from "../content/destinations";
import { href, locales } from "../content/routes";
import { change, initialFields } from "../lib/intake";

for (const locale of locales) {
  test(`${locale} worldwide directory carries each country into a consultation or guide`, () => {
    const items = worldwideDirectory(locale);
    assert.equal(items.length, 199);
    assert.deepEqual(items.map(item => item.name), Object.values(countries(locale)));
    const europe = items.filter(item => item.europe).map(item => item.id);
    for (const id of ["gb", "spain", "fr", "de", "va", "xk", "ua", "tr", "cy"]) assert.ok(europe.includes(id));
    const featured = directoryFor(locale).map(item => item.id);
    for (const id of ["gb", "cn", "us"]) assert.ok(featured.includes(id));
    for (const item of items) {
      if (item.id === "spain") {
        assert.equal(item.href, href(locale, 18));
        continue;
      }
      assert.equal(item.href, href(locale, 28));
      const fields = initialFields(locale, item.intent);
      for (const category of ["visa", "residency"]) {
        assert.equal(change(fields, "category", category).destination, item.id);
      }
    }
  });
}
