// What's kept of a unit test, and what it does to the strengths record and Mind the Gap, side by side with today's page and
// Code.gs, for made-up answers to real tests in every unit. The differences J agreed (25 Dec 2026) are listed where they matter.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readBanks } from "../../db/scripts/test_banks.js";
import { buildTest } from "../src/testBuild.js";
import { boxesOf } from "../src/testMarking.js";
import { markTest, detailsOf, stepsOf, reachedIn } from "../src/testResults.js";
import { testEvidence } from "../src/strengths.js";
import { newRow, testFinding, bringUpToDate } from "../src/gapRules.js";
import { codeGs, pageTests, pageBank, dice, toToday, fromToday } from "./today.js";

const plain = (x) => JSON.parse(JSON.stringify(x)), T = Date.parse("2026-12-14T10:00:00Z");
const today = codeGs(), kept = {};
Object.assign(today, {
  canRead: () => true, utRows: () => [], LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {}, hasLock: () => false }) },
  sheetOf: () => ({ appendRow: (r) => { kept.row = r; } }), mastAdd: (cls, name, evs) => { kept.evidence = evs; }, gapOn: (o) => /^(Y\d+-)?U\d+-L\d+#[1-9]\d*$/.test(o), // every unit, not only the ones on trial
  gapEdit: (cls, name, fn) => { const rows = {}; fn((o) => (rows[o] ||= today.gapNew())); kept.gap = rows; },
});
today.Utilities.getUuid = () => "t1";
const random = dice(77);
const right = (p) => (p.t === "yn" || p.t === "choice" ? p.v : p.t === "ratio" ? p.v.join(":") : p.t === "ex" ? String(p.eg) : p.k || String(p.v));
const some = (p, good) => { const r = random(); return r < good ? right(p) : r > 0.93 ? null : p.t === "yn" ? !p.v : p.t === "choice" ? 0 : p.t === "ratio" ? "1:99" : String(Math.floor(random() * 50)); };

// the same test on both sides, answered the same way: { ours: { questions, answers ... }, page: what the page would send }
function sit(bank, page, good) {
  const lessons = [...new Set(bank.questions.map((q) => q.lesson_id).filter(Boolean))], seed = Math.floor(random() * 1e9), byId = new Map(bank.questions.map((q) => [q.id, q]));
  const theirs = pageTests({ random: dice(seed) }), items = theirs.buildTest(page, toToday(lessons), false);
  const questions = buildTest(bank.questions, lessons, { random: dice(seed) }).map(({ id, shown }) => { const q = byId.get(id); return { id, kind: q.kind, lesson: q.lesson_id, lo: q.lo, level: q.level, marks: q.marks, shown, content: q.content }; });
  const answers = questions.map((q) => (random() < 0.05 ? [] : boxesOf(q).map((p) => some(p, good)))), then = answers.map((a, i) => (i < 11 ? a : [])), seconds = random() < 0.5 ? 1700 : 2100;
  const st = { items, ans: answers, at: answers.map((a) => (a.some((v) => v !== null) ? 1 : 0)), snap: seconds > 1800 ? then : null, elapsed: seconds * 1000, unit: toToday(bank.unit).toLowerCase(), name: "Unit", calc: false };
  return { questions, answers, seconds, answers_at_limit: seconds > 1800 ? then : null, st, sent: plain(theirs.result(st)), voided: plain(theirs.voidRec(st, "x")) };
}

const pages = Object.fromEntries(readBanks().map((b) => [b.unit, { bank: b, page: pageBank(b.unit) }]));
test("the score, the score at 30 minutes and every question's row are what today's sheet would hold; so is how far a stopped test got", () => {
  let over = 0, less = 0;
  for (const { bank, page } of Object.values(pages)) for (let i = 0; i < 6; i++) {
    const x = sit(bank, page, 0.3 + 0.1 * i), m = markTest(x);
    today.utSubmit({ cls: "8X2", name: "Test, One", unit: x.st.unit, unitName: "Unit", items: x.sent.items, dg: x.sent.dg, inTime: x.sent.inTime, secs: x.sent.secs });
    const [, , , , , , , score, max, inTime, secs, , details, steps] = kept.row;
    assert.deepEqual([m.score, m.outOf, Math.min(m.score, m.atLimit), x.seconds], [score, max, inTime, secs]);
    // agreed difference: an L.O. the lesson hasn't got (MA-Y8-U7-L1's third) counts as none
    const theirs = fromToday(JSON.parse(details)).map((d) => (d.l === "MA-Y8-U7-L1" && d.o === 3 ? { ...d, o: 0 } : d.l === "X" ? { ...d, o: 0 } : d));
    assert.deepEqual(plain(detailsOf(x.questions, x.answers, m.marked)), theirs);
    assert.deepEqual(plain(stepsOf(x.questions, m.marked)), fromToday(JSON.parse(steps)));
    const r = reachedIn(x.answers);
    assert.deepEqual([r.reached, r.answered, x.questions.length], [x.voided.reached, x.voided.answered, x.voided.of]);
    if (m.over) over++;
    if (m.atLimit < m.score) less++;
  }
  assert.ok(over > 10 && less > 10, `${over} over time, ${less} with fewer marks at 30 minutes`);
});

test("the strengths record and Mind the Gap, for a student at Exceeding in both, whose every question counts: as Code.gs does it", () => {
  let topics = 0, weak = 0;
  for (const { bank, page } of Object.values(pages)) for (let i = 0; i < 4; i++) {
    const x = sit(bank, page, 0.45), m = markTest(x), details = detailsOf(x.questions, x.answers, m.marked);
    // agreed differences: a question with no L.O. (today "the lesson as a whole", #0) or a wrong one is in the score only
    const items = details.map(({ ...d }) => d).filter((d) => d.l === "X" || d.o);
    const theirs = fromToday(plain(today.mastFromTest("t1", T, toToday(items)))), asked = x.questions.flatMap((q, n) => (q.lesson && q.lo ? [{ topic: `${q.lesson}#${q.lo}`, title: "", level: q.level, marks: q.marks, got: details[n].got, slot: q.kind.split("|")[1] }] : []));
    const ours = testEvidence("t1", asked, { level: 3, gapLevel: 3 }).map((e) => ({ obj: e.topic, src: e.source, right: e.right, out: e.out, ref: e.ref, t: T, detail: e.detail }));
    assert.deepEqual(ours, theirs.map(({ obj, src, right: r, out, ref, t, detail }) => ({ obj, src, right: r, out, ref, t, detail })));
    topics += ours.length;

    today.gapFromTest("8X2", "Test, One", toToday(items), T);
    const mine = {};
    for (const [topic, qs] of Map.groupBy(asked, (q) => q.topic)) {
      const g = newRow(), found = testFinding(g, "t1", qs.filter((q) => q.got < q.marks).map((q) => ({ level: q.level, up: /^\d+-(green|yellow|red)-\d+$/.test(q.slot) ? [`s:${q.slot}`] : [] })), 3);
      if (!found) continue;
      bringUpToDate(g, { found: [found], own: false }, { t: T, lesson: null, gapLevel: 3, stays: false, hasQuestions: true });
      mine[topic] = { level: g.level, up: [...g.s.up].sort(), listed: g.listed, prov: g.s.prov };
      weak++;
    }
    assert.deepEqual(mine, Object.fromEntries(Object.entries(fromToday(plain(kept.gap))).map(([o, S]) => [o, { level: S.lv + 1, up: [...new Set(S.up)].sort(), listed: !!S.in, prov: S.prov }])));
  }
  assert.ok(topics > 200 && weak > 100, `${topics} topics, ${weak} sent to Mind the Gap`);
});

test("J's rule for harder questions: strengths by lesson level, Mind the Gap by Mind the Gap level", () => {
  const q = (level, got, marks = 1) => ({ topic: "MA-Y8-U5-L1#1", title: "T", level, marks, got });
  const [easy, medium, hard] = [1, 2, 3];
  const strength = (qs, level, gapLevel = 3) => { const [e] = testEvidence("t1", qs, { level, gapLevel }); return e ? [e.right, e.out] : null; };
  // his example: Exceeding, with Mind the Gap at Emerging, gets a hard question wrong
  assert.deepEqual(strength([q(hard, 0)], 3), [0, 1], "it lowers their strengths record");
  assert.equal(testFinding(newRow(), "t1", [{ level: hard, up: [] }], 1), null, "and doesn't send them to Mind the Gap");
  // a wrong answer above their lesson level is left out; a right one at any level always counts
  assert.equal(strength([q(hard, 0)], 2), null);
  assert.deepEqual(strength([q(easy, 1), q(hard, 0, 3), q(hard, 3, 3)], 2), [4, 4]);
  assert.deepEqual(strength([q(medium, 0), q(hard, 1)], 1), [1, 1]);
  assert.deepEqual(strength([q(medium, 1, 2)], 2), [1, 2], "some of the marks, at their level: as today");
  assert.equal(strength([q(hard, 2, 3)], 2), null, "some of the marks, above their level: not fully right, so it's left out");
  // no lesson level set: their Mind the Gap level decides, and only then
  assert.deepEqual(strength([q(easy, 0), q(medium, 0), q(hard, 0)], 0, 2), [0, 2]);
  assert.deepEqual(strength([q(easy, 0), q(medium, 0), q(hard, 1)], null, 1), [1, 2], "a right one still always counts");
  assert.deepEqual(strength([q(easy, 0), q(medium, 0)], 1, 3), [0, 1], "with a lesson level, the Mind the Gap level makes no difference");
  assert.deepEqual(strength([q(easy, 0), q(easy, 1)], 0, 0), [1, 1], "Mind the Gap off as well: nothing's at or below either, so only right answers count");
  assert.equal(testFinding(newRow(), "t1", [{ level: medium, up: [] }, { level: easy, up: ["s:0-green-0"] }], 2).level, 1, "they start at the lowest one they got wrong");
  assert.deepEqual(testFinding(newRow(), "t1", [{ level: hard, up: ["a"] }, { level: medium, up: ["b"] }], 2), { why: "test:t1", level: 2, prov: false, up: ["b"] });
});
