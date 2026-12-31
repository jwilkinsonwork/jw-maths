// U4-L12: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const pts5 = (r, on) => { const X = P.shuffle(r, [-2, -1, 0, 1, 2, 3, 4]).slice(0, 5); return X.map((x) => { const y = on(x); return r() < 0.65 ? [x, y] : [x, y + P.pick(r, [-1, 1, 2])]; }); };
  // Bronze 1: how many of five points are on y = mx + c
  S["bronze-0"] = (v) => { const r = P.rng(v), m = P.pick(r, [2, 3, 4, -2, -3]), c = P.int(r, -5, 5), L = MC4(m, c), Q = pts5(r, (x) => m * x + c), k = Q.filter(([x, y]) => ON4(L, x, y)).length;
    return { q: `How many of these points lie on ${L.s}? ${Q.map((p) => XY4(...p)).join(", ")}`, a: `${k}: ${Q.map(([x, y]) => `${XY4(x, y)} ${ON4(L, x, y) ? "✓" : "✗"}`).join(", ")}`, parts: [P.num(k, "How many")], hint: "Substitute each x into the right-hand side. Is it the y-coordinate?" }; };
  // Bronze 2: write points on a line
  S["bronze-1"] = (v) => { const r = P.rng(v), m = P.pick(r, [1, 2, 3, -1, -2]), c = P.int(r, -4, 6), L = MC4(m, c);
    return { q: `Write three points on ${L.s}.`, a: `For example ${[0, 1, 2].map((x) => XY4(x, m * x + c)).join(", ")}`, parts: [{ t: "coords", rule: `y = ${m}x + ${c}`, min: 3, label: "Three points", ph: "(x, y), (x, y), (x, y)" }], hint: "Choose any x, then work out y." }; };
  // Silver 1: how many of five points are on Ax + By = C
  S["silver-0"] = (v) => { const r = P.rng(v), A = P.pick(r, [2, 3, 4]), B = P.pick(r, [3, 5]), x0 = P.int(r, -2, 3), y0 = P.int(r, -2, 4); if (P.gcd(A, B) > 1) return null; const L = STD4(A, B, A * x0 + B * y0);
    const Q = P.shuffle(r, [-2, -1, 0, 1, 2].map((t) => [x0 + B * t, y0 - A * t])).map((p) => (r() < 0.4 ? [p[0], p[1] + P.pick(r, [1, -1])] : p)), k = Q.filter(([x, y]) => ON4(L, x, y)).length; // distinct x, so no repeats
    return { q: `How many of these lie on ${L.s}? ${Q.map((p) => XY4(...p)).join(", ")}`, a: `${k}: ${Q.map(([x, y]) => `${XY4(x, y)} gives ${NEG4(A * x + B * y)}`).join("; ")}`, parts: [P.num(k, "How many")], hint: "Substitute x and y. Multiply first, then add." }; };
  // Gold 1: three lines meeting at one point
  S["gold-0"] = (v) => { const r = P.rng(v), x0 = P.int(r, -2, 4), y0 = P.int(r, 1, 6), p = y0 - x0, q = y0 + x0;
    return { q: `A three-circle Venn diagram: A is ${ALG4(1, p)}, B is ${ALG4(-1, q)}, C is y = ${y0}. Which point goes in the middle of all three circles?`, a: `${XY4(x0, y0)}: ${NEG4(x0)}${CT4(p)} = ${y0}, −${x0 < 0 ? `(${NEG4(x0)})` : x0}${CT4(q)} = ${y0}, and y = ${y0}`, parts: [{ t: "coords", rule: `x = ${x0}`, both: `y = ${y0}`, label: "Point", ph: "(x, y)" }], hint: "On C, y is fixed. Put that y into A to find x, then check B." }; };
  // Gold 4: find m from a point on the line
  S["gold-3"] = (v) => { const r = P.rng(v), m = P.pick(r, [2, 3, 4, -2, -3, -4]), c = P.int(r, -6, 7), x = P.pick(r, [1, 2, 3, -1, -2]), y = m * x + c;
    return { q: `The line y = mx ${c < 0 ? "−" : "+"} ${Math.abs(c)} passes through ${XY4(x, y)}. Find m.`, a: `${NEG4(y)} = ${x === 1 ? "" : NEG4(x)}m ${c < 0 ? "−" : "+"} ${Math.abs(c)}, so m = ${NEG4(m)}`, parts: [P.num(m, "m")], hint: "Substitute x and y, then solve for m." }; };
  return S;
})();
