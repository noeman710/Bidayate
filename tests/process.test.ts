import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { processEntries, processFor } from "../content/process";
import { locales } from "../content/routes";
import { processAt, processRanges } from "../lib/process";

test("every process step is translated and has a photograph", () => {
  assert.equal(new Set(processEntries.map((e) => e.id)).size, processEntries.length);
  for (const e of processEntries) assert.ok(fs.existsSync(`public${e.image}`));
  for (const l of locales) for (const s of processFor(l)) assert.ok(Object.values(s).every(Boolean));
});

test("each stop lands inside its own step", () => {
  for (const [centers, runway] of [
    [[120, 560, 1000], 670],
    [[100, 200, 900], 500],
    [[400, 450, 500], 300],
  ] as [number[], number][]) {
    const { bounds, stops } = processRanges(centers, 330, runway);
    stops.forEach((s, i) => assert.equal(processAt(bounds, s).index, i));
    assert.equal(processAt(bounds, runway).progress, 3);
    assert.equal(processAt(bounds, -50).progress, 0);
  }
});
