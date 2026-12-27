// A teacher's ✗ that's changed to ✓, or rubbed out: the strengths record is as if it had never been pressed (J, 27 Dec 2026).
// Made-up topics, the rules only: no server. The same through real pages and requests is in marking.test.js.
import { test } from "node:test";
import assert from "node:assert/strict";
import { newRecord, play, withoutCross } from "../src/strengths.js";

const DAY = 864e5, T0 = Date.UTC(2027, 0, 4, 9);
const fresh = () => ({ S: newRecord(), clearedAt: null, clearedLevel: null });
const says = (r) => { const { was, ...S } = r.S; return structuredClone({ S, clearedAt: r.clearedAt?.getTime() ?? null, clearedLevel: r.clearedLevel }); };
const mark = (t, k, right) => ({ t, source: "exit", right, out: 1, ref: `E:U5-L1:${k}`, teacher: true });
const test3 = (t, right) => ({ t, source: "test", right, out: 3, ref: `T:${t}:U5-L1#1` });

test("a topic that was Secure, by its work, by a judgement or cleared in Mind the Gap, is Secure again, with its level", () => {
  const ways = {
    work: [{ t: T0, source: "lesson", right: 5, out: 6, ref: "H:U5-L1#1" }],
    judgement: [{ t: T0, source: "lesson", right: 1, out: 6, ref: "H:U5-L1#1" }, { t: T0 + 1, source: "teacher", right: 1, out: 1, ref: "J:U5-L1#1" }],
    cleared: [{ t: T0, source: "lesson", right: 1, out: 6, ref: "H:U5-L1#1" }, { t: T0 + 9 * DAY, clear: true, level: 1, topic: "U5-L1#1", addedAt: T0 }],
  };
  for (const [name, events] of Object.entries(ways)) {
    const r = fresh();
    for (const e of events) play(r, [e]);
    const before = says(r);
    assert.equal(before.S.st, "secure", name);
    play(r, [mark(T0 + 10 * DAY, "exA0", 0)]);
    assert.notEqual(r.S.st, "secure", `${name}: the ✗ counts while it stands`);
    assert.equal(withoutCross(r, new Set(["E:U5-L1:exA0"])), true);
    assert.deepEqual(says(r), before, name);
    assert.equal(r.S.was, undefined, "and nothing more is kept");
  }
});

test("a ✗ that stands isn't touched when another question's is taken back, or by one that never had a ✗", () => {
  const r = fresh();
  play(r, [test3(T0, 3)]);
  play(r, [mark(T0 + 1, "exA0", 0)]);
  play(r, [mark(T0 + 2, "exB0", 0)]);
  assert.equal(withoutCross(r, new Set(["E:U5-L1:exA1"])), false);
  assert.equal(withoutCross(r, new Set(["E:U5-L1:exA0"])), true);
  const only = fresh();
  play(only, [test3(T0, 3)]);
  play(only, [mark(T0 + 2, "exB0", 0)]);
  assert.deepEqual(says(r), says(only));
  assert.equal(withoutCross(r, new Set(["E:U5-L1:exB0"])), true, "and that one can still be taken back");
  assert.equal(r.S.st, "secure");
});

test("a Do Now answer that counted only because of the ✗ stops counting: one right answer doesn't make a new topic Secure", () => {
  const r = fresh();
  play(r, [mark(T0, "exA0", 0)]);
  play(r, [{ t: T0 + 9 * DAY, source: "donow", right: 1, out: 1, ref: "D:U5-L4:U5-L1|exA0" }]);
  withoutCross(r, new Set(["E:U5-L1:exA0"]));
  assert.deepEqual([r.S.st, r.S.act], ["none", {}]);
});

test("3,000 made-up topics: whatever else happens before and after, taking the ✗ back leaves what there'd be without it", () => {
  let seed = 7, changed = 0;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }, pick = (list) => list[Math.floor(rand() * list.length)];
  for (let n = 0; n < 3000; n++) {
    const kept = [], all = [];
    let t = T0, stands = 0;
    const event = () => {
      t += Math.floor(rand() ** 3 * 12 * DAY) + 1;
      return pick([
        () => ({ t, source: "lesson", right: Math.floor(rand() * 7), out: 6, ref: "H:U5-L1#1" }),
        () => test3(t, Math.floor(rand() * 4)),
        () => ({ t, source: "donow", right: pick([0, 0.5, 1]), out: 1, ref: `D:U5-L${n % 9}:${t}` }),
        () => ({ t, source: "teacher", right: pick([0, 1]), out: pick([0, 1]), ref: "J:U5-L1#1" }),
        () => ({ t, clear: true, level: pick([1, 2, 3]), topic: "U5-L1#1", addedAt: t - Math.floor(rand() * 20 * DAY) }),
        () => mark(t, "exA1", pick([0, 1])), // another question's mark
      ])();
    };
    for (let i = 0, crossAt = Math.floor(rand() * 6); i < 10; i++) {
      if (i === crossAt) all.push([mark(++t, "exA0", 0)]);
      const batch = rand() < 0.2 ? [event(), event()] : [event()];
      all.push(batch); kept.push(batch);
    }
    const a = fresh(), b = fresh();
    // another question's ✗ is taken back the same way, whenever it's marked again
    const run = (r, list) => { for (const batch of list) for (const e of batch) { if (e.ref === "E:U5-L1:exA1" && e.right) withoutCross(r, new Set([e.ref])); play(r, [e]); } };
    run(a, all); run(b, kept);
    if (JSON.stringify(says(a)) !== JSON.stringify(says(b))) changed++;
    // stored and read back in between, as PostgreSQL does
    a.S = JSON.parse(JSON.stringify(a.S));
    assert.equal(withoutCross(a, new Set(["E:U5-L1:exA0"])), true);
    assert.deepEqual(says(a), says(b), `topic ${n}`);
  }
  assert.ok(changed > 1500, `the ✗ had made a difference in most of them (${changed})`);
});
