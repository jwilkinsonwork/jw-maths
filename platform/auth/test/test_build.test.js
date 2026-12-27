// Picking a unit test: the server picks exactly what today's page would, given the same lessons, history and random numbers,
// from every published bank. And which lessons are on a student's page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readBanks } from "../../db/scripts/test_banks.js";
import { buildTest, planningPair, lessonsFor, listedId, pools } from "../src/testBuild.js";
import { pageTests, pageBank, dice, toToday, fromToday } from "./today.js";

const banks = readBanks();
const lessonsOf = (b) => [...new Set(b.questions.map((q) => q.lesson_id).filter(Boolean))];

test("the same tests as today's page, for every unit, with one lesson or all of them, calculator or not, first go or later", () => {
  let n = 0, short = 0;
  for (const b of banks) {
    const page = pageBank(b.unit), all = lessonsOf(b), byId = new Map(b.questions.map((q) => [q.id, q]));
    const history = [{ recent: [], shownLast: {} }];
    for (const [i, { lessons, calculator }] of [{ lessons: all }, { lessons: all, calculator: true }, { lessons: all.slice(0, 1) }, { lessons: all.slice(0, 3).reverse() }].entries()) {
      for (const h of history.slice(-2)) {
        const seed = 1000 * i + b.unit.length + n;
        const theirs = fromToday(JSON.parse(JSON.stringify(pageTests({ random: dice(seed), ...toToday(h) }).buildTest(page, toToday(lessons), !!calculator))));
        const ours = buildTest(b.questions, lessons, { calculator, recent: new Set(h.recent.slice(-2).flat()), shownLast: h.shownLast, random: dice(seed) }).map((p) => ({ ...byId.get(p.id), shown: p.shown }));
        assert.deepEqual(ours.map((q) => [q.kind, q.level, q.content.text, q.marks, q.stepped ? q.shown : ""]),
          [...theirs].map((p) => [p.key, { easy: 1, medium: 2, hard: 3 }[p.level], p.q.q, p.m, p.q.sp ? p.v : ""]), `${b.unit} ${lessons} calculator: ${!!calculator}`);
        n++;
        if (lessons === all) assert.equal(ours.length, 15); else if (ours.length < 15) short++;
        assert.equal(new Set(ours.map((q) => q.kind)).size, ours.length, "never two of one kind");
        // the next one knows what was asked and how it was shown
        history.push({ recent: [...h.recent, ours.map((q) => q.kind)], shownLast: { ...h.shownLast, ...Object.fromEntries(ours.filter((q) => q.stepped).map((q) => [q.kind, q.shown])) } });
      }
    }
  }
  assert.ok(n >= 80, `${n} tests, ${short} short`);
});

test("a kind with steps is shown with them one time and without the next, and a new test isn't the last one again", () => {
  const [b] = banks, byId = new Map(b.questions.map((q) => [q.id, q]));
  let shownLast = {}, recent = [], switched = 0, same = 0, repeats = 0;
  for (let i = 0; i < 12; i++) {
    const t = buildTest(b.questions, lessonsOf(b), { recent: new Set(recent.slice(-2).flat()), shownLast }).map((p) => ({ ...byId.get(p.id), shown: p.shown }));
    for (const q of t.filter((x) => x.stepped && shownLast[x.kind])) { if (shownLast[q.kind] === q.shown) same++; else switched++; }
    repeats += t.filter((q) => (recent.at(-1) || []).includes(q.kind)).length;
    recent.push(t.map((q) => q.kind));
    for (const q of t) if (q.stepped) shownLast[q.kind] = q.shown;
  }
  assert.ok(switched > same, `${switched} switched, ${same} the same`);
  assert.ok(repeats < 11 * 5, `${repeats} kinds repeated from the test before`);
});

test("nothing they haven't been taught: only their lessons, and problems on more than one topic once they've had every lesson they need", () => {
  for (const b of banks) {
    const all = lessonsOf(b), some = all.slice(0, 2);
    const kinds = Object.values(pools(b.questions, some, true)).flat();
    assert.ok(kinds.every((k) => (k.lesson ? some.includes(k.lesson) : k.questions.every((q) => q.needs.every((x) => some.includes(x))))), b.unit);
    assert.ok(Object.values(pools(b.questions, all, false)).flat().every((k) => k.questions.every((q) => !q.calculator)), "nothing that needs a calculator in a test without one");
  }
  assert.deepEqual(buildTest(banks[0].questions, []), []);
  assert.deepEqual(buildTest(banks[0].questions, ["MA-Y8-U99-L1"]), []);
});

test("the lessons on a student's page: as today's home page works it out", () => {
  const list = [
    { id: "MA-Y8-U5-L1", year: "8" }, { id: "MA-Y8-U5-L2", year: "7" }, { id: "MA-Y8-U5-L3", year: "" }, { id: "MA-Y8-U5-L4", year: "7", classes: "8X2, 8X3" }, { id: "MA-Y8-U5-L5", classes: "8X3" },
    { id: "MA-Y8-U5-L6", year: "8", hide: 1 }, { id: "MA-Y8-U5-L7", classes: "8T/IB MA1, 9A" }, { id: "MA-Y8-U5-L8", classes: "8X2 8X3" }, { id: "MA-Y8-U5-L99", year: "8" }, { id: "MA-Y8-U6-L1", year: "8", url: "https://example.invalid/x" }, { id: "MA-Y8-U5-L1", year: "8" },
  ];
  const published = new Set(Array.from({ length: 8 }, (_, i) => `MA-Y8-U5-L${i + 1}`)), low = new Set(toToday([...published]).map((x) => x.toLowerCase())), page = pageTests();
  for (const [name, year] of [["8X2", 8], ["8X3", 8], ["7Y1", 7], ["8T/IB MA1", 8], ["9A", 9], ["Maths", null]]) {
    assert.deepEqual(lessonsFor(list, { name, year }, published), fromToday([...new Set(page.visible(toToday(list), name, low))]), name);
  }
  assert.deepEqual(lessonsFor(list, { name: "8X2", year: 8 }, published), ["MA-Y8-U5-L1", "MA-Y8-U5-L3", "MA-Y8-U5-L4", "MA-Y8-U5-L8", "MA-Y8-U6-L1"]);
  assert.deepEqual(["MA-Y8-U5-L1", " ma-y8-u5-l1 ", "", null].map((id) => listedId({ id })), ["MA-Y8-U5-L1", "MA-Y8-U5-L1", null, null]);
  for (const bad of [null, undefined, {}, "MA-Y8-U5-L1", [null, 5, {}, { id: 7 }]]) assert.deepEqual(lessonsFor(bad, { name: "8X2", year: 8 }, published), []);
});

test("practise planning: one with steps, then the same kind with new numbers; kinds they've missed come up more, never the same kind twice running", () => {
  const b = banks.find((x) => x.unit === "MA-Y8-U5"), rows = b.questions.map((q) => ({ ...q, text: q.content.text, shape: q.content.steps && q.content.steps.map((p) => p.l.replace(/[£\d.,]+/g, "#")).join("|") }));
  const byId = new Map(rows.map((q) => [q.id, q])), kinds = [...new Set(rows.filter((q) => q.stepped && q.level > 1 && q.lesson_id).map((q) => q.kind))], missed = new Set([kinds[0]]);
  let last = null, hits = 0;
  for (let i = 0; i < 200; i++) {
    const p = planningPair(rows, lessonsOf(b), { missed, last }), one = byId.get(p.withSteps), two = byId.get(p.alone);
    assert.ok(one.stepped && one.kind === two.kind && one.text !== two.text && !one.calculator && one.kind !== last);
    if (missed.has(one.kind)) hits++;
    last = one.kind;
  }
  assert.ok(hits > 50 && kinds.length > 5, `${hits} of 200`);
  assert.equal(planningPair(banks.find((x) => x.unit === "MA-Y8-U2").questions, ["MA-Y8-U2-L1"]), null, "Unit 2 has no questions with steps");
});
