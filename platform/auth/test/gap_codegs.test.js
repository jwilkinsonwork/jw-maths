// The rules that haven't changed, side by side with today's Code.gs: how a strengths status is worked out, what each
// answer in Mind the Gap does, and the next Monday. The only differences allowed are the ones J agreed, listed where they matter.
import { test } from "node:test";
import assert from "node:assert/strict";
import { codeGs } from "./today.js";
import { newRecord, addEvidence, clearTopic, labelOf, WEEK } from "../src/strengths.js";
import { newRow, step } from "../src/gapRules.js";
import { nextMonday } from "../src/due.js";

const today = codeGs();
let seed = 11;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const pick = (list) => list[Math.floor(rnd() * list.length)];
const plain = (x) => JSON.parse(JSON.stringify(x));
const DAY = 864e5, START = Date.parse("2026-09-07T09:00:00Z");

test("strengths: 3,000 made-up histories come out the same", () => {
  const seen = {};
  for (let run = 0; run < 3000; run++) {
    const old = today.mastNew(), mine = newRecord();
    let t = START;
    for (let i = 0; i < 1 + Math.floor(rnd() * 12); i++) {
      t += rnd() * pick([1, 6, 20, 60]) * DAY;
      const source = pick(["lesson", "lesson", "exit", "exitB", "marked", "fix", "test", "check", "relearn", "revise", "teacher"]);
      const out = source === "teacher" ? pick([1, 1, 1, 0]) : pick([1, 1, 4, 9]), right = source === "teacher" ? (out ? pick([0, 1]) : 0) : Math.round(rnd() * out * 2) / 2;
      const ref = ["lesson", "exit", "exitB", "teacher"].includes(source) ? `${source}:${pick([1, 2])}` : `${source}:${i}`;
      today.mastApply(old, { t, src: source, right, out, ref });
      // agreed difference (J, 25 Dec 2026): only an exit ticket a teacher marked confirms an improving topic, so these are
      addEvidence(mine, { t, source, right, out, ref, teacher: source === "exit" });
      seen[mine.st] = (seen[mine.st] || 0) + 1;
      const { act, ...rest } = plain(old), { act: myAct, ...myRest } = plain(mine);
      assert.deepEqual(myRest, rest, `run ${run}, step ${i}`);
      assert.deepEqual(Object.fromEntries(Object.entries(myAct).map(([k, e]) => [k, e.slice(0, 4)])), act);
    }
  }
  for (const st of ["needs", "improving", "developing", "secure", "none"]) assert.ok(seen[st] > 100, `${st}: ${seen[st]}`);
});

test("strengths: an exit ticket the computer marked no longer confirms an improving topic; one a teacher marked does", () => {
  const run = (teacher) => {
    const S = newRecord();
    addEvidence(S, { t: 1, source: "lesson", right: 0, out: 4, ref: "H:a" });
    addEvidence(S, { t: 1 + 90 * DAY, source: "lesson", right: 9, out: 9, ref: "H:b" });
    for (let i = 0; i < 3; i++) addEvidence(S, { t: 1 + (91 + i) * DAY, source: "exit", right: 1, out: 1, ref: `E:${i}`, teacher });
    return S.st;
  };
  assert.deepEqual([run(false), run(true)], ["improving", "secure"]);
});

test("strengths: student Z, day by day, as J agreed it", () => {
  const flagged = Date.parse("2027-01-15T15:00:00Z"), at = (iso) => Date.parse(`${iso}T10:00:00Z`);
  const z = () => {
    const S = newRecord();
    addEvidence(S, { t: flagged, source: "lesson", right: 3, out: 9, ref: "H:MA-Y8-U5-L3#1" });
    return addEvidence(S, { t: flagged, source: "exit", right: 0, out: 1, ref: "E:MA-Y8-U5-L3:exA0" });
  };
  assert.deepEqual([z().st, z().flag], ["needs", flagged]);
  const clear = (S, day) => clearTopic(S, { t: at(day), topic: "MA-Y8-U5-L3#1", addedAt: flagged }), perfectTest = (S) => addEvidence(S, { t: at("2027-02-12"), source: "test", right: 4, out: 4, ref: "T:1" });
  assert.equal(clear(z(), "2027-01-19").st, "improving");
  assert.equal(clear(z(), "2027-01-25").st, "secure");
  assert.equal(perfectTest(clear(z(), "2027-01-19")).st, "secure");
  assert.equal(perfectTest(z()).st, "improving", "without the clear, the bad first lesson still drags it down");
  // exactly a week is a week
  assert.equal(clearTopic(z(), { t: flagged + WEEK, topic: "x", addedAt: flagged }).st, "secure");
  assert.equal(clearTopic(z(), { t: flagged + WEEK - 1, topic: "x", addedAt: flagged }).st, "improving");
  // a later bad test pulls it down; clearing never lowers a status; never flagged: the day it went on the list
  const bad = addEvidence(clear(z(), "2027-01-25"), { t: at("2027-02-12"), source: "test", right: 0, out: 4, ref: "T:1" });
  assert.equal(bad.st, "needs");
  const secure = addEvidence(newRecord(), { t: flagged, source: "lesson", right: 9, out: 9, ref: "H:x" });
  assert.equal(clearTopic(secure, { t: flagged + DAY, topic: "x", addedAt: flagged }).st, "secure");
  const developing = () => addEvidence(newRecord(), { t: flagged, source: "lesson", right: 6, out: 9, ref: "H:x" });
  assert.equal(developing().st, "developing");
  assert.equal(clearTopic(developing(), { t: flagged + 8 * DAY, topic: "x", addedAt: flagged }).st, "secure");
  assert.equal(clearTopic(developing(), { t: flagged + 8 * DAY, topic: "x", addedAt: flagged + 5 * DAY }).st, "improving");
  assert.deepEqual([labelOf("secure", 1), labelOf("improving", 2), labelOf("needs", 3), labelOf("secure", null)], ["Secure (Emerging)", "Improving (Expected)", "Needs work", "Secure"]);
});

test("Mind the Gap: 20,000 answers move the level, the run and the kinds of question just as today, on the new 1-3 scale", () => {
  const seen = { up: 0, down: 0 };
  for (let run = 0; run < 1000; run++) {
    const old = today.gapNew(), level = pick([0, 1, 2]), prov = level === 1 && rnd() < 0.5 ? 1 : 0;
    today.gapEnter(old, "lesson", level, prov, [], 1, "U5-L1");
    old.got = 0; // agreed difference: nothing counts as reached until they've had 5 in a row
    const g = Object.assign(newRow(), { listed: true, level: level + 1 });
    g.s.prov = prov;
    for (let i = 0; i < 20; i++) {
      const right = rnd() < 0.75, type = pick([0, 1, 2]);
      today.gapTypeHit(old, old.lv, type, right);
      today.gapStep(old, right);
      const out = step(g, { id: `q${i}`, type }, right, { t: 1, gapLevel: 3 });
      if (out.up) seen.up++;
      if (out.down) seen.down++;
      assert.deepEqual([g.level - 1, g.reached, g.s.run, g.s.prov, g.s.tries, g.s.n, g.s.ok], [old.lv, old.got, old.run, old.prov, old.tries, old.n, old.ok], `run ${run}, answer ${i}`);
      assert.deepEqual(g.s.typ, Object.fromEntries(Object.entries(plain(old.typ)).map(([k, v]) => [`${+k[0] + 1}${k.slice(1)}`, v])));
    }
  }
  assert.ok(seen.up > 500 && seen.down > 50, JSON.stringify(seen));
});

test("the next Monday at 8am: the same for every hour of two years, with holidays", () => {
  const holidays = [{ from: "2026-10-26", to: "2026-10-30" }, { from: "2026-12-21", to: "2027-01-03" }, { from: "2027-03-29", to: "2027-04-09" }, { from: "2027-07-21", to: "2027-08-31" }];
  const old = codeGs({ holidays });
  let n = 0;
  for (let t = Date.parse("2026-09-01T00:30:00Z"); t < Date.parse("2028-09-01T00:00:00Z"); t += 5 * 36e5, n++) assert.equal(nextMonday(t, holidays), old.nextMonday(t), new Date(t).toISOString());
  assert.ok(n > 3000);
});
