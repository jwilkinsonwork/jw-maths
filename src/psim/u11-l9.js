// U11-L9: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-4"] = (v) => { const r = P.rng(v), k = P.int(r, 2, 5), n = Math.max(k, P.int(r, 4, 8)), ok = k <= 3;
    return { q: `Can a convex polygon with ${n} sides have ${k} acute interior angles? Explain using exterior angles.`, a: ok ? `Yes: ${k} exterior angles over 90° add to more than ${k * 90}°, which still fits under 360°` : `No: their ${k} exterior angles would each be over 90°, so more than ${k * 90}° in total: more than 360°`,
      parts: [P.yn(ok, "Can it?")], hint: "An acute interior angle has an exterior angle over 90°. Exterior angles add up to 360°." }; };
  return S; })();
