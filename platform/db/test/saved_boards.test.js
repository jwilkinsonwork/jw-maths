// Saved boards (migration 0025): only the class they were for can open them, held by the database itself. J, 28 Dec 2026.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setupDb, inSchool, rejects, count, A, B } from "./helpers.js";

let db, one, c8, c7;
before(async () => {
  db = await setupDb();
  one = (await db.admin.query("select * from saved_boards where school_id = $1 order by board limit 1", [A])).rows[0];
  c8 = db.data.a.classes.c8.id; c7 = db.data.a.classes.c7.id;
  assert.equal(one.class_id, c8);
});
after(async () => db && db.teardown());

// as start_request sets things for somebody who's signed in, then rolled back
async function as(kind, person, fn, school = A) {
  await db.app.query("begin");
  try {
    await db.app.query("select set_config('app.school_id', $1, true), set_config('app.account_kind', $2, true), set_config('app.person_id', $3, true)", [school, kind, person]);
    return await fn();
  } finally { await db.app.query("rollback"); }
}
// [the board, how many people's writing on it]
const sees = async () => [await count(db.app, `select count(*) as n from saved_boards where id = '${one.id}'`), await count(db.app, `select count(*) as n from saved_board_ink where saved_board_id = '${one.id}'`)];
const NEW = "insert into saved_boards (school_id, class_id, lesson_id, board, mode, started_at, read_at, empty, keep_until) values ($1, $2, 'MA-Y8-U1-L1', $3, 'copy', now(), now(), false, '2027-08-31')";

test("only the class's students and teachers can read one: no leader, school admin, parent, other class, or student who has moved", async () => {
  const { admin, leader, teacher } = db.data.a;
  const other = (await db.admin.query("insert into staff (school_id, name, role) values ($1, 'New, Test', 'teacher') returning id", [A])).rows[0].id;
  const oneIn = async (cls) => (await db.admin.query("select student_id as id from class_students where class_id = $1 order by 1 desc limit 1", [cls])).rows[0].id;
  await db.admin.query("insert into class_staff (school_id, class_id, staff_id) values ($1, $2, $3)", [A, c7, other]);
  await db.admin.query("delete from class_staff where class_id = $1 and staff_id = any($2)", [c8, [admin.id, leader.id]]);
  const student = await oneIn(c8), inC7 = await oneIn(c7);
  assert.deepEqual(await as("staff", teacher.id, sees), [1, 2]);
  assert.deepEqual(await as("student", student, sees), [1, 2]);
  for (const [kind, who, what] of [["staff", admin.id, "the school admin"], ["staff", leader.id, "a leader"], ["staff", other, "another class's teacher"], ["student", inC7, "another class's student"], ["parent", student, "a parent"]]) {
    assert.deepEqual(await as(kind, who, sees), [0, 0], what);
    await as(kind, who, async () => {
      assert.equal((await db.app.query("delete from saved_boards where class_id = $1", [c8])).rowCount, 0, `${what}: deleting`);
      assert.equal((await db.app.query("update saved_boards set title = 'x' where class_id = $1", [c8])).rowCount, 0, `${what}: changing`);
      await rejects(db.app.query(NEW, [A, c8, "bnewboard1"]), "42501", /row-level security/);
    });
  }
  assert.deepEqual(await as("staff", teacher.id, sees, B), [0, 0], "nor from another school");
  // an admin or a leader who teaches the class is one of its teachers
  await db.admin.query("insert into class_staff (school_id, class_id, staff_id) values ($1, $2, $3)", [A, c8, admin.id]);
  assert.deepEqual(await as("staff", admin.id, sees), [1, 2]);
  await db.admin.query("delete from class_staff where class_id = $1 and staff_id = $2", [c8, admin.id]);
  // moving class: the new one's, not the old one's
  await db.admin.query("update enrolments set until_at = now() where student_id = $1 and until_at is null", [student]);
  await db.admin.query("insert into enrolments (school_id, student_id, class_id, from_at) values ($1, $2, $3, now())", [A, student, c7]);
  assert.deepEqual(await as("student", student, sees), [0, 0]);
});

test("the server's own job: into the school whose board it is, and only if it's saved there. Never from inside a request", async () => {
  const job = async (school, board, fn) => { await db.app.query("begin"); try { await db.app.query("select start_board_job($1, $2)", [school, board]); await fn?.(); } finally { await db.app.query("rollback"); } };
  await job(A, one.board, async () => {
    assert.deepEqual(await sees(), [1, 2]);
    assert.equal(await count(db.app, `select count(*) as n from saved_boards where school_id <> '${A}'`), 0);
    await rejects(db.app.query("select start_board_job($1, $2)", [A, one.board]), "28000", /Already started/);
  });
  await rejects(job(B, one.board), "28000", /No such board saved there/);
  await rejects(job("nowhere", one.board), "28000", /No such board saved there/);
  await inSchool(db.app, A, () => rejects(db.app.query("select start_board_job($1, $2)", [B, one.board]), "28000", /Already started/));
  for (const f of ["start_board_job", "clear_old_saved_boards", "in_this_class"]) assert.equal(await count(db.admin, "select count(*) as n from pg_proc where proname = $1 and has_function_privilege('platform_company', oid, 'execute')", [f]), 0, f);
});

test("every night, in every school: boards past their last day go, writing and all, and no others", async () => {
  await db.admin.query("begin");
  try {
    const today = "(now() at time zone 'Europe/London')::date", clear = async () => Number((await db.admin.query("select clear_old_saved_boards() as n")).rows[0].n);
    const all = await count(db.admin, "select count(*) as n from saved_boards"), bs = await count(db.admin, "select count(*) as n from saved_boards where school_id = $1", [B]);
    await db.admin.query(`update saved_boards set keep_until = ${today}`);
    assert.equal(await clear(), 0, "it can still be opened on its last day");
    await db.admin.query(`update saved_boards set keep_until = ${today} - 1 where board = $1 or school_id = $2`, [one.board, B]);
    assert.equal(await clear(), bs + 1);
    assert.equal(await count(db.admin, "select count(*) as n from saved_boards"), all - bs - 1);
    assert.equal(await count(db.admin, "select count(*) as n from saved_board_ink where saved_board_id = $1 or school_id = $2", [one.id, B]), 0);
  } finally { await db.admin.query("rollback"); }
});

test("deleting a student takes their writing off, and leaves the board and everyone else's. A deleted teacher's stays, with nobody's name to it", async () => {
  await db.admin.query("begin");
  try {
    const st = db.data.a.rich.id, b = (await db.admin.query("select * from saved_boards where board = $1", [`bseed${A}${st.slice(-3)}`])).rows[0];
    const left = () => count(db.admin, "select count(*) as n from saved_board_ink where saved_board_id = $1", [b.id]);
    assert.equal(await left(), 2);
    await db.admin.query("delete from students where id = $1", [st]);
    assert.equal(await left(), 1);
    const t = (await db.admin.query("insert into staff (school_id, name, role) values ($1, 'Leaving, Test', 'teacher') returning id", [A])).rows[0].id;
    await db.admin.query("update saved_board_ink set staff_id = $2 where saved_board_id = $1", [b.id, t]);
    await db.admin.query("update saved_boards set saved_by_staff_id = $2 where id = $1", [b.id, t]);
    await db.admin.query("delete from staff where id = $1", [t]);
    assert.equal(await left(), 1);
    assert.equal((await db.admin.query("select saved_by_staff_id from saved_boards where id = $1", [b.id])).rows[0].saved_by_staff_id, null);
    // one copy for each class
    await db.admin.query("savepoint s");
    await rejects(db.admin.query(NEW, [A, c8, b.board]), "23505");
    await db.admin.query("rollback to s");
    await db.admin.query(NEW, [A, c7, b.board]);
  } finally { await db.admin.query("rollback"); }
});
