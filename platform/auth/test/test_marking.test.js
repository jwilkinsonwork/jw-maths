// Marking a unit test: the server gives exactly the marks today's page does, for every question in every published bank:
// right answers, wrong ones, steps right but not the end, a wrong step followed through, the wrong form, and blanks.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readBanks, readBank } from "../../db/scripts/test_banks.js";
import { markQuestion, boxesOf, answerText, rightAnswer, numberRightButForm, compile } from "../src/testMarking.js";
import { groupOf } from "../src/testResults.js";
import { pageTests, dice } from "./today.js";

const page = pageTests(), banks = readBanks(), random = dice(20261225);
const right = (p) => (p.t === "yn" || p.t === "choice" ? p.v : p.t === "ratio" ? p.v.join(":") : p.t === "ex" ? String(p.eg) : p.k || String(p.v));
const wrong = (p) => (p.t === "yn" ? !p.v : p.t === "choice" ? (p.v + 1) % p.o.length : p.t === "ratio" ? `${p.v[0] + 1}:${p.v.slice(1).join(":")}` : p.t === "ex" ? "99999999" : String(Number(p.v) + 1));
// the page's own shape of a question that's been asked
const asPage = (q, c) => ({ m: q.marks, v: q.shown, q: { p: c.parts, sp: c.steps || undefined, fx: c.follow, mk: c.marking, pw: c.weights || undefined, d: c.depends } });

test("every question in every bank gets the same marks as today, however it's answered", () => {
  let n = 0, followed = 0, partly = 0;
  for (const b of banks) for (const row of b.questions) {
    for (const shown of row.stepped ? ["s", "p"] : [""]) {
      const q = { marks: row.marks, shown, content: row.content }, it = asPage(q, row.content), boxes = boxesOf(q);
      assert.deepEqual(boxes, page.partsOf(it));
      const goes = [boxes.map(right), boxes.map(wrong), [], boxes.map(() => null), boxes.map(() => ""), boxes.map((p, i) => (i === boxes.length - 1 ? wrong(p) : right(p))), boxes.map((p, i) => (i ? right(p) : wrong(p))), boxes.map((p) => (random() < 0.5 ? right(p) : random() < 0.5 ? wrong(p) : null))];
      if (shown === "s" && row.content.follow) { // the first step wrong, then a final answer that follows from it
        const s = row.content.steps.slice(0, -1).map((p, i) => Number(p.v) + (i ? 0 : 1)), end = compile(row.content.follow)(s);
        goes.push([...s.map(String), String(end)], [...s.map(String), String(Math.round(end * 1e6) / 1e6)]);
      }
      for (const a of goes) {
        const ours = markQuestion(q, a), theirs = page.markParts(it, a);
        assert.deepEqual([ours.got, ours.right, ours.followed], [theirs[0], [...theirs[1]], theirs[2]], `${row.kind} "${row.content.text}" ${JSON.stringify(a)}`);
        n++;
        if (ours.followed) followed++;
        if (ours.got && ours.got < q.marks) partly++;
        assert.ok(ours.got >= 0 && ours.got <= q.marks, "never more marks than it's worth");
        boxes.forEach((p, i) => {
          assert.equal(answerText(p, a[i]), page.showAns(p, a[i]));
          assert.equal(rightAnswer(p), page.rightAns(p));
          assert.equal(numberRightButForm(p, a[i]), p.t === "num" && page.sameVal(p, a[i]) && !page.formOK(p, a[i]));
        });
      }
      assert.equal(markQuestion(q, goes[0]).got, q.marks, `${row.kind}: the right answers get every mark`);
    }
  }
  assert.ok(n > 300000 && followed > 5000 && partly > 30000, `${n} answers marked, ${followed} followed through, ${partly} part marks`);
});

test("a final answer that follows from the student's own steps is worked out exactly as today, and nothing else can run", () => {
  const sums = [...new Set(banks.flatMap((b) => b.questions.map((q) => q.content.follow).filter(Boolean)))];
  for (const f of sums) for (let i = 0; i < 5; i++) {
    const s = Array.from({ length: 6 }, () => Math.round(random() * 4000 - 500) / 20);
    assert.ok(Object.is(compile(f)(s), page.fxOf(f)(s)), `${f} with ${s}`);
  }
  assert.ok(sums.length > 1000, `${sums.length} different sums`);
  assert.equal(compile("2 ** 3 ** 2 - -1 % 2")([]), 2 ** 3 ** 2 - (-1 % 2));
  for (const bad of ["process.exit()", "s.constructor", "s[0]; 1", "Math.constructor('x')()", "Math.random()", "(1", "1 2", "", "s[a]", "`x`", "Math.floor", "1 +", "max(1)", "1)"]) assert.throws(() => compile(bad), /can't read/, bad);
});

test("the message about steps: the same group and words as today", () => {
  const steps = ["Rounding", "Dividing", "Units"], seen = new Set();
  for (let i = 0; i < 4000; i++) {
    const easy = random(), gap = random() * 0.8, tests = Array.from({ length: Math.floor(random() * 5) }, () => ({ dg: Array.from({ length: Math.floor(random() * 15) }, () => {
      const v = ["s", "p", ""][Math.floor(random() * 3)], ok = random() < (v === "p" ? easy - gap : easy) ? 1 : 0;
      return ["medium", v, ok, v === "s" && !ok ? steps[Math.floor(random() ** 3 * 3)] : "", "MA-Y8-U5-L1|0-yellow-0"];
    }) }));
    const ours = groupOf(tests.map((t) => t.dg)), theirs = page.diagGroup(tests);
    assert.deepEqual(ours, { group: theirs.g, title: theirs.title, text: theirs.text, stepped: Math.round(theirs.sr * 100), plain: Math.round(theirs.pr * 100), step: theirs.step ?? null });
    seen.add(ours.group);
  }
  assert.deepEqual([...seen].sort(), ["content", "mixed", "planning", "secure", "step", "wait"], "every message came up");
});

test("a page the server couldn't mark isn't loaded", () => {
  const html = (b) => `<script type="application/json" id="bank">${JSON.stringify(b)}</script>`;
  const q = { s: "0-green-0", lo: 1, q: "1 + 1", p: [{ t: "num", v: 2 }], a: "2", m: 1, mk: "all", ao: "F" };
  const bank = (...qs) => html({ unit: "MA-Y8-U9", lessons: { "MA-Y8-U9-L1": { id: "MA-Y8-U9-L1", objectives: ["Add", "Subtract"], easy: qs } }, cross: [] });
  const sp = [{ t: "num", v: 1, l: "First" }, { t: "num", v: 2, l: "Answer" }];
  assert.equal(readBank(bank(q)).questions.length, 1);
  assert.deepEqual(readBank(bank({ ...q, lo: 3 }, { ...q, lo: 0, s: "x" })).noObjective, ["MA-Y8-U9-L1|0-green-0", "MA-Y8-U9-L1|x"], "an L.O. the lesson hasn't got is none at all");
  assert.equal(new Set(readBank(bank(q, q, q)).questions.map((x) => x.id)).size, 3, "the same question three times is three questions");
  for (const [bad, why] of [[{ ...q, p: [{ t: "drawing", v: 1 }] }, /can't mark/], [{ ...q, p: [{ t: "num" }] }, /can't mark/], [{ ...q, p: [] }, /no answer/], [{ ...q, m: 0 }, /no marks/], [{ ...q, mk: "some" }, /marked "some"/],
    [{ ...q, sp, m: 3 }, /steps and marks/], [{ ...q, sp, m: 2, fx: "alert(1)" }, /can't read/], [{ ...q, mk: "each", m: 2 }, /parts and marks/], [{ ...q, mk: "dep", d: 5 }, /parts and marks/]]) assert.throws(() => readBank(bank(bad)), why, JSON.stringify(bad));
  assert.throws(() => readBank(bank(q, { ...q, sp, m: 2 })), /some of this kind have steps/);
  assert.throws(() => readBank(html({ unit: "MA-Y8-U9", lessons: { "U8/L1": { easy: [q] } } })), /U8\/L1 isn't in lesson_ids.json/);
  assert.throws(() => readBank(html({ unit: "MA-Y8-U9", lessons: {}, cross: [q] })), /doesn't say which lessons/);
});
