// Hand-ins (build step 4, part 2): once made on the new platform, the school sites can't change or delete one.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setupDb, inSchool, asCompanyIn, rejects, count, A } from "./helpers.js";

let db;
before(async () => { db = await setupDb(); });
after(async () => db && db.teardown());

const MADE = "student_id = 'satest001' and handin_key is not null"; // one per rich student in the test data

test("a hand-in made here can't be changed or deleted by the school sites", async () => {
  assert.equal(await count(db.admin, `select count(*) as n from handins where ${MADE}`), 1);
  for (const set of ["summary = 'x'", "stats = '{}'", "by_staff_id = null", "handin_key = null", "draft = true", "handed_in_at = now()", "seen = '{}'"]) {
    await inSchool(db.app, A, () => rejects(db.app.query(`update handins set ${set} where ${MADE}`), "42501", /can't be changed/));
  }
  await inSchool(db.app, A, () => rejects(db.app.query(`delete from handins where ${MADE}`), "42501", /can't be changed/));
});

test("in-progress copies and imported hand-ins can still be updated and removed (the page and the nightly import do)", async () => {
  await inSchool(db.app, A, async () => {
    assert.equal((await db.app.query("update handins set summary = 'x' where student_id = 'satest001' and handin_key is null")).rowCount, 2);
    assert.equal((await db.app.query("delete from handins where student_id = 'satest001' and handin_key is null")).rowCount, 2);
  });
});

test("it goes with its student, whoever deletes them", async () => {
  await inSchool(db.app, A, async () => {
    await db.app.query("delete from students where id = 'satest001'");
    assert.equal(await count(db.app, "select count(*) as n from handins where student_id = 'satest001'"), 0);
  });
  await asCompanyIn(db.company, A, db.data.companyUser.id, async () => {
    await db.company.query("delete from students where id = 'satest001'");
    assert.equal(await count(db.company, "select count(*) as n from handins where student_id = 'satest001'"), 0);
  });
});

test("the same id counts once per student and lesson; a hand-in needs its version, answers and book page", async () => {
  const add = (x) => {
    const row = { school_id: A, student_id: "satest003", lesson_id: "MA-Y8-U1-L1", handin_key: "key-00001", version: "test", work_path: "testa/books/w", work_saved_at: "2026-12-01", book_path: "testa/books/b", ...x };
    const cols = Object.keys(row);
    return db.app.query(`insert into handins (${cols.join(", ")}) values (${cols.map((_, i) => `$${i + 1}`).join(", ")})`, Object.values(row));
  };
  await inSchool(db.app, A, async () => {
    await add({});
    await add({ lesson_id: "MA-Y8-U1-L2" });
    await add({ student_id: "satest004" });
    await rejects(add({}), "23505");
  });
  for (const gone of ["version", "work_path", "work_saved_at", "book_path"]) await inSchool(db.app, A, () => rejects(add({ [gone]: null }), "23514"));
  await inSchool(db.app, A, () => rejects(add({ draft: true }), "23514"));
  // another school's teacher can't be named as handing it in
  await inSchool(db.app, A, () => rejects(add({ by_staff_id: db.data.b.teacher.id }), "23503"));
});
