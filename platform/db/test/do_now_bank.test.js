// The published Do Now bank, read into the database, and what the database itself won't allow about a class's Do Now (build
// step 4, part 6).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setupDb, inSchool, rejects, count, A, B } from "./helpers.js";
import { publishedBank, readBank, saveBank } from "../scripts/do_now_bank.js";

let db;
before(async () => { db = await setupDb(); });
after(async () => db && db.teardown());

const bank = JSON.parse(JSON.stringify(publishedBank())); // as the database keeps it (JSON has no -0)
const picture = async () => (await db.company.query("select md5(string_agg(q::text, '|' order by q.lesson_id, q.question)) as h from (select lesson_id, question, lesson_title, label, versions from do_now_questions) q")).rows[0].h;

test("every published question goes in; loading again changes nothing; one that's gone comes out; a bad bank changes nothing", async () => {
  await saveBank(db.company, bank);
  assert.ok(bank.length > 3000, `${bank.length} questions`);
  const saved = (await db.company.query("select lesson_id, question, lesson_title, label, versions from do_now_questions")).rows;
  const by = (l) => new Map(l.map((q) => [`${q.lesson_id}|${q.question}`, q]));
  assert.deepEqual(by(saved), by(bank));
  const was = await picture();
  await saveBank(db.company, bank);
  assert.equal(await picture(), was);
  await saveBank(db.company, bank.slice(10));
  assert.equal(await count(db.company, "select count(*) as n from do_now_questions"), bank.length - 10);
  const left = await picture();
  await assert.rejects(saveBank(db.company, [...bank.slice(1), { ...bank[0], versions: [] }]));
  assert.equal(await picture(), left);
});

test("a bank that can't be right is refused before anything is loaded", () => {
  const v = [{ q: "1 + 1", a: "2", p: [{ t: "num", v: 2 }] }], lesson = (i, l = "U1-L1") => ({ [l]: { t: "Title", u: "Unit", i } });
  assert.equal(readBank(lesson({ "a0-green-1": { l: "L.O.1 green Q2", v } }, "Y7-U6-L1"))[0].lesson_id, "MA-Y7-U6-L1", "a Year 7 lesson goes in under its own id");
  for (const bad of [{}, lesson({ "a0-green-1": { l: "x", v } }, "Lesson 1"), lesson({ mystery: { l: "x", v } }), lesson({ "a0-green-1": { l: "", v } }), lesson({ "a0-green-1": { l: "x", v: [] } }), lesson({ "a0-green-1": { l: "x", v: [{ q: "1 + 1", a: "2", p: [] }] } })]) assert.throws(() => readBank(bad));
});

test("a school's requests can read the questions and never change them", async () => {
  await inSchool(db.app, A, async () => {
    assert.ok(await count(db.app, "select count(*) as n from do_now_questions") > 0);
    await rejects(db.app.query("update do_now_questions set label = 'x'"), "42501");
  });
  await inSchool(db.app, A, () => rejects(db.app.query("delete from do_now_questions"), "42501"));
});

test("one Do Now for each class and lesson, one place in the cycle for each question, and only the kinds and statuses there are", async () => {
  const cls = db.data.a.classes.c7.id, UNIQUE = "23505", CHECK = "23514";
  const set = (o = {}) => db.app.query("insert into do_now_sets (school_id, class_id, lesson_id, mode, questions) values ('testa', $1, $2, $3, '[null, null, null, null]')", [cls, o.lesson || "MA-Y8-U5-L1", o.mode || "mix"]);
  const row = (status) => db.app.query("insert into do_now_cycle (school_id, class_id, question, status) values ('testa', $1, 'MA-Y8-U5-L1|a0-green-1', $2)", [cls, status]);
  await inSchool(db.app, A, async () => { await set(); await rejects(set(), UNIQUE, /do_now_sets_one/); });
  await inSchool(db.app, A, () => rejects(set({ mode: "mixed" }), CHECK, /do_now_sets_mode/));
  await inSchool(db.app, A, () => rejects(set({ lesson: "ma-y8-u5-l1" }), CHECK, /do_now_sets_lesson/));
  await inSchool(db.app, A, async () => { await row("Resting"); await rejects(row("Done"), UNIQUE, /do_now_cycle_one/); });
  await inSchool(db.app, A, () => rejects(row("secured"), CHECK, /do_now_cycle_status/));
  await inSchool(db.app, B, async () => assert.equal(await count(db.app, "select count(*) as n from do_now_sets where class_id = $1", [cls]), 0));
});
