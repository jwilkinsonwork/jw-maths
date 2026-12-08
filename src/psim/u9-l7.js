// U9-L7: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["bronze-0"] = (v) => { const r = P.rng(v); let t; do { t = [...Array(P.int(r, 4, 6))].map(() => P.int(r, 2, 11)); } while (P.sum(t) % t.length);
    return { q: `A chart shows towers of cubes with heights ${P.list(t)}. What is the mean height? (Imagine levelling the towers.)`, a: `${P.sum(t)} ÷ ${t.length} = ${P.mean(t)}`, parts: [P.num(P.mean(t), "Mean")], hint: "Add all the cubes, then share them equally between the towers." }; };
  const YR = (r) => { const n7 = P.int(r, 8, 15), m7 = P.int(r, 6, 14), n8 = P.int(r, 8, 15), m8 = P.int(r, 6, 14); return { n7, m7, n8, m8 }; };
  S["bronze-2"] = (v) => { const y = YR(P.rng(v)); return { q: `Year 7: ${y.n7} students, mean score ${y.m7}. Year 8: ${y.n8} students, mean score ${y.m8}. What is the total for Year 7?`, a: `${y.n7} × ${y.m7} = ${y.n7 * y.m7}`, parts: [P.num(y.n7 * y.m7, "Total")], hint: "Total = mean × number of students." }; };
  S["bronze-3"] = (v) => { const y = YR(P.rng(v)); return { q: `Year 7: ${y.n7} students, mean score ${y.m7}. Year 8: ${y.n8} students, mean score ${y.m8}. What is the total for Year 8?`, a: `${y.n8} × ${y.m8} = ${y.n8 * y.m8}`, parts: [P.num(y.n8 * y.m8, "Total")], hint: "Total = mean × number of students." }; };
  S["gold-2"] = (v) => { const r = P.rng(v); let t; do { t = [...Array(P.int(r, 5, 6))].map(() => P.int(r, 2, 12)); } while (t.filter((x) => x === Math.min(...t)).length > 1);
    const lo = Math.min(...t), nm = (P.sum(t) - lo) / (t.length - 1);
    return { q: `Towers have heights ${P.list(t)}. Which one tower would you remove to raise the mean the most? What is the new mean?`, a: `The ${lo}: removing the smallest raises the mean most. New mean ${P.sum(t) - lo} ÷ ${t.length - 1} = ${P.f(P.r(nm, 2))}`, parts: [P.num(lo, "Remove the tower of height"), P.num(P.r(nm, 2), "New mean", { alt: [nm] })], hint: "Removing a value below the mean raises it." }; };
  S["gold-3"] = (v) => { const r = P.rng(v); let n, m, w, nm, x; do { n = P.int(r, 6, 12); m = P.int(r, 6, 12); w = P.int(r, 2, 10); nm = m + 1; x = w + n; } while (x > 40);
    return { q: `Year 7 has ${n} scores with a mean of ${m}. One score was recorded as ${w}. Correcting it raises the mean to ${nm}. What should it have been?`, a: `The total rises by ${n} × 1 = ${n}: ${w} + ${n} = ${x}`, parts: [P.num(x, "Correct score")], hint: "Raising the mean by 1 for " + n + " scores raises the total by " + n + "." }; };
  return S; })();
