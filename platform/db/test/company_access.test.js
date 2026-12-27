// Company access: the company role sees a school only after open_school(), which logs the opening first;
// an opening lasts 60 minutes; every change made while it is open is logged row by row.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setupDb, catalog, inSchool, rejects, count, freshId, A, B } from "./helpers.js";

let db, cat, co;
before(async () => {
  db = await setupDb();
  cat = await catalog(db.admin);
  co = db.data.companyUser.id;
});
after(async () => db && db.teardown());

const RLS = /row-level security/;

async function openCommitted(school) {
  return (await db.company.query("select open_school($1, $2, 'Test: support check') as id", [school, co])).rows[0].id;
}

test("without opening a school, the company sees nothing in any school table (setting app.school_id doesn't help)", async () => {
  for (const t of cat.standard) {
    assert.equal(await count(db.company, `select count(*) as n from ${t}`), 0, `${t}`);
  }
  await db.company.query("begin");
  await db.company.query("select set_config('app.school_id', $1, true)", [A]);
  for (const t of cat.standard) assert.equal(await count(db.company, `select count(*) as n from ${t}`), 0, `${t} with app.school_id`);
  await db.company.query("rollback");
  const row = (await db.admin.query("select to_jsonb(x) as j from marks x where school_id = $1 limit 1", [A])).rows[0].j;
  row.id = freshId("marks");
  await rejects(db.company.query("insert into marks select * from jsonb_populate_record(null::marks, $1::jsonb)", [row]), "42501", RLS);
});

test("errors: the company sees those with no school at any time, a school's only while it is open; clearing one is logged", async () => {
  const bySchool = async () => (await db.company.query(
    "select coalesce(school_id, 'none') as s, count(*)::int as n from errors group by 1 order by 1")).rows;
  const all = (await db.admin.query("select coalesce(school_id, 'none') as s, count(*)::int as n from errors group by 1 order by 1")).rows;
  const none = all.find((r) => r.s === "none");
  assert.ok(none && all.some((r) => r.s === A) && all.some((r) => r.s === B), "test data has errors with no school, in A and in B");
  assert.deepEqual(await bySchool(), [none], "nothing open: only errors with no school");
  assert.equal((await db.company.query("delete from errors where school_id is not null")).rowCount, 0, "nothing open: can't clear a school's errors");
  await db.company.query("begin");
  try {
    const id = (await db.company.query("select open_school($1, $2, 'Test') as id", [A, co])).rows[0].id;
    assert.deepEqual(await bySchool(), all.filter((r) => r.s === A || r.s === "none"), "A open: A's errors and those with no school, not B's");
    assert.equal((await db.company.query("delete from errors where school_id = $1", [B])).rowCount, 0, "A open: can't clear B's errors");
    const cleared = (await db.company.query("delete from errors where school_id = $1 returning id", [A])).rows.map((r) => r.id).sort();
    await db.company.query("delete from errors where school_id is null");
    const log = (await db.company.query("select row_id from company_log where access_id = $1 and table_name = 'errors' and action = 'delete' order by row_id", [id])).rows.map((r) => r.row_id);
    assert.ok(cleared.length > 0);
    assert.deepEqual(log, cleared, "each of A's errors cleared is logged; errors with no school are no school's data");
  } finally {
    await db.company.query("rollback");
  }
});

test("opening needs a reason, a real school and a company user", async () => {
  await rejects(db.company.query("select open_school($1, $2, '  ')", [A, co]), "22023", /reason/);
  await rejects(db.company.query("select open_school('nosuch', $1, 'x')", [co]), "22023", /No such school/);
  await rejects(db.company.query("select open_school($1, $2, 'x')", [A, crypto.randomUUID()]), "22023", /company user/);
  await rejects(db.app.query("select open_school($1, $2, 'x')", [A, co]), "42501", /permission denied/);
});

test("opening writes the access row first, for 60 minutes, and then shows that school's rows only", async () => {
  await db.company.query("begin");
  try {
    const id = (await db.company.query("select open_school($1, $2, 'Test: fixing a class list') as id", [A, co])).rows[0].id;
    const a = (await db.company.query("select school_id, company_user_id, reason, extract(epoch from expires_at - opened_at) as secs from company_access where id = $1", [id])).rows[0];
    assert.deepEqual({ ...a, secs: Number(a.secs) }, { school_id: A, company_user_id: co, reason: "Test: fixing a class list", secs: 3600 });
    for (const t of cat.standard) {
      const r = (await db.company.query(`select count(*) as n, count(*) filter (where school_id <> $1) as other from ${t}`, [A])).rows[0];
      assert.ok(Number(r.n) > 0, `${t}: A's rows should be visible`);
      assert.equal(Number(r.other), 0, `${t}: another school's rows visible`);
    }
  } finally {
    await db.company.query("rollback");
  }
});

test("a later request uses the opening by its id until it expires; anything else shows nothing", async () => {
  const id = await openCommitted(A);
  const see = async (value) => {
    await db.company.query("begin");
    try {
      if (value !== undefined) await db.company.query("select set_config('app.company_access', $1, true)", [value]);
      return await count(db.company, "select count(*) as n from students");
    } finally {
      await db.company.query("rollback");
    }
  };
  assert.equal(await see(id), 10, "within the hour: school A's students");
  assert.equal(await see(undefined), 0, "no opening named");
  assert.equal(await see(crypto.randomUUID()), 0, "an opening that doesn't exist");
  assert.equal(await see("not-an-id"), 0, "rubbish");
  await db.admin.query("update company_access set expires_at = now() - interval '1 second' where id = $1", [id]);
  assert.equal(await see(id), 0, "after 60 minutes: nothing");
  assert.equal(await count(db.admin, "select count(*) as n from company_access where id = $1", [id]), 1, "the access row stays");
});

test("while school A is open, school B stays hidden and can't be written", async () => {
  await db.company.query("begin");
  try {
    await db.company.query("select open_school($1, $2, 'Test')", [A, co]);
    await db.company.query("select set_config('app.school_id', $1, true)", [B]);
    assert.equal(await count(db.company, "select count(*) as n from students where school_id = $1", [B]), 0);
    await db.company.query("savepoint s");
    await rejects(db.company.query(`insert into marks select * from jsonb_populate_record(null::marks,
      (select to_jsonb(x) from marks x limit 1) || jsonb_build_object('school_id', $1::text, 'id', $2::text))`, [B, freshId("marks")]), "42501", RLS);
    await db.company.query("rollback to savepoint s");
    await rejects(db.company.query("update marks set school_id = $1 where id = (select id from marks limit 1)", [B]), "42501", RLS);
    await db.company.query("rollback to savepoint s");
    await rejects(db.company.query("insert into company_log (school_id, action) values ($1, 'note')", [B]), "42501", RLS);
  } finally {
    await db.company.query("rollback");
  }
});

test("the company can't write, change or delete access rows, or change or delete log entries", async () => {
  await rejects(db.company.query("insert into company_access (school_id, company_user_id, expires_at) values ($1, $2, now() + interval '1 day')", [A, co]), "42501", /permission denied/);
  await rejects(db.company.query("update company_access set expires_at = now() + interval '1 day'"), "42501", /permission denied/);
  await rejects(db.company.query("delete from company_access"), "42501", /permission denied/);
  await rejects(db.company.query("update company_log set details = null"), "42501", /permission denied/);
  await rejects(db.company.query("delete from company_log"), "42501", /permission denied/);
});

test("every change made while a school is open is logged automatically, row by row, without the values", async () => {
  await db.company.query("begin");
  try {
    const id = (await db.company.query("select open_school($1, $2, 'Test') as id", [A, co])).rows[0].id;
    const second = db.data.a.second.id;
    await db.company.query("update marks set verdict = 0 where student_id = $1", [second]);
    const tag = (await db.company.query(`insert into tags (school_id, student_id, lesson_id, misconception) values ($1, $2, 'MA-Y8-U1-L1', 'Test misconception') returning id`, [A, second])).rows[0].id;
    await db.company.query("delete from tags where id = $1", [tag]);
    await db.company.query("insert into company_log (school_id, access_id, company_user_id, action, details) values ($1, $2, $3, 'note', 'Written by the console')", [A, id, co]);
    const log = (await db.company.query("select table_name, action, student_id, row_id, details, company_user_id from company_log where access_id = $1 and table_name is not null order by at, action", [id])).rows;
    const marks = log.filter((l) => l.table_name === "marks");
    assert.equal(marks.length, 1);
    assert.deepEqual(marks[0], { table_name: "marks", action: "update", student_id: second, row_id: marks[0].row_id, details: "Changed: verdict", company_user_id: co });
    assert.deepEqual(log.filter((l) => l.table_name === "tags").map((l) => l.action).sort(), ["delete", "insert"]);
    assert.ok(log.every((l) => l.row_id || l.table_name === "students"));
    assert.ok(!log.some((l) => /Test misconception/.test(l.details || "")), "values are not copied into the log");
    assert.equal(await count(db.company, "select count(*) as n from company_log where access_id = $1 and action = 'note'", [id]), 1, "the console can add its own entries");
  } finally {
    await db.company.query("rollback");
  }
});

test("the company deleting a student logs it and each row removed with it, none linked to the student", async () => {
  await db.company.query("begin");
  try {
    const id = (await db.company.query("select open_school($1, $2, 'Test') as id", [A, co])).rows[0].id;
    const st = db.data.a.second.id; // has rows in every student table
    const rows = {};
    for (const t of cat.studentTables.filter((x) => !["company_log", "live_passes"].includes(x))) { // live_passes: the server's own list, not the school's data
      const n = await count(db.admin, `select count(*) as n from ${t} where student_id = $1`, [st]);
      if (n) rows[t] = n;
    }
    await db.company.query("delete from students where id = $1", [st]);
    const log = (await db.company.query("select table_name, action, student_id, row_id from company_log where access_id = $1", [id])).rows;
    assert.ok(log.every((l) => l.action === "delete" && l.student_id === null), "no entry links to the deleted student");
    const byTable = {};
    for (const l of log) byTable[l.table_name] = (byTable[l.table_name] || 0) + 1;
    assert.deepEqual(byTable, { students: 1, ...rows }, "the student row and every row removed with it");
    assert.deepEqual(log.filter((l) => l.table_name === "students").map((l) => l.row_id), [null], "the student entry has no row link either");
    assert.equal(await count(db.company, "select count(*) as n from enrolments where student_id = $1", [st]), 0);
  } finally {
    await db.company.query("rollback");
  }
});

test("the company deleting a school it has open works; nothing is logged for the deleted school", async () => {
  await db.company.query("begin");
  try {
    await db.company.query("select open_school($1, $2, 'Test') as id", [B, co]);
    const d = await db.company.query("delete from schools where id = $1", [B]);
    assert.equal(d.rowCount, 1);
    assert.equal(await count(db.company, "select count(*) as n from company_log where school_id = $1", [B]), 0);
  } finally {
    await db.company.query("rollback");
  }
});

test("changes made by a school's own staff are not logged as company changes", async () => {
  const before = await count(db.admin, "select count(*) as n from company_log");
  await db.app.query("begin");
  await db.app.query("select set_config('app.school_id', $1, true)", [A]);
  await db.app.query("update marks set verdict = 1 where school_id = $1", [A]);
  await db.app.query("commit");
  assert.equal(await count(db.admin, "select count(*) as n from company_log"), before);
});

test("each school's admin sees only their own school's openings", async () => {
  const id = await openCommitted(B);
  await inSchool(db.app, A, async () => assert.equal(await count(db.app, "select count(*) as n from company_access where id = $1", [id]), 0));
  await inSchool(db.app, B, async () => assert.equal(await count(db.app, "select count(*) as n from company_access where id = $1", [id]), 1));
});
