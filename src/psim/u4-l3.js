// U4-L3: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // Gold 1: the missing limit from the region's area
  S["gold-0"] = (v) => { const r = P.rng(v), a = P.int(r, -5, 2), w = P.int(r, 2, 7), c = P.int(r, -5, 2), h = P.int(r, 2, 6), A = w * h, top = r() < 0.5;
    return top ? { q: `The region ${NEG4(a)} ≤ x ≤ ${NEG4(a + w)} and ${NEG4(c)} ≤ y ≤ k has area ${A}. Find k.`, a: NEG4(c + h), parts: [P.num(c + h, "k")], hint: `The width is ${w}, so the height is ${A} ÷ ${w}.` }
      : { q: `The region ${NEG4(a)} ≤ x ≤ ${NEG4(a + w)} and k ≤ y ≤ ${NEG4(c + h)} has area ${A}. Find k.`, a: NEG4(c), parts: [P.num(c, "k")], hint: `The width is ${w}, so the height is ${A} ÷ ${w}. Go down that far from ${NEG4(c + h)}.` }; };
  // Gold 5: can two regions overlap?
  S["gold-4"] = (v) => { const r = P.rng(v), vv = r() < 0.5 ? "x" : "y", a = P.int(r, -4, 6), b = P.int(r, -4, 6), n = Math.max(0, a - b - 1);
    return { q: `Is there any point in both ${vv} < ${NEG4(a)} and ${vv} > ${NEG4(b)}? How many whole-number values of ${vv} are in both?`, a: n || a > b ? `Yes: ${NEG4(b)} < ${vv} < ${NEG4(a)}; ${n} whole number${n === 1 ? "" : "s"}` : "No: they don't overlap; 0",
      parts: [P.yn(a > b, "Any point?"), P.num(n, "How many whole numbers")], hint: `${vv} must be less than ${NEG4(a)} and more than ${NEG4(b)} at the same time.` }; };
  return S;
})();
