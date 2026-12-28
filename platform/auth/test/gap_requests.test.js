// Mind the Gap, the strengths record and due dates through the real requests: who may do what, schools kept apart, no way
// to clear a topic without 5 right answers in a row, and nothing lost or counted twice when things go wrong or happen at once.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { gapSchool } from "./gap_school.js";
import { did, topicsOf, EMERGING, EXPECTED } from "./gap_fixture.js";

let s;
const L = (n) => `MA-Y8-U9-L${n}`;
before(async () => {
  s = await gapSchool();
  for (let i = 1; i <= 40; i++) await s.lesson(L(i));
  await s.bank("MA-Y8-U9", Array.from({ length: 40 }, (_, i) => L(i + 1)));
  for (let n = 1; n <= 10; n++) await s.levels(n, 2, 2);
});
after(async () => s && s.t.stop());
const WEAK = { ...EXPECTED, yellow1: "133" }; // sends L.O.1 for Yellow
const wrongTicket = { ...EXPECTED, exitA: "31" };
const rowOf = async (n, topic) => (await s.rows("select * from gap where student_id = $1 and objective = $2", [s.id(n), topic]))[0];

test("who may do what", async () => {
  await s.handIn(2, L(1), WEAK);
  const T = `${L(1)}#1`, st = s.id(2);
  // the student's own
  for (const name of ["teacher", "admin", "parent"]) {
    await s.no(name, "/gap/next", { topic: T }, 403, "students-only");
    await s.no(name, "/gap/answer", { topic: T, question: "20", answers: ["20"] }, 403, "students-only");
    await s.no(name, "/gap/remove", { topic: T }, 403, "students-only");
  }
  // a student asking for somebody else gets their own
  assert.deepEqual((await s.ok(1, "/gap/list", { student: st })).topics, []);
  assert.deepEqual((await s.ok(1, "/strengths/student", { student: st })).topics, []);
  assert.deepEqual((await s.ok("parent", "/due/student", { lessons: [L(1)] })).due, { [L(1)]: null });
  // students see why each topic is there, but no scores and no history, even if they ask
  const list = await s.ok(2, "/gap/list"), strengths = await s.ok(2, "/strengths/student", { evidence: true });
  const mine = list.topics[0], strength = strengths.topics[0];
  assert.deepEqual([Object.keys(list).sort(), Object.keys(strengths).sort()], [["level", "off", "ok", "subject", "subjects", "topics", "total"], ["ok", "subjects", "topics"]]);
  assert.deepEqual(Object.keys(mine).sort(), ["addedAt", "answered", "cleared", "lesson", "level", "preview", "reached", "right", "run", "title", "topic", "why"]);
  assert.deepEqual(mine.why, [{ why: "wrong-yellow", lesson: L(1), at: new Date(s.clock.now).toISOString() }]);
  assert.deepEqual(Object.keys(strength).sort(), ["clearedLevel", "flaggedAt", "label", "status", "subject", "title", "topic", "updatedAt"]);
  // staff views and changes: the class's teachers and the school admin; leaders can look
  for (const path of ["/gap/class", "/strengths/class"]) {
    for (const name of ["teacher", "leader", "admin"]) assert.equal((await s.ok(name, path, { cls: s.c8 })).students.length, 6);
    for (const name of [2, "parent"]) assert.equal((await s.post(name, path, { cls: s.c8 })).status, 403);
  }
  for (const [path, body] of [["/gap/level", { students: [st], level: 1 }], ["/gap/flagged", { student: st }], ["/gap/flagged/add", { student: st, topics: [T] }], ["/strengths/judge", { student: st, topic: T, value: "secure" }], ["/due/change", { cls: s.c8, lesson: L(1), due: null }]]) {
    for (const name of [2, "parent", "leader"]) assert.equal((await s.post(name, path, body)).status, 403, `${path} as ${name}`);
  }
  assert.deepEqual((await rowOf(2, T)).in_list, true, "none of that changed anything");
  // the settings: the admin for the school; a class's teachers only with the permission
  await s.no("teacher", "/gap/settings/change", { cls: s.c8, values: { gapF: 50 } }, 403, "not-allowed");
  await s.t.admin.query("insert into permissions (school_id, role, permission, allowed) values ('testa', 'teacher', 'set:gap', true)");
  assert.equal((await s.ok("teacher", "/gap/settings/change", { cls: s.c8, values: { gapF: 50 } })).settings.find((x) => x.key === "gapF").value, 50);
  await s.no("teacher", "/gap/settings/change", { values: { gapF: 50 } }, 403, "not-allowed");
  await s.ok("teacher", "/gap/settings/change", { cls: s.c8, values: { gapF: null } });
  for (const [values, error] of [[{ gapF: 5 }, "value"], [{ gapF: "70" }, "value"], [{ gapStays: 1 }, "value"], [{ doneGreen: 50 }, "setting"], [{ gapD: 70 }, "setting"], [{}, "values"]]) await s.no("admin", "/gap/settings/change", { values }, 400, error);
  await s.no("admin", "/completion/settings/change", { values: { gapF: 50 } }, 400, "setting");
  assert.deepEqual((await s.ok("teacher", "/gap/settings", { cls: s.c8 })).settings.map((x) => [x.key, x.value]), [["gapF", 70], ["gapStays", false]]);
});

test("a parent sees their child's list and statuses exactly as the child does, and changes nothing", async () => {
  // satest002's parent: a list with something on it, then switched off
  const same = async (path, body = {}) => {
    const child = await s.ok(2, path), parent = await s.ok("parent", path, body);
    assert.deepEqual(parent, child, path);
    return parent;
  };
  assert.equal((await same("/gap/list")).topics[0].why[0].why, "wrong-yellow");
  assert.equal((await same("/strengths/student")).topics.length > 0, true);
  // naming somebody else, or asking for the evidence, changes nothing
  await same("/gap/list", { student: s.id(1) });
  await same("/strengths/student", { student: s.id(1), evidence: true });
  // every request that changes something, or shows a class, is refused, and nothing has moved
  const T = `${L(1)}#1`, st = s.id(2), now = async () => JSON.stringify([await s.rows("select * from gap where student_id = $1 order by objective", [st]), await s.rows("select * from mastery where student_id = $1 order by objective", [st]), await s.rows("select * from students where id = $1", [st]), await s.rows("select * from student_levels where student_id = $1", [st])]);
  const was = await now();
  for (const [path, body] of [
    ["/gap/next", { topic: T }], ["/gap/next", {}], ["/gap/answer", { topic: T, question: "20", answers: ["20"] }], ["/gap/remove", { topic: T }], ["/gap/level", { students: [st], level: 0 }],
    ["/gap/flagged", { student: st }], ["/gap/flagged/add", { student: st, topics: [T] }], ["/gap/class", { cls: s.c8 }], ["/gap/settings", {}], ["/gap/settings/change", { values: { gapF: 50 } }],
    ["/strengths/judge", { student: st, topic: T, value: "secure" }], ["/strengths/class", { cls: s.c8 }], ["/due/change", { cls: s.c8, lesson: L(1), due: null }], ["/due/class", { cls: s.c8, lessons: [L(1)] }],
  ]) assert.equal((await s.post("parent", path, body)).status, 403, path);
  assert.equal(await now(), was);
  // switched off for the child: the parent sees nothing either
  await s.levels(2, 2, 0);
  assert.deepEqual(await same("/gap/list"), { ok: true, subject: "maths", subjects: [{ id: "maths", name: "Maths", level: 0, off: true, total: 0 }], level: 0, off: true, total: 0, topics: [] });
  await s.levels(2, 2, 2);
  // the school switches parent access off
  await s.t.admin.query("update settings set value = 'false' where school_id = 'testa' and scope = 'school' and key = 'parentOn'");
  try {
    for (const path of ["/gap/list", "/strengths/student"]) assert.ok([401, 403].includes((await s.post("parent", path)).status), path);
  } finally {
    await s.t.admin.query("update settings set value = 'true' where school_id = 'testa' and scope = 'school' and key = 'parentOn'");
  }
  assert.equal((await s.post("parent", "/gap/list")).status, 200);
});

test("two schools: one never sees or changes the other's", async () => {
  const T = `${L(1)}#1`, st = s.id(2), was = JSON.stringify([await rowOf(2, T), await s.rows("select * from mastery where student_id = $1 order by id", [st])]);
  for (const [path, body, error] of [
    ["/gap/list", { student: st }, "not-your-student"], ["/gap/class", { cls: s.c8 }, "not-your-class"], ["/gap/level", { students: [st], level: 0 }, "not-your-student"],
    ["/gap/flagged", { student: st }, "not-your-student"], ["/gap/flagged/add", { student: st, topics: [T] }, "not-your-student"], ["/gap/settings", { cls: s.c8 }, "not-your-class"],
    ["/gap/settings/change", { cls: s.c8, values: { gapF: 50 } }, "not-your-class"], ["/strengths/student", { student: st }, "not-your-student"], ["/strengths/class", { cls: s.c8 }, "not-your-class"],
    ["/strengths/judge", { student: st, topic: T, value: "secure" }, "not-your-student"], ["/due/student", { student: st, lessons: [L(1)] }, "not-your-student"],
    ["/due/class", { cls: s.c8, lessons: [L(1)] }, "not-your-class"], ["/due/change", { cls: s.c8, lesson: L(1), due: null }, "not-your-class"],
  ]) await s.no("bAdmin", path, body, 403, error);
  assert.equal(JSON.stringify([await rowOf(2, T), await s.rows("select * from mastery where student_id = $1 order by id", [st])]), was);
  // the same settings changed in one school don't reach the other
  await s.ok("bAdmin", "/gap/settings/change", { values: { gapF: 10, gapStays: true } });
  assert.deepEqual((await s.ok("admin", "/gap/settings")).settings.map((x) => x.value), [70, false]);
  for (const t of ["gap", "mastery", "mastery_evidence", "lesson_checks", "taught"]) assert.equal((await s.rows(`select count(*)::int as n from ${t} where school_id = 'testb' and created_at > now() - interval '1 hour' and ${t === "taught" ? "how = 'handed'" : "student_id not like 'sbtest%'"}`))[0].n, 0, t);
});

test("the page is never sent an answer, and what it says about right or wrong is ignored", async () => {
  const T = `${L(1)}#1`;
  const q = await s.ok(2, "/gap/next", { topic: T });
  assert.deepEqual(Object.keys(q).sort(), ["lesson", "level", "ok", "parts", "question", "recorded", "run", "svg", "text", "title", "topic"]);
  assert.deepEqual(q.parts.map((p) => Object.keys(p)), [["t", "l"]]);
  assert.equal((await s.ok(2, "/gap/next", { topic: T })).question, q.question, "the same one until it's answered: no hunting for an easy one");
  const wrong = await s.ok(2, "/gap/answer", { topic: T, question: q.question, answers: ["999"], ok: true, right: true, run: 5, level: 3, reached: 3, cleared: true });
  assert.deepEqual([wrong.right, wrong.run, wrong.reached, wrong.cleared], [false, 0, 0, false]);
  assert.deepEqual([wrong.answers.length, wrong.how], [1, "Add them."], "now they've answered, they see how it's done");
  // having seen the answer, they can't send it for the same question
  const again = await s.ok(2, "/gap/answer", { topic: T, question: q.question, answers: wrong.answers });
  assert.deepEqual([again.right, again.run], [false, 0], "the first answer stands");
  assert.equal((await rowOf(2, T)).state.n, 1);
  // nor answer one they weren't given, at this level or another
  for (const question of ["20", "21", "10", "30"].filter((x) => x !== q.question)) await s.no(2, "/gap/answer", { topic: T, question, answers: [question] }, 409, "another-question");
  const next = await s.ok(2, "/gap/next", { topic: T });
  await s.no(2, "/gap/answer", { topic: T, question: next.question, answers: [""] }, 400, "unanswered");
  await s.no(2, "/gap/answer", { topic: T, question: next.question, answers: [] }, 400, "unanswered");
  await s.no(2, "/gap/answer", { topic: T, question: next.question }, 400, "unanswered");
  await s.no(2, "/gap/answer", { topic: "nonsense", question: "20", answers: ["20"] }, 400, "topic");
  await s.no(2, "/gap/next", { topic: `${L(2)}#1` }, 404, "not-on-list");
  await s.no(2, "/gap/remove", { topic: T }, 409, "not-cleared");
  assert.deepEqual([(await rowOf(2, T)).state.n, (await rowOf(2, T)).reached], [1, 0], "none of that counted");
});

test("a lost reply: the same answer sent again, or five times at once, counts once", async () => {
  const T = `${L(1)}#1`;
  for (let i = 1; i <= 2; i++) await s.answer(2, T);
  const q = await s.ok(2, "/gap/next", { topic: T });
  const body = { topic: T, question: q.question, answers: [q.question] }; // question "23" is 20 + 3
  const all = await Promise.all(Array.from({ length: 5 }, () => s.ok(2, "/gap/answer", body)));
  assert.ok(all.every((r) => r.right && r.run === 3), JSON.stringify(all.map((r) => r.run)));
  assert.equal((await s.ok(2, "/gap/answer", body)).run, 3);
  assert.equal((await rowOf(2, T)).state.n, 4);
});

test("cleared: out of the total, still there until they remove it, then back only for something new", async () => {
  const T = `${L(1)}#1`, list = () => s.ok(2, "/gap/list");
  assert.equal((await list()).total, 1);
  await s.answer(2, T);
  const r = await s.answer(2, T);
  assert.deepEqual([r.cleared, r.up, r.status], [true, 2, "Secure (Expected)"], "it was never Needs work, so it stays Secure");
  let l = await list();
  assert.deepEqual([l.total, l.topics.map((x) => [x.topic, x.cleared])], [0, [[T, true]]]);
  // they can carry on, at the level above, and a wrong answer there takes nothing away
  assert.equal((await s.answer(2, T, false)).cleared, true);
  assert.deepEqual([(await s.ok("teacher", "/gap/class", { cls: s.c8 })).students.find((x) => x.id === s.id(2))].map((x) => [x.level, x.total, x.cleared, x.removed]), [[2, 0, 1, 0]]);
  await s.save(2, L(1), { ...WEAK, prob: "1" });
  assert.equal((await list()).total, 0, "the old answers don't bring it back");
  assert.deepEqual(await s.ok(2, "/gap/remove", { topic: T }), { ok: true, removed: true });
  assert.deepEqual(await s.ok(2, "/gap/remove", { topic: T }), { ok: true, removed: true }, "a second press");
  l = await list();
  assert.deepEqual([l.total, l.topics], [0, []]);
  await s.save(2, L(1), { ...WEAK, prob: "2" });
  assert.deepEqual((await list()).topics, []);
  // a week later a Do Now question on it goes wrong: back on, from the start
  await s.lesson(L(3), { topics: topicsOf({ donow: [[T, 1], null, null, null] }) });
  s.at("2027-01-22T10:00:00Z");
  await s.handIn(2, L(3), { ...EXPECTED, donow: "2111" });
  const back = await s.row(2, T);
  assert.deepEqual([back.why.map((w) => [w.why, w.lesson]), back.level, back.reached, back.cleared, back.run], [[[`donow:${L(3)}`, L(3)]], 2, 0, false, 0]);
});

test("two wrong at the starting guess drop an exit ticket's topic to Emerging, as today", async () => {
  await s.handIn(3, L(4), wrongTicket);
  const T = `${L(4)}#1`;
  assert.equal((await s.answer(3, T, false)).down, false);
  const r = await s.answer(3, T, false);
  assert.deepEqual([r.down, r.level], [true, 1]);
  await s.five(3, T);
  assert.equal((await s.five(3, T)).cleared, true, "Emerging, then Expected");
});

test("their Mind the Gap level changing: lowered, raised, and off", async () => {
  const T = `${L(5)}#1`, level = (n) => s.ok("teacher", "/gap/level", { students: [s.id(4)], level: n });
  await level(3);
  await s.handIn(4, L(5), WEAK);
  await s.five(4, T);
  assert.deepEqual([(await s.row(4, T)).level, (await s.row(4, T)).reached, (await s.row(4, T)).cleared], [3, 2, false], "Exceeding: one more level to go");
  await level(2);
  assert.equal((await s.row(4, T)).cleared, true, "they've already had 5 in a row at the new level");
  assert.equal((await s.strength(4, T)).label, "Secure (Expected)");
  await level(3);
  assert.deepEqual([(await s.row(4, T)).cleared, (await s.ok(4, "/gap/list")).total], [false, 1], "raised: there's more to reach");
  await level(1);
  const T2 = `${L(6)}#1`;
  await s.handIn(4, L(6), wrongTicket);
  assert.equal((await s.row(4, T2)).level, 1);
  for (const [students, n, error] of [[[s.id(4)], 4, "level"], [[s.id(4)], "2", "level"], [[], 1, "students"], [null, 1, "students"]]) await s.no("teacher", "/gap/level", { students, level: n }, 400, error);
  // several students, all or nothing
  await s.no("teacher", "/gap/level", { students: [s.id(4), "sbtest001"], level: 2 }, 403, "not-your-student");
  assert.equal((await s.rows("select gap_level from student_levels where student_id = $1", [s.id(4)]))[0].gap_level, 1);
  // who set it, and when
  const [r] = await s.rows("select f.username, v.gap_level_set_at from student_levels v join staff f on f.id = v.gap_level_set_by_staff_id where v.student_id = $1", [s.id(4)]);
  assert.deepEqual([r.username, r.gap_level_set_at.getTime()], [s.t.data.a.teacher.username, s.clock.now]);
});

test("nothing on the list: practice from lessons they've worked on, and none of it is recorded", async () => {
  assert.deepEqual(await s.ok(9, "/gap/next"), { ok: true, question: null }, "no lessons yet");
  await s.open(9, L(7));
  const was = await s.rows("select * from gap where student_id = $1", [s.id(9)]);
  for (let i = 0; i < 6; i++) {
    const q = await s.ok(9, "/gap/next");
    assert.deepEqual([q.lesson, q.level, q.recorded, q.run], [L(7), 2, false, null]);
    assert.deepEqual(await s.ok(9, "/gap/answer", { topic: q.topic, question: q.question, answers: [q.question] }), { ok: true, right: true, recorded: false });
  }
  assert.deepEqual([await s.rows("select * from gap where student_id = $1", [s.id(9)]), await s.strength(9, `${L(7)}#1`)], [was, undefined]);
});

test("a mixture: questions from every topic on the list, each recorded to its own", async () => {
  await s.handIn(10, L(8), { ...EXPECTED, yellow1: "133", yellow2: "133" });
  const seen = {};
  for (let i = 0; i < 30; i++) {
    const q = await s.ok(10, "/gap/next");
    seen[q.topic] = (seen[q.topic] || 0) + 1;
    await s.ok(10, "/gap/answer", { topic: q.topic, question: q.question, answers: ["0"] });
  }
  assert.deepEqual(Object.keys(seen).sort(), [`${L(8)}#1`, `${L(8)}#2`]);
  for (const [topic, n] of Object.entries(seen)) assert.equal((await rowOf(10, topic)).state.n, n);
});

test("no due date is acted on until the switch-over date is set, nor any from before it", async () => {
  s.at("2027-01-12T10:00:00Z");
  await s.set(s.c7, L(9), "2027-01-18T08:00:00Z");
  await s.save(7, L(9), WEAK);
  await s.t.admin.query("update schools set due_checks_from = null where id = 'testa'");
  s.at("2027-01-19T10:00:00Z");
  assert.deepEqual(await s.list(7), {});
  await s.t.admin.query("update schools set due_checks_from = '2027-01-18T08:00:01Z' where id = 'testa'");
  assert.deepEqual(await s.list(7), {});
  await s.t.admin.query("update schools set due_checks_from = '2027-01-01' where id = 'testa'");
  assert.deepEqual(await s.list(7), { [`${L(9)}#1`]: "wrong-yellow" });
});

test("a date that has passed was acted on, even if a teacher moves it before anyone has looked", async () => {
  s.at("2027-01-12T10:00:00Z");
  await s.set(s.c7, L(10), "2027-01-18T08:00:00Z");
  await s.save(7, L(10), WEAK);
  s.at("2027-01-19T10:00:00Z");
  await s.ok("admin", "/due/change", { cls: s.c7, lesson: L(10), due: "2027-02-01T08:00:00Z" });
  assert.deepEqual((await s.row(7, `${L(10)}#1`)).why.map((w) => w.at), ["2027-01-18T08:00:00.000Z"]);
  for (const due of ["tomorrow", 5, undefined, "2027-13-45T08:00:00Z", "2027-02-01"]) await s.no("admin", "/due/change", { cls: s.c7, lesson: L(10), due }, 400, "due");
});

test("a lesson version the server doesn't know yet: the work is safe, and checked as soon as it's loaded", async () => {
  const work = { lesson: L(11), state: JSON.stringify(did(WEAK)), whiteboard: "", version: "v2", seen: {}, base: 0, id: crypto.randomUUID(), chapter: { unit: "MA-Y8-U9", title: "x", html: "<p>page</p>" } };
  assert.equal((await s.ok(8, "/lesson/hand-in", work)).handedIn, true);
  assert.deepEqual(await s.list(8, L(11)), {});
  await s.lesson(L(11), { version: "v2" });
  assert.deepEqual(await s.list(8, L(11)), { [`${L(11)}#1`]: "wrong-yellow" });
});

test("a problem while checking never stops a save or a hand-in; the company hears, and it's put right by itself", async () => {
  await s.lesson(L(12), { topics: { ...topicsOf(), objectives: null } }); // a broken lesson record
  assert.equal((await s.save(8, L(12), EMERGING)).saved, true);
  assert.equal((await s.handIn(8, L(12), WEAK)).handedIn, true);
  const errors = await s.rows("select message, detail from errors where student_id = $1 and message like '%strengths record%'", [s.id(8)]);
  assert.deepEqual(errors, [{ message: "Work couldn't be checked for the strengths record and Mind the Gap", detail: L(12) }], "said once, not at every save");
  await s.lesson(L(12));
  assert.deepEqual(await s.list(8, L(12)), { [`${L(12)}#1`]: "wrong-yellow" });
});

test("work a teacher hands in, or brings back, is checked too", async () => {
  await s.save(1, L(13), WEAK);
  await s.ok("teacher", "/lesson/hand-in-for", { student: s.id(1), lesson: L(13), no: 1, id: crypto.randomUUID(), chapter: { unit: "MA-Y8-U9", title: "x", html: "<p>page</p>" } });
  assert.deepEqual(await s.list(1, L(13)), { [`${L(13)}#1`]: "wrong-yellow" });
  // an old copy arrives and is kept; the teacher brings it back
  await s.handIn(1, L(14), EXPECTED);
  const late = await s.ok(1, "/lesson/save", { lesson: L(14), state: JSON.stringify(did(WEAK)), whiteboard: "", version: "v1", seen: {}, base: 0 });
  assert.equal(late.saved, false);
  assert.deepEqual(await s.list(1, L(14)), {});
  const { kept } = await s.ok("teacher", "/lesson/copies", { student: s.id(1), lesson: L(14) });
  await s.ok("teacher", "/lesson/recover", { student: s.id(1), lesson: L(14), id: kept[0].id });
  assert.deepEqual(await s.list(1, L(14)), { [`${L(14)}#1`]: "wrong-yellow" });
});

test("a written exit ticket marked, or a student excused, after the check: checked again without another save (for steps 6 and 9)", async () => {
  s.at("2027-01-19T10:00:00Z");
  const work = did({ ...EXPECTED, exitA: "..", yellow2: "1.." });
  for (const k of ["exA0", "exA1"]) work[k] = { sub: 9 }; // written: handed in for the teacher to mark
  await s.handIn(9, L(18), work, { raw: true });
  const list = () => s.list(9, L(18));
  assert.deepEqual(await list(), { [`${L(18)}#2`]: "unfinished-yellow" }, "handed in, so not missing; not marked, so not wrong");
  const again = () => s.t.admin.query("update lesson_checks set save_no = null where student_id = $1 and lesson_id = $2", [s.id(9), L(18)]);
  await s.t.admin.query("insert into marks (school_id, student_id, class_id, lesson_id, question, verdict) values ('testa', $1, $2, $3, 'exA0', 0), ('testa', $1, $2, $3, 'exA1', 1)", [s.id(9), s.c7, L(18)]);
  await again();
  assert.deepEqual(await list(), { [`${L(18)}#1`]: "exit-wrong", [`${L(18)}#2`]: "unfinished-yellow" });
  assert.ok((await s.ok("admin", "/strengths/student", { student: s.id(9), evidence: true })).evidence.some((e) => e.topic === `${L(18)}#1` && e.detail === "Exit ticket A: marked by the teacher: not yet"));
  await s.t.admin.query("insert into excused (school_id, student_id, lesson_id) values ('testa', $1, $2)", [s.id(9), L(18)]);
  await again();
  assert.deepEqual(await list(), { [`${L(18)}#1`]: "exit-wrong" });
});

test("a whole class handing in, answering and being looked at in the same moment: nobody is refused, nothing is lost", async () => {
  s.at("2027-01-26T10:00:00Z");
  const kids = [1, 2, 3, 4, 5, 6];
  for (const n of kids) await s.levels(n, 2, 2);
  await s.set(s.c8, L(16), "2027-01-20T08:00:00Z"); // overdue work to be checked by whoever comes first
  for (const n of kids) await s.save(n, L(16), WEAK);
  s.at("2027-02-02T10:00:00Z");
  const done = await Promise.all([
    ...kids.map((n) => s.handIn(n, L(15), wrongTicket)), ...kids.map((n) => s.save(n, L(16), { ...WEAK, prob: "1" })),
    ...["teacher", "admin", "leader"].flatMap((name) => [s.post(name, "/gap/class", { cls: s.c8 }), s.post(name, "/strengths/class", { cls: s.c8 })]),
    ...kids.map((n) => s.post(n, "/gap/list")), s.post("teacher", "/gap/level", { students: kids.map(s.id).reverse(), level: 2 }),
  ]);
  for (const r of done) if (r.status !== undefined) assert.equal(r.status, 200, JSON.stringify(r.json));
  for (const n of kids) {
    assert.deepEqual([await s.list(n, L(15)), await s.list(n, L(16))], [{ [`${L(15)}#1`]: "exit-wrong" }, { [`${L(16)}#1`]: "wrong-yellow" }], `student ${n}`);
    assert.deepEqual((await s.rows("select count(*)::int as n from mastery_evidence where student_id = $1 and ref = $2", [s.id(n), `E:${L(15)}:exA0`]))[0].n, 1);
  }
  assert.deepEqual((await s.rows("select how, count(*)::int as n from taught where upper(lesson_id) = $1 group by 1", [L(15)])), [{ how: "handed", n: 1 }], "taught once, however many arrived at once");
});

test("looking never waits for a save, or gets in its way: every view answers while a student's rows are being changed", async () => {
  await s.handIn(1, L(20), { ...EXPECTED, yellow1: "133" });
  const views = () => [
    [1, "/gap/list", {}], ["teacher", "/gap/list", { student: s.id(1) }], ["teacher", "/gap/class", { cls: s.c8 }], ["admin", "/gap/flagged", { student: s.id(1) }],
    [1, "/strengths/student", {}], ["teacher", "/strengths/student", { student: s.id(1), evidence: true }], ["leader", "/strengths/class", { cls: s.c8 }], [1, "/due/student", { lessons: [L(20)] }],
  ];
  for (const [who, path, body] of views()) await s.ok(who, path, body); // nothing left to check
  const save = s.t.admin; // a second connection, partway through changing this student's rows
  try {
    await save.query("begin");
    for (const table of ["gap", "mastery", "lesson_checks", "lesson_progress"]) assert.ok((await save.query(`select 1 from ${table} where student_id = $1 for update`, [s.id(1)])).rowCount, table);
    for (const [who, path, body] of views()) {
      let timer;
      const late = new Promise((r) => { timer = setTimeout(() => r({ status: "still waiting" }), 3000); });
      const r = await Promise.race([s.post(who, path, body), late]);
      clearTimeout(timer);
      assert.equal(r.status, 200, `${path} as ${who}`);
    }
  } finally {
    await save.query("rollback");
  }
});

test("the judgement: decides there and then, can be taken back, and later work can move it", async () => {
  const T = `${L(17)}#1`, judge = (value, note) => s.ok("teacher", "/strengths/judge", { student: s.id(5), topic: T, value, note });
  await s.handIn(5, L(17), EXPECTED);
  assert.equal((await s.strength(5, T)).status, "secure");
  await judge("needs", "Couldn't explain it");
  assert.equal((await s.strength(5, T)).status, "needs");
  assert.ok((await s.ok("teacher", "/strengths/student", { student: s.id(5), evidence: true })).evidence.some((e) => e.detail === "Teacher: needs work · Couldn't explain it" && e.by));
  await judge(null);
  assert.equal((await s.strength(5, T)).status, "improving", "it was flagged, so it waits for something that confirms it");
  for (const [topic, value, error] of [["MA-Y8-U9", "secure", "topic"], [`${L(17)}#0`, "secure", "topic"], [T, "good", "value"]]) await s.no("teacher", "/strengths/judge", { student: s.id(5), topic, value }, 400, error);
});

test("changes need a POST", async () => {
  for (const path of ["/gap/next", "/gap/answer", "/gap/remove", "/gap/level", "/gap/flagged/add", "/gap/settings/change", "/strengths/judge", "/due/change"]) {
    const r = await s.t.request(`/api${path}`, { token: s.who.admin, method: "GET" });
    assert.equal(r.status, 405, path);
  }
});
