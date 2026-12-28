// A teacher's ✓ or ✗ that's changed or rubbed out: its effect is always undone (J, 27 Dec 2026). The strengths record and Mind the
// Gap are as if it had never been pressed. Made-up topics, the rules only: no server. The same through real pages and requests,
// and completion, are in marking.test.js.
import { test } from "node:test";
import assert from "node:assert/strict";
import { newRecord, play, remark } from "../src/strengths.js";
import { newRow, lessonFindings, doNowFinding, bringUpToDate, markChanged, removeFromList, step } from "../src/gapRules.js";

const DAY = 864e5, T0 = Date.UTC(2027, 0, 4, 9);
let seed = 7;
const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }, pick = (list) => list[Math.floor(rand() * list.length)];

// ---------- the strengths record ----------

const fresh = () => ({ S: newRecord(), clearedAt: null, clearedLevel: null });
const says = (r) => { const { was, ...S } = r.S; return structuredClone({ S, clearedAt: r.clearedAt?.getTime() ?? null, clearedLevel: r.clearedLevel }); };
const A = "E:MA-Y8-U5-L1:exA0", B = "E:MA-Y8-U5-L1:exB0", OTHER = "E:MA-Y8-U5-L1:exA1", H = "H:MA-Y8-U5-L1#1";
const mark = (t, ref, right) => ({ t, source: "exit", right, out: 1, ref, teacher: true });
const work = (t, right) => ({ t, source: "lesson", right, out: 6, ref: H }), unitTest = (t, right) => ({ t, source: "test", right, out: 3, ref: `T:${t}` });
const run = (r, ...events) => { for (const e of events) play(r, [e]); return r; };
const to = (r, ref, right) => remark(r, new Map([[ref, right]]));

test("J's case: Improving, then ✓ by mistake makes it Secure. Rubbed out, or changed to ✗ and rubbed out, it's Improving again", () => {
  const start = () => run(fresh(), work(T0, 2), work(T0 + DAY, 5)), before = says(start());
  assert.equal(before.S.st, "improving");
  for (const thenCross of [false, true]) {
    const r = run(start(), mark(T0 + 9 * DAY, A, 1));
    assert.equal(r.S.st, "secure", "the ✓ counts while it stands");
    if (thenCross) {
      to(r, A, 0); play(r, [mark(T0 + 9 * DAY + 1, A, 0)]);
      assert.deepEqual(says(r), says(run(start(), mark(T0 + 9 * DAY + 1, A, 0))), "changed to ✗: as if only the ✗ had been pressed");
    }
    assert.equal(to(r, A, null), true);
    assert.deepEqual(says(r), before);
  }
});

test("✗ by mistake: a topic that was Secure, by its work, by a judgement or cleared in Mind the Gap, is Secure again, with its level", () => {
  const ways = {
    work: [work(T0, 5)],
    judgement: [work(T0, 1), { t: T0 + 1, source: "teacher", right: 1, out: 1, ref: "J:MA-Y8-U5-L1#1" }],
    cleared: [work(T0, 1), { t: T0 + 9 * DAY, clear: true, level: 1, topic: "MA-Y8-U5-L1#1", addedAt: T0 }],
  };
  for (const [name, events] of Object.entries(ways)) {
    const r = run(fresh(), ...events), before = says(r);
    assert.equal(before.S.st, "secure", name);
    play(r, [mark(T0 + 10 * DAY, A, 0)]);
    assert.notEqual(r.S.st, "secure", `${name}: the ✗ counts while it stands`);
    assert.equal(to(r, A, null), true);
    assert.deepEqual(says(r), before, name);
  }
});

test("only the mark that's changed goes: another question's stands, and one that never had a mark changes nothing", () => {
  const r = run(fresh(), unitTest(T0, 3), mark(T0 + 1, A, 0), mark(T0 + 2, B, 0));
  assert.equal(to(r, OTHER, null), false);
  assert.equal(to(r, A, 0), false, "still the same mark");
  assert.equal(to(r, A, null), true);
  assert.deepEqual(says(r), says(run(fresh(), unitTest(T0, 3), mark(T0 + 2, B, 0))));
  assert.equal(to(r, B, null), true, "and that one can still be taken back");
  assert.equal(r.S.st, "secure");
});

test("a Do Now answer that counted only because of a mark stops counting: one right answer doesn't make a new topic Secure", () => {
  const r = run(fresh(), mark(T0, A, 0), { t: T0 + 9 * DAY, source: "donow", right: 1, out: 1, ref: "D:MA-Y8-U5-L4:MA-Y8-U5-L1|exA0" });
  to(r, A, null);
  assert.deepEqual([r.S.st, r.S.act], ["none", {}]);
});

test("3,000 made-up topics: marks go on, change and are rubbed out among everything else, and only the one that stands at the end counts", () => {
  let changed = 0;
  for (let n = 0; n < 3000; n++) {
    let t = T0, r = fresh(), stands = null; // what stands on A
    const log = [], first = {}; // everything that happened, and when each mark on A was first given
    const event = () => pick([
      () => work(t, Math.floor(rand() * 7)), () => unitTest(t, Math.floor(rand() * 4)),
      () => ({ t, source: "donow", right: pick([0, 0.5, 1]), out: 1, ref: `D:${t}` }),
      () => ({ t, source: "teacher", right: pick([0, 1]), out: pick([0, 1]), ref: "J:MA-Y8-U5-L1#1" }),
      () => ({ t, clear: true, level: pick([1, 2, 3]), topic: "MA-Y8-U5-L1#1", addedAt: t - Math.floor(rand() * 20 * DAY) }),
      () => (log.some((e) => e.ref === OTHER) ? work(t, 6) : mark(t, OTHER, pick([0, 1]))), // another question's mark stands throughout
    ])();
    for (let i = 0; i < 12; i++) {
      t += Math.floor(rand() ** 3 * 12 * DAY) + 1;
      if (rand() < 0.4) {
        const next = pick([0, 1, null].filter((v) => v !== stands)), again = next !== null && first[next];
        to(r, A, stands = next);
        if (next !== null && !again) { first[next] = mark(t, A, next); log.push(first[next]); play(r, [first[next]]); }
      } else { const e = event(); log.push(e); play(r, [e]); }
      r.S = JSON.parse(JSON.stringify(r.S)); // stored and read back in between, as PostgreSQL does
    }
    const only = (ref) => log.filter((e) => e.ref !== ref || e === first[stands]);
    assert.deepEqual(says(r), says(run(fresh(), ...only(A))), `topic ${n}`);
    if (JSON.stringify(says(run(fresh(), ...log))) !== JSON.stringify(says(r))) changed++;
  }
  assert.ok(changed > 1000, `taking them back had made a difference in many of them (${changed})`);
});

// ---------- Mind the Gap ----------

const person = { level: 2, gapLevel: 3, settings: { gapF: 70, doneYellow: 70, doneGreen: 70, doneRed: 70 } }, L = "MA-Y8-U5-L1";
// their lesson: Ticket A as marked, and whether Yellow went badly
const lesson = (right, { yellow = 1, b = null } = {}) => {
  const q = (k, m) => ({ k, lo: 1, went: m === null ? 0 : m ? 1 : 3, submitted: true, teacher: m !== null, type: 0 });
  return { work: [0, 1, 2].map((i) => ({ k: `a0-yellow-${i}`, lo: 1, colour: "yellow", went: yellow })), exitA: [q("exA0", right)], exitB: [q("exB0", b)], donow: [] };
};
const x = (t, gapLevel = 3) => ({ t, lesson: L, gapLevel, stays: false, hasQuestions: true });
const check = (g, r, t, gapLevel) => bringUpToDate(g, { ...lessonFindings(r, 1, { ...person, gapLevel: gapLevel ?? 3 }, { counts: () => true, unfinished: false }), own: true }, x(t, gapLevel));
const press = (g, was, right, t, { question = "exA0", gapLevel, ...more } = {}) => { const r = lesson(right, more); return markChanged(g, r, { question, was }, x(t, gapLevel), () => check(g, r, t, gapLevel)); };
const plain = ({ s: { marks, ...s }, ...g }) => structuredClone({ ...g, s });
const answers = (g, list, t) => { list.forEach((ok, i) => step(g, { id: `${t}-${i}`, type: 0 }, ok, { t: t + i, gapLevel: 3 })); };
const listed = (level, reached, count) => { // on the list for a unit test, this far on
  const g = newRow();
  bringUpToDate(g, { found: [{ why: "test:1", level: 1, prov: false, up: [] }], own: false }, x(T0));
  Object.assign(g, { level, reached }); g.s.run = count; g.s.n = 10;
  return g;
};

test("Mind the Gap: a ✗ sent them back from Exceeding to Expected. Taken back, they're where they were, 4 in a row", () => {
  const g = listed(3, 2, 4), before = plain(g);
  press(g, null, 0, T0 + DAY);
  assert.deepEqual([g.level, g.reached, g.s.run, Object.keys(g.reasons)], [2, 1, 0, ["test:1", "exit-wrong"]]);
  press(g, 0, null, T0 + DAY + 1);
  assert.deepEqual(plain(g), before);
  // and if they've answered some since, they keep whichever is further on
  press(g, null, 0, T0 + 2 * DAY); answers(g, [true, true], T0 + 2 * DAY);
  press(g, 0, 1, T0 + 3 * DAY);
  assert.deepEqual([g.level, g.reached, g.s.run, g.s.n, Object.keys(g.reasons)], [3, 2, 4, 12, ["test:1"]]);
  const h = listed(3, 2, 1);
  press(h, null, 0, T0 + 2 * DAY); answers(h, [true, true, true, true, true, true, true, true], T0 + 2 * DAY);
  press(h, 0, null, T0 + 3 * DAY);
  assert.deepEqual([h.level, h.reached, h.s.run], [3, 2, 3], "they'd got further by themselves");
});

test("Mind the Gap: a ✓ by mistake took a topic off. Taken back, it's on again with their progress, on Ticket A or Ticket B", () => {
  for (const question of ["exA0", "exB0"]) {
    const g = newRow();
    press(g, null, 0, T0); answers(g, [true, true, true, true, true, true, true], T0 + 1);
    const before = plain(g);
    assert.deepEqual([g.listed, g.level, g.reached, g.s.run], [true, 3, 2, 2]);
    if (question === "exA0") press(g, 0, 1, T0 + DAY); else press(g, null, 0, T0 + DAY, { question, b: 1 });
    assert.equal(g.listed, false, "off");
    if (question === "exA0") press(g, 1, 0, T0 + DAY + 1); else press(g, 1, 0, T0 + DAY + 1, { question, b: null });
    assert.deepEqual(plain(g), before, question);
  }
  // a Do Now put it back on in between: their progress from before still counts, and so does the new reason
  const g = newRow();
  press(g, null, 0, T0); answers(g, [true, true, true, true, true, true, true], T0 + 1); press(g, 0, 1, T0 + DAY);
  bringUpToDate(g, { found: [doNowFinding(g, "MA-Y8-U5-L4", [{ level: 1, up: [] }], 3)], own: false }, x(T0 + 2 * DAY));
  assert.deepEqual([g.level, g.reached, g.s.run], [2, 0, 0]);
  press(g, 1, 0, T0 + 3 * DAY);
  assert.deepEqual([g.level, g.reached, g.s.run, Object.keys(g.reasons).sort()], [3, 2, 2, ["donow:MA-Y8-U5-L4", "exit-wrong"]]);
});

test("Mind the Gap: ✗, then ✓, and weeks later ✗ again. It's the first ✗ back again, so they aren't sent back for it; rubbed out, nothing is left of it", () => {
  const g = newRow();
  press(g, null, 0, T0); press(g, 0, 1, T0 + 1);
  bringUpToDate(g, { found: [{ why: "test:1", level: 1, prov: false, up: [] }], own: false }, x(T0 + 9 * DAY));
  answers(g, Array(12).fill(true), T0 + 10 * DAY);
  const before = plain(g);
  assert.deepEqual([g.level, g.reached, g.s.run], [3, 2, 2]);
  press(g, 1, 0, T0 + 20 * DAY);
  assert.deepEqual([g.level, g.reached, g.s.run, Object.keys(g.reasons).sort()], [3, 2, 2, ["exit-wrong", "test:1"]]);
  press(g, 0, null, T0 + 21 * DAY);
  assert.deepEqual([g.level, g.reached, g.s.run, g.reasons], [3, 2, 2, before.reasons]);
});

test("Mind the Gap: what isn't the mark's doing stays as it is", () => {
  // handed in with a weak Yellow while a ✗ stood: the topic stays on for Yellow
  const g = newRow();
  press(g, null, 0, T0); check(g, lesson(0, { yellow: 3 }), T0 + 1);
  press(g, 0, 1, T0 + 2, { yellow: 3 });
  assert.deepEqual([g.listed, Object.keys(g.reasons)], [true, ["wrong-yellow"]]);
  // they took it off their list themselves: it doesn't come back with old progress
  const h = listed(3, 2, 4);
  press(h, null, 0, T0 + DAY); removeFromList(h, T0 + 2 * DAY);
  press(h, 0, null, T0 + 3 * DAY);
  assert.deepEqual([h.listed, h.reasons], [false, {}]);
  // they dropped a level by their own answers, not because of the ✗
  const k = newRow();
  bringUpToDate(k, { found: [{ why: "donow:MA-Y8-U5-L3", level: 2, prov: true, up: [] }], own: false }, x(T0));
  press(k, null, 0, T0 + 1); answers(k, [false, false], T0 + 2);
  assert.equal(k.level, 1);
  press(k, 0, null, T0 + DAY);
  assert.deepEqual([k.level, Object.keys(k.reasons)], [1, ["donow:MA-Y8-U5-L3"]]);
});

test("Mind the Gap, 3,000 made-up rows: marks go on and off, on and off the list, on or paused, and with none left the row is as it was", () => {
  let changed = 0;
  for (let n = 0; n < 3000; n++) {
    const level = pick([1, 2, 3]), gapLevel = pick([0, 2, 3, 3]), g = rand() < 0.3 ? newRow() : listed(level, pick([0, level - 1]), pick([0, 1, 2, 3, 4])), yellow = pick([1, 1, 3]);
    check(g, lesson(null, { yellow }), T0 + 1, gapLevel);
    const before = plain(g);
    let stands = null;
    for (let i = 0; i < 5; i++) {
      const next = i === 4 ? null : pick([0, 1, null].filter((v) => v !== stands));
      if (next === stands) continue;
      press(g, stands, next, T0 + DAY + i, { yellow, gapLevel });
      if (JSON.stringify(plain(g)) !== JSON.stringify(before)) changed++;
      stands = next;
      g.s = JSON.parse(JSON.stringify(g.s));
    }
    assert.deepEqual(plain(g), before, `row ${n}`);
  }
  assert.ok(changed > 1500, `${changed}`);
});
