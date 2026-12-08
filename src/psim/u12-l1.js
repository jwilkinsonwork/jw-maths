// U12-L1: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const CP = [["north", 0], ["east", 90], ["south", 180], ["west", 270], ["north-east", 45], ["south-east", 135], ["south-west", 225], ["north-west", 315]];
  S["bronze-1"] = (v) => { const r = P.rng(v), pick = P.shuffle(r, CP).slice(0, 4);
    return { q: `Write the bearings of ${pick.map((x) => x[0]).join(", ")}.`, a: pick.map(([n, b]) => `${n} ${String(b).padStart(3, "0")}°`).join(", "), parts: pick.map(([n, b]) => P.num(b, n[0].toUpperCase() + n.slice(1))), hint: "Bearings are measured clockwise from north." }; };
  S["bronze-2"] = (v) => { const r = P.rng(v), d = P.pick(r, [P.int(r, 1, 9), P.int(r, 10, 99), P.int(r, 1, 9)]), s = String(d).padStart(3, "0");
    return { q: `Write ${d}° as a three-figure bearing.`, a: `${s}°`, parts: [P.text([s, s + "°"], "Bearing")], hint: "A bearing always has three figures: fill in with zeros at the front." }; };
  return S; })();
