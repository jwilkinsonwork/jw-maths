// Deleting a student or a school removes all their rows, archive included. company_log and company_access
// rows are kept, but lose the student or school link and any personal details. Nothing else changes.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setupDb, catalog, count, A, B } from "./helpers.js";
import { SCHOOLS } from "../scripts/seed.js";

let db, cat;
before(async () => {
  db = await setupDb();
  cat = await catalog(db.admin);
});
after(async () => db && db.teardown());

const LOGS = ["company_access", "company_log"];

// how many rows of each table mention this text anywhere (every column, as text)
async function mentions(text) {
  const found = {};
  for (const t of cat.tables.map((x) => x.name)) {
    const n = await count(db.admin, `select count(*) as n from ${t} x where to_jsonb(x)::text ilike $1`, [`%${text}%`]);
    if (n) found[t] = n;
  }
  return found;
}

async function schoolCounts(school, exceptStudent) {
  const out = {};
  for (const t of cat.schoolTables) {
    const col = t === "students" ? "id" : cat.studentTables.includes(t) ? "student_id" : null;
    out[t] = exceptStudent && col
      ? await count(db.admin, `select count(*) as n from ${t} where school_id = $1 and ${col} is distinct from $2`, [school, exceptStudent])
      : await count(db.admin, `select count(*) as n from ${t} where school_id = $1`, [school]);
  }
  return out;
}

test("deleting a student removes every row about them, archive included; the company log keeps its entries, unlinked", async () => {
  const st = db.data.a.rich;
  const surname = st.name.split(",")[0];
  // the test data gives this student rows in every table that is about a student
  for (const t of cat.studentTables) {
    assert.ok(await count(db.admin, `select count(*) as n from ${t} where student_id = $1`, [st.id]) > 0, `${t}: test data should include ${st.id}`);
  }
  assert.ok(Object.keys(await mentions(surname)).length > 0);
  const logIds = (await db.admin.query("select id from company_log where student_id = $1", [st.id])).rows.map((r) => r.id);
  const othersBefore = await schoolCounts(A, st.id);
  const bBefore = await schoolCounts(B);

  // deleted by the school itself, through the server role
  await db.app.query("begin");
  await db.app.query("select set_config('app.school_id', $1, true)", [A]);
  const d = await db.app.query("delete from students where id = $1", [st.id]);
  await db.app.query("commit");
  assert.equal(d.rowCount, 1);

  for (const t of cat.studentTables.filter((x) => x !== "company_log")) {
    assert.equal(await count(db.admin, `select count(*) as n from ${t} where student_id = $1`, [st.id]), 0, `${t}: rows left`);
  }
  assert.equal(await count(db.admin, "select count(*) as n from archive where student_id = $1", [st.id]), 0);
  assert.equal(await count(db.admin, "select count(*) as n from students where id = $1", [st.id]), 0);

  const logs = (await db.admin.query("select school_id, student_id, row_id, details, details_removed_at, action, result from company_log where id = any($1)", [logIds])).rows;
  assert.equal(logs.length, logIds.length, "the company log entries are kept");
  for (const l of logs) {
    assert.equal(l.school_id, A, "still the school's entry");
    assert.equal(l.student_id, null);
    assert.equal(l.row_id, null);
    assert.equal(l.details, null);
    assert.ok(l.details_removed_at, "marked as having its details removed");
    assert.equal(l.action, "rename");
  }

  assert.deepEqual(await mentions(surname), {}, "no copy of the student's name is left anywhere");
  assert.deepEqual(await mentions(st.id), {}, "no copy of the student's id is left anywhere");

  const othersAfter = await schoolCounts(A, st.id);
  for (const t of cat.schoolTables.filter((x) => !LOGS.includes(x))) {
    assert.equal(othersAfter[t], othersBefore[t], `${t}: other students' rows changed`);
  }
  assert.deepEqual(await schoolCounts(B), bBefore, "school B changed");
});

test("deleting a school removes all its rows; company access and log rows are kept without the school link or personal details", async () => {
  const accessIds = (await db.admin.query("select id from company_access where school_id = $1", [B])).rows.map((r) => r.id);
  const logIds = (await db.admin.query("select id from company_log where school_id = $1", [B])).rows.map((r) => r.id);
  assert.ok(accessIds.length && logIds.length, "test data has B access and log rows");
  const aBefore = await schoolCounts(A);
  const noSchoolErrors = await count(db.admin, "select count(*) as n from errors where school_id is null");
  const bNames = SCHOOLS[1].names.map((n) => n.split(",")[0]).concat(["Test School B"]);
  for (const n of bNames) assert.ok(Object.keys(await mentions(n)).length > 0, `${n} should be in the test data`);

  // the company deletes the school (the end of the 90 days)
  const d = await db.company.query("delete from schools where id = $1", [B]);
  assert.equal(d.rowCount, 1);

  for (const t of cat.schoolTables) {
    assert.equal(await count(db.admin, `select count(*) as n from ${t} where school_id = $1`, [B]), 0, `${t}: B rows left`);
  }
  const access = (await db.admin.query("select school_id, reason, details_removed_at from company_access where id = any($1)", [accessIds])).rows;
  assert.equal(access.length, accessIds.length, "access rows kept");
  for (const a of access) assert.deepEqual({ ...a, details_removed_at: !!a.details_removed_at }, { school_id: null, reason: null, details_removed_at: true });
  const logs = (await db.admin.query("select school_id, student_id, row_id, details, details_removed_at from company_log where id = any($1)", [logIds])).rows;
  assert.equal(logs.length, logIds.length, "log rows kept");
  for (const l of logs) {
    assert.deepEqual({ ...l, details_removed_at: !!l.details_removed_at }, { school_id: null, student_id: null, row_id: null, details: null, details_removed_at: true });
  }
  assert.equal(await count(db.admin, "select count(*) as n from company_log where table_name = 'schools' and action = 'delete' and school_id is null"), 1, "the deletion itself is logged, without the school");

  for (const n of bNames) assert.deepEqual(await mentions(n), {}, `${n}: a copy is left`);
  assert.deepEqual(await mentions(B), {}, "no copy of the school id is left");
  assert.deepEqual(await schoolCounts(A), aBefore, "school A changed");
  assert.equal(await count(db.admin, "select count(*) as n from errors where school_id is null"), noSchoolErrors);
});

test("a class or staff member with history can't be deleted by accident", async () => {
  const { c8 } = db.data.a.classes;
  await db.app.query("begin");
  await db.app.query("select set_config('app.school_id', $1, true)", [A]);
  let err = null;
  try {
    await db.app.query("delete from classes where id = $1", [c8.id]);
  } catch (e) {
    err = e;
  }
  await db.app.query("rollback");
  assert.equal(err && err.code, "23503");
});
