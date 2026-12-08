// U11-L6: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["bronze-0"] = (v) => { const r = P.rng(v), n = [P.int(r, 5, 9), P.int(r, 10, 14), P.int(r, 15, 24)];
    return { q: `Fill in the table. Sides: ${n.join(", ")}. For each, find the number of triangles (from one vertex) and the angle sum.`, a: n.map((x) => `${x} sides: ${x - 2} triangles, ${(x - 2) * 180}°`).join("; "), parts: n.flatMap((x) => [P.num(x - 2, `${x} sides: triangles`), P.num((x - 2) * 180, `${x} sides: angle sum (°)`)]), hint: "Triangles = sides − 2. Angle sum = triangles × 180." }; };
  return S; })();
