// "Students to support" is today's rule (src/analysis.js, compute). Both run on the same made-up classes, and must list the
// same students for the same reasons. No server or emulator needed.
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { dice } from "./today.js";
import { toSupport } from "../src/support.js";

const js = readFileSync(new URL("../../../src/analysis.js", import.meta.url), "utf8");
const cut = (from, to) => { const a = js.indexOf(from), b = js.indexOf(to, a); if (a < 0 || b < 0) throw new Error(`analysis.js has moved (${from})`); return js.slice(a, b); };
// one class today: A is what the page has loaded
const today = (A, unit) => vm.runInNewContext(`const lnum = (id) => Number(/(\\d+)$/.exec(id)[1]);\n${cut("const pct = ", ", P = ")};\n${cut("const nk = ", "\n")}\n${cut("function compute(f) {", "const rftOf = ")}\ncompute({ unit: UNIT, cls: "8A", lesson: "", group: "" }).students`, { A, UNIT: unit });

test("the same students, for the same reasons, as today's Class analysis", () => {
  const roll = dice(6), one = (n) => Math.floor(roll() * n), listed = new Set();
  for (let round = 0; round < 400; round++) {
    const names = Array.from({ length: 1 + one(8) }, (_, i) => `Test, S${i}`), chapters = [];
    for (const unit of ["U1", "U2"]) for (let l = 1; l <= one(5); l++) for (const name of names) {
      if (!one(4)) continue;
      const los = [1, 2].map((n) => { const tried = one(6), first = one(tried + 1); return { n, tried, first, later: 0, not: tried - first }; });
      const stats = one(9) ? { los, exit: [1, 2].map((lo) => ({ lo, res: one(4), conf: one(4) })) } : null;
      chapters.push({ cls: "8A", name, unit, lesson: `${unit}-L${l}`, handed: !!one(4), stats });
    }
    for (const unit of ["U1", "U2"]) {
      const was = today({ classes: { "8A": names }, groups: {}, links: [], bq: [], notes: [], replies: [], chapters }, unit);
      const now = toSupport(names, chapters.map((c) => ({ student: c.name, lesson: c.lesson, unit: c.unit, handed: c.handed, los: c.stats?.los, exit: c.stats?.exit })), unit);
      assert.deepEqual(now, Object.fromEntries(was.filter((s) => s.support).map((s) => [s.name, [...s.flags]])));
      for (const why of Object.values(now).flat()) listed.add(why.replace(/^\d+ lessons?/, "N"));
    }
  }
  assert.deepEqual([...listed].sort(), ["N not handed in", "exit tickets", "low right-first-time"], "every reason came up");
});

test("percentages are rounded first, as today: 49.5% isn't under half", () => {
  const work = (first, tried) => [{ student: "a", lesson: "L1", unit: "U", handed: true, los: [{ tried, first }], exit: [] }];
  assert.deepEqual(toSupport(["a"], work(99, 200), "U"), {});
  assert.deepEqual(toSupport(["a"], work(98, 200), "U"), { a: ["low right-first-time"] });
  assert.deepEqual(toSupport(["a"], work(1, 4), "U"), {}, "fewer than 5 answers say nothing");
});

test("what a student's page sent can't break it", () => {
  const odd = [{ los: "x", exit: 4 }, { los: [null, { tried: "9", first: {} }], exit: [null, { res: null }] }, {}];
  assert.deepEqual(toSupport(["a"], odd.map((x, i) => ({ student: "a", lesson: `L${i}`, unit: "U", handed: true, ...x })), "U"), {});
});
