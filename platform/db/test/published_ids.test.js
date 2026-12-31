// Every lesson in dist/manifest.json has its permanent ID, so a new one is never missed (J, 30 Dec 2026). No database.
import { test } from "node:test";
import assert from "node:assert/strict";
import { missingIds, published } from "../scripts/check_lesson_ids.js";
import { readNames } from "../scripts/names.js";
import { readUnits, sortPages } from "../scripts/units.js";

test("every published lesson, Mind the Gap page and unit test has its ID", () => {
  const missing = missingIds(published());
  assert.deepEqual(missing, [], `\n${missing.join("\n")}\n`);
});

// Year 7 and Year 9 units follow the Year 8 pattern (J, 31 Dec 2026), and may be published before their lines are added
test("the check names a Year 7 or Year 9 page too", () => {
  const { units } = readUnits(), listed = readNames(), only = (keep) => ({ sort: (pages) => sortPages(pages, { units: units.filter((u) => keep(u.id)), notLessons: ["home"] }) });
  assert.deepEqual(missingIds(["y7-u1-l1", "y7-u1-l4", "y7-u1-test", "y7-u2-l1", "y7-u2-test"]), []);
  assert.match(missingIds(["y7-u1-l1", "y7-u1-l99"]).join(), /^y7-u1-l99: no lesson ID\. Add "Y7-U1-L99": "MA-Y7-U1-L99"/);
  // a unit nobody has added: Unit 2, as if its lines weren't there yet, and one from a year with none at all
  const { sort } = only((id) => id !== "MA-Y7-U2" && !id.startsWith("MA-Y9-"));
  for (const page of ["y7-u2-l1", "y7-u2-test", "y9-u1-l1", "y9-u1-gap"]) assert.match(missingIds([page, "y7-u1-l1", "u2-l1"], listed, sort).join(), new RegExp(`^${page}: no unit in units\\.json[^:]*$`), page);
  assert.match(missingIds(["y7-u1-test"], { ...listed, unit: () => null }).join(), /^y7-u1-test: no unit ID\. Add "Y7-U1": "MA-Y7-U1"/);
});

test("the check does fail: a lesson with no line, a unit nobody has added, and a unit's questions", () => {
  assert.deepEqual(missingIds(["u3-l1", "u5-gap", "home"]), []);
  assert.match(missingIds(["u3-l1", "u5-l99"]).join(), /^u5-l99: no lesson ID\. Add "U5-L99": "MA-Y8-U5-L99"/);
  assert.match(missingIds(["u99-l1"]).join(), /^u99-l1: no unit in units\.json/);
  const names = { ...readNames(), unit: () => null };
  assert.match(missingIds(["u5-test"], names).join(), /^u5-test: no unit ID\. Add "U5": "MA-Y8-U5"/);
});
