// U9-L10: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-4"] = (v) => { const r = P.rng(v); let s, m, a, b, R, ok = false;
    while (!ok) { s = [...Array(P.int(r, 4, 6))].map(() => P.int(r, 3, 13)); m = P.mean(s); if (m % 1) continue; const mn = Math.min(...s), mx = Math.max(...s), d = P.int(r, 1, 4);
      if (r() < 0.5) { b = mn - d; a = 2 * m - b; ok = b >= 0 && a >= mn && a <= mx; } else { a = mx + d; b = 2 * m - a; ok = b >= mn && b <= mx; } R = P.range([...s, a, b]); }
    return { q: `Numbers: ${P.list(s)} (mean ${m}). Add two numbers so the mean stays ${m} and the range becomes ${R}.`, a: `e.g. ${Math.min(a, b)} and ${Math.max(a, b)}: they add to ${2 * m}, and the range is ${R}`,
      ms: [`The two numbers add to 2 × ${m} = ${2 * m}`, `The new biggest − smallest = ${R}`], hint: `To keep the mean ${m}, the two new numbers must add to ${2 * m}.` }; };
  return S; })();
