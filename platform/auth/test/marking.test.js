// The teacher's marking on notepads, and ✓ or ✗ on written exit tickets (build step 5, part 3c): J's answers of 26 and 27 Dec
// 2026, one test or more for each (platform/DECISIONS.md, "Part 3c"). The pages' own code against the real rules and the real
// requests, on the made-up school, by the real clock. 8X2 has students 1 to 6 and two teachers.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { packInk, readInk } from "../public/ink.js";
import * as firebase from "firebase/database";
import { gapSchool } from "./gap_school.js";
import { did, EXPECTED } from "./gap_fixture.js";
import { liveDb, bucket } from "./harness.js";
import { peopleOf, pagesOf, closeBrowsers, until, rest } from "./live_people.js";
import { joinLive } from "../public/live.js";
import { feedback, handedIn, merge, standing, FULL, LONGEST, WRITING } from "../public/marking.js";
import { studentsOf, alertsOf, answeredOf } from "../public/liveClass.js";
import { saveMissed } from "../src/marking.js";
import { clearLive } from "../src/live.js";
import { makeFiles } from "../src/files.js";
import { dayOf } from "../src/london.js";

let s, t, p, pages, n = 0, L, files;
const DAY = 864e5, open = [], ADA = 1, BEN = 2, CAL = 3;
const real = Date.now.bind(Date);
before(async () => {
  s = await gapSchool();
  t = s.t; files = makeFiles(() => bucket);
  Object.defineProperty(s.clock, "now", { get: () => real() }); // the live database has a clock of its own, so these go by the real one
  await t.admin.query("update schools set due_checks_from = now() - interval '1 day'");
  await t.admin.query("delete from lesson_visits");
  const staff = async (name, role, ...classes) => {
    const row = (await t.admin.query("insert into staff (school_id, name, role) values ('testa', $1, $2) returning *", [name, role])).rows[0];
    for (const c of classes) await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c, row.id]);
    return row;
  };
  const is = peopleOf(t);
  p = {
    ada: await is.student("acode001xx"), ben: await is.student("acode002xx"), cal: await is.student("acode003xx"),
    mo: await is.staff(await staff("Mo Marker", "teacher", s.c8)), co: await is.staff(await staff("Co Marker", "teacher", s.c8)),
    other: await is.staff(await staff("Otto Other", "teacher", s.c7)), leader: await is.staff(await staff("Lee Leader", "leader")), head: await is.staff(await staff("Hana Head", "admin")),
  };
  pages = pagesOf({ p, open, joinLive, firebase });
  await s.ok("admin", "/live/settings/change", { values: { leaderWalk: true } });
  const lessons = Array.from({ length: 40 }, (_, i) => `MA-Y8-U9-L${i + 1}`);
  for (const l of lessons) await s.lesson(l);
  await s.bank("MA-Y8-U9", lessons);
  for (let i = 1; i <= 6; i++) await s.levels(i, 2, 2);
});
afterEach(async () => { for (const l of open.splice(0)) await l.leave(); await liveDb.ref().set(null); await t.admin.query("delete from live_passes"); });
after(async () => { await closeBrowsers(); if (s) await s.t.stop(); });
const lesson = () => (L = `MA-Y8-U9-L${++n}`); // each test has its own

const value = async (path) => (await liveDb.ref(path || undefined).get()).val();
const rows = (n = ADA) => s.rows("select m.*, s.name from notepad_marking m left join staff s on s.id = m.by_staff_id where student_id = $1 and lesson_id = $2 order by place, m.created_at", [s.id(n), L]);
const marks = async (n = ADA) => Object.fromEntries((await s.rows("select question, verdict from marks where student_id = $1 and lesson_id = $2", [s.id(n), L])).map((m) => [m.question, m.verdict]));
const written = { ...did({ ...EXPECTED, exitA: ".." }), exA0: { sub: 9 }, exA1: { sub: 9 } }; // everything done, and both exit ticket questions written for the teacher to mark
const doing = (more) => ({ vis: "visible", focus: true, idle: 0, sec: "Practice", r: "", w: "", np: {}, help: null, ...more });
const pad = (locked) => ({ s: [{ p: [[1, 2]], ...(locked ? { lk: 1 } : {}) }], w: [] });
const stroke = (x) => ({ p: [[x, x], [x + 5, x + 5]] }), word = (words) => ({ x: 40, y: 60, s: words, c: "#C62828" });

// a teacher marking a notepad on their page. told: everything the page was given, the newest last
async function mark(l, more = {}) {
  const told = [], pen = l.mark({ cls: s.c8, student: "satest001", notepad: "exA0", label: "Exit ticket A1", ...more }, (x) => told.push(x));
  await until(() => told.length && !told.at(-1).failed, "what's been marked before");
  return { ...pen, told, now: () => told.at(-1) };
}
const teacher = (who = "mo", more = {}) => pages(who, { lesson: L, classes: [s.c8], ...more });
const student = async (who = "ada", more = {}) => { await s.open(Number(p[who].id.slice(-1)), L); return pages(who, { lesson: L, doing: doing(), ...more }); };
const settled = () => until(async () => (await value("unsaved")) === null, "everything saved"); // the list is empty again
const said = (l, place = "exA0") => l.said.filter(([w, d]) => w === "marking" && d.place === place).map(([, d]) => d);

test("the student sees marking within about a second, with today's messages; it's saved within seconds, and Finished answers their request for help", async () => {
  lesson();
  const d = doing({ help: { q: "Exit ticket A1", at: real(), k: "exA0" } }), ada = await student("ada", { doing: d }), mo = await teacher("mo");
  const alerts = () => alertsOf(studentsOf(mo.opened().classes[0], mo.last("class", s.c8)?.value, mo.now()), mo.opened().classes, { answered: answeredOf(mo.last("class", s.c8)?.value) }).filter((a) => a.kind === "help");
  await until(() => alerts().length, "the request for help");
  const pen = await mark(mo);
  assert.deepEqual([pen.now().mine, pen.now().verdict, pen.now().others, pen.now().counts], [{ s: [], w: [] }, null, [], null]);
  const t0 = real();
  assert.equal(pen.write({ s: [stroke(1)], w: [word("Check the sign")] }), true);
  const first = await until(() => said(ada)[0], "the marking on the student's page");
  assert.ok(real() - t0 < 1000, "within a second");
  assert.deepEqual([first.label, first.fb.s, first.fb.w, first.fb.final], ["Exit ticket A1", [stroke(1)], [word("Check the sign")], 0], "a teacher is writing on it now");
  await until(() => pen.now().status === "live" && pen.now().say === "Live on their screen", "the teacher's page says so");
  await settled();
  assert.deepEqual((await rows()).map((r) => [r.place, r.name, JSON.parse(r.ink), r.finished, r.verdict, r.label, r.class_id]), [["exA0", "Mo Marker", { s: [stroke(1)], w: [word("Check the sign")] }, false, null, "Exit ticket A1", s.c8]]);
  assert.equal(alerts().length, 1);
  pen.finish();
  await until(() => said(ada).at(-1).fb.final === 1, "the student is told it's finished");
  await until(() => !alerts().length && ada.count("seen") === 1, "and their request has been answered");
  await until(() => pen.now().status === "finished" && pen.now().say === "Finished", "Finished");
  await until(async () => (await rows())[0].finished, "saved as finished");
  // nothing about it is asked of the server but to save it: the marking itself went to the live database
  assert.ok(mo.asked.filter(([path]) => path === "/api/marking/save").every(([, body]) => !JSON.stringify(body).includes("Check")));
});

test("two teachers on one notepad at once: both are kept, each rubs out only their own, and the student sees them together", async () => {
  lesson();
  const ada = await student(), mo = await teacher("mo"), co = await teacher("co"), a = await mark(mo), b = await mark(co);
  a.write({ s: [], w: [word("Check the sign")] });
  b.write({ s: [stroke(2)], w: [] });
  await until(() => a.now().others[0]?.s.length && b.now().others[0]?.w.length, "each sees the other's");
  assert.deepEqual([a.now().mine, a.now().others.map((o) => [o.name, o.s])], [{ s: [], w: [word("Check the sign")] }, [["Co Marker", [stroke(2)]]]]);
  assert.deepEqual([b.now().mine, b.now().others.map((o) => [o.name, o.w])], [{ s: [stroke(2)], w: [] }, [["Mo Marker", [word("Check the sign")]]]]);
  const both = () => { const fb = said(ada).at(-1)?.fb; return fb && fb.s.length === 1 && fb.w.length === 1; };
  await until(both, "the student has both");
  b.write({ s: [], w: [] }); // the co-teacher rubs out everything they can
  await until(() => said(ada).at(-1).fb.s.length === 0, "theirs has gone");
  assert.deepEqual(said(ada).at(-1).fb.w, [word("Check the sign")], "and only theirs");
  await settled();
  assert.deepEqual((await rows()).map((r) => [r.name, JSON.parse(r.ink)]).sort(), [["Co Marker", { s: [], w: [] }], ["Mo Marker", { s: [], w: [word("Check the sign")] }]]);
  // opened again later: each still has their own to add to
  a.close(); b.close();
  await liveDb.ref(`schools/testa/${dayOf(real())}/live`).set(null);
  const again = await mark(mo);
  assert.deepEqual([again.now().mine.w, again.now().others.map((o) => o.name)], [[word("Check the sign")], ["Co Marker"]]);
});

test("J's case: handed in at 10:50 and gone; ✗ pressed at 11:00 is in the records straight away, and waiting for them in the lesson and their book", async () => {
  lesson();
  const ada = await student();
  await s.handIn(ADA, L, written, { raw: true });
  assert.deepEqual(await s.list(ADA, L), {}, "nothing wrong so far");
  await ada.leave();
  const mo = await teacher(), pen = await mark(mo);
  pen.write({ s: [], w: [word("Look at the sign")] });
  await pen.verdict("wrong", { anyway: true });
  await until(async () => (await marks()).exA0 === 0, "the mark");
  await settled();
  assert.deepEqual(await s.list(ADA, L), { [`${L}#1`]: "exit-wrong" });
  const topic = await s.strength(ADA, `${L}#1`), e = topic && (await s.ok("teacher", "/strengths/student", { student: s.id(ADA), evidence: true })).evidence.find((x) => x.ref === `E:${L}:exA0` || /marked by the teacher/.test(x.detail || ""));
  assert.match(e.detail, /marked by the teacher: not yet/);
  // she opens the lesson again: the marking is in the reply, and drawn as today's page draws it
  const r = await s.open(ADA, L), back = await pages("ada", { lesson: L, broken: true, doing: doing() }); // nothing comes from the live database
  back.fromLoad(r);
  const { fb, label } = said(back)[0];
  assert.deepEqual([label, fb.final, fb.w[0], fb.w[1].s, fb.w[1].k, fb.w[1].c], ["Exit ticket A1", 1, word("Look at the sign"), "✗ Not yet", 1, "#C62828"]);
  back.fromLoad(r);
  assert.equal(said(back).length, 1, "told once");
  // and in their book
  const page = (await s.ok(ADA, "/book/marking", { lesson: L })).pages[0];
  assert.deepEqual([page.place, page.label, standing(page.marking).v, page.names], ["exA0", "Exit ticket A1", "wrong", undefined]);
  assert.equal((await s.ok("teacher", "/book/marking", { student: s.id(ADA), lesson: L })).pages[0].names[p.mo.id], "Mo Marker", "staff see who marked it");
  const unit = await s.ok(ADA, "/book/unit", { unit: "MA-Y8-U9" });
  assert.deepEqual(unit.chapters.filter((c) => c.marked).map((c) => c.lesson), [L]);
});

test("✗ by mistake, then ✓: the topic comes off Mind the Gap, unless there's another reason for it", async () => {
  lesson();
  await s.open(ADA, L); await s.open(BEN, L);
  await s.handIn(ADA, L, written, { raw: true });
  await s.handIn(BEN, L, { ...written, ...did({ yellow1: "133" }) }, { raw: true }); // Ben has another reason: Yellow
  const before = await s.list(BEN, L);
  assert.ok(before[`${L}#1`], "his other reason is about the same topic");
  const mo = await teacher(), a = await mark(mo), b = await mark(mo, { student: "satest002" });
  for (const pen of [a, b]) await pen.verdict("wrong", { anyway: true });
  await until(async () => (await s.list(ADA, L))[`${L}#1`] === "exit-wrong", "on Ada's list");
  await until(async () => /exit-wrong/.test((await s.list(BEN, L))[`${L}#1`]), "and Ben's");
  for (const pen of [a, b]) await pen.verdict("right");
  await until(async () => (await marks()).exA0 === 1 && (await marks(BEN)).exA0 === 1, "✓ for both");
  assert.deepEqual(await s.list(ADA, L), {});
  assert.deepEqual(await s.list(BEN, L), before, "Ben's other reason stays, and only that");
});

test("J's case: a topic that was Secure is Secure again once a ✗ pressed by mistake is changed or rubbed out, as if it had never been pressed", async () => {
  lesson();
  const topic = `${L}#1`, record = async (n) => { const r = await s.strength(n, topic); return { status: r.status, label: r.label, score: r.score, flagged: r.flaggedAt, history: r.history.map((h) => h.status) }; };
  for (const n of [ADA, BEN, CAL]) { await s.open(n, L); await s.handIn(n, L, written, { raw: true }); }
  const secure = await record(ADA);
  assert.deepEqual([secure.status, secure.history], ["secure", ["secure"]]);
  const mo = await teacher(), pens = {};
  for (const n of [ADA, BEN, CAL]) { pens[n] = await mark(mo, { student: s.id(n) }); await pens[n].verdict("wrong", { anyway: true }); }
  await until(async () => (await marks(ADA)).exA0 === 0 && (await marks(BEN)).exA0 === 0 && (await marks(CAL)).exA0 === 0, "✗ for all three");
  for (const n of [ADA, BEN, CAL]) assert.equal((await record(n)).status, "needs", "the ✗ counts while it stands");
  // Cal puts it right in Mind the Gap before the teacher notices
  assert.equal((await s.five(CAL, topic)).cleared, true);
  assert.equal((await record(CAL)).status, "improving");
  // Ada has been judged by their teacher in between: that still counts
  await s.ok("teacher", "/strengths/judge", { student: s.id(ADA), topic, value: "secure" });
  await s.ok("teacher", "/strengths/judge", { student: s.id(ADA), topic, value: null });

  await pens[ADA].verdict("right"); await pens[BEN].verdict(null); await pens[CAL].verdict("right");
  await until(async () => (await marks(ADA)).exA0 === 1 && !("exA0" in (await marks(BEN))) && (await marks(CAL)).exA0 === 1, "✓, rubbed out, ✓");
  for (const n of [ADA, BEN]) assert.deepEqual(await record(n), secure, "as if it had never been pressed");
  const cal = await record(CAL);
  assert.deepEqual([cal.status, cal.label, cal.flagged, cal.history], ["secure", "Secure (Expected)", null, ["secure"]], "and Cal keeps the level they cleared it at");
  // staff can still see both marks in what it rests on
  const e = (await s.ok("teacher", "/strengths/student", { student: s.id(ADA), evidence: true })).evidence.filter((x) => x.topic === topic && /^Exit ticket A/.test(x.detail)).map((x) => x.detail);
  assert.deepEqual(e, ["Exit ticket A: marked by the teacher: not yet", "Exit ticket A: marked by the teacher: pass"]);
  // a second ✗, meant this time, counts as any other
  await pens[ADA].verdict("wrong");
  await until(async () => (await marks(ADA)).exA0 === 0, "✗ again");
  assert.equal((await record(ADA)).status, "needs");
  assert.deepEqual(await s.list(ADA, L), { [topic]: "exit-wrong" });
});

test("J's case: a topic that was Improving, made Secure by a ✓ pressed by mistake, is Improving again once it's rubbed out or changed", async () => {
  lesson();
  const topic = `${L}#1`, record = async (n) => { const r = await s.strength(n, topic); return { status: r.status, label: r.label, score: r.score, flagged: r.flaggedAt, history: r.history }; };
  for (const n of [ADA, BEN]) {
    await s.open(n, L);
    await s.handIn(n, L, { ...written, ...did({ green1: "333", yellow1: "333", "practice green": "33311", "practice yellow": "33311" }) }, { raw: true });
    assert.equal((await record(n)).status, "needs");
    await s.save(n, L, written, { raw: true }); // all put right since: Improving
  }
  // ten days ago, so that a teacher's mark now confirms it
  await t.admin.query(`update mastery set flagged_at = flagged_at - interval '10 days', state = jsonb_set(jsonb_set(state, '{flag}', to_jsonb((state ->> 'flag')::bigint - 864000000)), '{act}',
    (select jsonb_object_agg(k, jsonb_set(v, '{0}', to_jsonb((v ->> 0)::bigint - 864000000))) from jsonb_each(state -> 'act') a (k, v))) where objective = $1`, [topic]);
  const improving = { [ADA]: await record(ADA), [BEN]: await record(BEN) }, lists = { [ADA]: await s.list(ADA, L), [BEN]: await s.list(BEN, L) };
  assert.equal(improving[ADA].status, "improving");
  const mo = await teacher(), a = await mark(mo), b = await mark(mo, { student: "satest002" });
  for (const pen of [a, b]) await pen.verdict("right", { anyway: true });
  await until(async () => (await marks(ADA)).exA0 === 1 && (await marks(BEN)).exA0 === 1, "✓ for both");
  assert.deepEqual([(await record(ADA)).status, (await record(BEN)).status], ["secure", "secure"], "it counts while it stands");
  await a.verdict(null); await b.verdict("wrong");
  await until(async () => !("exA0" in (await marks(ADA))) && (await marks(BEN)).exA0 === 0, "rubbed out, and changed to ✗");
  assert.deepEqual(await record(ADA), improving[ADA], "as if it had never been pressed");
  assert.deepEqual(await s.list(ADA, L), lists[ADA]);
  assert.notEqual((await record(BEN)).status, "secure");
  await b.verdict(null);
  await until(async () => !("exA0" in (await marks(BEN))), "and rubbed out");
  assert.deepEqual([await record(BEN), await s.list(BEN, L)], [improving[BEN], lists[BEN]], "nothing is left of either");
});

test("a ✓ pressed by mistake over a ✗ the co-teacher meant: the topic is back on Mind the Gap, as far on as they'd got", async () => {
  lesson();
  await s.open(ADA, L);
  await s.handIn(ADA, L, written, { raw: true });
  const topic = `${L}#1`, mo = await teacher("mo"), co = await teacher("co"), a = await mark(mo), b = await mark(co);
  await a.verdict("wrong", { anyway: true });
  await until(async () => (await marks()).exA0 === 0, "✗");
  for (let i = 0; i < 3; i++) await s.answer(ADA, topic);
  const before = await s.row(ADA, topic);
  assert.deepEqual([before.run, before.answered], [3, 3]);
  await b.verdict("right", { anyway: true });
  await until(async () => (await marks()).exA0 === 1, "✓, pressed last");
  assert.deepEqual(await s.list(ADA, L), {}, "off the list");
  await b.verdict(null);
  await until(async () => (await marks()).exA0 === 0, "the ✗ counts again");
  assert.deepEqual(await s.row(ADA, topic), before, "3 in a row, and on since when it first went on");
});

test("a lesson that was only complete because of a ✓ or ✗ isn't any more once that's rubbed out; one that would be without it stays complete", async () => {
  lesson();
  await s.ok("admin", "/completion/settings/change", { values: { donePassMark: 60 } });
  const status = async (n) => { const x = (await s.ok("admin", "/completion/student", { student: s.id(n), lessons: [L] })).lessons[L]; return [x.status, x.completedAt]; };
  try {
    // 17 of 29 right is 58%. With a ✓ it's 18 of 30: 60%
    const weak = { ...written, ...did({ yellow1: "333", yellow2: "333", green1: "333", green2: "333" }) };
    for (const n of [ADA, BEN]) { await s.open(n, L); await s.handIn(n, L, n === ADA ? weak : written, { raw: true }); }
    assert.equal((await status(ADA))[0], "incomplete");
    const ben = await status(BEN);
    assert.equal(ben[0], "complete");
    const mo = await teacher(), a = await mark(mo), b = await mark(mo, { student: "satest002" });
    for (const pen of [a, b]) await pen.verdict("right", { anyway: true });
    await until(async () => (await marks(ADA)).exA0 === 1 && (await marks(BEN)).exA0 === 1, "✓ for both");
    assert.equal((await status(ADA))[0], "complete", "it counts while it stands");
    for (const pen of [a, b]) await pen.verdict(null);
    await until(async () => !("exA0" in (await marks(ADA))) && !("exA0" in (await marks(BEN))), "rubbed out");
    assert.deepEqual([await status(ADA), await status(BEN)], [["incomplete", null], ben]);
    // complete with a mark that's meant, it stays complete when the pass mark goes up, and when another mark goes on and off
    await a.verdict("right", { anyway: true });
    await until(async () => (await marks(ADA)).exA0 === 1, "✓ again");
    const now = await status(ADA);
    assert.equal(now[0], "complete");
    await s.ok("admin", "/completion/settings/change", { values: { donePassMark: 90 } });
    const second = await mark(mo, { notepad: "exA1", label: "Exit ticket A2" });
    await second.verdict("wrong", { anyway: true });
    await until(async () => (await marks(ADA)).exA1 === 0, "✗ on the other one");
    await second.verdict(null);
    await until(async () => !("exA1" in (await marks(ADA))), "and rubbed out");
    assert.deepEqual(await status(ADA), now, "complete stays complete");
  } finally { await s.ok("admin", "/completion/settings/change", { values: { donePassMark: null } }); }
});

test("J's case, on another topic of the same lesson: only the ✗ that's taken back goes. The one that stands still counts", async () => {
  lesson();
  await s.open(ADA, L);
  await s.handIn(ADA, L, written, { raw: true });
  const mo = await teacher(), one = await mark(mo), two = await mark(mo, { notepad: "exA1", label: "Exit ticket A2" });
  await one.verdict("wrong", { anyway: true }); await two.verdict("wrong", { anyway: true });
  await until(async () => (await marks()).exA0 === 0 && (await marks()).exA1 === 0, "both ✗");
  await one.verdict("right");
  await until(async () => (await marks()).exA0 === 1, "✓ on the first");
  assert.deepEqual([(await s.strength(ADA, `${L}#1`)).status, (await s.strength(ADA, `${L}#2`)).status], ["secure", "needs"]);
  assert.deepEqual(await s.list(ADA, L), { [`${L}#2`]: "exit-wrong" });
});

test("a ✓ or ✗ rubbed out again: it doesn't count any more, and the co-teacher's earlier one counts again", async () => {
  lesson();
  await s.open(ADA, L);
  await s.handIn(ADA, L, written, { raw: true });
  const mo = await teacher("mo"), co = await teacher("co"), a = await mark(mo), b = await mark(co);
  await a.verdict("right", { anyway: true });
  await until(async () => (await marks()).exA0 === 1, "✓");
  await rest(5);
  await b.verdict("wrong", { anyway: true });
  await until(async () => (await marks()).exA0 === 0, "the co-teacher's ✗, pressed last");
  await until(() => a.now().counts?.v === "wrong" && a.now().counts.name === "Co Marker" && a.now().verdict === "right", "and both screens show it");
  assert.deepEqual(await s.list(ADA, L), { [`${L}#1`]: "exit-wrong" });
  await b.verdict(null);
  await until(async () => (await marks()).exA0 === 1, "the ✓ counts again");
  assert.deepEqual(await s.list(ADA, L), {});
  await a.verdict(null);
  await until(async () => !("exA0" in (await marks())), "waiting to be marked again");
  const e = (await s.ok("teacher", "/strengths/student", { student: s.id(ADA), evidence: true })).evidence.filter((x) => x.topic === `${L}#1` && x.outOf === 0);
  assert.ok(e.some((x) => x.detail === "Teacher's mark taken away"), "and the strengths record says so");
  await a.verdict(null);
  await rest(150);
  assert.equal(mo.unsent().length, 0, "nothing to rub out: nothing sent");
});

test("three people mark one question, and their marks arrive out of order: whenever one is rubbed out, the one pressed last before it counts", async () => {
  lesson();
  await s.open(ADA, L);
  const now = real(), press = async (who, v, ago) => {
    const where = `satest001/${dayOf(now)}/${s.c8}/${L}/exA0/${p[who].id}`;
    await liveDb.ref().update({ [`unsaved/testa/${where}`]: now, [`schools/testa/${dayOf(now)}/live/${s.c8}/${L}/marking/satest001/exA0/${p[who].id}`]: { mark: { v, at: now - ago } } });
    assert.equal(await saveMissed({ db: t.db, live: t.live, files, now: () => now + 60_000 }), 1);
    return (await marks()).exA0;
  };
  assert.equal(await press("mo", "wrong", 10_000), 0, "pressed third");
  assert.equal(await press("co", "right", 20_000), 0, "pressed second, and arrives later: it doesn't count");
  assert.equal(await press("head", "wrong", 30_000), 0, "pressed first, and arrives last");
  assert.equal(await press("mo", "none", 5000), 1, "the third is rubbed out: the second counts");
  assert.equal(await press("co", "none", 4000), 0, "then the first");
  assert.equal(await press("head", "none", 3000), undefined, "then none");
});

test("before it's handed in: the page asks first. If the answer is yes it counts, for that question only", async () => {
  lesson();
  const ada = await student(), mo = await teacher();
  await s.save(ADA, L, { exA0: { v: "" } }, { raw: true });
  ada.notepad("exA0", () => pad(false), "Exit ticket A1");
  const pen = await mark(mo);
  await until(async () => value(`schools/testa/${dayOf(real())}/live/${s.c8}/${L}/students/satest001/notepad/exA0`), "their notepad");
  const name = mo.opened().classes[0].students.find((x) => x.id === "satest001").name;
  await assert.rejects(pen.verdict("wrong"), (e) => e.why === "not-handed-in" && e.say === `${name} hasn't handed this in. Mark it anyway?`);
  await rest(200);
  assert.deepEqual([await marks(), await rows()], [{}, []], "nothing yet");
  await pen.verdict("wrong", { anyway: true });
  await until(async () => (await marks()).exA0 === 0, "yes: it counts");
  assert.deepEqual(await s.list(ADA, L), { [`${L}#1`]: "exit-wrong" }, "and nothing else about the lesson is looked at: no unfinished work, no L.O.2");
  assert.equal((await s.rows("select checked_at from lesson_checks where student_id = $1 and lesson_id = $2", [s.id(ADA), L]))[0].checked_at, null, "it waits for the hand-in or the due date");
  await pen.verdict("right"); // changing it doesn't ask again
  await until(async () => (await marks()).exA0 === 1, "✓");
  assert.deepEqual(await s.list(ADA, L), {});
  // and once it's handed in it doesn't ask at all
  ada.notepad("exA1", () => pad(true), "Exit ticket A2");
  const second = await mark(mo, { notepad: "exA1", label: "Exit ticket A2" });
  await until(async () => value(`schools/testa/${dayOf(real())}/live/${s.c8}/${L}/students/satest001/notepad/exA1`), "their second one");
  await rest(100);
  await second.verdict("right");
  await until(async () => (await marks()).exA1 === 1, "marked");
});

test("marking while the teacher's page is offline: it goes when it's back, the page asks before closing, and the ✓ or ✗ pressed last counts", async () => {
  lesson();
  await student();
  const heard = {}, was = [globalThis.addEventListener, globalThis.removeEventListener];
  globalThis.addEventListener = (what, fn) => { heard[what] = fn; }; globalThis.removeEventListener = () => {};
  try {
    const mo = await teacher("mo", { leaving: async () => {} }), co = await teacher("co"), a = await mark(mo), b = await mark(co);
    const asks = () => { let asked = false; heard.beforeunload({ preventDefault() { asked = true; } }); return asked; };
    assert.equal(asks(), false, "nothing waiting");
    firebase.goOffline(mo.b.db);
    await until(() => mo.last("connected") === false, "offline");
    a.write({ s: [stroke(1)], w: [] });
    await a.verdict("wrong", { anyway: true });
    assert.deepEqual([a.now().status, a.now().say, a.now().mine.s, a.now().verdict], ["waiting", "Couldn't reach the live server. Trying again…", [stroke(1)], "wrong"]);
    assert.deepEqual(mo.unsent(), [{ cls: s.c8, student: "satest001", notepad: "exA0" }]);
    assert.equal(asks(), true, "it would be lost");
    await rest(20);
    await b.verdict("right", { anyway: true }); // pressed after the ✗, and arrives before it
    await until(async () => (await marks()).exA0 === 1, "the co-teacher's ✓");
    a.close(); // it still goes, with the notepad closed
    firebase.goOnline(mo.b.db);
    await until(() => !mo.unsent().length, "sent");
    assert.equal(asks(), false);
    await until(async () => (await rows()).length === 2 && (await value("unsaved")) === null, "saved");
    assert.deepEqual((await rows()).map((r) => [r.name, r.verdict]).sort(), [["Co Marker", 1], ["Mo Marker", 0]]);
    assert.equal((await marks()).exA0, 1, "the one pressed last");
  } finally { for (const l of open.splice(0)) await l.leave(); [globalThis.addEventListener, globalThis.removeEventListener] = was; }
});

test("J's case: PostgreSQL is out of reach at 11:58pm. Midnight clears everything else, and the marking is saved as soon as it's back", async () => {
  lesson();
  const now = real(), today = dayOf(now), next = now + DAY, job = (db) => saveMissed({ db, live: t.live, files, now: () => next });
  await student();
  const mo = await teacher("mo", { more: {} }), pen = await mark(mo);
  await t.admin.query("alter table notepad_marking rename to away"); // the server can't save marking for now
  try {
    pen.write({ s: [stroke(3)], w: [word("See me")] });
    await pen.verdict("wrong", { anyway: true });
    await until(() => mo.asked.some(([path]) => path === "/api/marking/save"), "asked to save it");
    await rest(300);
    assert.equal((await t.live.unsaved()).length, 1, "it's still on the list");
    for (const l of open.splice(0)) await l.leave();
    const down = { forMarking: async () => { throw Object.assign(new Error("connect ECONNREFUSED"), { code: "ECONNREFUSED" }); } };
    await assert.rejects(job(down), /Some marking isn't saved yet, for: testa/, "reported");
    assert.deepEqual(await clearLive({ live: t.live, now: () => next }), [{ day: today, school: "testa" }]);
    assert.equal(await value("schools"), null, "everything live has gone");
    assert.ok(await value(`kept/testa/satest001/${today}/${s.c8}/${L}/exA0/${p.mo.id}`), "but for this");
    await assert.rejects(job(down), /isn't saved yet/);
    assert.ok(await value("kept"), "however long it takes");
  } finally { await t.admin.query("alter table away rename to notepad_marking"); }
  assert.equal(await job(t.db), 1);
  assert.deepEqual([await value("kept"), await value("unsaved")], [null, null], "nothing is left behind");
  assert.deepEqual((await rows()).map((r) => [r.name, JSON.parse(r.ink), r.verdict]), [["Mo Marker", { s: [stroke(3)], w: [word("See me")] }, 0]]);
  assert.equal((await marks()).exA0, 0, "and the ✗ counts");
  assert.equal(await job(t.db), 0);
});

test("the once-a-minute check saves what a teacher's page didn't, leaves what has just been written, and one problem doesn't stop the rest", async () => {
  lesson();
  await s.open(ADA, L); await s.open(BEN, L);
  const today = dayOf(real()), put = async (student, { day = today, cls = s.c8, ago = 60_000, school = "testa", staff = p.mo.id, place = "exA0", data = { s: [], w: [] }, ink = true } = {}) => {
    const at = real() - ago;
    await liveDb.ref().update({ [`unsaved/${school}/${student}/${day}/${cls}/${L}/${place}/${staff}`]: at, [`schools/${school}/${day}/live/${cls}/${L}/marking/${student}/${place}/${staff}`]: ink ? { ink: { id: "aaaa11", at, data: typeof data === "string" ? data : packInk(data), final: true } } : null });
  };
  const run = (db = t.db) => saveMissed({ db, live: t.live, files });
  await put("satest001"); await put("satest002", { ago: 0 });
  assert.equal(await run(), 1);
  assert.deepEqual([(await rows(ADA)).length, (await rows(BEN)).length, (await t.live.unsaved()).length], [1, 0, 1], "the page saves its own newest");
  await put("satest002", { ago: 30_000 });
  // things that can never be saved come off the list, and nothing is stored
  await put("satest099"); // no such student: deleted since
  await put("satest007"); // not in that class
  await put("sbtest001"); // in another school
  await put("satest003", { data: "not marking" });
  await put("satest003", { ink: false, place: "exA1" }); // its marking has gone
  // and one that fails is reported, without stopping the others
  const some = { forMarking: (school, student, fn) => (student === "satest001" ? Promise.reject(new Error("something odd")) : t.db.forMarking(school, student, fn)) };
  await put("satest001", { ago: 20_000 });
  await assert.rejects(run(some), /for: testa/);
  assert.deepEqual([(await rows(BEN)).length, (await t.live.unsaved()).map((x) => x.student)], [1, ["satest001"]]);
  assert.equal((await s.rows("select count(*)::int as n from notepad_marking where lesson_id = $1", [L]))[0].n, 2);
  assert.equal(await run(), 1);
  // an older copy never replaces a newer one, and saving twice changes nothing
  const before = await rows();
  await put("satest001", { ago: 40_000, data: { s: [{ p: [1, 2] }], w: [] } });
  await run();
  assert.deepEqual(await rows(), before);
});

test("written on again while it was being saved: it stays on the list for the next time", async () => {
  lesson();
  await s.open(ADA, L);
  const x = { school: "testa", student: "satest001", day: dayOf(real()), cls: s.c8, lesson: L, place: "exA0", staff: p.mo.id }, list = `unsaved/testa/satest001/${x.day}/${s.c8}/${L}/exA0/${p.mo.id}`;
  await liveDb.ref(list).set(200);
  await t.live.markingSaved({ ...x, at: 100 });
  assert.equal(await value(list), 200);
  await t.live.markingSaved({ ...x, at: 200 });
  assert.equal(await value(list), null);
});

test("a \"Live blocked\" student: marking arrives with their next save, once", async () => {
  lesson();
  const ada = await student("ada", { broken: true }), mo = await teacher(), pen = await mark(mo);
  await until(async () => (await s.rows("select 1 from lesson_visits where student_id = 'satest001' and lesson_id = $1 and cant_connect_at is not null", [L])).length, "their page says it can't connect");
  pen.write({ s: [stroke(4)], w: [] });
  await pen.verdict("wrong", { anyway: true });
  await until(async () => (await marks()).exA0 === 0, "saved");
  await settled();
  assert.equal(said(ada).length, 0);
  const save = async () => { const r = await s.ok(ADA, "/lesson/save", { lesson: L, state: JSON.stringify(written), whiteboard: "", version: "v1", seen: {}, base: s.saves[`1 ${L}`] || 0, marked: ada.marked() }); s.saves[`1 ${L}`] = r.no; ada.fromSave(r); return r; };
  await save();
  assert.deepEqual([said(ada).length, said(ada)[0].fb.s, said(ada)[0].fb.w[0].s], [1, [stroke(4)], "✗ Not yet"]);
  assert.deepEqual((await save()).live.marking, {}, "not sent again");
  await rest(5);
  await pen.verdict("right");
  await until(async () => (await marks()).exA0 === 1, "changed");
  await save();
  assert.equal(said(ada).at(-1).fb.w[0].s, "✓ Correct");
  // a student who can connect isn't sent it twice
  await student("ben");
  assert.equal((await s.save(BEN, L, written, { raw: true })).live, undefined);
});

test("a lot of marking on one page: all of it is kept up to today's size, for each person; after that nothing is dropped without saying so", async () => {
  lesson();
  await student();
  const mo = await teacher(), co = await teacher("co"), a = await mark(mo), b = await mark(co), empty = JSON.stringify({ s: [], w: [word("")] }).length;
  const many = { s: Array.from({ length: 900 }, (_, i) => stroke(i)), w: [] };
  assert.equal(a.write(many), true, "900 strokes: today's server would keep 300");
  const most = { s: [], w: [word("x".repeat(LONGEST - empty))] };
  assert.equal(b.write(most), true, "the co-teacher has as much room again");
  await settled();
  await until(async () => (await rows()).length === 2, "both saved");
  const kept = Object.fromEntries((await rows()).map((r) => [r.name, JSON.parse(r.ink)]));
  assert.deepEqual([kept["Mo Marker"].s.length, kept["Co Marker"].w[0].s.length], [900, LONGEST - empty]);
  assert.equal(b.write({ s: [], w: [word("x".repeat(LONGEST - empty + 1))] }), false);
  assert.deepEqual([b.now().status, b.now().say, b.now().mine], ["full", FULL, most], "it says so, and what's there stays as it was");
  assert.equal(FULL, "This page can't hold any more marking. Rub something out to add more.");
  assert.equal(b.write({ s: [stroke(1)], w: [] }), true, "with something rubbed out there's room");
});

test("a leader can look but not mark, and nobody outside the class can save, read or see marking", async () => {
  lesson();
  const ada = await student(), mo = await teacher(), pen = await mark(mo);
  await pen.verdict("wrong", { anyway: true });
  await until(async () => (await marks()).exA0 === 0, "marked");
  const about = { cls: s.c8, lesson: L, student: "satest001" };
  // before their name is up, a leader and an admin who doesn't teach it see nothing
  assert.deepEqual((await p.leader.api("/marking/saved", about)).json.error, "not-viewing");
  const lee = await teacher("leader");
  await until(() => mo.last("class", s.c8)?.value.viewing?.[p.leader.id], "the leader is shown as viewing");
  const look = await mark(lee);
  assert.deepEqual([look.now().counts.v, look.now().counts.name], ["wrong", "Mo Marker"], "they see the marking");
  assert.throws(() => look.write({ s: [stroke(1)], w: [] }), (e) => e.why === "view-only");
  assert.throws(() => look.finish(), (e) => e.why === "view-only");
  await assert.rejects(look.verdict("right", { anyway: true }), (e) => e.why === "view-only");
  assert.deepEqual([(await p.leader.api("/marking/save", about)).status, (await p.leader.api("/marking/save", about)).json.error], [403, "view-only"]);
  assert.equal(lee.unsent().length, 0);
  for (const who of ["other", "ada", "ben"]) for (const path of ["/marking/save", "/marking/saved"]) assert.equal((await p[who].api(path, about)).status, 403, `${who} ${path}`);
  for (const who of ["bAdmin", "parent"]) for (const path of ["/marking/save", "/marking/saved"]) assert.equal((await s.post(who, path, about)).status, 403, `${who} ${path}`);
  assert.equal((await s.post("bAdmin", "/book/marking", { student: "satest001", lesson: L })).status, 403);
  assert.equal((await p.other.api("/book/marking", { student: "satest001", lesson: L })).status, 403);
  assert.equal((await p.ben.api("/book/marking", { student: "satest001", lesson: L })).json.pages?.length ?? 0, 0, "a student's own only, whoever they ask for");
  assert.equal((await p.mo.api("/marking/saved", { ...about, student: "satest007" })).json.error, "not-your-student");
  // the school admin has the controls in a class they don't teach, once they're shown as viewing it
  const hana = await teacher("head"), hers = await mark(hana);
  await rest(5);
  await hers.verdict("right", { anyway: true });
  await until(async () => (await marks()).exA0 === 1, "the admin's ✓");
  await until(() => said(ada).at(-1).fb.w[0].s === "✓ Correct", "on the student's page");
});

test("deleting a student, or a school, takes the marking on their work out of everywhere in the live database", async () => {
  lesson();
  await student(); await student("ben");
  const mo = await teacher(), a = await mark(mo), b = await mark(mo, { student: "satest002" });
  for (const pen of [a, b]) pen.write({ s: [stroke(1)], w: [] });
  await until(async () => (await rows(BEN)).length && (await rows()).length, "saved");
  await settled();
  const kept = (id) => `kept/testa/${id}/2026-01-05/${s.c8}/${L}/exA0/${p.mo.id}`, list = (id) => kept(id).replace("kept", "unsaved");
  for (const id of ["satest001", "satest002"]) await liveDb.ref().update({ [kept(id)]: { ink: { id: "aaaa11", at: 1, data: "A", final: true } }, [list(id)]: 1 });
  for (const l of open.splice(0)) await l.leave();
  await t.live.deleteStudentLive("testa", "satest001");
  assert.deepEqual([await value("kept/testa/satest001"), await value("unsaved/testa/satest001"), await value(`schools/testa/${dayOf(real())}/live/${s.c8}/${L}/marking/satest001`)], [null, null, null]);
  assert.ok(await value(kept("satest002")) && await value(`schools/testa/${dayOf(real())}/live/${s.c8}/${L}/marking/satest002`), "nobody else's");
  await t.live.deleteSchoolLive("testa");
  assert.deepEqual([await value("kept"), await value("unsaved"), await value("schools")], [null, null, null]);
});

test("what the student's page is given: 'writing' only while a teacher is, the latest ✓ or ✗ once, and a handed-in exit ticket known by its lock", () => {
  const at = 1_800_000_000_000, ink = (ago, final = false, data = { s: [1], w: [] }) => ({ ink: { at: at - ago, data: JSON.stringify(data), final } });
  assert.equal(feedback({}, at), null);
  assert.deepEqual([feedback({ a: ink(1000) }, at).final, feedback({ a: ink(1000) }, at).ends], [0, at - 1000 + WRITING]);
  assert.equal(feedback({ a: ink(WRITING) }, at).final, 1, "today's 25 seconds");
  assert.equal(feedback({ a: ink(1000, true) }, at).final, 1, "Finished");
  assert.equal(feedback({ a: ink(1000, true), b: ink(2000) }, at).final, 0, "the other teacher is still writing");
  const two = { a: { mark: { v: "right", at: 5 } }, b: { mark: { v: "wrong", at: 6 } }, c: { mark: { v: "none", at: 7 } } };
  assert.deepEqual([standing(two), feedback(two, at).w.map((w) => w.s)], [{ v: "wrong", at: 6, by: "b" }, ["✗ Not yet"]]);
  assert.deepEqual(merge({ a: ink(50) }, { a: ink(100), b: ink(1) }).a, ink(50), "the newer copy of each");
  assert.deepEqual(merge({ a: { mark: { v: "right", at: 1 } } }, { a: { mark: { v: "none", at: 2 } } }), { a: { mark: { v: "none", at: 2 } } });
  assert.deepEqual([null, {}, pad(false), pad(true), { s: [], cr: 1 }].map(handedIn), [false, false, false, true, true]);
});
