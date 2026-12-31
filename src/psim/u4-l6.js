// U4-L6: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // Silver 5: one point breaks the pattern
  S["silver-4"] = (v) => { const r = P.rng(v), k = P.pick(r, [2, 3, -2, -3, 4]), c = P.int(r, 2, 9), j = P.int(r, 1, 3), d = P.pick(r, [1, -1]), pts = [0, 1, 2, 3, 4].map((x) => [x, k * x + c + (x === j ? d : 0)]), txt = pts.map((p) => XY4(...p));
    return { q: `${txt.slice(0, 4).join(", ")} and ${txt[4]} should be linear, but one point is wrong. Which one, and what should its y-value be?`, a: `${txt[j]} should be ${XY4(j, k * j + c)}`, parts: [P.choice(txt, j, "Wrong point"), P.num(k * j + c, "Its y-value should be")], hint: "Find the steps in y. Which one breaks the pattern?" }; };
  // Gold 2: is it linear? Use the steps
  S["gold-1"] = (v) => { const r = P.rng(v), c = P.int(r, -3, 4), kind = P.int(r, 0, 2), ys = [0, 1, 2, 3].map((x) => (kind === 0 ? x * x + c : kind === 1 ? 2 ** x + c : P.pick(r, [2]) * x + c)), st = ys.slice(1).map((y, i) => y - ys[i]), lin = new Set(st).size === 1;
    return { q: `x = 0, 1, 2 and 3 gives y = ${ys.slice(0, 3).map(NEG4).join(", ")} and ${NEG4(ys[3])}. Is it linear? Use the steps to explain.`, a: `${lin ? "Yes" : "No"}: the steps are ${st.map(SGN4).join(", ")}`, parts: [P.yn(lin, "Linear?")], hint: "Find each step in y. Are they all the same?" }; };
  // Gold 3: the rule of a line through two points
  S["gold-2"] = (v) => { const r = P.rng(v), k = P.pick(r, [1, 2, 3, 4, -1, -2, -3]), c = P.int(r, -5, 6), x1 = P.int(r, 1, 3), x2 = x1 + P.int(r, 2, 4);
    return { q: `A straight line goes through ${XY4(x1, k * x1 + c)} and ${XY4(x2, k * x2 + c)}. Write its rule as y = …`, a: ALG4(k, c), parts: [{ t: "eq", v: ALG4(k, c).replace(/−/g, "-"), label: "Rule" }], hint: "Find the step for 1 in x, then go back to x = 0." }; };
  // Gold 5: a point written with a letter
  S["gold-4"] = (v) => { const r = P.rng(v), k = P.pick(r, [2, 3, 4, 5]), c = P.int(r, -5, 4), a = P.int(r, 1, 4);
    return { q: `(a, ${NEG4(k * a + c)}), (a + 1, ${NEG4(k * (a + 1) + c)}) and (a + 2, ${NEG4(k * (a + 2) + c)}) are on a straight line through ${XY4(0, c)}. Find a.`, a: String(a), parts: [P.num(a, "a")], hint: `The step is ${k}. How many steps from (0, ${NEG4(c)}) to y = ${NEG4(k * a + c)}?` }; };
  return S;
})();
