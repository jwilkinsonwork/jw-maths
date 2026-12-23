// Completion (build step 4, part 3): the defaults, "complete stays complete", and who changed a setting and when.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setupDb, inSchool, asCompanyIn, rejects, count, A, B } from "./helpers.js";
import { runImport } from "../import/importer.js";
import { baseTabs, asSchool, zipTabs, propsBuf, propsObject, handinLogBuf } from "./fixtures/export.js";

let db;
before(async () => { db = await setupDb(); });
after(async () => db && db.teardown());

const rows = async (c, sql, p = []) => (await c.query(sql, p)).rows;
const asStaff = (staff, fn) => inSchool(db.app, A, async () => {
  await db.app.query("select set_config('app.account_kind', 'staff', true), set_config('app.person_id', $1, true)", [staff.id]);
  return fn();
});
const put = (c, school, value, key = "doneGreen") => c.query(
  `insert into settings (school_id, scope, key, value) values ($1, 'school', $2, $3) on conflict (school_id, scope, class_id, staff_id, key) do update set value = excluded.value`, [school, key, JSON.stringify(value)]);
const changes = (c, key = "doneGreen") => rows(c, "select scope, old_value, new_value, by_staff_id, by_label from setting_changes where key = $1 order by created_at, new_value nulls last", [key]);

test("the defaults are the ones J agreed", async () => {
  const d = Object.fromEntries((await rows(db.app, "select key, value from company_settings where key = 'level' or key like 'done%'")).map((r) => [r.key, r.value]));
  assert.deepEqual(d, { level: 1, doneGreen: 70, doneYellow: 70, doneRed: 70, doneExpectedRed: false, donePassMark: 0, doneDoNow: [50, 75, 100] });
});

test("complete stays complete, whatever updates the row", async () => {
  await db.admin.query("begin");
  const was = (await rows(db.admin, "select * from lesson_completion where student_id = 'satest001'"))[0];
  await db.admin.query("update lesson_completion set completed_at = null, completed_level = null, completed_rules = null, save_no = 9 where id = $1", [was.id]);
  await db.admin.query("update lesson_completion set completed_at = now(), completed_level = 3, completed_rules = '{}' where id = $1", [was.id]);
  const now = (await rows(db.admin, "select * from lesson_completion where id = $1", [was.id]))[0];
  assert.deepEqual(now, { ...was, save_no: 9 });
  await db.admin.query("rollback");
});

test("every change to a setting is recorded with who made it; the same value again isn't a change", async () => {
  const { teacher } = db.data.a;
  await asStaff(teacher, async () => {
    await put(db.app, A, 60);
    await put(db.app, A, 60);
    await put(db.app, A, 80);
    await db.app.query("delete from settings where key = 'doneGreen'");
    assert.deepEqual(await changes(db.app), [
      { scope: "school", old_value: null, new_value: 60, by_staff_id: teacher.id, by_label: null },
      { scope: "school", old_value: 60, new_value: 80, by_staff_id: teacher.id, by_label: null },
      { scope: "school", old_value: 80, new_value: null, by_staff_id: teacher.id, by_label: null },
    ]);
  });
  await asCompanyIn(db.company, A, db.data.companyUser.id, async () => {
    await put(db.company, A, 50);
    assert.deepEqual((await changes(db.company)).map((c) => [c.new_value, c.by_staff_id, c.by_label]), [[50, null, "company"]]);
  });
  await inSchool(db.app, A, async () => { // no signed-in person: the import
    await put(db.app, A, 65);
    assert.deepEqual((await changes(db.app)).map((c) => [c.new_value, c.by_label]), [[65, "import"]]);
  });
});

test("nobody can add, change or delete a record of a change, and a school sees only its own", async () => {
  await inSchool(db.app, A, async () => {
    assert.equal(await count(db.app, "select count(*) as n from setting_changes where school_id <> $1", [A]), 0);
    assert.ok(await count(db.app, "select count(*) as n from setting_changes") > 0);
  });
  for (const sql of ["insert into setting_changes (school_id, scope, key, by_label) values ('testa', 'school', 'x', 'me')", "update setting_changes set by_label = 'x'", "delete from setting_changes"]) {
    await inSchool(db.app, A, () => rejects(db.app.query(sql), "42501", /permission denied/));
    await asCompanyIn(db.company, A, db.data.companyUser.id, () => rejects(db.company.query(sql), "42501", /permission denied/));
  }
  assert.equal(await count(db.company, "select count(*) as n from setting_changes"), 0, "the company sees none without opening the school");
});

test("a company default or lock that changes is recorded; schools see what and when, not which company user", async () => {
  const user = db.data.companyUser.id;
  await db.company.query("begin");
  await db.company.query("select set_config('app.company_user', $1, true)", [user]);
  await db.company.query("update company_settings set value = '75' where key = 'doneGreen'");
  await db.company.query("update company_settings set locked = true where key = 'doneGreen'");
  await db.company.query("update company_settings set locked = true where key = 'doneGreen'");
  const c = await rows(db.company, "select old_value, new_value, old_locked, new_locked, company_user_id from company_setting_changes where key = 'doneGreen' order by new_locked");
  assert.deepEqual(c, [{ old_value: 70, new_value: 75, old_locked: false, new_locked: false, company_user_id: user }, { old_value: 75, new_value: 75, old_locked: false, new_locked: true, company_user_id: user }]);
  await db.company.query("rollback");
  await rows(db.app, "select key, old_value, new_value, at from company_setting_changes");
  await rejects(db.app.query("select company_user_id from company_setting_changes"), "42501", /permission denied/);
  await rejects(db.app.query("insert into company_setting_changes (key) values ('x')"), "42501", /permission denied/);
  await rejects(db.company.query("delete from company_setting_changes"), "42501", /permission denied/);
});

test("a deleted class's settings keep their history; deleting a school removes its own", async () => {
  await db.admin.query("begin");
  const c = (await rows(db.admin, "insert into classes (school_id, name, academic_year) values ($1, '9Q1', 2026) returning id", [B]))[0].id;
  await db.admin.query("insert into settings (school_id, scope, class_id, key, value) values ($1, 'class', $2, 'doneRed', '40')", [B, c]);
  await db.admin.query("delete from classes where id = $1", [c]);
  assert.deepEqual((await rows(db.admin, "select old_value, new_value from setting_changes where class_id = $1 order by new_value nulls last", [c])), [{ old_value: null, new_value: 40 }, { old_value: 40, new_value: null }]);
  await db.admin.query("delete from schools where id = $1", [B]);
  assert.equal(await count(db.admin, "select count(*) as n from setting_changes where school_id = $1", [B]), 0);
  await db.admin.query("rollback");
});

test("the import: J's school starts with 'Change what counts as complete' on for teachers, other schools don't, and switching it off lasts", async () => {
  const run = (school, x) => runImport({ app: db.app, company: db.company, school, exportBuf: zipTabs(asSchool(baseTabs(), x)), propertiesBuf: propsBuf(), handinLogBuf: handinLogBuf(), newSchoolName: "Test School" });
  const has = (school) => rows(db.admin, "select role, allowed from permissions where school_id = $1 and permission = 'set:completion'", [school]);
  assert.equal((await run("s1", "p")).outcome, "saved");
  assert.equal((await run("testq", "q")).outcome, "saved");
  assert.deepEqual([await has("s1"), await has("testq")], [[{ role: "teacher", allowed: true }], []]);
  const n = await count(db.admin, "select count(*) as n from setting_changes where school_id = 's1'");
  assert.ok(n > 0, "imported settings are recorded as the import's");
  await db.admin.query("update permissions set allowed = false where school_id = 's1' and permission = 'set:completion'");
  assert.equal((await run("s1", "p")).outcome, "saved");
  assert.deepEqual(await has("s1"), [{ role: "teacher", allowed: false }]);
  assert.equal(await count(db.admin, "select count(*) as n from setting_changes where school_id = 's1'"), n, "the same settings again aren't changes");
});

test("the import: J's school keeps today's pass mark, 60% or a class's own; other schools start with none; a change made here lasts", async () => {
  const run = async (school, x, classRules) => {
    const r = await runImport({ app: db.app, company: db.company, school, exportBuf: zipTabs(asSchool(baseTabs(), x)), propertiesBuf: classRules && propsBuf({ ...propsObject(), CLASS_RULES: classRules }), handinLogBuf: handinLogBuf(), newSchoolName: "Test School" });
    assert.equal(r.outcome, "saved", r.stop);
    return r;
  };
  const marks = async (school) => Object.fromEntries((await rows(db.admin, "select coalesce(c.name, 'school') as of, s.value from settings s left join classes c on c.id = s.class_id where s.school_id = $1 and s.key = 'donePassMark'", [school])).map((r) => [r.of, r.value]));
  const history = (school) => rows(db.admin, "select coalesce(k.name, 'school') as of, c.old_value as old, c.new_value as new, coalesce(c.by_label, 'staff') as by from setting_changes c left join classes k on k.id = c.class_id where c.school_id = $1 and c.key = 'donePassMark' order by c.created_at, 1", [school]);
  // an earlier test's import had no pass mark of any class's own
  assert.deepEqual(await marks("s1"), { school: 60 });
  await run("testq", "q", { "8A1": { thr: 40 } });
  assert.deepEqual(await marks("testq"), {}, "another school: none, whatever its classes had");
  // two classes with their own, one of them switched off
  const today = { "8A1": { thr: 40, level: 2 }, "8A2": { thr: 0 }, "9Z9": { level: 1 } };
  const r = await run("s1", "p", today);
  assert.ok(r.notes.some((n) => /pass mark is kept: 60% right for the school, and 2 class/.test(n)));
  assert.deepEqual(await marks("s1"), { school: 60, "8A1": 40, "8A2": 0 });
  await run("s1", "p", today);
  await run("s1", "p", null); // no properties.json this time
  assert.deepEqual(await history("s1"), [{ of: "school", old: null, new: 60, by: "import" }, { of: "8A1", old: null, new: 40, by: "import" }, { of: "8A2", old: null, new: 0, by: "import" }], "the same again isn't a change");
  today["8A1"].thr = 45;
  await run("s1", "p", today);
  assert.equal((await marks("s1"))["8A1"], 45, "changed on today's platform, and nobody has changed it here: it follows");
  // changed here by staff: the school's switched off, one class's changed, the other's cleared (back to the school's)
  const admin = (await rows(db.admin, "select id from staff where school_id = 's1' and role = 'admin' limit 1"))[0];
  await db.app.query("begin");
  await db.app.query("select set_config('app.school_id', 's1', true), set_config('app.account_kind', 'staff', true), set_config('app.person_id', $1, true)", [admin.id]);
  await db.app.query("update settings set value = '0' where key = 'donePassMark' and scope = 'school'");
  await db.app.query("update settings set value = '75' where key = 'donePassMark' and class_id = (select id from classes where name = '8A1')");
  await db.app.query("delete from settings where key = 'donePassMark' and class_id = (select id from classes where name = '8A2')");
  await db.app.query("commit");
  today["8A1"].thr = 50;
  await run("s1", "p", today);
  assert.deepEqual(await marks("s1"), { school: 0, "8A1": 75 });
});
