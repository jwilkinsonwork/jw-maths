// The unit tests' questions, read from the published pages into the database, and what the database itself won't allow
// about a test that's being taken (build step 4, part 5).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setupDb, inSchool, rejects, count, A } from "./helpers.js";
import { readBanks, saveBank } from "../scripts/test_banks.js";

let db;
before(async () => { db = await setupDb(); });
after(async () => db && db.teardown());

const [u5, u2] = ["u5", "u2"].map((u) => readBanks({ only: [u] })[0]);
const picture = async () => (await db.company.query("select md5(string_agg(q::text, '|' order by q.id)) as h from (select id, unit, place, lesson_id, needs, kind, level, lo, marks, skill, worded, cross_topic, stepped, calculator, content from test_questions) q")).rows[0].h;

test("every published question goes in, with its answers; loading again changes nothing; a question that's gone comes out", async () => {
  await saveBank(db.company, u5);
  await saveBank(db.company, u2);
  const saved = (await db.company.query("select id, place, kind, level, lo, marks, stepped, content from test_questions where unit = 'MA-Y8-U5' order by place")).rows;
  assert.deepEqual(saved, u5.questions.map(({ id, place, kind, level, lo, marks, stepped, content }) => ({ id, place, kind, level, lo, marks, stepped, content })));
  assert.equal(await count(db.company, "select count(*) as n from test_questions where unit = 'MA-Y8-U2' and stepped"), 0, "Unit 2 has none with steps (for the lessons chat)");
  const was = await picture();
  await saveBank(db.company, u5);
  assert.equal(await picture(), was);
  await saveBank(db.company, { ...u5, questions: u5.questions.slice(5) });
  assert.equal(await count(db.company, "select count(*) as n from test_questions where unit = 'MA-Y8-U5'"), u5.questions.length - 5);
  assert.equal(await count(db.company, "select count(*) as n from test_questions where unit = 'MA-Y8-U2'"), u2.questions.length, "other units aren't touched");
  await saveBank(db.company, u5);
  assert.equal(await picture(), was);
  await assert.rejects(saveBank(db.company, { ...u5, questions: [{ ...u5.questions[0], level: 4 }] }));
  assert.equal(await picture(), was, "a bad load changes nothing");
});

test("a school's requests can read the questions and never change them", async () => {
  await inSchool(db.app, A, async () => {
    assert.ok(await count(db.app, "select count(*) as n from test_questions") > 0);
    await rejects(db.app.query("update test_questions set marks = 9"), "42501");
  });
  await inSchool(db.app, A, () => rejects(db.app.query("delete from test_questions"), "42501"));
});

test("one open test in a unit and one running at a time; an open test has all it needs to be marked", async () => {
  const st = (await db.admin.query("select id from students where school_id = $1 order by id limit 1", [A])).rows[0].id, UNIQUE = "23505", CHECK = "23514";
  const add = (o) => {
    const r = { school_id: A, student_id: st, unit: "MA-Y8-U5", outcome: "running", page: "p", questions: "[]", answers: "[]", started_at: new Date(), saved_at: new Date(), ...o }, k = Object.keys(r);
    return db.app.query(`insert into unit_tests (${k.join(", ")}) values (${k.map((_, i) => `$${i + 1}`).join(", ")})`, Object.values(r));
  };
  for (const o of [{ page: null }, { questions: null }, { answers: null }, { started_at: null }, { saved_at: null }, { ended_at: new Date() }]) await inSchool(db.app, A, () => rejects(add(o), CHECK, /unit_tests_open_whole/));
  await inSchool(db.app, A, () => rejects(add({ outcome: "over" }), CHECK, /unit_tests_outcome_check/));
  await inSchool(db.app, A, async () => { await add({ outcome: "paused" }); await rejects(add({}), UNIQUE, /unit_tests_open/); });
  await inSchool(db.app, A, async () => { await add({}); await add({ unit: "MA-Y8-U6", outcome: "paused" }); await rejects(add({ unit: "MA-Y8-U7" }), UNIQUE, /unit_tests_running/); });
});
