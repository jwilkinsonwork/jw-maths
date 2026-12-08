// U11-L5: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const NAME = { 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon" };
  S["gold-4"] = (v) => { const r = P.rng(v), n = P.int(r, 5, 8), L = "ABCDEFGH".slice(0, n).split(""), rv = P.pick(r, L.slice(1));
    return { q: `A concave ${NAME[n]} ${L.join("")} has one reflex angle, at ${rv}. Which vertex should you split it from so that every diagonal is inside? How many triangles do you get?`, a: `${rv}, the reflex vertex: then ${n - 2} triangles, all inside`, parts: [P.choice(L, rv, "Vertex"), P.num(n - 2, "Triangles")], hint: "From other vertices, some diagonals go outside the shape." }; };
  return S; })();
