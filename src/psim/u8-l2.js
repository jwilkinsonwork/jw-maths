// U8-L2: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-3"] = (v) => { const r = P.rng(v), [q, a] = P.pick(r, [
      ["1 inch is 2.54 cm. Is a 30 cm ruler longer than 1 foot (12 inches)? By how much?", [30, 12 * 2.54, "cm"]], ["1 inch is 2.54 cm. Is a 50 cm shelf longer than 20 inches?", [50, 20 * 2.54, "cm"]],
      ["1 mile is about 1.6 km. Is a 10 km run longer than 6 miles? By how much (km)?", [10, 6 * 1.6, "km"]], ["1 kg is about 2.2 lb. Is a 5 kg bag heavier than 12 lb? By how much (lb)?", [5 * 2.2, 12, "lb"]],
      ["1 gallon is about 4.5 litres. Is a 20 litre can bigger than 4 gallons? By how much (litres)?", [20, 4 * 4.5, "litres"]], ["1 inch is 2.54 cm. Is a 1 metre stick longer than 40 inches? By how much (cm)?", [100, 40 * 2.54, "cm"]],
      ["1 pint is about 0.57 litres. Is a 2 litre bottle more than 4 pints? By how much (litres)?", [2, 4 * 0.57, "litres"]]]);
    const [x, y, u] = a, d = P.r(Math.abs(x - y), 2), ok = x > y;
    return { q, a: `${P.f(P.r(y, 2))} ${u} against ${P.f(P.r(x, 2))} ${u}: ${ok ? "yes, longer/bigger" : "no, smaller"} by ${P.f(d)} ${u}`, parts: [P.yn(ok, "Yes or no"), P.num(d, `By how much (${u})`)], hint: "Convert so both are in the same unit, then compare." }; };
  S["gold-4"] = (v) => { const r = P.rng(v), k = P.int(r, 2, 9), x2 = P.int(r, 2, 9) * k;
    return { q: `y = ${k}x. A table has the rows x = 1 and x = ${k}. What is the scale factor from the first row to the second? Is it equal to the constant ${k}? When else could the scale factor equal the constant?`,
      a: `The scale factor is ${k} ÷ 1 = ${k}: the same as the constant. It happens whenever you go from x = 1 to x = k (or between any two rows where the second x is k times the first).`,
      parts: [P.num(k, "Scale factor"), P.yn(true, "Equal to the constant?")], hint: "Scale factor = second x ÷ first x." }; };
  return S; })();
