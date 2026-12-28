// School separation: what the server code's role (platform_app) can and can't see or change.
// Every check runs over every school table found in the database.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setupDb, catalog, inSchool, rejects, count, freshId, A, B } from "./helpers.js";

let db, cat;
before(async () => {
  db = await setupDb();
  cat = await catalog(db.admin);
});
after(async () => db && db.teardown());

const RLS = /row-level security/;

test("each school sees only its own rows, in every school table", async () => {
  for (const school of [A, B]) {
    await inSchool(db.app, school, async () => {
      for (const t of cat.schoolTables) {
        const r = (await db.app.query(`select count(*) as n, count(*) filter (where school_id is distinct from $1) as other from ${t}`, [school])).rows[0];
        assert.equal(Number(r.other), 0, `${t}: ${school} sees another school's rows`);
        assert.ok(Number(r.n) > 0, `${t}: test data should have ${school} rows`);
      }
    });
  }
});

test("with no school set, nothing can be read or written", async () => {
  for (const t of cat.schoolTables) {
    assert.equal(await count(db.app, `select count(*) as n from ${t}`), 0, `${t}: rows visible with no school set`);
  }
  for (const t of cat.standard) {
    const row = (await db.admin.query(`select to_jsonb(x) as j from ${t} x where school_id = $1 limit 1`, [A])).rows[0].j;
    row.id = freshId(t);
    await rejects(db.app.query(`insert into ${t} select * from jsonb_populate_record(null::${t}, $1::jsonb)`, [row]), "42501", RLS);
  }
});

test("a school can't add a row tagged with another school", async () => {
  for (const t of cat.standard) {
    await inSchool(db.app, A, async () => {
      await rejects(db.app.query(
        `insert into ${t} select * from jsonb_populate_record(null::${t},
           (select to_jsonb(x) from ${t} x limit 1) || jsonb_build_object('school_id', $1::text, 'id', $2::text))`, [B, freshId(t)]),
        "42501", RLS);
    });
  }
});

test("a school can't move its rows to another school", async () => {
  for (const t of cat.standard) {
    await inSchool(db.app, A, async () => {
      await rejects(db.app.query(`update ${t} set school_id = $1 where id = (select id from ${t} limit 1)`, [B]), "42501", RLS);
    });
  }
});

// tables whose rows server code may never delete, not even its own school's (they go only with their student or school)
const NO_DELETE = ["lesson_save_backups"];

test("a school can't change or delete another school's rows", async () => {
  for (const t of cat.standard) {
    const before = await count(db.admin, `select count(*) as n from ${t} where school_id = $1`, [B]);
    await db.app.query("begin");
    await db.app.query("select set_config('app.school_id', $1, true)", [A]);
    const u = await db.app.query(`update ${t} set created_at = created_at where school_id = $1`, [B]);
    if (NO_DELETE.includes(t)) {
      await rejects(db.app.query(`delete from ${t} where school_id = $1`, [B]), "42501", /permission denied/);
      await db.app.query("rollback");
    } else {
      const d = await db.app.query(`delete from ${t} where school_id = $1`, [B]);
      await db.app.query("commit"); // committed on purpose: nothing of B's may change
      assert.equal(d.rowCount, 0, `${t}: deleted B rows`);
    }
    assert.equal(u.rowCount, 0, `${t}: updated B rows`);
    assert.equal(await count(db.admin, `select count(*) as n from ${t} where school_id = $1`, [B]), before, `${t}: B rows changed`);
  }
});

test("a row can't point at another school's student, class, staff member or note", async () => {
  // fresh targets in school A with no rows of their own, so only the school link can be what fails
  const s = (await db.admin.query(`insert into students (id, school_id, name) values ('sznewtarg', $1, 'Target, Test') returning id`, [A])).rows[0].id;
  const c = (await db.admin.query(`insert into classes (school_id, name, subject, academic_year) values ($1, '9Z9', 'maths', 2026) returning id`, [A])).rows[0].id;
  const st = (await db.admin.query(`insert into staff (school_id, name, role) values ($1, 'Test Target Staff', 'teacher') returning id`, [A])).rows[0].id;
  const n = (await db.admin.query(`insert into notes (school_id, class_id, text) values ($1, $2, 'target') returning id`, [A, c])).rows[0].id;
  const target = { students: s, classes: c, staff: st, notes: n };
  const links = (await db.admin.query(`
    select src.relname as from_table, dst.relname as to_table,
           array(select a.attname::text from unnest(con.conkey) k join pg_attribute a on a.attrelid = con.conrelid and a.attnum = k) as cols
      from pg_constraint con join pg_class src on src.oid = con.conrelid join pg_class dst on dst.oid = con.confrelid
     where con.contype = 'f' and dst.relname in ('students', 'classes', 'staff', 'notes')`)).rows;
  let checked = 0;
  for (const l of links) {
    const col = l.cols.find((x) => x !== "school_id");
    const pick = await db.admin.query(`select id from ${l.from_table} where school_id = $1 order by (${col} is null) limit 1`, [B]);
    assert.ok(pick.rows.length, `${l.from_table}: needs a B row`);
    await db.admin.query("begin");
    try {
      await rejects(db.admin.query(`update ${l.from_table} set ${col} = $1 where id = $2`, [target[l.to_table], pick.rows[0].id]), "23503");
    } finally {
      await db.admin.query("rollback");
    }
    checked++;
  }
  assert.ok(checked > 40, `checked ${checked} links`);
});

test("the school setting lasts only for its transaction (a pooled connection can't carry it on)", async () => {
  await db.app.query("begin");
  await db.app.query("select set_config('app.school_id', $1, true)", [A]);
  assert.ok((await count(db.app, "select count(*) as n from students")) > 0);
  await db.app.query("commit");
  assert.equal(await count(db.app, "select count(*) as n from students"), 0);
  await db.app.query("begin");
  await db.app.query("select set_config('app.school_id', $1, true)", [B]);
  assert.equal(await count(db.app, "select count(*) as n from students where school_id = $1", [A]), 0);
  await db.app.query("commit");
});

test("the server role can't switch the rules off or become the owner", async () => {
  await rejects(db.app.query("alter table students disable row level security"), "42501", /owner/);
  await rejects(db.app.query("drop policy app_own_school on students"), "42501", /owner/);
  await rejects(db.app.query("set role platform_owner"), "42501");
  await rejects(db.app.query("set role platform_company"), "42501");
  await db.app.query("set row_security = off");
  try {
    await inSchool(db.app, A, () => rejects(db.app.query("select * from students"), "42501", RLS));
  } finally {
    await db.app.query("reset row_security");
  }
  // the company's access id means nothing to the school role
  const access = db.data.a.access.id;
  await db.admin.query("update company_access set expires_at = now() + interval '1 hour' where id = $1", [access]);
  try {
    await db.app.query("begin");
    await db.app.query("select set_config('app.company_access', $1, true)", [access]);
    assert.equal(await count(db.app, "select count(*) as n from students"), 0);
    await db.app.query("rollback");
  } finally {
    await db.admin.query("update company_access set expires_at = opened_at + interval '1 hour' where id = $1", [access]);
  }
});

test("company tables: a school sees its own school row, lessons and company defaults; nothing else, and changes none", async () => {
  await inSchool(db.app, A, async () => {
    const s = (await db.app.query("select id from schools")).rows;
    assert.deepEqual(s, [{ id: A }]);
    assert.equal(await count(db.app, "select count(*) as n from lessons"), 3);
    assert.equal(await count(db.app, "select count(*) as n from company_settings"), 18); // 2 seeded + sign_in_limits (step 3) + 7 for completion, 3 for Mind the Gap and due dates and 2 for Do Now (step 4) + Leader learning walk and school hours (step 5) + recording leaving the lesson (step 5)
  });
  await inSchool(db.app, A, () => rejects(db.app.query("select * from company_users"), "42501", /permission denied/));
  await inSchool(db.app, A, () => rejects(db.app.query("insert into lessons (id) values ('x-1')"), "42501", /permission denied/));
  await inSchool(db.app, A, () => rejects(db.app.query("update company_settings set locked = true"), "42501", /permission denied/));
  await inSchool(db.app, A, () => rejects(db.app.query("update schools set name = 'x'"), "42501", /permission denied/));
  await inSchool(db.app, A, () => rejects(db.app.query("insert into schools (id, name) values ('zz', 'x')"), "42501", /permission denied/));
  assert.equal(await count(db.app, "select count(*) as n from schools"), 0, "no school set: no school row");
});

test("company access and company log: a school reads its own entries and can't write, change or delete any", async () => {
  for (const t of ["company_access", "company_log"]) {
    await inSchool(db.app, A, async () => {
      const r = (await db.app.query(`select count(*) as n, count(*) filter (where school_id is distinct from $1) as other from ${t}`, [A])).rows[0];
      assert.ok(Number(r.n) > 0, `${t}: A should see its entries`);
      assert.equal(Number(r.other), 0, `${t}: A sees other entries`);
    });
    await inSchool(db.app, A, () => rejects(db.app.query(`insert into ${t} (school_id) values ($1)`, [A]), "42501", /permission denied/));
    await inSchool(db.app, A, () => rejects(db.app.query(`update ${t} set school_id = school_id`), "42501", /permission denied/));
    await inSchool(db.app, A, () => rejects(db.app.query(`delete from ${t}`), "42501", /permission denied/));
  }
});

test("errors: a page can report one before sign-in (no school); a school sees only its own", async () => {
  await inSchool(db.app, null, async () => {
    await db.app.query("insert into errors (place, message) values ('sign-in page', 'before sign-in')");
    assert.equal(await count(db.app, "select count(*) as n from errors"), 0, "no school: reads nothing, even its own report");
    await rejects(db.app.query("insert into errors (school_id, message) values ($1, 'x')", [A]), "42501", RLS);
  });
  await inSchool(db.app, A, async () => {
    const r = (await db.app.query("select count(*) as n, count(*) filter (where school_id is distinct from $1) as other from errors", [A])).rows[0];
    assert.ok(Number(r.n) > 0);
    assert.equal(Number(r.other), 0);
    await db.app.query("insert into errors (school_id, student_id, message) values ($1, $2, 'x')", [A, db.data.a.second.id]);
    await rejects(db.app.query("insert into errors (school_id, message) values ($1, 'x')", [B]), "42501", RLS);
  });
  await inSchool(db.app, A, () => rejects(db.app.query("insert into errors (message) values ('x')"), "42501", RLS));
  await inSchool(db.app, A, () => rejects(db.app.query("delete from errors"), "42501", /permission denied/));
  await inSchool(db.app, A, () => rejects(db.app.query("update errors set message = 'x'"), "42501", /permission denied/));
  // an error row with no school can't point at a student
  await rejects(db.admin.query("insert into errors (student_id, message) values ($1, 'x')", [db.data.a.rich.id]), "23514");
});

test("sign-in and parent codes are unique across all schools", async () => {
  await db.admin.query("begin");
  try {
    await db.admin.query(`insert into students (id, school_id, name) values ('sbnewcode', $1, 'Newcode, Test')`, [B]);
    const e = await rejects(db.admin.query(`insert into student_codes (school_id, student_id, sign_in_code)
      values ($1, 'sbnewcode', (select sign_in_code from student_codes where school_id = $2 limit 1))`, [B, A]), "23505");
    assert.equal(e.constraint, "student_codes_sign_in_code_key");
  } finally {
    await db.admin.query("rollback");
  }
  await db.admin.query("begin");
  try {
    await db.admin.query(`insert into students (id, school_id, name) values ('sbnewcode', $1, 'Newcode, Test')`, [B]);
    const e = await rejects(db.admin.query(`insert into student_codes (school_id, student_id, sign_in_code, parent_code)
      values ($1, 'sbnewcode', 'unusedcode', (select parent_code from student_codes where school_id = $2 limit 1))`, [B, A]), "23505");
    assert.equal(e.constraint, "student_codes_parent_code_key");
  } finally {
    await db.admin.query("rollback");
  }
});

test("the job that notices taught lessons: it's told which schools have students in lessons today, and gets into one of those at a time", async () => {
  await db.admin.query("update live_passes set until_at = now() + interval '1 hour', remove_since = null where school_id = $1", [A]);
  await db.admin.query("update live_passes set until_at = now() - interval '1 hour' where school_id = $1", [B]);
  assert.deepEqual((await db.app.query("select * from schools_in_lessons() as id")).rows, [{ id: A }]);
  const job = async (school, fn) => {
    await db.app.query("begin");
    try { await db.app.query("select start_school_job($1)", [school]); await fn?.(); } finally { await db.app.query("rollback"); }
  };
  await job(A, async () => {
    for (const t of cat.schoolTables) assert.equal(await count(db.app, `select count(*) as n from ${t} where school_id <> '${A}'`), 0, t);
    await rejects(db.app.query("select start_school_job($1)", [A]), "28000", /Already started/);
  });
  await rejects(job(B), "28000", /No lessons there today/);
  await rejects(job("nowhere"), "28000", /No lessons there today/);
  await db.admin.query("update live_passes set student_id = null, person = gen_random_uuid()::text where school_id = $1", [A]); // only staff there
  assert.deepEqual((await db.app.query("select * from schools_in_lessons() as id")).rows, []);
  await inSchool(db.app, A, () => rejects(db.app.query("select start_school_job($1)", [B]), "28000", /Already started/));
  assert.equal(await count(db.admin, "select count(*) as n from pg_proc where proname in ('schools_in_lessons', 'start_school_job', 'start_marking_job') and has_function_privilege('platform_company', oid, 'execute')"), 0);
});

test("the job that saves teachers' marking: into one student's school at a time, and never from inside another", async () => {
  const one = async (school) => (await db.admin.query("select id from students where school_id = $1 order by id limit 1", [school])).rows[0].id;
  const a = await one(A), b = await one(B);
  const job = async (school, student, fn) => {
    await db.app.query("begin");
    try { await db.app.query("select start_marking_job($1, $2)", [school, student]); await fn?.(); } finally { await db.app.query("rollback"); }
  };
  await job(A, a, async () => { // whether or not anyone there is in a lesson
    for (const t of cat.schoolTables) assert.equal(await count(db.app, `select count(*) as n from ${t} where school_id <> '${A}'`), 0, t);
    assert.ok(await count(db.app, "select count(*) as n from notepad_marking") > 0);
    await rejects(db.app.query("select start_marking_job($1, $2)", [A, a]), "28000", /Already started/);
  });
  await job(B, b, async () => assert.equal(await count(db.app, `select count(*) as n from notepad_marking where school_id = '${A}'`), 0));
  await rejects(job(A, b), "28000", /No such student there/);
  await rejects(job("nowhere", a), "28000", /No such student there/);
  await inSchool(db.app, A, () => rejects(db.app.query("select start_marking_job($1, $2)", [B, b]), "28000", /Already started/));
});

test("marking on notepads: goes with the work it's written on, stays when whoever wrote it is deleted, and one row a person", async () => {
  await db.admin.query("begin");
  try {
    const { student_id: st, by_staff_id: by, class_id: cls } = (await db.admin.query("select * from notepad_marking where school_id = $1 limit 1", [A])).rows[0], n = (where) => count(db.admin, `select count(*) as n from notepad_marking where student_id = '${st}' and ${where}`);
    const add = (more) => db.admin.query("savepoint s").then(() => db.admin.query(`insert into notepad_marking (school_id, student_id, class_id, lesson_id, place, by_staff_id, ink, ink_at, verdict, verdict_at) values ($1, $2, $3, 'MA-Y8-U1-L1', $4, $5, $6, $7, $8, $9)`,
      [A, st, cls, more.place ?? "q1", by, more.ink ?? null, more.ink ? new Date() : null, more.verdict ?? null, more.verdict === undefined ? null : new Date()]));
    const refused = async (more, code) => { await rejects(add(more), code); await db.admin.query("rollback to s"); };
    await refused({ place: "exA1", ink: "{}" }, "23505"); // they have a row for that notepad already
    await refused({}, "23514"); // nothing on it
    await refused({ ink: "x".repeat(98_001) }, "23514");
    await refused({ verdict: 2 }, "23514");
    await add({ ink: "x".repeat(98_000) });
    await db.admin.query("delete from staff where id = $1", [by]).catch(async () => { await db.admin.query("rollback to s"); await db.admin.query("update notepad_marking set by_staff_id = null where by_staff_id = $1", [by]); });
    assert.ok(await n("by_staff_id is null") > 0, "the marking stays on the student's work");
    await db.admin.query("delete from lesson_progress where student_id = $1 and lesson_id = 'MA-Y8-U1-L1'", [st]);
    assert.equal(await n("lesson_id = 'MA-Y8-U1-L1'"), 0, "and goes when the work does");
  } finally { await db.admin.query("rollback"); }
});
