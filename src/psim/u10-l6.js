// U10-L6: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-2"] = (v) => { const r = P.rng(v); let xs, ys; do { xs = [1, 2, 3, 4, 5]; ys = xs.map(() => P.int(r, 10, 60)); } while (ys[2] === P.median(ys));
    return { q: `Crosses in order of x: ${xs.map((x, i) => `(${x}, ${ys[i]})`).join(", ")}. What is the y value of the middle cross? What is the median y? Why are they different?`, a: `Middle cross: ${ys[2]}. Median y: ${P.median(ys)} (put the y values in order: ${P.list(ys.slice().sort((a, b) => a - b))}). The crosses are in x order, not y order`,
      parts: [P.num(ys[2], "y of the middle cross"), P.num(P.median(ys), "Median y")], hint: "Put the y values in order on their own." }; };
  S["gold-3"] = (v) => { const r = P.rng(v), m = P.int(r, 20, 50), a = P.int(r, 5, 12), b = a + P.int(r, 8, 20);
    return { q: `Graph P has median y ${m} and range ${a}. Graph Q has median y ${m} and range ${b}. What does that tell you?`, a: "The same middle (typical) value, but Q's y values are more spread out", parts: [P.choice(["Same middle, different spread", "Different middle, same spread", "They are the same data"], 0, "It tells you"), P.choice(["P", "Q"], 1, "More spread out")], hint: "The median is the middle; the range is the spread." }; };
  S["silver-4"] = (v) => { const r = P.rng(v), xs = [...Array(5)].map(() => P.int(r, 1, 9)), ys = [...Array(5)].map(() => P.int(r, 10, 45)), nx = P.int(r, 10, 14), ny = P.int(r, 46, 70), X = [...xs, nx], Y = [...ys, ny];
    return { q: `Crosses: ${xs.map((x, i) => `(${x}, ${ys[i]})`).join(", ")}. A cross at (${nx}, ${ny}) is added. What are the new ranges of x and of y?`, a: `x: ${nx} − ${Math.min(...X)} = ${P.range(X)}; y: ${ny} − ${Math.min(...Y)} = ${P.range(Y)}`, parts: [P.num(P.range(X), "Range of x"), P.num(P.range(Y), "Range of y")], hint: "The new cross is the biggest in both." }; };
  return S; })();
