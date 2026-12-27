// Part 4's rules, one test for each question J answered (platform/DECISIONS.md, "How part 4 works", 23-25 Dec 2026), with
// the same made-up students and numbers he agreed them on. Everything goes through the real requests.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { gapSchool } from "./gap_school.js";
import { did, topicsOf, EMERGING, EXPECTED, EXCEEDING } from "./gap_fixture.js";

let s;
const L = (n) => `MA-Y8-U9-L${n}`;
before(async () => {
  s = await gapSchool();
  for (let i = 1; i <= 40; i++) await s.lesson(L(i));
  await s.bank("MA-Y8-U9", Array.from({ length: 40 }, (_, i) => L(i + 1)));
});
after(async () => s && s.t.stop());
const TUE = "2027-01-12T10:00:00Z", DUE = "2027-01-18T08:00:00Z", AFTER = "2027-01-18T08:00:01Z", NEXT_DAY = "2027-01-19T10:00:00Z";
const status = async (n, lesson) => (await s.ok("admin", "/completion/student", { student: s.id(n), lessons: [lesson] })).lessons[lesson].status;
const LEVEL = { "Not set": 0, Emerging: 1, Expected: 2, Exceeding: 3 };

test("1. Only unfinished activity questions and Exit ticket A send a student (student A)", async () => {
  s.at(TUE);
  await s.levels(1, LEVEL.Expected, 2);
  await s.handIn(1, L(1), { ...EXPECTED, donow: "1...", "practice yellow": "11...", exitA: ".." });
  assert.deepEqual(await s.list(1, L(1)), { "MA-Y8-U9-L1#1": "exit-missing", "MA-Y8-U9-L1#2": "exit-missing" }, "one topic for each missing ticket");
  assert.equal(await status(1, L(1)), "incomplete");
  // with both tickets right: none, and the lesson is still Incomplete
  await s.handIn(1, L(2), { ...EXPECTED, donow: "1...", "practice yellow": "11...", words: "", concept: ".." });
  assert.deepEqual(await s.list(1, L(2)), {});
  assert.equal(await status(1, L(2)), "incomplete");
  // one ticket missing: that topic only. It starts at Expected
  await s.handIn(1, L(3), { ...EXPECTED, exitA: "1." });
  assert.deepEqual(await s.list(1, L(3)), { "MA-Y8-U9-L3#2": "exit-missing" });
  assert.equal((await s.row(1, "MA-Y8-U9-L3#2")).level, 2);
});

test("2. When a colour is short, the L.O. below its percentage goes on (students B, C, D)", async () => {
  await s.levels(2, LEVEL.Expected, 2);
  await s.handIn(2, L(1), { ...EXPECTED, yellow1: "111", yellow2: "1.." }); // B: 4 of 6
  await s.handIn(2, L(2), { ...EXPECTED, yellow1: "11.", yellow2: "..." }); // C: 2 of 6
  await s.handIn(2, L(3), { ...EXPECTED, yellow1: "111", yellow2: "11." }); // D: 5 of 6, so Yellow is met
  assert.deepEqual(await s.list(2, L(1)), { "MA-Y8-U9-L1#2": "unfinished-yellow" });
  assert.deepEqual(await s.list(2, L(2)), { "MA-Y8-U9-L2#1": "unfinished-yellow", "MA-Y8-U9-L2#2": "unfinished-yellow" });
  assert.deepEqual(await s.list(2, L(3)), {});
  // where every question is needed (Green at Expected), any L.O. with a blank
  await s.handIn(2, L(4), { ...EXPECTED, green1: "11.", green2: "111" });
  assert.deepEqual(await s.list(2, L(4)), { "MA-Y8-U9-L4#1": "unfinished-green" });
  assert.equal((await s.row(2, "MA-Y8-U9-L4#1")).level, 1, "starts at the colour's level");
});

test("3. Right first time is measured over the questions they answered (students E, F, G)", async () => {
  await s.levels(3, LEVEL.Expected, 2);
  await s.handIn(3, L(1), { ...EXPECTED, yellow2: "11." }); // E: 2 of 2
  await s.handIn(3, L(2), { ...EXPECTED, yellow2: "112" }); // F: 2 of 3, even though it was put right
  await s.handIn(3, L(3), { ...EXPECTED, yellow2: "13." }); // G: 1 of 2
  assert.deepEqual(await s.list(3, L(1)), {});
  assert.deepEqual(await s.list(3, L(2)), { "MA-Y8-U9-L2#2": "wrong-yellow" });
  assert.deepEqual(await s.list(3, L(3)), { "MA-Y8-U9-L3#2": "wrong-yellow" });
  // a school or teacher can change the 70%
  await s.ok("admin", "/gap/settings/change", { values: { gapF: 60 } });
  await s.handIn(3, L(4), { ...EXPECTED, yellow2: "112" });
  assert.deepEqual(await s.list(3, L(4)), {}, "67% is enough at 60%");
  await s.ok("admin", "/gap/settings/change", { values: { gapF: null } });
});

test("4. Lessons with no date set (students H, I, K)", async () => {
  s.at(TUE);
  await s.levels(4, LEVEL.Expected, 2);
  await s.levels(8, LEVEL.Expected, 2);
  await s.t.admin.query("insert into settings (school_id, scope, class_id, key, value) values ('testa', 'class', $1, 'due', '\"none\"')", [s.c7]);
  await s.taughtLive(s.c8, L(1));
  await s.taughtLive(s.c7, L(1));
  const greenOnly = { ...EMERGING, exitA: ".." };
  await s.save(4, L(1), greenOnly);            // H: taught, not set
  await s.save(4, L(2), { green1: "1111", yellow1: "3" }); // I: working ahead
  await s.save(8, L(1), greenOnly);            // K: a class with no deadline
  // the student sees the automatic date just like a set one
  assert.deepEqual((await s.open(4, L(1))).due, { at: "2027-01-18T08:00:00.000Z", kind: "automatic" });
  assert.deepEqual(await s.ok(4, "/due/student", { lessons: [L(1), L(2)] }), { ok: true, due: { [L(1)]: { at: "2027-01-18T08:00:00.000Z", kind: "automatic" }, [L(2)]: null } });
  s.at(DUE.replace("08:00:00", "07:59:59"));
  assert.deepEqual(await s.list(4), {}, "not before the date");
  s.at(AFTER);
  const both = "exit-missing unfinished-yellow";
  assert.deepEqual(await s.list(4), { "MA-Y8-U9-L1#1": both, "MA-Y8-U9-L1#2": both }, "H is judged on Monday; I isn't");
  assert.deepEqual(await s.list(8), {}, "K isn't");
  // I hands in: judged then
  await s.handIn(4, L(2), { ...EXPECTED, yellow1: "333" });
  assert.deepEqual(await s.list(4, L(2)), { "MA-Y8-U9-L2#1": "wrong-yellow" });
});

test("4. The automatic date: more than half the class handing in counts as taught; holidays are skipped; a teacher can change or remove any date", async () => {
  s.at("2027-02-10T10:00:00Z");
  await s.t.admin.query("insert into settings (school_id, scope, key, value) values ('testa', 'school', 'holidays', '[{\"from\":\"2027-02-15\",\"to\":\"2027-02-19\"}]')");
  const due = async () => (await s.ok("teacher", "/due/class", { cls: s.c8, lessons: [L(5)] })).due[L(5)];
  const [{ n }] = await s.rows("select count(*)::int as n from enrolments e join students st on st.id = e.student_id where e.class_id = $1 and e.until_at is null and st.left_at is null", [s.c8]);
  assert.equal(n, 6);
  for (const k of [1, 2, 3]) await s.handIn(k, L(5), EXPECTED);
  assert.equal(await due(), null, "exactly half isn't more than half");
  s.at("2027-02-11T10:00:00Z");
  await s.handIn(4, L(5), EXPECTED);
  assert.deepEqual(await due(), { at: "2027-02-22T08:00:00.000Z", kind: "automatic" }, "the 15th is in the holiday");
  await s.no("leader", "/due/change", { cls: s.c8, lesson: L(5), due: null }, 403, "not-your-class");
  const change = (when) => s.ok("teacher", "/due/change", { cls: s.c8, lesson: L(5), due: when });
  assert.deepEqual((await change("2027-02-24T16:00:00Z")).due[L(5)], { at: "2027-02-24T16:00:00.000Z", kind: "set" });
  assert.deepEqual((await s.open(5, L(5))).due, { at: "2027-02-24T16:00:00.000Z", kind: "set" });
  assert.equal((await change(null)).due[L(5)], null);
  s.at("2027-03-01T10:00:00Z");
  assert.deepEqual(await s.list(5, L(5)), {}, "with the date taken off, opening it and stopping isn't judged");
  // the clocks: 8am in London is 7am UTC in summer
  s.at("2027-04-07T10:00:00Z");
  await s.taughtLive(s.c8, L(6));
  assert.equal((await s.ok("teacher", "/due/class", { cls: s.c8, lessons: [L(6)] })).due[L(6)].at, "2027-04-12T07:00:00.000Z");
  await s.t.admin.query("delete from settings where key = 'holidays'");
});

// (J changed this on 26 Dec 2026: homework they never opened counts as not finished. So L is absent here; attendance.test.js has the rest)
test("5. Absent and never opened, opened and left, and excused (students L, M, N), and a late opener's own date", async () => {
  s.at(TUE);
  for (const n of [5, 6, 1]) await s.levels(n, LEVEL.Expected, 2);
  await s.set(s.c8, L(7), DUE);
  await s.ok("teacher", "/taught/absent", { cls: s.c8, lesson: L(7), marks: { [s.id(5)]: "absent" } });
  await s.open(6, L(7)); // M opens it and answers nothing
  await s.save(1, L(7), { green1: "133", green2: "111" }); // N does Green only, some wrong
  await s.t.admin.query("insert into excused (school_id, student_id, lesson_id) values ('testa', $1, $2)", [s.id(1), L(7)]);
  s.at("2027-01-20T10:00:00Z");
  assert.deepEqual(await s.list(5, L(7)), {}, "L was absent, and never opened it");
  const all = "exit-missing unfinished-green unfinished-yellow";
  assert.deepEqual(await s.list(6, L(7)), { "MA-Y8-U9-L7#1": all, "MA-Y8-U9-L7#2": all }, "M opened it");
  assert.deepEqual(await s.list(1, L(7)), { "MA-Y8-U9-L7#1": "wrong-green" }, "N isn't sent for unfinished work, but wrong answers count");
  // L opens it on Wed 20 Jan: due the next Monday, and told so
  assert.deepEqual((await s.open(5, L(7))).due, { at: "2027-01-25T08:00:00.000Z", kind: "own" });
  assert.deepEqual((await s.open(6, L(7))).due, { at: "2027-01-18T08:00:00.000Z", kind: "set" }, "nobody else's date moves");
  assert.deepEqual(await s.list(5, L(7)), {});
  s.at("2027-01-25T08:00:01Z");
  assert.deepEqual(await s.list(5, L(7)), { "MA-Y8-U9-L7#1": all, "MA-Y8-U9-L7#2": all });
});

test("6. Finishing late: the topic comes off by itself once every reason has gone (students P, Q, R)", async () => {
  s.at(TUE);
  const short = { ...EXPECTED, yellow2: "1.." }, off = {};
  // R's next lesson has a Do Now question on this topic
  await s.lesson(L(11), { topics: topicsOf({ donow: [[`${L(10)}#2`, 0], null, null, null] }) });
  for (const [n, name] of [[2, "P"], [3, "Q"], [4, "R"]]) {
    await s.levels(n, LEVEL.Expected, 2);
    await s.save(n, L(10), short);
    off[name] = n;
  }
  await s.set(s.c8, L(10), DUE);
  s.at(AFTER);
  for (const n of [2, 3, 4]) assert.deepEqual(await s.list(n, L(10)), { "MA-Y8-U9-L10#2": "unfinished-yellow" });
  await s.handIn(off.R, L(11), { ...EXPECTED, donow: "3111" });
  assert.deepEqual(await s.list(off.R, L(10)), { "MA-Y8-U9-L10#2": "donow:MA-Y8-U9-L11 unfinished-yellow" });
  s.at(NEXT_DAY); // saved, never handed in
  await s.save(off.P, L(10), { ...EXPECTED, yellow2: "111" });
  await s.save(off.Q, L(10), { ...EXPECTED, yellow2: "113" });
  await s.save(off.R, L(10), { ...EXPECTED, yellow2: "111" });
  assert.deepEqual(await s.list(off.P, L(10)), {}, "P comes off");
  assert.deepEqual(await s.list(off.Q, L(10)), { "MA-Y8-U9-L10#2": "wrong-yellow" }, "Q stays, now for too many wrong");
  assert.deepEqual(await s.list(off.R, L(10)), { "MA-Y8-U9-L10#2": "donow:MA-Y8-U9-L11" }, "R stays, for the Do Now");
});

test('6. "Stays until cleared": the other option, and topics keep the option they were added under', async () => {
  s.at(TUE);
  await s.levels(2, LEVEL.Expected, 1);
  await s.handIn(2, L(12), { ...EXPECTED, yellow2: "1.." }); // under the default
  await s.no("leader", "/gap/settings/change", { cls: s.c8, values: { gapStays: true } }, 403, "not-your-class");
  await s.ok("admin", "/gap/settings/change", { cls: s.c8, values: { gapStays: true } });
  await s.handIn(2, L(13), { ...EXPECTED, yellow2: "1.." }); // under "stays"
  await s.save(2, L(12), EXPECTED);
  await s.save(2, L(13), EXPECTED);
  assert.deepEqual(await s.list(2, L(12)), {}, "added before the change: comes off");
  assert.deepEqual(await s.list(2, L(13)), { "MA-Y8-U9-L13#2": "unfinished-yellow" }, "stays, even though the lesson is finished");
  await s.ok("admin", "/gap/settings/change", { cls: s.c8, values: { gapStays: null } });
  await s.save(2, L(13), { ...EXPECTED, prob: "1" });
  assert.deepEqual(Object.keys(await s.list(2, L(13))), ["MA-Y8-U9-L13#2"], "and still does after the setting goes back");
  const r = await s.five(2, "MA-Y8-U9-L13#2");
  assert.equal(r.cleared, true, "until they clear it");
});

test("6. Wrong answers have to be cleared, or put right with Exit ticket B or a good Yellow", async () => {
  s.at(TUE);
  await s.levels(3, LEVEL.Expected, 2);
  await s.handIn(3, L(14), { ...EXPECTED, exitA: "13", green1: "133" });
  assert.deepEqual(await s.list(3, L(14)), { "MA-Y8-U9-L14#2": "exit-wrong" }, "all of L.O.1's Yellow is right first time, so its weak Green doesn't count");
  await s.save(3, L(14), { ...EXPECTED, exitA: "12" }); // right after another try
  assert.deepEqual(await s.list(3, L(14)), { "MA-Y8-U9-L14#2": "exit-wrong" }, "putting Exit ticket A right later isn't enough");
  await s.save(3, L(14), { ...EXPECTED, exitA: "12", exitB: ".1" });
  assert.deepEqual(await s.list(3, L(14)), {}, "Exit ticket B is");
  // a good Yellow needs 70% of all that L.O.'s Yellow, not just of what was answered
  await s.handIn(3, L(15), { ...EXPECTED, green1: "133", yellow1: "11.", yellow2: "111" });
  assert.deepEqual(await s.list(3, L(15)), { "MA-Y8-U9-L15#1": "wrong-green" }, "2 of 3 is 67%");
  await s.save(3, L(15), { ...EXPECTED, green1: "133" });
  assert.deepEqual(await s.list(3, L(15)), {});
  // and never clears unfinished Green
  await s.handIn(3, L(16), { ...EXPECTED, green1: "11." });
  assert.deepEqual(await s.list(3, L(16)), { "MA-Y8-U9-L16#1": "unfinished-green" });
});

test("7. A topic never starts above their Mind the Gap level, and always takes 5 in a row there (students S, T, U)", async () => {
  s.at(TUE);
  await s.levels(4, LEVEL.Exceeding, 1); // S
  await s.handIn(4, L(17), { ...EXCEEDING, red1: "133" });
  await s.levels(5, LEVEL.Exceeding, 2); // T
  await s.handIn(5, L(17), { ...EXCEEDING, red1: "133" });
  await s.levels(6, LEVEL.Emerging, 3);  // U
  await s.handIn(6, L(17), { ...EMERGING, green1: "133" });
  assert.deepEqual((await s.rows("select level from gap where objective = 'MA-Y8-U9-L17#1' order by student_id")).map((r) => r.level), [1, 2, 1], "from the moment it's added");
  const at = async (n) => { const r = await s.row(n, "MA-Y8-U9-L17#1"); return [r.why[0].why, r.level, r.reached, r.cleared]; };
  assert.deepEqual(await at(4), ["wrong-red", 1, 0, false]);
  assert.deepEqual(await at(5), ["wrong-red", 2, 0, false]);
  assert.deepEqual(await at(6), ["wrong-green", 1, 0, false]);
  await s.no(4, "/gap/remove", { topic: "MA-Y8-U9-L17#1" }, 409, "not-cleared");
  for (let i = 1; i <= 4; i++) assert.deepEqual([(await s.answer(4, "MA-Y8-U9-L17#1")).cleared, i], [false, i]);
  assert.equal((await s.answer(4, "MA-Y8-U9-L17#1")).cleared, true, "S clears at Emerging");
  assert.equal((await s.five(5, "MA-Y8-U9-L17#1")).cleared, true, "T clears at Expected");
  const levels = [];
  for (let i = 0; i < 3; i++) { const r = await s.five(6, "MA-Y8-U9-L17#1"); levels.push([r.up, r.cleared, r.status]); }
  assert.deepEqual(levels, [[1, false, null], [2, false, null], [3, true, "Secure (Exceeding)"]], "U: Emerging, Expected, then Exceeding; only the last reaches the strengths record");
});

test("7. However it was added: a Do Now or exit ticket at Emerging can't be removed without 5 in a row", async () => {
  await s.levels(4, LEVEL.Emerging, 1);
  await s.handIn(4, L(18), { ...EMERGING, exitA: "31" });
  const r = await s.row(4, "MA-Y8-U9-L18#1");
  assert.deepEqual([r.why[0].why, r.level, r.reached, r.cleared], ["exit-wrong", 1, 0, false]);
  await s.no(4, "/gap/remove", { topic: "MA-Y8-U9-L18#1" }, 409, "not-cleared");
  // 4 right, one wrong: the run starts again
  for (let i = 0; i < 4; i++) await s.answer(4, "MA-Y8-U9-L18#1");
  assert.equal((await s.answer(4, "MA-Y8-U9-L18#1", false)).run, 0);
  assert.equal((await s.five(4, "MA-Y8-U9-L18#1")).cleared, true);
});

test("8. Not set (students V, W, X): wrong answers count up to their Mind the Gap level, blanks never do", async () => {
  s.at(TUE);
  await s.levels(1, LEVEL["Not set"], 1);
  await s.handIn(1, L(19), { green1: "133" });              // V
  await s.handIn(1, L(20), { green1: "111", yellow1: "33" }); // W
  await s.levels(2, LEVEL["Not set"], 2);
  await s.handIn(2, L(20), { green1: "111", yellow1: "33" }); // X
  assert.deepEqual(await s.list(1, L(19)), { "MA-Y8-U9-L19#1": "wrong-green" });
  assert.deepEqual(await s.list(1, L(20)), {});
  assert.deepEqual(await s.list(2, L(20)), { "MA-Y8-U9-L20#1": "wrong-yellow" });
  await s.handIn(2, L(21), { green1: "111", exitA: ".3" });
  assert.deepEqual(await s.list(2, L(21)), { "MA-Y8-U9-L21#2": "exit-wrong" }, "a wrong exit ticket still does, as for everyone");
});

test("9. Switched off (student Y): the list pauses, nothing is lost, and a teacher sees what was flagged meanwhile", async () => {
  s.at("2027-01-25T10:00:00Z");
  await s.levels(3, LEVEL.Expected, 2);
  const mine = [22, 23].flatMap((l) => [`${L(l)}#1`, `${L(l)}#2`]);
  for (const l of [22, 23]) await s.handIn(3, L(l), { ...EXPECTED, yellow1: "133", yellow2: "11.", exitA: "13" });
  const before = await s.list(3);
  assert.ok(mine.every((x) => before[x]), "4 topics");
  for (let i = 0; i < 3; i++) await s.answer(3, mine[0]);
  s.at("2027-02-01T10:00:00Z");
  await s.ok("teacher", "/gap/level", { students: [s.id(3)], level: 0 });
  assert.deepEqual(await s.ok(3, "/gap/list"), { ok: true, subject: "maths", subjects: [{ id: "maths", name: "Maths", level: 0, off: true, total: 0 }], level: 0, off: true, total: 0, topics: [] }, "Y doesn't see it");
  await s.no(3, "/gap/next", { topic: mine[0] }, 403, "off");
  s.at("2027-02-10T10:00:00Z");
  for (const l of [24, 25, 26]) await s.handIn(3, L(l), { ...EXPECTED, yellow1: "133", yellow2: "331" }); // 6 more topics
  assert.deepEqual(await s.list(3), before, "nothing new, nothing lost");
  assert.equal((await s.strength(3, "MA-Y8-U9-L24#1")).status !== undefined, true, "the strengths record carries on");
  // finishing a lesson can still take a topic off
  await s.levels(5, LEVEL.Expected, 2);
  await s.handIn(5, L(22), { ...EXPECTED, yellow2: "1.." });
  await s.ok("teacher", "/gap/level", { students: [s.id(5)], level: 0 });
  await s.save(5, L(22), EXPECTED);
  assert.deepEqual(await s.list(5, L(22)), {});
  // 1 March: back on. The teacher is shown the 6
  s.at("2027-03-01T10:00:00Z");
  const back = await s.ok("teacher", "/gap/level", { students: [s.id(3)], level: 2 });
  const six = [24, 25, 26].flatMap((l) => [`${L(l)}#1`, `${L(l)}#2`]);
  assert.deepEqual(back.students[0].flagged.map((f) => f.topic).sort(), six);
  assert.deepEqual(back.students[0].flagged[0].why, [{ why: "wrong-yellow", lesson: "MA-Y8-U9-L24", at: "2027-02-10T10:00:00.000Z" }]);
  assert.deepEqual(await s.list(3), before, "the same 4 topics");
  assert.equal((await s.row(3, mine[0])).run, 3, "still 3 in a row");
  // and can add any of them
  const added = await s.ok("teacher", "/gap/flagged/add", { student: s.id(3), topics: six.slice(0, 2) });
  assert.deepEqual([added.added, added.flagged.map((f) => f.topic).sort()], [six.slice(0, 2), six.slice(2)]);
  assert.deepEqual(Object.keys(await s.list(3)).sort(), [...Object.keys(before), ...six.slice(0, 2)].sort());
  const r = await s.row(3, six[0]);
  assert.deepEqual([r.level, r.reached, r.why[0].why], [2, 0, "wrong-yellow"]);
});

test("10. Clearing a topic: Secure a week or more after it was flagged, Improving sooner (student Z)", async () => {
  const work = { ...EXPECTED, green1: "133", yellow1: "133", exitA: "31", "practice green": "13311", "practice yellow": "11111" };
  const start = async (n, lesson) => {
    s.at("2027-01-15T15:00:00Z"); // Fri 15 Jan
    await s.levels(n, LEVEL.Expected, 1);
    await s.handIn(n, lesson, work);
    const r = await s.strength(n, `${lesson}#1`);
    assert.deepEqual([r.status, r.flaggedAt], ["needs", "2027-01-15T15:00:00.000Z"]);
  };
  const says = async (n, lesson) => { const r = await s.strength(n, `${lesson}#1`); return [r.status, r.label]; };
  await start(1, L(27));
  s.at("2027-01-19T10:00:00Z");
  assert.equal((await s.five(1, `${L(27)}#1`)).status, "Improving (Emerging)");
  assert.deepEqual(await says(1, L(27)), ["improving", "Improving (Emerging)"]);
  await start(2, L(27));
  s.at("2027-01-25T10:00:00Z");
  assert.equal((await s.five(2, `${L(27)}#1`)).status, "Secure (Emerging)");
  assert.deepEqual(await says(2, L(27)), ["secure", "Secure (Emerging)"]);
  // cleared on the 19th, then confirmed: by a judgement here (unit tests come in part 5; strengths_rules.test.js has theirs)
  s.at("2027-02-12T10:00:00Z");
  await s.ok("teacher", "/strengths/judge", { student: s.id(1), topic: `${L(27)}#1`, value: "secure", note: "Explained it well" });
  assert.deepEqual(await says(1, L(27)), ["secure", "Secure (Emerging)"]);
  // answers from before the clear stay in the history but no longer count
  const all = (await s.ok("teacher", "/strengths/student", { student: s.id(2), evidence: true })).evidence.filter((e) => e.topic === `${L(27)}#1`);
  assert.deepEqual(all.map((e) => e.source).sort(), ["exit", "gap", "lesson"]);
  await s.save(2, L(27), { ...work, exitA: "33" }); // saved again, the old answers with it
  assert.deepEqual(await says(2, L(27)), ["secure", "Secure (Emerging)"]);
  assert.equal((await s.row(2, `${L(27)}#1`)).cleared, true, "and don't bring the topic back");
});

test("10. Wrong answers while practising never lower the record", async () => {
  s.at("2027-02-20T10:00:00Z");
  await s.levels(4, LEVEL.Expected, 2);
  await s.handIn(4, L(28), { ...EXPECTED, yellow1: "112", prob: "1" });
  const was = await s.strength(4, `${L(28)}#1`);
  assert.equal(was.status, "secure");
  for (let i = 0; i < 6; i++) await s.answer(4, `${L(28)}#1`, false);
  assert.deepEqual(await s.strength(4, `${L(28)}#1`), was);
});

test("11. When the due date passes, saved work counts as if handed in (students AA, BB, CC)", async () => {
  s.at(TUE);
  for (const n of [1, 2, 3]) await s.levels(n, LEVEL.Expected, 2);
  await s.save(1, L(30), { ...EXPECTED, yellow1: "133" });        // AA
  await s.save(2, L(30), { ...EMERGING, green2: "...", exitA: ".." }); // BB: Green L.O.1 only
  await s.save(3, L(31), { green1: "133" });                       // CC: ahead, no date
  await s.set(s.c8, L(30), DUE);
  assert.deepEqual([await s.list(1, L(30)), await s.strength(1, `${L(30)}#1`)], [{}, undefined], "nothing before the date");
  s.at(AFTER);
  assert.deepEqual(await s.list(1, L(30)), { "MA-Y8-U9-L30#1": "wrong-yellow" });
  assert.equal(await status(1, L(30)), "complete");
  assert.equal((await s.strength(1, `${L(30)}#1`)).status, "secure", "9 of 11 with the exit ticket");
  assert.deepEqual(await s.list(2, L(30)), { "MA-Y8-U9-L30#1": "exit-missing unfinished-yellow", "MA-Y8-U9-L30#2": "exit-missing unfinished-green unfinished-yellow" });
  assert.equal((await s.strength(2, `${L(30)}#1`)).status, "secure", "only what BB answered, all right");
  assert.deepEqual([await s.list(3, L(31)), await s.strength(3, `${L(31)}#1`)], [{}, undefined], "CC: nothing counts yet");
  // staff still see it wasn't handed in
  assert.equal((await s.rows("select count(*)::int as n from handins where lesson_id = $1", [L(30)]))[0].n, 0);
  // later saved work keeps both up to date
  s.at(NEXT_DAY);
  await s.save(2, L(30), { ...EXPECTED, yellow2: "333" });
  assert.deepEqual(await s.list(2, L(30)), { "MA-Y8-U9-L30#2": "wrong-yellow" });
  const lately = (await s.ok("teacher", "/strengths/student", { student: s.id(2), evidence: true })).evidence.filter((e) => e.topic === `${L(30)}#2` && e.source === "lesson");
  assert.deepEqual(lately.map((e) => e.detail), ["2 right first time, 0 after more tries, 0 not yet", "7 right first time, 0 after more tries, 3 not yet"]);
});

test("11. It's the work as it stood when the date passed, even if nobody looks until after it has changed", async () => {
  s.at(TUE);
  await s.levels(5, LEVEL.Expected, 2);
  await s.ok("admin", "/gap/settings/change", { values: { gapStays: true } }); // so finishing late doesn't take it off again
  await s.save(5, L(32), { ...EXPECTED, yellow1: "1.." });
  await s.set(s.c8, L(32), DUE);
  s.at(NEXT_DAY); // the next save arrives before anyone has read a list: the old copy is judged first
  await s.save(5, L(32), EXPECTED);
  const r = await s.row(5, `${L(32)}#1`);
  assert.deepEqual(r.why.map((w) => [w.why, w.at]), [["unfinished-yellow", "2027-01-18T08:00:00.000Z"]], "judged at the date, not at the save");
  const history = (await s.ok("teacher", "/strengths/student", { student: s.id(5), evidence: true })).evidence.filter((e) => e.topic === `${L(32)}#1` && e.source === "lesson");
  assert.deepEqual(history.map((e) => [e.at, e.outOf]), [["2027-01-18T08:00:00.000Z", 10], ["2027-01-19T10:00:00.000Z", 12]], "and the strengths record has both");
  await s.ok("admin", "/gap/settings/change", { values: { gapStays: null } });
});

test("12. A unit with no questions yet (student DD): kept, hidden, then all at once", async () => {
  s.at("2027-01-20T10:00:00Z");
  await s.levels(6, LEVEL.Expected, 2);
  for (let i = 1; i <= 3; i++) await s.lesson(`MA-Y8-U7-L${i}`);
  await s.handIn(6, "MA-Y8-U7-L1", { ...EXPECTED, yellow1: "133", yellow2: "11.", exitA: "33" });
  await s.handIn(6, "MA-Y8-U7-L2", { ...EXPECTED, yellow1: "133", yellow2: "1..", green1: "133", exitA: "31" });
  await s.handIn(6, "MA-Y8-U7-L3", { ...EXPECTED, yellow1: "133", green1: "133", exitA: "31", "practice green": "33311" });
  const five = ["MA-Y8-U7-L1#1", "MA-Y8-U7-L1#2", "MA-Y8-U7-L2#1", "MA-Y8-U7-L2#2", "MA-Y8-U7-L3#1"];
  const seen = await s.ok(6, "/gap/list");
  assert.ok(!seen.topics.some((x) => x.topic.startsWith("MA-Y8-U7")) && seen.hidden === undefined, "DD sees nothing");
  const staff = await s.ok("teacher", "/gap/list", { student: s.id(6) });
  assert.deepEqual(staff.hidden.map((x) => x.topic), five);
  const total = seen.total;
  // February: one put right by finishing the lesson, one back to Secure
  s.at("2027-02-15T10:00:00Z");
  await s.save(6, "MA-Y8-U7-L2", { ...EXPECTED, yellow1: "133", green1: "133", exitA: "31" });
  await s.ok("teacher", "/strengths/judge", { student: s.id(6), topic: "MA-Y8-U7-L3#1", value: "secure" });
  s.at("2027-03-01T10:00:00Z");
  await s.bank("MA-Y8-U7", ["MA-Y8-U7-L1", "MA-Y8-U7-L2", "MA-Y8-U7-L3"]);
  const now = await s.ok(6, "/gap/list");
  assert.deepEqual(now.topics.map((x) => x.topic).filter((x) => x.startsWith("MA-Y8-U7")), five.slice(0, 3), "the 3 still weak appear by themselves");
  assert.equal(now.total, total + 3, "their true total");
});
