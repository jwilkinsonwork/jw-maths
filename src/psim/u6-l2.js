// U6-L2: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["bronze-3"] = (v) => { const r = P.rng(v), a = P.int(r, 2, 9), b = P.int(r, 2, 9), m1 = P.int(r, 2, 4), m2 = P.int(r, 5, 9);
    return { q: `A ratio table has the rows ${a} : ${b}, then ${a * m1} : ?, then ? : ${b * m2}. Fill in the two missing numbers.`,
      a: `${b * m1} and ${a * m2}`, parts: [P.num(b * m1, "Row 2"), P.num(a * m2, "Row 3")], hint: "Find what the first row was multiplied by, then multiply the other number by the same." }; };
  S["silver-4"] = (v) => { const r = P.rng(v), [cm, km] = P.pick(r, [[2, 5], [4, 10], [2, 3], [5, 8], [4, 6], [3, 12], [2, 7]]), c = P.int(r, 3, 15);
    return { q: `A map uses ${cm} cm for every ${km} km. How far is ${c} cm on the map?`, a: `1 cm = ${P.f(km / cm)} km, so ${P.f(c * km / cm)} km`,
      parts: [P.num(c * km / cm, "Real distance (km)")], hint: `Find what 1 cm stands for first: ${km} ÷ ${cm}.` }; };
  return S; })();
