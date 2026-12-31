// U4-L8: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // Silver 5: which of three points does not lie on the line
  S["silver-4"] = (v) => { const r = P.rng(v), k = P.int(r, 2, 4), c = P.int(r, -3, 5), x0 = P.int(r, 0, 2), bad = P.int(r, 0, 2), off = P.pick(r, [1, -1, 2]), pts = [0, 1, 2].map((i) => [x0 + i, k * (x0 + i) + c + (i === bad ? off : 0)]), txt = pts.map((p) => XY4(...p));
    return { q: `Which of ${txt[0]}, ${txt[1]} and ${txt[2]} does not lie on ${ALG4(k, c)}?`, a: `${txt[bad]}: ${SUB4(k, c, pts[bad][0])} = ${NEG4(k * pts[bad][0] + c)}`, parts: [P.choice(txt, bad, "Not on the line")], hint: "Substitute each x-coordinate. Which doesn't give its y-coordinate?" }; };
  // Gold 3: (k, nk) lies on y = x + c
  S["gold-2"] = (v) => { const r = P.rng(v), n = P.int(r, 2, 4), k = P.int(r, 1, 6), c = (n - 1) * k;
    return { q: `(k, ${n}k) lies on y = x + ${c}. Find k.`, a: `${k}: ${n}k = k + ${c}, so ${n - 1 === 1 ? "k" : n - 1 + "k"} = ${c}`, parts: [P.num(k, "k")], hint: `Put k in for x and ${n}k in for y, then solve.` }; };
  // Gold 5: do two real-life readings fit an equation?
  S["gold-4"] = (v) => { const r = P.rng(v), up = r() < 0.5, rate = P.int(r, 2, 6), start = P.int(r, 5, 30), t1 = P.int(r, 1, 3), t2 = t1 + P.int(r, 2, 4), yes = r() < 0.5, s0 = up ? start : start + 10 * rate, f = (t) => (up ? s0 + rate * t : s0 - rate * t);
    // the "no" equation fits the first reading but has the wrong rate, so only the second reading shows it is wrong
    const r2 = yes ? rate : up ? rate - 1 : rate + 1, c2 = yes ? s0 : up ? f(t1) - r2 * t1 : f(t1) + r2 * t1, g = (t) => (up ? c2 + r2 * t : c2 - r2 * t), eqT = up ? `h = ${r2 === 1 ? "" : r2}t + ${c2}` : `h = ${c2} − ${r2}t`, unit = up ? "weeks" : "hours";
    return { q: `${up ? "A plant" : "A candle"} is ${f(t1)} cm tall after ${t1} ${unit} and ${f(t2)} cm tall after ${t2} ${unit}. Is ${eqT} the equation of its height, h cm, after t ${unit}?`,
      a: yes ? "Yes: both readings fit" : `No: t = ${t2} gives ${g(t2)}, not ${f(t2)}`, parts: [P.yn(yes, "Its equation?")], hint: "Substitute both times. Both readings must fit." }; };
  return S;
})();
