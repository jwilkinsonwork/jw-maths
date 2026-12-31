// U4-L10: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // Silver 3: which line is steeper (signs only give the direction)
  S["silver-2"] = (v) => { const r = P.rng(v), a = P.int(r, 2, 7), b = P.int(r, 1, 9), s = P.pick(r, [1, -1]); if (a === b) return null; const E1 = REV4(-a, P.int(r, 1, 9)), E2 = ALG4(s * b, P.int(r, 1, 12)), O = r() < 0.5 ? [E1, E2] : [E2, E1], st = a > b ? E1 : E2;
    return { q: `Which is steeper: ${O[0]} or ${O[1]}?`, a: `${st}: ${Math.max(a, b)} is bigger than ${Math.min(a, b)} (the sign only gives the direction)`, parts: [P.choice(O, O.indexOf(st), "Steeper")], hint: "Find each gradient. Ignore the signs: the bigger number is steeper." }; };
  // Gold 1: the equation from the y-intercept and one point
  S["gold-0"] = (v) => { const r = P.rng(v), m = P.pick(r, [1, 2, 3, 4, -1, -2, -3]), c = P.int(r, -5, 6), x = P.int(r, 1, 3), y = m * x + c;
    return { q: `A line has y-intercept ${NEG4(c)} and passes through ${XY4(x, y)}. Find its equation.`, a: ALG4(m, c), parts: [{ t: "eq", v: EQV4(m, c), label: "Equation" }], hint: "From (0, c) to the point: change in y ÷ change in x gives m." }; };
  // Gold 4: the first grid point to the right of the y-axis
  S["gold-3"] = (v) => { const r = P.rng(v), [n, d] = P.pick(r, [[-3, 4], [2, 5], [-2, 5], [3, 4], [-1, 3], [2, 3], [-3, 2]]), c = P.int(r, -2, 3);
    return { q: `Draw ${ALG4(n, c, d)}. Which grid point does it reach first to the right of the y-axis?`, a: XY4(d, n + c), parts: [{ t: "coords", rule: `x = ${d}`, both: `y = ${n + c}`, label: "Point", ph: "(x, y)" }], hint: "The bottom of the fraction is how far across, the top how far up or down." }; };
  return S;
})();
