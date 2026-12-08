// U6-L3: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["silver-2"] = (v) => { const r = P.rng(v); let a, b; do { a = P.int(r, 2, 11); b = P.int(r, 1, 10); } while (a <= b || P.gcd(a, b) > 1); const u = P.int(r, 2, 15), d = (a - b) * u;
    const [x, y] = P.pick(r, [["Two shares", "shares"], ["Mia's and Leo's savings", "amounts"], ["Two lengths of rope", "lengths"]]);
    return { q: `${x} are in the ratio ${a} : ${b}. The difference between them is ${d}. Find both ${y}.`, a: `${a - b} parts = ${d}, 1 part = ${u}: ${a * u} and ${b * u}`,
      parts: [P.num(a * u, "Bigger"), P.num(b * u, "Smaller")], hint: `The difference is ${a} − ${b} = ${a - b} parts. Find 1 part first.` }; };
  return S; })();
