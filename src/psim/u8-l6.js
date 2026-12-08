// U8-L6: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const TB = [["miles", "km", 5, 8], ["kg", "lb", 5, 11], ["gallons", "litres", 2, 9], ["inches", "cm", 10, 25.4], ["pints", "litres", 10, 5.7]];
  const one = (v, half) => { const r = P.rng(v), [a, b, x, y] = P.pick(r, TB), m = half ? P.pick(r, [1.5, 2.5, 0.5, 3.5]) : P.int(r, 2, 6);
    return { q: `A conversion table shows ${x} ${a} = ${P.f(y)} ${b}. How many ${b} are ${P.f(x * m)} ${a}?`, a: `${P.f(x * m)} is ${P.f(m)} × ${x}, so ${P.f(m)} × ${P.f(y)} = ${P.f(P.r(y * m, 2))} ${b}`, parts: [P.num(P.r(y * m, 2), b[0].toUpperCase() + b.slice(1))], hint: `How many lots of ${x} ${a} is that?` }; };
  S["bronze-0"] = (v) => one(v, false);
  S["bronze-2"] = (v) => one(v, true);
  S["bronze-4"] = (v) => { const r = P.rng(v), [item, u] = P.pick(r, [["rope", "metre"], ["ribbon", "metre"], ["cheese", "kg"], ["fabric", "metre"], ["carpet", "square metre"]]), n = P.int(r, 2, 8), p = P.int(r, 3, 40) * 0.25;
    return { q: `${n} ${u}s of ${item} cost ${P.m(P.r(n * p, 2), 2)}. What is the cost per ${u}?`, a: `${P.m(P.r(n * p, 2), 2)} ÷ ${n} = ${P.m(p, 2)}`, parts: [P.num(p, `Cost per ${u} (£)`)], hint: "Divide the cost by the number of units." }; };
  S["gold-2"] = (v) => { const r = P.rng(v), [m, d] = P.pick(r, [[0.8, 1.25], [0.5, 2], [0.25, 4], [1.25, 0.8], [0.4, 2.5], [2.5, 0.4], [0.2, 5]]), x = P.int(r, 2, 20) * 5;
    return { q: `Explain why multiplying by ${m} is the same as dividing by ${d}. Check it with ${x}.`, a: `${m} = 1 ÷ ${d} (they are reciprocals): ${x} × ${m} = ${x} ÷ ${d} = ${P.f(P.r(x * m, 2))}`, parts: [P.num(P.r(x * m, 2), `${x} × ${m}`), P.num(P.r(m * d, 4), `${m} × ${d}`)], hint: "Multiply the two numbers together. What do you get?" }; };
  return S; })();
