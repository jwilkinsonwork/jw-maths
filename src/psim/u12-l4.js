// U12-L4: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-3"] = (v) => { const r = P.rng(v), k = P.int(r, 1, 4), a = P.int(r, 1, 3), c = v % 3;
    const legs = c === 0 ? [[a, 30], [k, 90], [a, 210]] : c === 1 ? [[1, 30], [k, 90], [1, 150]] : [[1, 330], [k + 1, 90], [1, 210]], end = c === 0 ? k : c === 1 ? k + 1 : k;
    return { q: `On an isometric grid, a journey goes ${legs.map(([d, b]) => `${d} unit${d > 1 ? "s" : ""} on ${String(b).padStart(3, "0")}°`).join(", then ")}. Where does it end, from its start? Then plan your own three-leg journey that ends ${end} units on 090°.`, a: `${end} units on 090°`,
      parts: [P.num(end, "Distance (units)"), P.num(90, "Bearing (°)")], hint: "Legs on opposite bearings cancel out. 1 on 030° and 1 on 150° together make 1 unit on 090°." }; };
  S["gold-4"] = (v) => { const r = P.rng(v), a = P.int(r, 1, 6), b = P.int(r, 1, 6), L = 2 * (a + b);
    return { q: `A journey and the journey back are ${L} units long altogether. The journey has two legs. The first leg is ${a} units. How long is the second leg?`, a: `One way is ${L} ÷ 2 = ${L / 2} units: ${L / 2} − ${a} = ${b} units`, parts: [P.num(b, "Second leg (units)")], hint: "The journey back is the same length as the journey there." }; };
  return S; })();
