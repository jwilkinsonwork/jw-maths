// U11-L4: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const NAME = { 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon", 11: "hendecagon", 12: "dodecagon" };
  S["gold-0"] = (v) => { const r = P.rng(v), n = P.int(r, 5, 12);
    return { q: `A point inside a ${NAME[n]} is joined to every vertex. How many triangles are made? Explain why the angle sum is ${n} × 180 − 360, and work it out.`, a: `${n} triangles: ${n} × 180 = ${n * 180}. The 360° round the point aren't interior angles, so ${n * 180} − 360 = ${n * 180 - 360}°`,
      parts: [P.num(n, "Triangles"), P.num(n * 180 - 360, "Angle sum (°)")], hint: "Take off the full turn in the middle." }; };
  S["silver-0"] = (v) => { const r = P.rng(v), n = P.int(r, 5, 20);
    return { q: `Splitting from one vertex: write a rule for the number of triangles in a polygon with n sides. How many triangles for ${n} sides?`, a: `n − 2: ${n - 2} triangles`, parts: [P.num(n - 2, `Triangles for ${n} sides`)], hint: "Try a square and a pentagon first." }; };
  S["gold-3"] = (v) => { const r = P.rng(v), n = P.int(r, 5, 25);
    return { q: `Show that (n − 2) × 180 and 180n − 360 are the same. Check both with n = ${n}.`, a: `Expand the bracket: 180n − 360. With n = ${n}: (${n} − 2) × 180 = ${(n - 2) * 180} and 180 × ${n} − 360 = ${(n - 2) * 180}`,
      parts: [P.num((n - 2) * 180, `(${n} − 2) × 180`), P.num(180 * n - 360, `180 × ${n} − 360`)], hint: "Multiply each term in the bracket by 180." }; };
  S["silver-2"] = (v) => { const r = P.rng(v), k = v % 3, base = P.pick(r, ["square", "rectangle"]);
    const set = [[`Equilateral triangles are stuck on two opposite sides of a ${base}.`, 6, [150, 60]], [`An equilateral triangle is stuck on one side of a ${base}.`, 5, [150, 60]], [`Equilateral triangles are stuck on all four sides of a square, pointing out.`, 8, [210, 60]]][k];
    return { q: `${set[0]} What are the interior angles of the new shape at a corner next to a triangle and at a triangle's tip? What is the angle sum?`, a: `${set[2][0]}° (90 + 60${set[2][0] > 180 ? " + 60" : ""}) and ${set[2][1]}°. ${set[1]} sides: (${set[1]} − 2) × 180 = ${(set[1] - 2) * 180}°`,
      parts: [P.num(set[2][0], "Corner next to a triangle (°)"), P.num(60, "Triangle tip (°)"), P.num((set[1] - 2) * 180, "Angle sum (°)")], hint: "At a corner of the square, add the square's 90° to the triangle angles that meet there." }; };
  S["silver-4"] = P.bank([
    { q: "Can four equilateral triangles make a polygon with a reflex angle?", a: "Yes, e.g. a chevron (arrow) shape", parts: [P.yn(true, "Can they?")] },
    { q: "Can two equilateral triangles joined along a side make a concave shape?", a: "No: they make a rhombus, which is convex", parts: [P.yn(false, "Can they?")] },
    { q: "Can three squares joined edge to edge make a shape with a reflex angle?", a: "Yes: an L shape has a 270° angle", parts: [P.yn(true, "Can they?")] },
    { q: "Three equilateral triangles are joined in a row to make a trapezium. Does it have a reflex angle?", a: "No: its angles are 60°, 60°, 120°, 120°", parts: [P.yn(false, "Reflex angle?")] },
    { q: "Can six equilateral triangles round a point make a shape with a reflex angle?", a: "No: they make a regular hexagon, every angle 120°", parts: [P.yn(false, "Can they?")] },
    { q: "Four squares make a T shape. How many reflex angles does it have?", a: "2 (each 270°)", parts: [P.num(2, "Reflex angles")] },
  ]);
  return S; })();
