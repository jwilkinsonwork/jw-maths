// U11-L8: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-4"] = (v) => { const r = P.rng(v), n = P.pick(r, [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]), x = 180 - 360 / n;
    return { q: `Every angle of a polygon is ${P.f(x)}°. How many sides does it have?`, a: `Each exterior angle is 180 − ${P.f(x)} = ${360 / n}°. 360 ÷ ${360 / n} = ${n} sides`, parts: [P.num(n, "Sides")], hint: "Use the exterior angles: they add up to 360°." }; };
  return S; })();
