// U11-L2: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["bronze-3"] = (v) => { const r = P.rng(v), k = v % 4;
    if (k === 0) return { q: "What size is each angle of an equilateral triangle?", a: "180 ÷ 3 = 60°", parts: [P.num(60, "Each angle (°)")], hint: "The three equal angles add up to 180°." };
    if (k === 1) { const t = P.int(r, 10, 80) * 2; return { q: `An isosceles triangle has a top angle of ${t}°. What size is each base angle?`, a: `(180 − ${t}) ÷ 2 = ${(180 - t) / 2}°`, parts: [P.num((180 - t) / 2, "Each base angle (°)")], hint: "The two base angles are equal." }; }
    if (k === 2) return { q: "A right-angled triangle is also isosceles. What size are its other two angles?", a: "(180 − 90) ÷ 2 = 45° each", parts: [P.num(45, "Each angle (°)")], hint: "The two equal angles share 90°." };
    const b = P.int(r, 20, 75); return { q: `An isosceles triangle has two base angles of ${b}°. What is the third angle?`, a: `180 − 2 × ${b} = ${180 - 2 * b}°`, parts: [P.num(180 - 2 * b, "Third angle (°)")], hint: "The angles add up to 180°." }; };
  S["gold-3"] = (v) => { const r = P.rng(v); let a, c; do { a = P.int(r, 25, 95); c = P.int(r, 20, 95); } while (a + c >= 170);
    return { q: `In triangle ABC, angle A = ${a}° and angle C = ${c}°. Side CB is carried on past B. Find the angle outside the triangle at B, and explain why it equals A + C.`, a: `B = 180 − ${a} − ${c} = ${180 - a - c}°. The outside angle is 180 − ${180 - a - c} = ${a + c}°: both A + C and the outside angle equal 180° − B`,
      parts: [P.num(180 - a - c, "Angle B (°)"), P.num(a + c, "Outside angle at B (°)")], hint: "Angles on a straight line add to 180°. So do the angles in the triangle." }; };
  return S; })();
