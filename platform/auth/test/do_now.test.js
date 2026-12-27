// Do Now for each class through the real requests, as J agreed it (platform/DECISIONS.md, "How part 6 works"): who can make,
// see and switch one, that it stays the same once it's made, and what the answers do to the strengths record and Mind the Gap.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { gapSchool } from "./gap_school.js";
import { did, topicsOf, EXPECTED } from "./gap_fixture.js";
import { readBank, saveBank } from "../../db/scripts/do_now_bank.js";
import { newRecord, addEvidence } from "../src/strengths.js";

let s;
const L = (n) => `MA-Y8-U9-L${n}`, DAY = 864e5, ME = 1;
const KEYS = ["a0-green-0", "a0-yellow-0", "a0-red-0", "a1-green-0", "tp-gold-4", "exA0"];
const bankOf = (words = "") => Object.fromEntries(Array.from({ length: 40 }, (_, i) => [L(i + 1), { t: `Lesson ${i + 1}`, u: "Unit 9", i: Object.fromEntries(KEYS.map((k) => [k, {
  l: `Question ${k}`, v: [0, 1].map((v) => ({ q: `${L(i + 1)} ${k} v${v}${words}`, a: "7", p: [{ t: "num", v: 7, label: "" }] })),
}])) }]));
const publish = (words) => saveBank(s.t.admin, readBank(bankOf(words)));
before(async () => {
  s = await gapSchool();
  for (let i = 1; i <= 40; i++) await s.lesson(L(i));
  await s.bank("MA-Y8-U9", Array.from({ length: 40 }, (_, i) => L(i + 1)));
  await publish();
  await s.t.admin.query("delete from do_now_sets");
  await s.t.admin.query("delete from do_now_cycle");
  await s.t.admin.query("delete from settings where key in ('dnMode', 'dnThr')");
  await s.t.admin.query("delete from tags");
  await s.t.admin.query("delete from handins");
  for (let n = 1; n <= 10; n++) await s.levels(n, 2, 2);
});
after(async () => s && s.t.stop());

// work whose Do Now was brought back from earlier lessons: donow("3...", "MA-Y8-U9-L1|a0-red-0") got that one wrong
const donow = (marks, ...srcs) => ({ ...did({ ...EXPECTED, donow: marks }), ...(srcs.length && { dnSet: { qs: [0, 1, 2, 3].map((i) => (srcs[i] ? { src: srcs[i] } : null)) } }) });
const doLesson = (n, lesson, work, how = "handIn") => s[how](n, lesson, work.dnSet ? { ...work, dnSet: { lesson, ...work.dnSet } } : work, { raw: true });
// what the Do Nows have put in the record about a topic: [[marks, out of], ...]
const fromDoNow = async (n, topic) => (await s.ok("admin", "/strengths/student", { student: s.id(n), evidence: true })).evidence.filter((e) => e.topic === topic && e.source === "donow").map((e) => [e.right, e.outOf]);
const on = (iso) => s.at(`${iso}T10:00:00Z`);

// ---------- the strengths record ----------

test("1. Ava: 8 out of 9 in classwork is Secure; one Do Now wrong 4 weeks later makes it Developing, at half a lesson's weight", () => {
  const run = (source) => {
    const S = newRecord();
    addEvidence(S, { t: 1, source: "lesson", right: 8, out: 9, ref: "H:a" });
    assert.equal(S.st, "secure");
    return addEvidence(S, { t: 1 + 28 * DAY, source, right: 0, out: 1, ref: "D:b" }).st;
  };
  assert.deepEqual([run("donow"), run("lesson")], ["developing", "needs"]);
});

test("1. A Do Now never confirms an Improving topic, however many they get right", () => {
  const S = newRecord();
  addEvidence(S, { t: 1, source: "lesson", right: 0, out: 4, ref: "H:a" });
  addEvidence(S, { t: 1 + 90 * DAY, source: "lesson", right: 9, out: 9, ref: "H:b" });
  for (let i = 0; i < 6; i++) addEvidence(S, { t: 1 + (91 + 7 * i) * DAY, source: "donow", right: 1, out: 1, ref: `D:${i}` });
  assert.equal(S.st, "improving");
  assert.equal(addEvidence(S, { t: 1 + 140 * DAY, source: "test", right: 2, out: 2, ref: "T:1" }).st, "secure");
});

test("1. It counts only on a topic with other evidence, and right after more tries is half", async () => {
  on("2027-01-12");
  await doLesson(1, L(2), donow("1...", `${L(1)}|a0-green-0`));
  assert.deepEqual([await s.strength(1, `${L(1)}#1`), await fromDoNow(1, `${L(1)}#1`)], [undefined, []], "nothing else to go on: no status, and nothing in the history");
  await s.handIn(2, L(1), EXPECTED);
  on("2027-01-19");
  await doLesson(2, L(2), donow("12..", `${L(1)}|a0-green-0`, `${L(1)}|a1-green-0`));
  assert.deepEqual([await fromDoNow(2, `${L(1)}#1`), await fromDoNow(2, `${L(1)}#2`)], [[[1, 1]], [[0.5, 1]]]);
  // more tries on the same question is the same evidence, further on
  await doLesson(2, L(2), donow("12..", `${L(1)}|a0-green-0`, `${L(1)}|a1-green-0`));
  assert.equal((await fromDoNow(2, `${L(1)}#1`)).length, 1);
});

// ---------- which wrong answers count ----------

// a student with these levels has done lesson 1 perfectly, then gets this question from it wrong in lesson 2's Do Now
async function wrongOn(question, level, gapLevel, topic = `${L(1)}#1`) {
  on("2027-01-12");
  for (const t of ["gap", "mastery", "mastery_evidence", "lesson_checks", "lesson_progress"]) await s.t.admin.query(`delete from ${t} where student_id = $1`, [s.id(3)]);
  for (const k of Object.keys(s.saves)) if (k.startsWith("3 ")) delete s.saves[k];
  await s.levels(3, level, gapLevel);
  await s.handIn(3, L(1), EXPECTED);
  on("2027-01-19");
  await doLesson(3, L(2), donow("3...", `${L(1)}|${question}`));
  return [(await fromDoNow(3, topic)).length ? "lowers" : "-", (await s.list(3, L(1)))[topic] ? "sends" : "-"];
}
test("2. Sam: Emerging in both, wrong on a Red question: their record doesn't drop and they aren't sent", async () => {
  assert.deepEqual(await wrongOn("a0-red-0", 1, 1), ["-", "-"]);
  assert.deepEqual(await wrongOn("a0-green-0", 1, 1), ["lowers", "sends"]);
});
test("2. Strengths go by the lesson level, Mind the Gap by the Mind the Gap level", async () => {
  assert.deepEqual(await wrongOn("a0-red-0", 3, 1), ["lowers", "-"]);
  assert.deepEqual(await wrongOn("a0-red-0", 1, 3), ["-", "sends"]);
  assert.deepEqual(await wrongOn("a0-yellow-0", 2, 2), ["lowers", "sends"], "at their level");
});
test("2. Not set: their Mind the Gap level decides both", async () => {
  assert.deepEqual(await wrongOn("a0-yellow-0", 0, 2), ["lowers", "sends"]);
  assert.deepEqual(await wrongOn("a0-red-0", 0, 2), ["-", "-"]);
});
test("2. An exit ticket question has no colour, so it always counts", async () => {
  assert.deepEqual(await wrongOn("exA0", 1, 1), ["lowers", "sends"]);
});
test("3. A practice question sends them too, for the L.O. its own lesson gives it, at its bronze, silver or gold level", async () => {
  assert.deepEqual(await wrongOn("tp-gold-4", 3, 3, `${L(1)}#2`), ["lowers", "sends"]);
  assert.deepEqual(await wrongOn("tp-gold-4", 2, 2, `${L(1)}#2`), ["-", "-"]);
});
test("2. The lesson's own four always count, whatever the student's level", async () => {
  await s.lesson(L(3), { topics: topicsOf({ donow: [[`${L(1)}#1`, null], null, null, null] }) });
  on("2027-01-12");
  await s.levels(4, 1, 1);
  await s.handIn(4, L(1), EXPECTED);
  on("2027-01-19");
  await s.handIn(4, L(3), { ...EXPECTED, donow: "3111" });
  assert.deepEqual([await fromDoNow(4, `${L(1)}#1`), (await s.list(4, L(1)))[`${L(1)}#1`]], [[[0, 1]], `donow:${L(3)}`]);
  assert.equal((await s.row(4, `${L(1)}#1`)).level, 1, "starts no higher than their Mind the Gap level");
});
test("2. A right answer always counts, even above their level", async () => {
  await s.levels(5, 1, 1);
  on("2027-01-12");
  await s.handIn(5, L(1), EXPECTED);
  on("2027-01-19");
  await doLesson(5, L(2), donow("1...", `${L(1)}|a0-red-0`));
  assert.deepEqual(await fromDoNow(5, `${L(1)}#1`), [[1, 1]]);
});

test("An unfinished Do Now never sends anyone; a part-filled question isn't answered; a wrong one does", async () => {
  await s.levels(6, 2, 2);
  on("2027-01-12");
  await s.handIn(6, L(1), EXPECTED);
  on("2027-01-19");
  const half = donow("....", `${L(1)}|a0-green-0`, `${L(1)}|a1-green-0`);
  half.dn1 = { parts: 2, tries: 1, ok: false, log: [{ v: ["8", ""], ok: false }] };
  await doLesson(6, L(4), half);
  assert.deepEqual(await s.list(6, L(1)), {});
  await doLesson(6, L(4), donow("3...", `${L(1)}|a0-green-0`));
  assert.deepEqual(await s.list(6, L(1)), { [`${L(1)}#1`]: `donow:${L(4)}` });
});

test("Mind the Gap off: held with its level, and judged by the level they're switched on at", async () => {
  await s.levels(6, 3, 0);
  on("2027-01-20");
  await doLesson(6, L(6), donow("33..", `${L(5)}|a0-red-0`, `${L(5)}|a1-green-0`));
  assert.deepEqual(await s.list(6, L(5)), {});
  assert.deepEqual((await s.rows("select objective, in_list from gap where student_id = $1 and objective like $2 and held is not null order by objective", [s.id(6), `${L(5)}#%`])).map((r) => [r.objective, r.in_list]), [[`${L(5)}#1`, false], [`${L(5)}#2`, false]]);
  await s.ok("teacher", "/gap/level", { students: [s.id(6)], level: 1 });
  const flagged = (await s.ok("teacher", "/gap/flagged", { student: s.id(6) })).flagged.map((x) => x.topic).filter((x) => x.startsWith(`${L(5)}#`));
  assert.deepEqual(flagged, [`${L(5)}#2`], "the Red one is above the level they're on now");
});

test("The part 4 fault: after a switch, the new question in the same place has its own answer time", async () => {
  const T = `${L(7)}#1`;
  await s.levels(2, 2, 2);
  on("2027-01-21");
  await doLesson(2, L(8), donow("3...", `${L(7)}|a0-green-0`));
  assert.equal((await s.list(2, L(7)))[T], `donow:${L(8)}`);
  on("2027-01-22");
  await s.five(2, T);
  assert.equal((await s.row(2, T)).cleared, true);
  // the same answer, saved again, doesn't bring it back
  await doLesson(2, L(8), donow("3...", `${L(7)}|a0-green-0`), "save");
  assert.equal((await s.row(2, T)).cleared, true);
  // the teacher switches; a different question about the same topic, in the same place, and they get it wrong
  on("2027-01-25");
  await doLesson(2, L(8), donow("3...", `${L(7)}|a0-yellow-0`), "save");
  assert.equal((await s.row(2, T)).cleared, false, "a new wrong answer, after they'd cleared it, even if the switch and the answer arrive in one save");
  // switched away and back: answering the first one again is a new answer
  await s.five(2, T);
  on("2027-01-26");
  await doLesson(2, L(8), donow("....", `${L(7)}|a0-green-0`), "save");
  await doLesson(2, L(8), donow("3...", `${L(7)}|a0-green-0`), "save");
  assert.equal((await s.row(2, T)).cleared, false);
});

test("A question right first time ticks off that student's open tags on it, given up to then", async () => {
  on("2027-01-27");
  const tag = (n, lesson, question) => s.t.admin.query("insert into tags (school_id, student_id, lesson_id, question, misconception, status, at) values ('testa', $1, $2, $3, 'A mix-up', 'open', $4)", [s.id(n), lesson, question, new Date(s.clock.now)]);
  const open = async (n) => (await s.rows("select question from tags where student_id = $1 and status = 'open' order by question", [s.id(n)])).map((r) => r.question);
  await tag(1, L(10), "a0-green-0~2"); await tag(1, L(10), "a1-green-0"); await tag(1, L(10), "exA0"); await tag(2, L(10), "a0-green-0");
  on("2027-01-28");
  await doLesson(1, L(11), donow("12..", `${L(10)}|a0-green-0`, `${L(10)}|a1-green-0`), "save");
  assert.deepEqual([await open(1), await open(2)], [["a1-green-0", "exA0"], ["a0-green-0"]], "right first time only, theirs only, and with no hand-in needed");
  on("2027-01-29");
  await tag(1, L(10), "a0-green-0");
  await doLesson(1, L(11), donow("121.", `${L(10)}|a0-green-0`, `${L(10)}|a1-green-0`), "save");
  assert.ok((await open(1)).includes("a0-green-0"), "a tag given after that answer stays open");
  await s.t.admin.query("delete from tags");
});

// ---------- the class's Do Now ----------

// the whole class gets this question wrong, or right, in a lesson
async function classDid(lesson, r) {
  for (let n = 1; n <= 6; n++) await s.t.admin.query("insert into handins (school_id, student_id, class_id, lesson_id, stats, handed_in_at) values ('testa', $1, $2, $3, $4, $5)",
    [s.id(n), s.c8, lesson, JSON.stringify({ qs: [{ k: "a0-green-0", r }] }), new Date(s.clock.now + n)]);
}
const words = (r) => r.qs.map((q) => q && q.q);

test("the whole class opens the lesson at once: one Do Now, the same for everyone; the class's question comes back with new numbers", async () => {
  on("2027-02-01");
  await classDid(L(20), 3);
  await s.ok("teacher", "/do-now/settings/change", { cls: s.c8, values: { dnMode: "mistakes" } });
  on("2027-02-02");
  let now = s.clock.now;
  Object.defineProperty(s.clock, "now", { configurable: true, get: () => now++, set: (v) => { now = v; } }); // no two of them at the same moment
  // held up until every one of them has found there isn't one yet
  await s.t.admin.query("begin");
  await s.t.admin.query("lock table do_now_cycle in access exclusive mode");
  const asked = Promise.all([...[1, 2, 3, 4, 5, 6].map((n) => s.ok(n, "/do-now", { lesson: L(21) })), s.ok("teacher", "/do-now", { cls: s.c8, lesson: L(21) })]);
  await new Promise((done) => { setTimeout(done, 500); });
  await s.t.admin.query("commit");
  const got = await asked;
  Object.defineProperty(s.clock, "now", { configurable: true, writable: true, value: now });
  for (const g of got) assert.deepEqual(g, got[0]);
  const mine = got[0].qs.find((q) => q?.src === `${L(20)}|a0-green-0`);
  assert.deepEqual([mine.why, mine.tag, mine.q, mine.a, mine.parts.length], ["mistake", "OUR MISTAKES · Unit 9, Lesson 20: Lesson 20", `${L(20)} a0-green-0 v0`, "7", 1]);
  assert.deepEqual(await s.rows("select count(*)::int as n, max(times_shown) as shown from do_now_cycle where class_id = $1 and question = $2", [s.c8, mine.src]), [{ n: 1, shown: 1 }]);
  assert.equal((await s.rows("select 1 from do_now_sets where class_id = $1 and lesson_id = $2", [s.c8, L(21)])).length, 1);
});

test("5. Publishing changes nothing in a Do Now that's been made; the next one has the new words", async () => {
  const was = await s.ok(1, "/do-now", { lesson: L(21) });
  await publish(" (changed)");
  assert.deepEqual(await s.ok(2, "/do-now", { lesson: L(21) }), was);
  const next = await s.ok("teacher", "/do-now/change", { cls: s.c8, lesson: L(21), mode: "mistakes" });
  assert.ok(words(next).some((q) => q?.endsWith("(changed)")));
  await publish();
});

test("6. A leader looking doesn't make one; after that they see what the class sees. The class's teachers, the admin and its students do", async () => {
  const look = (name, lesson) => s.ok(name, "/do-now", { cls: s.c8, lesson });
  assert.deepEqual(await look("leader", L(22)), { ok: true, lesson: L(22), cls: s.about8X2, made: null, mode: null, def: "mistakes", qs: null });
  assert.equal((await s.rows("select 1 from do_now_sets where lesson_id = $1", [L(22)])).length, 0);
  const made = await s.ok(3, "/do-now", { lesson: L(22) });
  assert.deepEqual(await look("leader", L(22)), made);
  assert.ok((await look("admin", L(23))).made);
  assert.ok((await look("teacher", L(24))).made);
});

test("switching: teachers of the class and the admin; a page with the lesson open is told by its next save", async () => {
  const lesson = L(25), first = await s.ok(1, "/do-now", { lesson });
  assert.equal((await s.save(1, lesson, { donow: "1" })).doNow, first.made);
  assert.equal((await s.open(1, lesson)).doNow, first.made);
  s.clock.now += 5000;
  const now = await s.ok("teacher", "/do-now/change", { cls: s.c8, lesson, mode: "spaced" });
  assert.deepEqual([now.mode, now.def, now.qs, now.made > first.made], ["spaced", "mistakes", [null, null, null, null], true]);
  assert.equal((await s.save(1, lesson, { donow: "11" })).doNow, now.made);
  assert.equal((await s.ok("admin", "/do-now/change", { cls: s.c8, lesson, mode: null })).mode, "mistakes", "back to the class's usual");
  const { id } = (await s.rows("select id from do_now_sets where class_id = $1 and lesson_id = $2", [s.c8, lesson]))[0];
  assert.ok(id);
  for (const name of [1, "parent"]) await s.no(name, "/do-now/change", { cls: s.c8, lesson, mode: "mix" }, 403, "staff-only");
  await s.no("leader", "/do-now/change", { cls: s.c8, lesson, mode: "mix" }, 403, "not-your-class");
  await s.no("teacher", "/do-now/change", { cls: s.c8, lesson, mode: "mixed" }, 400, "mode");
});

test("who can see one: a student only their own class's, a parent nobody's, and nothing of another class or school", async () => {
  await s.no("parent", "/do-now", { lesson: L(21) }, 403, "not-allowed");
  assert.equal((await s.ok(7, "/do-now", { cls: s.c8, lesson: L(21) })).cls.name, "7Y1", "asking for another class changes nothing");
  for (const path of ["/do-now", "/do-now/change", "/do-now/class", "/do-now/retaught"]) {
    await s.no("teacher", path, { cls: s.c7, lesson: L(21) }, 403, "not-your-class");
    await s.no("bAdmin", path, { cls: s.c8, lesson: L(21) }, 403, "not-your-class");
    await s.no("admin", path, { cls: "x", lesson: L(21) }, 403, "not-your-class");
  }
  await s.no("teacher", "/do-now", { cls: s.c8, lesson: "MA-Y8-U9-L99" }, 404, "no-lesson");
  await s.no(1, "/do-now", { lesson: "../x" }, 400, "lesson");
  // school B's class has its own, with nothing of school A's in it
  const b = s.t.data.b.classes.c8.id;
  await s.ok("bAdmin", "/do-now/settings/change", { cls: b, values: { dnMode: "mistakes" } });
  assert.deepEqual((await s.ok("bAdmin", "/do-now", { cls: b, lesson: L(21) })).qs.filter((q) => q?.src === `${L(20)}|a0-green-0`), []);
});

test("a student in no class gets the lesson's own four, and nothing is made", async () => {
  await s.t.admin.query("update enrolments set until_at = now() where student_id = $1 and until_at is null", [s.id(10)]);
  assert.deepEqual(await s.ok(10, "/do-now", { lesson: L(26) }), { ok: true, lesson: L(26), cls: null, made: null, mode: "spaced", def: null, qs: [null, null, null, null] });
  assert.equal((await s.save(10, L(26), { donow: "1" })).doNow, null);
  assert.equal((await s.rows("select 1 from do_now_sets where lesson_id = $1", [L(26)])).length, 0);
});

test("the settings: the class's own teachers and the admin, with no permission needed, class by class; every change is recorded", async () => {
  const view = await s.ok("teacher", "/do-now/settings", { cls: s.c7 }).catch(() => null);
  assert.equal(view, null, "not their class");
  const v = await s.ok("teacher", "/do-now/settings/change", { cls: s.c8, values: { dnThr: 45, dnMode: "mix" } });
  assert.deepEqual(v.settings.map((x) => [x.key, x.value, x.from]), [["dnMode", "mix", "class"], ["dnThr", 45, "class"]]);
  assert.deepEqual([v.may, v.changes.filter((c) => c.key === "dnThr" && c.scope === "class").map((c) => [c.scope, c.new, !!c.by])], [{ school: false, class: true }, [["class", 45, true]]]);
  assert.deepEqual((await s.ok("leader", "/do-now/settings", { cls: s.c8 })).may, { school: false, class: false });
  await s.no("leader", "/do-now/settings/change", { cls: s.c8, values: { dnThr: 50 } }, 403, "not-your-class");
  await s.no(1, "/do-now/settings/change", { cls: s.c8, values: { dnThr: 50 } }, 403, "staff-only");
  await s.no("admin", "/do-now/settings/change", { values: { dnThr: 50 } }, 403, "class-only");
  for (const values of [{ dnThr: 4 }, { dnThr: 101 }, { dnThr: "30" }, { dnMode: "mixed" }]) await s.no("teacher", "/do-now/settings/change", { cls: s.c8, values }, 400, "value");
  await s.no("teacher", "/do-now/settings/change", { cls: s.c8, values: { gapF: 50 } }, 400, "setting");
  await s.ok("teacher", "/do-now/settings/change", { cls: s.c8, values: { dnThr: null, dnMode: "mistakes" } });
  assert.deepEqual((await s.ok("teacher", "/do-now/settings", { cls: s.c8 })).settings.map((x) => x.value), ["mistakes", 30]);
});

test("Reteach: still wrong after three Do Nows; ticked off, it leaves the list and comes back as a check a week later", async () => {
  await s.t.admin.query("delete from do_now_sets where class_id = $1", [s.c8]);
  await s.t.admin.query("delete from do_now_cycle where class_id = $1", [s.c8]);
  await s.t.admin.query("delete from handins");
  on("2027-03-01");
  await classDid(L(30), 3);
  const src = `${L(30)}|a0-green-0`;
  let day = Date.parse("2027-03-02T10:00:00Z");
  const lessonWith = async (lesson) => { // the class's Do Now, everyone wrong on that question if it's there
    s.clock.now = day; day += 2 * DAY;
    const dn = await s.ok("teacher", "/do-now", { cls: s.c8, lesson }), i = dn.qs.findIndex((q) => q?.src === src);
    if (i >= 0) for (let n = 1; n <= 6; n++) await doLesson(n, lesson, donow("....".split("").map((c, j) => (j === i ? "3" : c)).join(""), ...dn.qs.map((q) => q?.src)), "save");
    return i >= 0 ? dn.qs[i].q : null;
  };
  const shown = [];
  for (const l of [31, 32, 33, 34, 35, 36, 37, 38, 39]) shown.push(await lessonWith(L(l)));
  assert.deepEqual(shown.filter(Boolean), [`${L(30)} a0-green-0 v0`, `${L(30)} a0-green-0 v1`, `${L(30)} a0-green-0 v1`], "three times, new numbers while there are some, from the students' saved work alone");
  const view = await s.ok("leader", "/do-now/class", { cls: s.c8 });
  assert.deepEqual(view.reteach.map((q) => [q.question, q.lesson, q.title, q.label, q.pct, q.shown]), [[src, L(30), "Lesson 30", "Question a0-green-0", 100, 3]]);
  await s.no("leader", "/do-now/retaught", { cls: s.c8, question: src }, 403, "not-your-class");
  await s.no("teacher", "/do-now/retaught", { cls: s.c8, question: "MA-Y8-U9-L1|a0-red-0" }, 404, "no-question");
  assert.deepEqual([(await s.ok("teacher", "/do-now/retaught", { cls: s.c8, question: src })).reteach, (await s.ok("teacher", "/do-now/retaught", { cls: s.c8, question: src })).secured], [[], 1]);
  s.clock.now += 8 * DAY;
  assert.equal((await s.ok("teacher", "/do-now", { cls: s.c8, lesson: L(40) })).qs.find((q) => q?.src === src).why, "check");
});

test("a Do Now imported from today's platform is shown with the bank's words, and never leaves a gap", async () => {
  await s.t.admin.query("insert into do_now_sets (school_id, class_id, lesson_id, mode, questions, made_at) values ('testa', $1, $2, 'mistakes', $3, now())",
    [s.c8, L(12), JSON.stringify([{ src: `${L(1)}|a0-green-0`, why: "mistake", ver: 9, tag: "OUR MISTAKES", was: { st: "", shown: 0, last: 0, next: 0 } }, { src: `${L(1)}|gone`, why: "mistake", ver: 0, tag: "x" }, null, null])]);
  assert.deepEqual(words(await s.ok(1, "/do-now", { lesson: L(12) })), [`${L(1)} a0-green-0 v1`, null, null, null]);
});
