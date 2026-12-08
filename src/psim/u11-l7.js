// U11-L7: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-3"] = (v) => { const r = P.rng(v); let p, t, inner; do { p = P.int(r, 4, 9); t = P.int(r, 6, 18) * 5; inner = ((2 * p - 2) * 180 - p * t) / p; } while (inner % 1 || inner <= 180 || inner >= 330);
    return { q: `A star with ${p} points has tips of ${t}°, and all its inner corners are equal. Find one inner corner.`, a: `${2 * p} sides: (${2 * p} − 2) × 180 = ${(2 * p - 2) * 180}°. ${(2 * p - 2) * 180} − ${p} × ${t} = ${(2 * p - 2) * 180 - p * t}; ÷ ${p} = ${inner}°`,
      parts: [P.num((2 * p - 2) * 180, "Angle sum (°)"), P.num(inner, "Inner corner (°)")], hint: `A star with ${p} points is a polygon with ${2 * p} sides.` }; };
  S["silver-4"] = (v) => { const r = P.rng(v), n = P.int(r, 5, 20);
    return { q: `Show that 180(n − 1) − 180 = 180(n − 2). Check both with n = ${n}.`, a: `Both are 180n − 360. With n = ${n}: 180 × ${n - 1} − 180 = ${180 * (n - 1) - 180} and 180 × ${n - 2} = ${180 * (n - 2)}`,
      parts: [P.num(180 * (n - 1) - 180, "180(n − 1) − 180"), P.num(180 * (n - 2), "180(n − 2)")], hint: "Expand both sides." }; };
  return S; })();
