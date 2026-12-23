// The completion rules themselves: J's answers of 21 Dec 2026 (platform/DECISIONS.md, "How part 3 works"), with no server.
import { test } from "node:test";
import assert from "node:assert/strict";
import { countWork, judge } from "../src/completion.js";
import { lessonParts, defaults, work } from "./completion_fixture.js";

const PARTS = lessonParts();
const at = (level, w, settings = {}, parts = PARTS, marks) => judge(countWork(w, parts, marks).counts, level, { ...defaults, ...settings });
const met = (...a) => at(...a).met;
const needs = (level, settings, parts) => Object.fromEntries(at(level, {}, settings, parts).parts.map((p) => [[p.type, p.colour].filter(Boolean).join(" "), `${p.need} of ${p.of}`]));
// everything a level needs and not one question more; without() then takes some away
const SHARED = { keywords: 1, concept: 2, exitA: 2 };
const JUST = {
  1: { ...SHARED, donow: 2, "activity green": 5, "practice green": 4 },
  2: { ...SHARED, donow: 3, "activity green": 6, "practice green": 5, "activity yellow": 5, "practice yellow": 4 },
  3: { ...SHARED, donow: 4, "activity yellow": 6, "practice yellow": 5, "activity red": 5, "practice red": 4 },
};
const just = (level, x = {}) => work(PARTS, { ...JUST[level], ...x });

test("what each level needs, with the default numbers", () => {
  const same = { keywords: "1 of 1", concept: "2 of 2", exitA: "2 of 2" };
  assert.deepEqual(needs(1), { donow: "2 of 4", ...same, "activity green": "5 of 6", "practice green": "4 of 5" });
  assert.deepEqual(needs(2), { donow: "3 of 4", ...same, "activity green": "6 of 6", "activity yellow": "5 of 6", "practice green": "5 of 5", "practice yellow": "4 of 5" });
  assert.deepEqual(needs(3), { donow: "4 of 4", ...same, "activity yellow": "6 of 6", "activity red": "5 of 6", "practice yellow": "5 of 5", "practice red": "4 of 5" });
  assert.deepEqual(needs(0), {});
});

test("complete at exactly what's needed; one question short in any section isn't", () => {
  for (const level of [1, 2, 3]) {
    assert.equal(met(level, just(level)), true, `level ${level}`);
    for (const [section, n] of Object.entries(JUST[level])) assert.equal(met(level, just(level, { [section]: n - 1 })), false, `level ${level}, one short in ${section}`);
  }
});

test("both L.O.s count together, and 70% rounds up: 7 of 10 where a lesson has 5 questions per colour in each", () => {
  assert.equal(needs(1, {}, lessonParts({ perColour: 5 }))["activity green"], "7 of 10");
  // all of L.O.1 and 2 of 3 in L.O.2, or the other way round
  const w = just(1, { "activity green": 6 });
  for (const gone of ["a0-green-1", "a1-green-2"]) assert.equal(met(1, { ...w, [gone]: undefined }), true);
  assert.equal(met(1, { ...w, "a0-green-0": undefined, "a1-green-2": undefined }), false);
});

test("Expected doesn't need Red unless it's switched on; then it needs Red's set number", () => {
  assert.equal(met(2, just(2)), true);
  assert.equal(met(2, just(2), { doneExpectedRed: true }), false);
  const red = needs(2, { doneExpectedRed: true, doneRed: 50 });
  assert.deepEqual([red["activity red"], red["practice red"]], ["3 of 6", "3 of 5"]);
  assert.deepEqual([needs(1, { doneExpectedRed: true })["activity red"], needs(3, { doneExpectedRed: true })["activity red"]], [undefined, "5 of 6"], "the other levels don't change");
});

test("each colour has its own set number, for activity and practice alike", () => {
  const s = { doneGreen: 50, doneYellow: 60, doneRed: 100 };
  assert.deepEqual([needs(1, s)["activity green"], needs(1, s)["practice green"]], ["3 of 6", "3 of 5"]);
  assert.deepEqual([needs(2, s)["activity green"], needs(2, s)["activity yellow"], needs(2, s)["practice yellow"]], ["6 of 6", "4 of 6", "3 of 5"]);
  assert.deepEqual([needs(3, s)["activity yellow"], needs(3, s)["activity red"], needs(3, s)["practice red"]], ["6 of 6", "6 of 6", "5 of 5"]);
  for (let n = 1; n <= 60; n++) for (let p = 10; p <= 100; p++) { // whole-number percents never round up by accident
    const parts = [{ type: "activity", colour: "green", lo: 1, questions: Array.from({ length: n }, (_, i) => `a0-green-${i}`) }];
    const need = at(1, {}, { doneGreen: p }, parts).parts[0].need;
    assert.ok(need * 100 >= n * p && (need - 1) * 100 < n * p, `${p}% of ${n}`);
  }
});

test("no pass mark by default: every answer can be wrong. With one, it's right out of marked in the colours the level needs", () => {
  const w = work(PARTS, JUST[1], { wrong: ["donow", "activity green", "practice green", "exitA"] });
  assert.equal(met(1, w), true);
  assert.deepEqual(at(1, w).passMark, null);
  const j = at(1, w, { donePassMark: 60 });
  assert.deepEqual([j.met, j.passMark], [false, { need: 60, now: 18 }]); // key words and 2 concept checks right, of 16
  // exactly the pass mark is enough
  const six = [{ type: "activity", colour: "green", lo: 1, questions: ["a0-green-0", "a0-green-1", "a0-green-2", "a0-green-3", "a0-green-4"] }];
  const of5 = (right) => Object.fromEntries(six[0].questions.map((k, i) => [k, { tries: 1, ok: i < right }]));
  assert.deepEqual([met(1, of5(3), { donePassMark: 60 }, six), met(1, of5(2), { donePassMark: 60 }, six)], [true, false]);
  // Red answers don't matter to Emerging
  assert.equal(met(1, { ...just(1), ...work(PARTS, { "activity red": 6 }, { wrong: ["activity red"] }) }, { donePassMark: 100 }), true);
});

test("past the set number, unanswered questions don't count against them; wrong answers still can", () => {
  const right5 = just(1);
  assert.equal(met(1, right5, { donePassMark: 95 }), true, "5 of 6 right, the 6th left out");
  const sixthWrong = { ...right5, "a1-green-2": { tries: 1, ok: false } };
  assert.equal(met(1, sixthWrong, { donePassMark: 95 }), false, "the 6th answered, and wrong");
  assert.equal(met(1, sixthWrong), true, "with no pass mark it makes no difference");
});

test("a blank answer isn't an attempt; a wrong one is", () => {
  const q = (st) => countWork({ dn0: st }, [{ type: "donow", questions: ["dn0"] }]).counts[0];
  assert.deepEqual(q({ tries: 1, ok: false, log: [{ v: ["(left blank)"], ok: false }] }), { type: "donow", of: 1, done: 0, right: 0, wrong: 0 });
  assert.equal(q({ tries: 1, ok: false, log: [{ v: ["  "], ok: false }] }).done, 0);
  assert.deepEqual(q({ tries: 1, ok: false, log: [{ v: ["7"], ok: false }] }), { type: "donow", of: 1, done: 1, right: 0, wrong: 1 });
  assert.equal(q({ tries: 2, ok: false, log: [{ v: ["(left blank)"] }, { v: ["7"] }] }).done, 1);
  assert.equal(q({ tries: 0, v: ["7"] }).done, 0, "typed but never checked");
});

test("a Do Now question with several parts is attempted only once every part is filled in, in one check", () => {
  const c = (...checks) => countWork({ dn0: { tries: checks.length, ok: false, log: checks.map((v) => ({ v, ok: false })) } }, [{ type: "donow", questions: ["dn0"] }]);
  const part = c(["(left blank)", "3"]);
  assert.deepEqual(part.counts[0], { type: "donow", of: 1, done: 0, right: 0, wrong: 0 }, "not attempted, so not marked wrong either");
  assert.equal(part.started, true, "but the lesson is started");
  assert.equal(c(["2", "3"]).counts[0].done, 1);
  assert.equal(c(["2", "(left blank)"], ["2", "3"]).counts[0].done, 1, "filled in on a later check");
  assert.equal(c(["2", "(left blank)"], ["(left blank)", "3"]).counts[0].done, 0, "never all at once");
  assert.equal(c([]).counts[0].done, 0);
  // two of the four needed at Emerging: one full and one half-filled isn't enough
  const w = just(1, { donow: 1 });
  assert.equal(met(1, { ...w, dn1: { tries: 1, ok: false, log: [{ v: ["5", "(left blank)"], ok: false }] } }), false);
  assert.equal(met(1, { ...w, dn1: { tries: 1, ok: false, log: [{ v: ["5", "6"], ok: false }] } }), true);
});

test("key words and concept checks are done only when all right, after any number of tries", () => {
  for (const [type, k] of [["keywords", "kwmatch"], ["concept", "cc0"]]) {
    const q = (st) => countWork({ [k]: st }, [{ type, questions: [k] }]);
    assert.equal(q({ tries: 3, ok: false, log: [{ ok: false }] }).counts[0].done, 0, type);
    assert.equal(q({ tries: 3, ok: false, log: [{ ok: false }] }).started, true, `${type}: tried, so the lesson is started`);
    assert.equal(q({ tries: 9, ok: true, log: [{ ok: true }] }).counts[0].done, 1, type);
  }
});

test("practice is done when they've marked their own work; seeing the answer isn't enough; the similar questions aren't needed", () => {
  const q = (s) => { const c = countWork(s, [{ type: "practice", colour: "green", questions: ["tp-bronze-0"] }]).counts[0]; return [c.done, c.right, c.wrong]; };
  assert.deepEqual(q({ "tp-bronze-0": { shown: true, shownAt: 5 } }), [0, 0, 0]);
  assert.deepEqual(q({ "tp-bronze-0": { shownAt: 5, markedAt: 6, tries: 1, ok: false, log: [{ v: ["2/4"], ok: false }] } }), [1, 0, 1]);
  assert.deepEqual(q({ "tp-bronze-0": { markedAt: 6, ok: false, ch: { hist: [1, 1, 1], done: true } } }), [1, 1, 0], "put right with similar questions");
  assert.deepEqual(q({ "tp-bronze-0": { markedAt: 6, ok: false }, "tp-bronze-0~t": { markedAt: 7, ok: true } }), [1, 1, 0], "right on its twin");
});

test("a similar activity question with new numbers: any go counts, and right on any go is right", () => {
  const q = (s) => { const c = countWork(s, [{ type: "activity", colour: "red", lo: 1, questions: ["a0-red-0"] }]).counts[0]; return [c.done, c.right, c.wrong]; };
  assert.deepEqual(q({ "a0-red-0": { ver: 1, hist: [{ ok: false, wrong: 3, tried: true }] }, "a0-red-0~1": { tries: 0 } }), [1, 0, 1]);
  assert.deepEqual(q({ "a0-red-0": { ver: 1, hist: [{ ok: true, tried: true }] }, "a0-red-0~1": { tries: 1, ok: false } }), [1, 1, 0]);
  assert.deepEqual(q({ "a0-red-0": { ver: 1, hist: [{ ok: false, tried: false }] } }), [0, 0, 0]);
});

test("exit ticket A is done when submitted, right or wrong; a written one isn't right or wrong until the teacher marks it", () => {
  const q = (st, marks) => { const c = countWork({ exA0: st }, [{ type: "exitA", questions: ["exA0"] }], marks).counts[0]; return [c.done, c.right, c.wrong]; };
  assert.deepEqual(q({ tries: 1, ok: false }), [1, 0, 1]);
  assert.deepEqual(q({ sub: 5 }), [1, 0, 0]);
  assert.deepEqual(q({ sub: 5 }, { exA0: 1 }), [1, 1, 0]);
  assert.deepEqual(q({}, { exA0: 0 }), [1, 0, 1], "the teacher's fail makes it done too");
});

test("not needed at any level: multiple choice, hinge, spot the mistake, We do, problem solving, extension, Exit ticket B. They do count as having started", () => {
  const w = { mc0: { pick: 1, log: [{ t: 1, i: 1 }] } };
  const c = countWork(w, PARTS);
  assert.equal(c.started, true);
  assert.equal(c.counts.reduce((n, x) => n + x.done, 0), 0);
  for (const k of ["exB0", "prob0", "wd0"]) assert.equal(countWork({ [k]: { tries: 1, log: [{ v: ["3"] }] } }, PARTS).started, true, k);
  for (const s of [{}, { np: { dn0: [1] }, redoWas: {}, dn0: { v: [], tries: 0 } }, { dn0: { tries: 1, log: [{ v: ["(left blank)"] }] } }]) assert.equal(countWork(s, PARTS).started, false, JSON.stringify(s));
});

test("a section a lesson doesn't have is skipped", () => {
  const parts = PARTS.filter((p) => p.type !== "keywords" && p.type !== "practice");
  assert.deepEqual(Object.keys(needs(1, {}, parts)), ["donow", "concept", "activity green", "exitA"]);
});

test("saved work that isn't what a lesson page writes is never an error", () => {
  const odd = [null, [], "x", 7, { dn0: null }, { dn0: [], kwmatch: "yes", cc0: 1 }, { dn0: { tries: "2", log: "x" } }, { dn0: { tries: 1, log: [null, 4, { v: [null, {}, []] }] } },
    { "a0-green-0": { ver: "__proto__", hist: [null, 3, { tried: 1 }] } }, { "a0-green-0": { hist: { length: 9 } }, "tp-bronze-0": { ch: 4 } }, JSON.parse('{"__proto__":{"dn0":{"tries":1}}}')];
  for (const s of odd) for (const level of [0, 1, 2, 3]) assert.equal(typeof met(level, s), "boolean");
});
