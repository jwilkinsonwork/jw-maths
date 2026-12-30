// Every lesson in dist/manifest.json has its permanent ID, so a new one is never missed (J, 30 Dec 2026). No database.
import { test } from "node:test";
import assert from "node:assert/strict";
import { missingIds, published } from "../scripts/check_lesson_ids.js";
import { readNames } from "../scripts/names.js";

test("every published lesson, Mind the Gap page and unit test has its ID", () => {
  const missing = missingIds(published());
  assert.deepEqual(missing, [], `\n${missing.join("\n")}\n`);
});

test("the check does fail: a lesson with no line, a unit nobody has added, and a unit's questions", () => {
  assert.deepEqual(missingIds(["u3-l1", "u5-gap", "home"]), []);
  assert.match(missingIds(["u3-l1", "u5-l99"]).join(), /^u5-l99: no lesson ID\. Add "U5-L99": "MA-Y8-U5-L99"/);
  assert.match(missingIds(["u99-l1"]).join(), /^u99-l1: no unit in units\.json/);
  const names = { ...readNames(), unit: () => null };
  assert.match(missingIds(["u5-test"], names).join(), /^u5-test: no unit ID\. Add "U5": "MA-Y8-U5"/);
});
