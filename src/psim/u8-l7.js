// U8-L7: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-0"] = (v) => { const r = P.rng(v), k = P.pick(r, [12, 18, 24, 30, 36, 20, 40, 48]), xs = [1, 2, 3, 4, 6].filter((x) => k % x === 0).slice(0, 3); let t; do { t = P.int(r, 5, 16); } while (k % t === 0 && xs.includes(k / t));
    return { q: `A table shows y in inverse proportion to x: ${xs.map((x) => `x = ${x}, y = ${k / x}`).join("; ")}. Which x gives y = ${t}?`, a: `x × y = ${k}, so x = ${k} ÷ ${t} = ${P.f(P.r(k / t, 3))}`, parts: [P.num(P.r(k / t, 3), "x", { alt: [k / t, P.r(k / t, 2)] })], hint: "In inverse proportion, x × y is always the same." }; };
  S["silver-3"] = (v) => { const r = P.rng(v), k = P.pick(r, [12, 18, 24, 30, 36, 20, 40, 48, 60, 72]), xs = [1, 2, 3, 6].filter((x) => k % x === 0);
    return { q: `Sketch a graph of x and y from the table: ${xs.map((x) => `(${x}, ${k / x})`).join(", ")}. What shape is it? What is x × y?`, a: `A curve that gets flatter, getting closer to the axes. x × y = ${k}`, parts: [P.choice(["A straight line through (0, 0)", "A curve getting closer to the axes", "A straight line going down", "A flat line"], 1, "Shape"), P.num(k, "x × y")], hint: "Plot the points. Do they lie on a straight line?" }; };
  S["gold-3"] = P.bank([
    { q: "Explain why an inverse proportion graph never touches the axes.", a: "x × y must equal the constant, which can't happen if x or y is 0.", parts: [P.yn(false, "Can x be 0?")], ms: ["x × y is always the constant", "If x or y were 0 the product would be 0"] },
    { q: "y = 24/x. What happens to y as x gets very large? Does the graph ever reach the x-axis?", a: "y gets closer and closer to 0 but never reaches it.", parts: [P.yn(false, "Reaches the x-axis?")] },
    { q: "y = 12/x. Can y be 0? Explain.", a: "No: 12 divided by anything is never 0.", parts: [P.yn(false, "Can y be 0?")] },
    { q: "In inverse proportion with x × y = 10, what is y when x = 1000? Is it 0?", a: "0.01: very small, but not 0.", parts: [P.num(0.01, "y"), P.yn(false, "Is it 0?")] },
    { q: "Explain why an inverse proportion graph can't cross the y-axis.", a: "On the y-axis x = 0, but 0 × y = 0, never the constant.", parts: [P.yn(false, "Can it cross?")] },
    { q: "y = 36/x. What happens to y as x gets closer to 0? Does the graph touch the y-axis?", a: "y gets bigger and bigger, but the graph never touches the y-axis.", parts: [P.choice(["y gets bigger", "y gets smaller", "y stays the same"], 0, "As x gets closer to 0"), P.yn(false, "Touches the y-axis?")] },
  ]);
  return S; })();
