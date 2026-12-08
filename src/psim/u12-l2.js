// U12-L2: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const DIR = [["north-east", 45], ["east", 90], ["south-west", 225], ["north-west", 315], ["south-east", 135], ["north", 0], ["west", 270], ["south", 180]];
  S["bronze-2"] = (v) => { const r = P.rng(v), pick = P.shuffle(r, DIR).slice(0, 4), L = ["A", "B", "C", "D"];
    return { q: `Four lines start at a point: ${pick.map((x, i) => `line ${L[i]} points ${x[0]}`).join(", ")}. Write the bearing of each line.`, a: pick.map((x, i) => `${L[i]} ${String(x[1]).padStart(3, "0")}°`).join(", "), parts: pick.map((x, i) => P.num(x[1], `Line ${L[i]}`)), hint: "Clockwise from north: east is 090°." }; };
  S["gold-3"] = (v) => { const r = P.rng(v), k = P.int(r, 1, 6), c = v % 3;
    if (c === 0) return { q: `Point B has a bearing between 000° and 045° from A(0, 0), and B is ${k} units up. Give the possible x-values.`, a: `0 < x < ${k}`, parts: [P.num(0, "x is more than"), P.num(k, "x is less than")], hint: `On 045°, B would be at (${k}, ${k}).` };
    if (c === 1) return { q: `Point B has a bearing between 315° and 360° from A(0, 0), and B is ${k} units up. Give the possible x-values.`, a: `−${k} < x < 0`, parts: [P.num(-k, "x is more than"), P.num(0, "x is less than")], hint: `On 315°, B would be at (−${k}, ${k}).` };
    return { q: `Point B has a bearing between 045° and 090° from A(0, 0), and B is ${k} units to the right. Give the possible y-values.`, a: `0 < y < ${k}`, parts: [P.num(0, "y is more than"), P.num(k, "y is less than")], hint: `On 045°, B would be at (${k}, ${k}); on 090°, at (${k}, 0).` }; };
  return S; })();
