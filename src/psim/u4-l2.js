// U4-L2: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // Gold 1: the rectangle's fourth line from its area, both ways
  S["gold-0"] = (v) => { const r = P.rng(v), a = P.int(r, -6, 2), w = P.int(r, 2, 8), c = P.int(r, -5, 4), h = P.int(r, 2, 7), A = w * h;
    return { q: `The lines x = ${NEG4(a)}, x = ${NEG4(a + w)}, y = ${NEG4(c)} and y = k make a rectangle with area ${A}. Find two possible values of k.`, a: `${NEG4(c + h)} or ${NEG4(c - h)}`,
      parts: [P.num(c + h, "Larger k"), P.num(c - h, "Smaller k")], hint: `The width is ${w}, so the height is ${A} ÷ ${w}. Go that far above and below y = ${NEG4(c)}.` }; };
  return S;
})();
