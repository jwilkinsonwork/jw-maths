// U9-L8: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-0"] = (v) => { const r = P.rng(v); let f, k, tgt, n; do { f = [P.int(r, 2, 6), P.int(r, 2, 6), P.int(r, 1, 5), P.int(r, 0, 3), P.int(r, 0, 2)]; tgt = P.pick(r, [2, 2, 1.5]); const tot = f.reduce((a, x, i) => a + x * i, 0), c = P.sum(f); k = (tgt * c - tot) / (4 - tgt); n = c; } while (k % 1 || k < 1 || k > 8);
    return { q: `Goals in matches: 0 goals ${f[0]}, 1 goal ${f[1]}, 2 goals ${f[2]}, 3 goals ${f[3]}, 4 goals ${f[4]}. How many more 4-goal matches would raise the mean to ${tgt}?`, a: `Total goals ${f.reduce((a, x, i) => a + x * i, 0)} in ${n} matches. (${f.reduce((a, x, i) => a + x * i, 0)} + 4k) ÷ (${n} + k) = ${tgt} gives k = ${k}`, parts: [P.num(k, "More 4-goal matches")], hint: "Each extra 4-goal match adds 4 goals and 1 match. Try 1, 2, 3…" }; };
  const AGES = (r) => { const a = [11, 12, 13, 14], f = a.map(() => P.int(r, 1, 9)); return { a, f, n: P.sum(f), tot: a.reduce((s, x, i) => s + x * f[i], 0) }; };
  const at = (t) => `A club's ages: 11: ${t.f[0]}, 12: ${t.f[1]}, 13: ${t.f[2]}, 14: ${t.f[3]}.`;
  S["gold-1"] = (v) => { const r = P.rng(v); let t; do { t = AGES(r); } while (((t.tot / t.n) * 100) % 1); const m = t.tot / t.n;
    return { q: `${at(t)} Next year everyone is a year older. What is the new mean age?`, a: `Mean now ${t.tot} ÷ ${t.n} = ${P.f(m)}; a year older: ${P.f(m + 1)}`, parts: [P.num(m + 1, "New mean")], hint: "If everyone gets 1 older, what happens to the mean?" }; };
  S["silver-3"] = (v) => { const r = P.rng(v); let t, i; do { t = AGES(r); i = P.int(r, 0, 3); } while ((100 * t.f[i] / t.n) % 1);
    return { q: `${at(t)} What percentage of members are ${t.a[i]}?`, a: `${t.f[i]} out of ${t.n} = ${100 * t.f[i] / t.n}%`, parts: [P.num(100 * t.f[i] / t.n, "Percentage")], hint: "Frequency ÷ total × 100." }; };
  S["gold-3"] = (v) => { const r = P.rng(v), lo = P.int(r, 5, 15), hi = lo + P.int(r, 3, 6);
    return { q: `Every value in a table is between ${lo} and ${hi}. Why must the mean be between ${lo} and ${hi}? Could the mean be ${hi + 1}?`, a: `The mean shares out the total equally; it can't be bigger than the biggest value or smaller than the smallest. No, it can't be ${hi + 1}`, parts: [P.yn(false, `Could it be ${hi + 1}?`)], hint: "If every value were " + hi + ", the mean would be " + hi + "." }; };
  return S; })();
