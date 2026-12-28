// The subject-neutral tables (27 Dec 2026): what 0021 does to rows that are already here, units.json, a student in several
// classes and subjects, and the labels for exam boards and tiers.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import path from "node:path";
import pg from "pg";
import { setupDb, inSchool, rejects, ADMIN_URL, A, B } from "./helpers.js";
import { migrate } from "../scripts/migrate.js";
import { readUnits, sortPages, saveUnits } from "../scripts/units.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let db;
before(async () => { db = await setupDb(); });
after(async () => db && db.teardown());
const rows = async (c, sql, p = []) => (await c.query(sql, p)).rows;

test("rows that were here before are labelled as Year 8 maths, and a class's key stage comes from its year", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "migrations-")), from = path.join(HERE, "..", "migrations");
  const name = `platform_test_0021_${process.pid}`, root = new pg.Client({ connectionString: ADMIN_URL });
  await root.connect();
  await root.query(`create database ${name}`);
  const url = new URL(ADMIN_URL);
  url.pathname = `/${name}`;
  const c = new pg.Client({ connectionString: url.toString() });
  await c.connect();
  try {
    for (const f of readdirSync(from).filter((f) => f < "0021")) cpSync(path.join(from, f), path.join(dir, f));
    await migrate(c, { dir });
    await c.query(`
      insert into lessons (id, year, unit, unit_title, title, version) values ('u5-l12', 8, 'U5', 'Year 8 · Fractions', 'Adding', 'v1'), ('u6-l1', 8, 'U6', null, 'Angles', 'v1');
      insert into gap_topics (id, lesson_id, unit, title) values ('U7-L1#1', 'U7-L1', 'U7', 'Ratio');
      insert into schools (id, name) values ('testx', 'Test School X');
      insert into staff (school_id, name, username, role) values ('testx', 'Test Teacher X', 'teacherx', 'teacher');
      insert into classes (school_id, name, year_group, academic_year) values ('testx', '8X2', 8, 2026), ('testx', '10Y1', 10, 2026), ('testx', '12A', 12, 2026), ('testx', 'Boosters', null, 2026);
      insert into students (id, school_id, name, level, gap_level) values ('sxtest001', 'testx', 'Quillby, Ada', 3, 0), ('sxtest002', 'testx', 'Fernhart, Bram', null, 2);
      update students set level_set_by_staff_id = (select id from staff where username = 'teacherx'), level_set_at = '2026-12-01' where id = 'sxtest001';
      insert into lesson_completion (school_id, student_id, lesson_id, version, save_no, counts, completed_at, completed_level, completed_rules) values
        ('testx', 'sxtest001', 'U5-L12', 'v1', 4, '[]', '2026-12-02', 3, '{"doneYellow": 70}'), ('testx', 'sxtest002', 'U5-L12', 'v1', 2, '[]', null, null, null);`);
    for (const f of readdirSync(from).filter((f) => f < "0022")) cpSync(path.join(from, f), path.join(dir, f));
    assert.ok((await migrate(c, { dir })).length >= 1);

    assert.deepEqual(await rows(c, "select id, subject, key_stage, year_group, place, title from units order by place"), [
      { id: "U5", subject: "maths", key_stage: 3, year_group: 8, place: 5, title: "Year 8 · Fractions" },
      { id: "U6", subject: "maths", key_stage: 3, year_group: 8, place: 6, title: null },
      { id: "U7", subject: "maths", key_stage: 3, year_group: 8, place: 7, title: null }]);
    assert.deepEqual(await rows(c, "select id, unit, place from lessons order by id"), [{ id: "u5-l12", unit: "U5", place: 12 }, { id: "u6-l1", unit: "U6", place: 1 }]);
    assert.deepEqual(await rows(c, "select name, subject, key_stage from classes order by name"), [
      { name: "10Y1", subject: "maths", key_stage: 4 }, { name: "12A", subject: "maths", key_stage: 5 }, { name: "8X2", subject: "maths", key_stage: 3 }, { name: "Boosters", subject: "maths", key_stage: null }]);
    const levels = await rows(c, "select l.student_id, l.subject, l.level, l.gap_level, s.username as by, l.level_set_at from student_levels l left join staff s on s.id = l.level_set_by_staff_id");
    assert.deepEqual(levels, [{ student_id: "sxtest001", subject: "maths", level: 3, gap_level: 0, by: "teacherx", level_set_at: levels[0].level_set_at }], "the other one's are the defaults");
    assert.ok(levels[0].level_set_at);
    assert.deepEqual(await rows(c, "select student_id, lesson_id, class_id, level, rules from lesson_completed"), [{ student_id: "sxtest001", lesson_id: "U5-L12", class_id: null, level: 3, rules: { doneYellow: 70 } }]);
    assert.equal((await rows(c, "select completed_for('sxtest001', 'U5-L12', (select id from classes where name = '8X2')) as at"))[0].at.toISOString().slice(0, 7), "2026-12", "and it's still complete, for any class");
    for (const t of ["classes", "students", "lesson_completion"]) assert.ok((await rows(c, "select relforcerowsecurity as on from pg_class where relname = $1", [t]))[0].on, `${t}: the school rules are back on`);
  } finally {
    await c.end();
    await root.query(`drop database ${name} with (force)`);
    await root.end();
    rmSync(dir, { recursive: true });
  }
});

test("units.json claims every published page, says what each unit is for, and never two units for one page", () => {
  const manifest = JSON.parse(readFileSync(path.join(HERE, "..", "..", "..", "dist", "manifest.json"), "utf8")).files, { units } = readUnits();
  const pages = sortPages(Object.keys(manifest));
  assert.deepEqual(pages.unknown, []);
  assert.ok(pages.lessons.length > 100 && pages.lessons.every((p) => units.some((u) => u.id === p.unit) && p.place >= 1));
  assert.ok(units.every((u) => u.subject && u.keyStage && u.yearGroup && u.place));
  // the names can be anything: here, two subjects and two years' Unit 6
  const unit = (id, subject, yearGroup, lessons, more) => [id, { subject, keyStage: 3, yearGroup, place: 6, lessons, ...more }];
  const mixed = readUnits({ units: Object.fromEntries([unit("MA-Y7-U6", "maths", 7, "ma-y7-u6-l#"), unit("SCI-Y7-U6", "science", 7, "sci-y7-u6-l#", { test: "sci-y7-u6-test", specifications: ["aqa-x", "ocr-y"] })]) });
  const got = sortPages(["ma-y7-u6-l1", "sci-y7-u6-l1", "sci-y7-u6-l12", "sci-y7-u6-test", "u6-l1", "home"], mixed);
  assert.deepEqual(got, {
    lessons: [{ page: "ma-y7-u6-l1", unit: "MA-Y7-U6", place: 1 }, { page: "sci-y7-u6-l1", unit: "SCI-Y7-U6", place: 1 }, { page: "sci-y7-u6-l12", unit: "SCI-Y7-U6", place: 12 }],
    gap: [], test: [{ page: "sci-y7-u6-test", unit: "SCI-Y7-U6" }], unknown: ["u6-l1", "home"],
  });
  assert.throws(() => sortPages(["x-l1"], readUnits({ units: Object.fromEntries([unit("MA-Y7-U1", "maths", 7, "x-l#"), unit("MA-Y8-U1", "maths", 8, "x-l#")]) })), /both say x-l1/);
  assert.throws(() => readUnits({ units: { "MA-Y7-U1": { keyStage: 3, yearGroup: 7, place: 1, lessons: "a#" } } }), /no subject/);
});

test("a lesson can be for several exam boards, and has a tier of its own or its unit's", async () => {
  const c = db.company;
  await c.query("begin");
  try {
    await c.query(`insert into subjects (id, name, place) values ('science', 'Science', 2);
      insert into specifications (id, subject, key_stage, exam_board, name, code) values ('aqa-biology', 'science', 4, 'AQA', 'GCSE Biology', '8461'), ('ocr-biology', 'science', 4, 'OCR', 'GCSE Biology', 'J247');`);
    await saveUnits(c, [{ id: "SCI-Y10-U2", subject: "science", keyStage: 4, yearGroup: 10, place: 2, specifications: ["aqa-biology", "ocr-biology"], tier: "both", scienceRoute: "both" }], { "SCI-Y10-U2": "Cells" });
    await c.query("insert into lessons (id, unit, place, title, version, tier) values ('sci-y10-u2-l1', 'SCI-Y10-U2', 1, 'Osmosis', 'v1', null), ('sci-y10-u2-l2', 'SCI-Y10-U2', 2, 'Stem cells', 'v1', 'higher')");
    await c.query("insert into lesson_specifications (lesson_id, specification) values ('sci-y10-u2-l2', 'aqa-biology')");
    assert.deepEqual(await rows(c, "select lesson_id, subject, key_stage, year_group, tier, science_route, specifications from lesson_info where unit = 'SCI-Y10-U2' order by place"), [
      { lesson_id: "SCI-Y10-U2-L1", subject: "science", key_stage: 4, year_group: 10, tier: "both", science_route: "both", specifications: ["aqa-biology", "ocr-biology"] },
      { lesson_id: "SCI-Y10-U2-L2", subject: "science", key_stage: 4, year_group: 10, tier: "higher", science_route: "both", specifications: ["aqa-biology"] }]);
    await saveUnits(c, [{ id: "SCI-Y10-U2", subject: "science", keyStage: 4, yearGroup: 10, place: 2, specifications: ["ocr-biology"], tier: "both", scienceRoute: "both" }]);
    assert.deepEqual((await rows(c, "select title, (select array_agg(specification) from unit_specifications where unit = id) as specs from units where id = 'SCI-Y10-U2'"))[0], { title: "Cells", specs: ["ocr-biology"] });
  } finally {
    await c.query("rollback");
  }
});

test("a class says its subject and what it's studying for; two subjects can each have an 8X2; tiers are only a label", async () => {
  await db.admin.query("begin");
  try {
    await db.admin.query(`insert into subjects (id, name, place) values ('science', 'Science', 2);
      insert into specifications (id, subject, key_stage, exam_board, name, code) values ('aqa-maths', 'maths', 4, 'AQA', 'GCSE Mathematics', '8300')`);
    const add = (o) => {
      const r = { school_id: A, name: "8X2", academic_year: 2026, ...o }, k = Object.keys(r);
      return db.admin.query(`insert into classes (${k.join(", ")}) values (${k.map((_, i) => `$${i + 1}`).join(", ")}) returning id`, Object.values(r));
    };
    await add({ subject: "science", key_stage: 3 });
    for (const [o, code] of [[{}, "23502"], [{ subject: "maths" }, "23505"], [{ subject: "alchemy" }, "23503"], [{ name: "11X1", subject: "science", specification: "aqa-maths" }, "23503"], [{ name: "11X1", subject: "maths", tier: "both" }, "23514"]]) {
      await db.admin.query("savepoint s");
      await rejects(add(o), code);
      await db.admin.query("rollback to s");
    }
    await add({ name: "11X1", subject: "maths", key_stage: 4, year_group: 11, specification: "aqa-maths", tier: "higher" });
  } finally {
    await db.admin.query("rollback");
  }
});

test("a student in several classes: each lesson belongs to the classes in its subject, and levels are each subject's own", async () => {
  const id = "satest002", c8 = db.data.a.classes.c8.id;
  await db.admin.query("begin");
  try {
    const add = async (name, subject, from) => {
      const c = (await db.admin.query("insert into classes (school_id, name, subject, academic_year) values ($1, $2, $3, 2026) returning id", [A, name, subject])).rows[0].id;
      await db.admin.query("insert into enrolments (school_id, student_id, class_id, name_then, from_at) values ($1, $2, $3, 'x', $4)", [A, id, c, from]);
      return c;
    };
    await db.admin.query("insert into subjects (id, name, place) values ('science', 'Science', 2)");
    await db.admin.query("insert into units (id, subject, key_stage, year_group, place) values ('SCI-Y8-U1', 'science', 3, 8, 1)");
    await db.admin.query("insert into lessons (id, unit, place, title, version) values ('sci-y8-u1-l1', 'SCI-Y8-U1', 1, 'Forces', 'v1')");
    const sci = await add("8X2", "science", "2026-09-01"), extra = await add("Maths boost", "maths", "2026-11-01");
    await db.admin.query("insert into student_levels (school_id, student_id, subject, gap_level) values ($1, $2, 'science', 1)", [A, id]);
    const classes = async (lesson) => (await rows(db.admin, "select class_id from lesson_classes($1, $2) order by n", [id, lesson])).map((r) => r.class_id);
    assert.deepEqual(await classes("SCI-Y8-U1-L1"), [sci]);
    assert.deepEqual(await classes("MA-Y8-U1-L2"), [extra, c8], "neither has set it or been taught it: the class joined last");
    await db.admin.query("insert into set_lessons (school_id, class_id, lesson_id) values ($1, $2, 'MA-Y8-U1-L2')", [A, c8]);
    assert.deepEqual(await classes("MA-Y8-U1-L2"), [c8, extra], "8X2 was set it");
    await db.admin.query("insert into lesson_checks (school_id, student_id, lesson_id, class_id, opened_at) values ($1, $2, 'MA-Y8-U1-L2', $3, now())", [A, id, extra]);
    assert.deepEqual(await classes("MA-Y8-U1-L2"), [extra, c8], "but they opened it for the other class");
    const gap = async (topic) => (await rows(db.admin, "select gap_level_for($1, $2) as l", [id, topic]))[0].l;
    assert.deepEqual([await gap("SCI-Y8-U1-L1#2"), await gap("MA-Y8-U1-L2#1"), await gap("MA-Y8-U99-L1#1")], [1, 3, 3], "a lesson nobody knows is their first subject's");
    await db.admin.query("update enrolments set until_at = now() where student_id = $1 and class_id = any($2)", [id, [c8, extra]]);
    assert.deepEqual(await classes("MA-Y8-U1-L2"), [null], "in no maths class now");
  } finally {
    await db.admin.query("rollback");
  }
});

test("a student in one class and in several: a school only ever sees its own", async () => {
  await inSchool(db.app, B, async () => {
    assert.deepEqual(await rows(db.app, "select distinct school_id from class_students"), [{ school_id: B }]);
    assert.deepEqual(await rows(db.app, "select class_id from lesson_classes('satest001', 'MA-Y8-U1-L1')"), [{ class_id: null }]);
    assert.equal((await rows(db.app, "select gap_level_for('satest001', 'MA-Y8-U1-L1#1') as l"))[0].l, 2, "the default: another school's row can't be read");
    assert.equal((await rows(db.app, "select completed_for('satest001', 'MA-Y8-U1-L1', null) as at"))[0].at, null);
  });
});
