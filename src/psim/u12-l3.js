// U12-L3: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const B3 = (b) => String(((b % 360) + 360) % 360).padStart(3, "0") + "°";
  S["bronze-2"] = (v) => { const r = P.rng(v), a = P.int(r, 2, 5), b = a + P.int(r, 1, 3), t = P.pick(r, [20, 30, 40, 60]);
    const Q = [[`all ${a} units from O, on bearings 000°, 090°, 180° and 270°`, "Square"], [`${b} units on 000° and 180°, and ${a} units on 090° and 270°`, "Rhombus"], [`all ${a} units from O, on bearings ${B3(t)}, ${B3(180 - t)}, ${B3(180 + t)} and ${B3(360 - t)}`, "Rectangle"],
      [`${b} units on 000°, ${a} units on 090°, ${a - 1} units on 180° and ${a} units on 270°`, "Kite"]][v % 4];
    return { q: `A quadrilateral ABCD has its corners ${Q[0]}. Name the quadrilateral.`, a: Q[1], parts: [P.choice(["Square", "Rectangle", "Rhombus", "Kite"], Q[1], "Shape")], hint: "Sketch it on a grid round O." }; };
  S["gold-1"] = (v) => { const r = P.rng(v), d1 = P.int(r, 2, 5), d2 = P.int(r, 1, 4), b1 = P.pick(r, [0, 30, 60, 90, 120]), b2 = b1 + P.pick(r, [60, 90, 120]);
    return { q: `A is ${d1} units on ${B3(b1)} from O, B is ${d2} units on ${B3(b2)} and C is ${d1} units on ${B3(b1 + 180)}. Where would a fourth point D go to make ABCD a parallelogram?`, a: `${d2} units on ${B3(b2 + 180)}: the diagonals of a parallelogram bisect each other at O`,
      parts: [P.num(d2, "Distance (units)"), P.num(((b2 + 180) % 360), "Bearing (°)")], hint: "A and C are opposite each other through O. Do the same for B." }; };
  S["silver-4"] = (v) => { const r = P.rng(v), d = P.int(r, 2, 6), t = P.pick(r, [10, 20, 30, 40, 50, 60, 70, 80]), which = P.int(r, 0, 3), bs = [t, 180 - t, 180 + t, 360 - t];
    return { q: `A rectangle has corners ${d} units from O on bearings ${bs.filter((_, i) => i !== which).map(B3).join(", ")} and what?`, a: B3(bs[which]), parts: [P.num(bs[which] % 360, "Bearing (°)")], hint: "The corners are reflections of each other in the north–south and east–west lines." }; };
  S["gold-2"] = P.bank([
    { q: "Why does a position need both a distance and a bearing?", a: "A bearing alone gives a line, not a point; a distance alone gives a circle.", parts: [P.choice(["A bearing alone gives a line, not a point", "Bearings are always three figures", "Distances can be negative"], 0, "Because")] },
    { q: "A ship is 5 km from a port. Can you mark exactly where it is? Explain.", a: "No: it could be anywhere on a circle of radius 5 km.", parts: [P.yn(false, "Can you?")] },
    { q: "A ship is on a bearing of 070° from a port. Can you mark exactly where it is? Explain.", a: "No: it could be anywhere along that line.", parts: [P.yn(false, "Can you?")] },
    { q: "A ship is 5 km from a port on a bearing of 070°. Can you mark exactly where it is?", a: "Yes: the line and the circle meet at one point.", parts: [P.yn(true, "Can you?")] },
    { q: "With only a distance, what shape could the position be anywhere on?", a: "A circle", parts: [P.choice(["A circle", "A line", "A square"], 0, "Shape")] },
    { q: "With only a bearing, what could the position be anywhere on?", a: "A line (a half-line from the start)", parts: [P.choice(["A circle", "A line", "A point"], 1, "Shape")] },
  ]);
  return S; })();
