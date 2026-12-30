// "Students to support": the rule by itself (src/support.js). J, 30 Dec 2026: platform/DECISIONS.md, "Step 6b", Q11. The same
// cases through the real server are in home.test.js. No server or emulator needed.
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { dice } from "./today.js";
import { countsFrom, toSupport } from "../src/support.js";

const nothing = () => [];
const taught = (all) => new Map(Object.entries(all));

test("a lesson counts as missing once it's been taught and its deadline has passed, whichever comes last", () => {
  assert.equal(countsFrom("L1", taught({ L1: 10 }), 50), 50);
  assert.equal(countsFrom("L1", taught({ L1: 60 }), 50), 60, "set as homework first, and taught after its deadline");
  assert.equal(countsFrom("L1", taught({}), 50), null, "never taught: never missing, however late");
  assert.equal(countsFrom("L2", taught({ L1: 10 }), null), null, "a student working ahead doesn't make it taught");
  assert.equal(countsFrom("L1", taught({ L1: 10, L2: 20 }), 50), 50, "with a deadline, the next lesson doesn't matter");
});

test("with no deadline, it counts once the next lesson has been taught, whichever lesson that was", () => {
  assert.equal(countsFrom("L1", taught({ L1: 10 }), null), null, "a lesson just taught");
  assert.equal(countsFrom("L1", taught({ L1: 10, L2: 20, L3: 30 }), null), 20);
  assert.equal(countsFrom("L1", taught({ L1: 10, L3: 30 }), null), 30, "the class skipped one");
  assert.equal(countsFrom("L2", taught({ L1: 30, L2: 10 }), null), 30, "taught out of order");
  assert.equal(countsFrom("L2", taught({ L1: 5, L2: 10 }), null), null, "one taught before it isn't the next");
});

test("work missing: only the lessons that count for that student, handed in or not. A copy in progress isn't handed in", () => {
  const work = [{ student: "a", lesson: "L1", handed: true }, { student: "b", lesson: "L1", handed: false }];
  assert.deepEqual(toSupport(["a", "b", "c", "d"], work, (id) => (id === "d" ? [] : ["L1"])), { b: ["1 lesson not handed in"], c: ["1 lesson not handed in"] });
  assert.deepEqual(toSupport(["a"], work, () => ["L1", "L2", "L3"]), { a: ["2 lessons not handed in"] });
});

// The other two parts stay as today, so today's code and ours must say the same about them
const js = readFileSync(new URL("../../../src/analysis.js", import.meta.url), "utf8");
const cut = (from, to) => { const a = js.indexOf(from), b = js.indexOf(to, a); if (a < 0 || b < 0) throw new Error(`analysis.js has moved (${from})`); return js.slice(a, b); };
const today = (A) => vm.runInNewContext(`const lnum = (id) => Number(/(\\d+)$/.exec(id)[1]);\n${cut("const pct = ", ", P = ")};\n${cut("const nk = ", "\n")}\n${cut("function compute(f) {", "const rftOf = ")}\ncompute({ unit: "U1", cls: "8A", lesson: "", group: "" }).students`, { A });

test("first tries and exit tickets: the same students as today's Class analysis", () => {
  const roll = dice(6), one = (n) => Math.floor(roll() * n), listed = new Set(), kept = (flags) => flags.filter((f) => !/not handed in$/.test(f));
  for (let round = 0; round < 400; round++) {
    const names = Array.from({ length: 1 + one(8) }, (_, i) => `Test, S${i}`), chapters = [];
    for (let l = 1; l <= one(5); l++) for (const name of names) {
      if (!one(4)) continue;
      const los = [1, 2].map((n) => { const tried = one(6), first = one(tried + 1); return { n, tried, first, later: 0, not: tried - first }; });
      chapters.push({ cls: "8A", name, unit: "U1", lesson: `U1-L${l}`, handed: !!one(4), stats: one(9) ? { los, exit: [1, 2].map((lo) => ({ lo, res: one(4), conf: one(4) })) } : null });
    }
    const was = today({ classes: { "8A": names }, groups: {}, links: [], bq: [], notes: [], replies: [], chapters });
    const now = toSupport(names, chapters.map((c) => ({ student: c.name, lesson: c.lesson, handed: c.handed, los: c.stats?.los, exit: c.stats?.exit })), nothing);
    assert.deepEqual(now, Object.fromEntries(was.map((s) => [s.name, kept([...s.flags])]).filter(([, flags]) => flags.length)));
    for (const why of Object.values(now).flat()) listed.add(why);
  }
  assert.deepEqual([...listed].sort(), ["exit tickets", "low right-first-time"], "both reasons came up");
});

test("percentages are rounded first, as today: 49.5% isn't under half. Fewer than 5 answers, or 2 exit tickets, say nothing", () => {
  const work = (first, tried, exit = []) => [{ student: "a", lesson: "L1", handed: true, los: [{ tried, first }], exit }];
  assert.deepEqual(toSupport(["a"], work(99, 200), nothing), {});
  assert.deepEqual(toSupport(["a"], work(98, 200), nothing), { a: ["low right-first-time"] });
  assert.deepEqual(toSupport(["a"], work(1, 4), nothing), {});
  assert.deepEqual(toSupport(["a"], work(5, 5, [{ res: 3 }]), nothing), {});
  assert.deepEqual(toSupport(["a"], work(5, 5, [{ res: 3 }, { res: 2 }]), nothing), { a: ["exit tickets"] });
});

test("what a student's page sent can't break it", () => {
  const odd = [{ los: "x", exit: 4 }, { los: [null, { tried: "9", first: {} }], exit: [null, { res: null }] }, {}];
  assert.deepEqual(toSupport(["a"], odd.map((x, i) => ({ student: "a", lesson: `L${i}`, handed: true, ...x })), nothing), {});
});
