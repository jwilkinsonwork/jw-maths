// The company-wide errors list (J, 21 Dec 2026): every school's errors, showing only school, place, version,
// message, device and time, with no student or staff link, and without opening any school.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setupDb, count, A } from "./helpers.js";

let db;
before(async () => { db = await setupDb(); });
after(async () => db && db.teardown());

const RLS_OR_GRANT = (e) => e.code === "42501";

test("the company sees every school's errors without opening a school", async () => {
  assert.equal(await count(db.admin, "select count(*) as n from company_access where expires_at > now()"), 0, "nothing open");
  const all = (await db.admin.query("select coalesce(school_id, 'none') as s, count(*)::int as n from errors group by 1 order by 1")).rows;
  assert.ok(all.filter((r) => r.s !== "none").length >= 2, "test data has errors in two schools");
  const seen = (await db.company.query("select coalesce(school, 'none') as s, count(*)::int as n from company_errors group by 1 order by 1")).rows;
  assert.deepEqual(seen, all);
});

test("it shows only school, place, version, message, device and time", async () => {
  const r = await db.company.query("select * from company_errors limit 1");
  assert.deepEqual(r.fields.map((f) => f.name), ["school", "place", "version", "message", "device", "at"]);
  const cols = (await db.admin.query("select column_name from information_schema.columns where table_name = 'company_errors' order by ordinal_position")).rows.map((c) => c.column_name);
  assert.deepEqual(cols, ["school", "place", "version", "message", "device", "at"], "no student, staff, who or stack column");
});

test("the errors themselves stay closed: the company reads a school's errors table only while it is open", async () => {
  assert.equal(await count(db.company, "select count(*) as n from errors where school_id is not null"), 0);
  await assert.rejects(db.company.query("select student_id from company_errors"), (e) => e.code === "42703");
});

test("the list is read-only, and server code can't read it", async () => {
  await assert.rejects(db.company.query("delete from company_errors"), RLS_OR_GRANT);
  await assert.rejects(db.company.query("insert into company_errors (school, message) values ($1, 'x')", [A]), RLS_OR_GRANT);
  await assert.rejects(db.app.query("select * from company_errors"), RLS_OR_GRANT);
});
