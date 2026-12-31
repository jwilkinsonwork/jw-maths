// U4-L5: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // Silver 3: where a line crosses each axis
  S["silver-2"] = (v) => { const r = P.rng(v), k = P.pick(r, [1, 2, 3, -1]), root = P.int(r, -4, 5) || 2, c = k === -1 ? root : -k * root;
    return { q: `Write the coordinates of the points where ${ALG4(k, c)} crosses each axis.`, a: `${XY4(0, c)} and ${XY4(root, 0)}`, parts: [PT4(0, c, "y-axis"), PT4(root, 0, "x-axis")], hint: "On the y-axis x = 0; on the x-axis y = 0." }; };
  // Gold 2: a point whose coordinates are both written with the same letter
  S["gold-1"] = (v) => { const r = P.rng(v), k = P.pick(r, [2, 3, 4]), a = P.int(r, 1, 5), d = (k - 1) * a;
    return { q: `The point (a, a + ${d}) fits the rule "${WORDS4(k, 0)}". Find a.`, a: String(a), parts: [P.num(a, "a")], hint: `a + ${d} must equal ${k}a.` }; };
  // Gold 5: describe a rule from three points
  S["gold-4"] = (v) => { const r = P.rng(v), k = P.pick(r, [2, 3, 4, -1]), c = P.int(r, -4, 6), pts = [0, 1, 2].map((x) => XY4(x, Y4(k, c, x)));
    return { q: `A rule gives ${pts[0]}, ${pts[1]} and ${pts[2]}. Write it as a rule.`, a: `${WORDS4(k, c)}: ${ALG4(k, c)}`, parts: [{ t: "eq", v: PLAIN4(k, c), label: "Rule" }], hint: "What is y when x = 0? How much does y change each time x goes up 1?" }; };
  // Gold 3: equal steps mean a straight line
  S["gold-2"] = (v) => { const r = P.rng(v), k = P.int(r, 1, 4), c = P.int(r, -3, 4), yes = r() < 0.5, bump = yes ? 0 : P.pick(r, [1, -1]), Y = [Y4(k, c, 1), Y4(k, c, 2), Y4(k, c, 3) + bump];
    return { q: `Can ${XY4(1, Y[0])}, ${XY4(2, Y[1])} and ${XY4(3, Y[2])} all be on one straight line from a rule like these?`, a: yes ? `Yes: y goes up ${k} each time x goes up 1` : `No: y goes up ${Y[1] - Y[0]}, then ${Y[2] - Y[1]}`,
      parts: [P.yn(yes, "One straight line?")], hint: "How much does y go up each time x goes up 1? Is it the same every time?" }; };
  return S;
})();
