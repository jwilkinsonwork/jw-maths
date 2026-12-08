// U6-L4: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["bronze-4"] = (v) => { const r = P.rng(v), [a, b, unit, what] = P.pick(r, [[4, 50, "litres of fuel", "miles"], [3, 40, "litres of fuel", "miles"], [2, 15, "scoops of food", "fish"], [5, 20, "cups of flour", "cakes"], [6, 25, "kg of seed", "square metres"]]), m = P.int(r, 2, 6);
    return { q: `${{ miles: "A car", fish: "A pet shop", cakes: "A baker", "square metres": "A gardener" }[what]} uses ${a} ${unit} for every ${b} ${what}. How much does it need for ${b * m} ${what}?`, a: `${b * m} is ${m} lots of ${b}, so ${a} × ${m} = ${a * m} ${unit}`,
      parts: [P.num(a * m, unit[0].toUpperCase() + unit.slice(1))], hint: `How many lots of ${b} are in ${b * m}?` }; };
  return S; })();
