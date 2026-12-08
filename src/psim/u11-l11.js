// U11-L11: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const NAME = { 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon" };
  S["gold-2"] = (v) => { const r = P.rng(v); let n, x, e; do { n = P.int(r, 5, 10); x = P.int(r, 10, 34) * 5; e = ((n - 2) * 180 - x) / (n - 1); } while (e % 1 || e >= 180 || e === x);
    return { q: `${n - 1} angles of a ${NAME[n]} are equal. The last one is ${x}°. Find the equal angles.`, a: `Angle sum (${n} − 2) × 180 = ${(n - 2) * 180}. ${(n - 2) * 180} − ${x} = ${(n - 2) * 180 - x}; ÷ ${n - 1} = ${e}°`, parts: [P.num(e, "Each equal angle (°)")], hint: "Find the angle sum first." }; };
  S["gold-4"] = (v) => { const r = P.rng(v), n = P.pick(r, [5, 6]), mean = ((n - 2) * 180) / n, lo = Math.floor(mean) - P.int(r, 6, 10), hi = Math.ceil(mean) + P.int(r, 6, 10);
    let set; do { set = [...Array(n)].map(() => P.int(r, lo, hi)); } while (new Set(set).size < n); const ok = P.sum(set) === (n - 2) * 180;
    return { q: `A ${NAME[n]}'s angles must all be whole numbers between ${lo}° and ${hi}°, all different. Would ${P.list(set.sort((a, b) => a - b))} work? Then find a set of your own that does.`, a: `The angles must add to ${(n - 2) * 180}°. These add to ${P.sum(set)}°: ${ok ? "yes" : "no"}. e.g. a working set: ${(() => { const b = [...Array(n)].map((_, i) => Math.round(mean) + (i - (n - 1) / 2) * 2); const d = (n - 2) * 180 - P.sum(b); b[n - 1] += d; return P.list(b); })()}`,
      parts: [P.num((n - 2) * 180, "They must add up to (°)"), P.yn(ok, "Would that set work?")], hint: "Find the angle sum of the polygon first." }; };
  return S; })();
