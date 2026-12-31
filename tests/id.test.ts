import assert from "node:assert/strict";
import test from "node:test";
import { z } from "zod";
import { uuid } from "../lib/id";

test("request ids are valid and unique", () => {
  const ids = Array.from({ length: 500 }, uuid);
  assert.ok(ids.every((id) => z.uuidv4().safeParse(id).success));
  assert.equal(new Set(ids).size, ids.length);
});
