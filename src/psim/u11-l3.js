// U11-L3: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const NAME = { 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon" };
  S["gold-1"] = (v) => { const r = P.rng(v), n = P.int(r, 4, 10);
    return { q: `A ${NAME[n]} is split into triangles by drawing every diagonal from one vertex. How many triangles are there? Explain why its angle sum is that many lots of 180°.`, a: `${n - 2} triangles. Each has 180°, and together their angles make up exactly the ${NAME[n]}'s angles: ${n - 2} × 180 = ${(n - 2) * 180}°`,
      parts: [P.num(n - 2, "Triangles"), P.num((n - 2) * 180, "Angle sum (°)")], hint: "Sketch it. Count the triangles." }; };
  return S; })();
