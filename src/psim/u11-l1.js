// U11-L1: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const NAME = { 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon" };
  S["gold-3"] = (v) => { const r = P.rng(v), n = P.int(r, 4, 8), k = P.int(r, 1, n - 1), ok = k <= n - 3;
    return { q: `Can a concave ${NAME[n]} have exactly ${k} reflex angle${k > 1 ? "s" : ""}? Sketch one if you can. What is the most reflex angles a ${NAME[n]} can have?`, a: `${ok ? "Yes" : "No"}: a ${NAME[n]} can have at most ${n - 3} reflex angle${n - 3 > 1 ? "s" : ""}`,
      parts: [P.yn(ok, "Can it?"), P.num(n - 3, "Most reflex angles")], hint: "Try sketching it: push corners in to make notches. At least three corners must stay less than 180°." }; };
  S["silver-3"] = (v) => { const r = P.rng(v), L = ["A", "B", "C", "D", "E"], shapes = L.map(() => { const n = P.int(r, 4, 6), conc = r() < 0.45; return { n, conc }; });
    if (!shapes.some((s) => s.conc)) shapes[P.int(r, 0, 4)].conc = true; if (shapes.every((s) => s.conc)) shapes[0].conc = false;
    const d = shapes.map((s, i) => `${L[i]}: a ${NAME[s.n]} with ${s.conc ? `one angle of ${P.int(r, 190, 260)}°` : "every angle less than 180°"}`), cc = L.filter((_, i) => shapes[i].conc);
    return { q: `Sort these polygons into convex and concave. ${d.join("; ")}. How many are concave?`, a: `Concave: ${cc.join(", ")}. Convex: ${L.filter((_, i) => !shapes[i].conc).join(", ")}`, parts: [P.num(cc.length, "Concave")], hint: "Concave means at least one reflex angle (more than 180°)." }; };
  return S; })();
