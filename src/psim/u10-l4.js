// U10-L4: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["silver-3"] = (v) => { const r = P.rng(v), strong = r() < 0.5, a = P.int(r, 10, 30), b = P.int(r, 3, 8), xs = [1, 2, 3, 4, 5, 6], pts = xs.map((x) => [x, a + b * x + (strong ? P.int(r, -1, 1) : P.int(r, -9, 9))]);
    return { q: `Crosses: ${pts.map(([x, y]) => `(${x}, ${y})`).join(", ")}. A line of best fit goes roughly through (1, ${a + b}) and (6, ${a + 6 * b}). Is the correlation strong or weak? How do you know?`, a: strong ? "Strong: the crosses are close to the line" : "Weak: the crosses are spread out from the line",
      parts: [P.choice(["Strong", "Weak"], strong ? 0 : 1, "Correlation")], hint: "Work out where the line is at each x. How far are the crosses from it?" }; };
  return S; })();
