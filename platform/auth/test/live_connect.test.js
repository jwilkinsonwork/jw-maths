// Opened and Closed in the permanent record, pages that can't reach the live database, and checking a school's connection.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { start, liveDb } from "./harness.js";
import { peopleOf } from "./live_people.js";
import { dayOf } from "../src/london.js";

let t, p, c8, c7, school;
before(async () => {
  t = await start();
  const { a } = t.data, is = peopleOf(t);
  c8 = a.classes.c8.id; c7 = a.classes.c7.id; school = `schools/testa/${dayOf(Date.now())}`;
  p = { ada: await is.student("acode001xx"), bram: await is.student("acode002xx"), gia: await is.student("acode007xx"), kai: await is.student("bcode001xx"),
    teacher: await is.staff(a.teacher), leader: await is.staff(a.leader), admin: await is.staff(a.admin) };
  await t.admin.query("delete from sign_ins");
});
after(async () => t && t.stop());

const rows = async (id) => (await t.admin.query("select what, lesson_id, class_id, minutes, school_id from sign_ins where student_id = $1 and what <> 'Signed in' order by at", [id])).rows;
const value = async (path) => (await liveDb.ref(path).get()).val();
const lesson = "MA-Y8-U1-L1", page = "test-page-0001";

test("opening and closing a lesson is recorded in PostgreSQL (sign_ins), with the class and the minutes, and only once each", async () => {
  await p.ada.open();
  await p.ada.open({ page: "test-page-0002" });
  assert.deepEqual(await rows("satest001"), [{ what: "Opened lesson", lesson_id: "MA-Y8-U1-L1", class_id: c8, minutes: null, school_id: "testa" }]);
  await t.admin.query("update lesson_visits set started_at = started_at - interval '34 minutes 40 seconds' where student_id = 'satest001'");
  assert.deepEqual((await p.ada.api("/live/close", { lesson, page })).json, { ok: true, closed: true, minutes: 35 });
  assert.deepEqual((await p.ada.api("/live/close", { lesson, page })).json, { ok: true, closed: false }, "the same page saying so twice");
  assert.deepEqual((await rows("satest001")).map((r) => [r.what, r.minutes]), [["Opened lesson", null], ["Closed lesson", 35]]);
  assert.deepEqual((await p.bram.api("/live/close", { lesson, page })).json, { ok: true, closed: false }, "never opened");
  assert.deepEqual(await rows("satest002"), []);
  assert.equal((await p.teacher.api("/live/close", { lesson, page })).json.error, "students-only");
});

test("a student who isn't in a class: the lesson is still recorded as opened and closed, without live", async () => {
  await t.admin.query("update enrolments set until_at = now() where student_id = 'satest007'");
  assert.deepEqual((await p.gia.open()).json, { ok: true, live: null, why: "no-class" });
  assert.equal((await p.gia.api("/live/cant-connect", { lesson })).json.noted, true);
  assert.equal((await p.gia.api("/live/close", { lesson, page })).json.closed, true);
  assert.deepEqual((await rows("satest007")).map((r) => [r.what, r.class_id]), [["Opened lesson", null], ["Closed lesson", null]]);
  await t.admin.query("update enrolments set until_at = null where student_id = 'satest007'");
});

test("a page that can't reach the live database says so once: its teachers see which student, and it's cleared when the page opens again", async () => {
  assert.equal((await p.bram.api("/live/cant-connect", { lesson })).json.error, "not-open", "only about a lesson that's open");
  await p.bram.open();
  await p.teacher.open();
  const say = () => p.bram.api("/live/cant-connect", { lesson, student: "satest001", cls: c7 });
  assert.deepEqual((await say()).json, { ok: true, noted: true });
  const at = await value(`${school}/live/${c8}/MA-Y8-U1-L1/blocked`);
  assert.deepEqual(Object.keys(at), ["satest002"], "them, whoever the request names");
  await say();
  assert.deepEqual(await value(`${school}/live/${c8}/MA-Y8-U1-L1/blocked`), at, "a second call changes nothing");
  assert.equal(await p.teacher.read(`${school}/live/${c8}/MA-Y8-U1-L1/blocked`), true);
  // the teacher's own page is on the same network, so it may not connect either: one request gets the list
  const list = await p.teacher.api("/live/cant-connect", { lesson, classes: [c8] });
  assert.deepEqual(list.json.students.map((s) => [s.id, s.cls, s.lesson]), [["satest002", c8, "MA-Y8-U1-L1"]]);
  assert.equal((await p.teacher.api("/live/cant-connect", { lesson, classes: [c7] })).json.error, "not-your-class");
  await p.bram.open();
  assert.equal(await value(`${school}/live/${c8}/MA-Y8-U1-L1/blocked`), null);
  assert.deepEqual((await p.teacher.api("/live/cant-connect", { lesson })).json.students, []);
});

test("checking a school's connection: the school admin only, and the last result is kept", async () => {
  for (const who of ["teacher", "leader", "ada"]) assert.equal((await p[who].api("/live/connection", {})).status, 403, who);
  await t.admin.query("delete from connection_checks");
  const first = await p.admin.api("/live/connection", {});
  assert.ok(first.json.database.startsWith("http"));
  assert.equal(first.json.last, null, "never checked");
  await p.admin.api("/live/connection", { worked: false });
  const r = await p.admin.api("/live/connection", { worked: true });
  assert.deepEqual([r.json.last.worked, r.json.last.by], [true, "Test Admin A"]);
  assert.equal((await t.admin.query("select count(*)::int as n from connection_checks where school_id = 'testa'")).rows[0].n, 2);
  assert.equal((await p.admin.api("/live/connection", { worked: "yes" })).json.error, "result");
});
