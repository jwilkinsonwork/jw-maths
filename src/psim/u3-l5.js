// U3-L5: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {}, SY = ["<", "≤", ">", "≥"];
  // Silver 5: when is one angle bigger than the other?
  S["silver-4"] = (v) => { const r = P.rng(v), k = P.int(r, 2, 5), b = P.int(r, 5, 40), c = b * (k - 1), kx = k - 1 === 1 ? "x" : `${k - 1}x`;
    return { q: `Two angles are ${k}x and x + ${c}. For which values of x is ${k}x the bigger angle?`, a: `x > ${b}, because ${k}x > x + ${c} gives ${kx} > ${c}`,
      parts: [P.choice(SY, ">", "x"), P.num(b, "number")], hint: `Write ${k}x > x + ${c}, then take x off both sides.` }; };
  // Gold 1: the possible third sides of a triangle
  S["gold-0"] = (v) => { const r = P.rng(v), p = P.int(r, 3, 9), q = P.int(r, p + 1, 15), lo = q - p + 1, hi = p + q - 1;
    return { q: `A triangle has sides ${p} cm, ${q} cm and x cm. Each side is shorter than the other two added together. How many whole-number values can x take, and what is the largest?`,
      a: `${hi - lo + 1} values, from ${lo} to ${hi}, because ${q - p} < x < ${p + q}`, parts: [P.num(hi - lo + 1, "How many"), P.num(hi, "Largest")],
      hint: `x < ${p} + ${q}, and ${q} < ${p} + x.` }; };
  // Gold 2: a perimeter between two values
  S["gold-1"] = (v) => { const r = P.rng(v), a = P.int(r, 1, 5), b = P.int(r, 1, 3), d = 2 * (a - b), lo = P.int(r, b + 1, 6), n = P.int(r, 2, 4), hi = lo + n - 1;
    const Lo = 4 * (lo - 1) + d + P.int(r, 0, 3), Hi = 4 * (hi + 1) + d - P.int(r, 0, 3), vals = []; for (let x = lo; x <= hi; x++) vals.push(x);
    const per = `4x${d > 0 ? ` + ${d}` : d < 0 ? ` − ${-d}` : ""}`;
    return { q: `A rectangle is (x + ${a}) cm by (x − ${b}) cm. Its perimeter is more than ${Lo} cm and less than ${Hi} cm. How many whole-number values can x take, and what is the largest?`,
      a: `${n} values: ${vals.join(", ")}, because ${Lo} < ${per} < ${Hi}`, parts: [P.num(n, "How many"), P.num(hi, "Largest")],
      hint: `Perimeter: ${per}. Solve each side, then list the whole numbers in between.` }; };
  // Gold 4: is the claim right?
  S["gold-3"] = (v) => { const r = P.rng(v), k = P.pick(r, [2, 5, 8]), b = 90 / (k + 1), right = r() < 0.5;
    return { q: `Ravi says: ‘A triangle with angles x and ${k}x has an obtuse third angle when x ${right ? "<" : ">"} ${b}.’ Is he right?`,
      a: `${right ? "Yes" : "No"}: 180 − ${k + 1}x > 90 gives x < ${b}.`, parts: [P.yn(right, "Is he right?"), P.choice([`less than ${b}`, `more than ${b}`], 0, "The third angle is obtuse when x is")],
      hint: `Third angle: 180 − ${k + 1}x. Obtuse means more than 90°.` }; };
  return S;
})();
