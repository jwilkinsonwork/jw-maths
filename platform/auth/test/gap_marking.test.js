// Mind the Gap answers are marked by the server (J, 25 Dec 2026). It must mark exactly as today's page does: both mark
// every question in the published bank, with right answers, near misses and awkward ways of writing them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readBanks } from "../../db/scripts/gap_banks.js";
import { isRight, everyPartAnswered, rightAnswer, numberOf } from "../src/gapMarking.js";
import { pageMarking } from "./today.js";

const page = pageMarking();
const questions = readBanks().flatMap((b) => b.topics.flatMap((t) => t.questions.map((q) => ({ ...q, topic: t.id }))));
const pageSays = (parts, answers) => parts.every((p, i) => page.partOK(p, answers[i]));

// ways a student might write this number
const written = (v) => {
  const s = String(v), out = [s, ` ${s} `, `=${s}`, `£${s}`, `${s}%`, `${s}.0`, `0${s}`, s.replace("-", "−"), `${s}0`, `${s}x`, "", "  ", "-", ".", `${v + 1}`, `${v + 0.001}`, `${-v}`, Number(v).toFixed(1), Number(v).toFixed(2)];
  if (Math.abs(v) >= 1000) out.push(Number(v).toLocaleString("en-GB"));
  for (const d of [2, 3, 4, 5, 8]) if (Number.isInteger(Math.round(v * d * 1e6) / 1e6)) { const n = Math.round(v * d); out.push(`${n}/${d}`, `${n * 2} / ${d * 2}`, `${Math.trunc(n / d)} ${Math.abs(n % d)}/${d}`, `${n}⁄${d}`); }
  return out;
};
const tries = (p) => {
  if (p.t === "yn") return [true, false, "true", 1, null];
  if (p.t === "choice") return [...(p.o || []).keys(), -1, "0", null];
  if (p.t === "ratio") return [p.v.join(" : "), p.v.join(":"), p.v.join(" to "), p.v.map((x) => x * 2).join(":"), p.v.map((x) => x / 2).join(":"), [...p.v].reverse().join(":"), String(p.v[0]), "0:0", "", `${p.v.join(":")}:1`];
  if (p.t === "ex") return [p.eg, ...(p.in || []).flatMap(([a, b]) => [a, b, a - 0.01, b - 0.01, (a + b) / 2, Math.round(a), b - 0.1]), "", "x", 1e9].map(String);
  return [...written(p.v), ...(p.k ? [p.k, String(p.k).replace("£", ""), `£ ${p.k}`] : []), ...(p.alt || []).map(String)];
};

test("every question in the bank, marked by the page and by the server: the same every time", () => {
  let n = 0, right = 0;
  for (const q of questions) {
    const best = q.parts.map((p) => tries(p).find((v) => page.partOK(p, v)));
    assert.ok(best.every((v) => v !== undefined), `${q.topic} ${q.id}: no right answer found`);
    assert.equal(isRight(q.parts, best), true, `${q.topic} ${q.id}`);
    q.parts.forEach((p, i) => {
      for (const v of tries(p)) {
        const answers = best.with(i, v), server = isRight(q.parts, answers), today = pageSays(q.parts, answers);
        assert.equal(server, today, `${q.topic} ${q.id} part ${i + 1} ${JSON.stringify(p)}: ${JSON.stringify(v)}`);
        n++;
        if (server) right++;
      }
      assert.equal(rightAnswer(p), page.rightAns(p));
    });
  }
  assert.ok(questions.length > 6000 && n > 100000 && right > 20000 && right < n / 2 * 1.6, `${questions.length} questions, ${n} answers, ${right} right`);
});

test("odd things sent instead of an answer are wrong or refused, never an error", () => {
  const parts = [{ t: "num", v: 5 }];
  for (const v of [{}, [], ["5"], true, NaN, Infinity, "5e0", "0x5", "٥", "5\0", "5".repeat(1000)]) assert.equal(isRight(parts, [v]), false, JSON.stringify(v));
  assert.equal(isRight(parts, null), false);
  for (const answers of [null, undefined, "5", {}, [], ["5", "5"], [""], [" "], [null]]) assert.equal(everyPartAnswered(parts, answers), false, JSON.stringify(answers));
  assert.equal(everyPartAnswered([{ t: "yn", v: false }], [false]), true, "No is an answer");
  assert.equal(numberOf("1 3/8"), 1.375);
});
