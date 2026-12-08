// U6-L1: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["bronze-1"] = (v) => { const r = P.rng(v), [c1, c2] = P.shuffle(r, ["red", "blue", "green", "yellow", "purple"]).slice(0, 2); let a, b;
    do { a = P.int(r, 1, 7); b = P.int(r, 1, 7); } while (a === b);
    return { q: `A bar model has a ${c1} bar of ${a} equal box${a > 1 ? "es" : ""} and a ${c2} bar of ${b} box${b > 1 ? "es" : ""}, all the same size. Write the ratio ${c1} : ${c2} it shows and the number of parts in the whole.`,
      a: `${a} : ${b}, ${a + b} parts`, parts: [{ t: "ratio", v: [a, b], form: "exact", label: `${c1} : ${c2}` }, P.num(a + b, "Parts in the whole")], hint: "Count the boxes in each bar, in the order the ratio asks for. The whole is all the boxes." }; };
  S["gold-4"] = (v) => { const r = P.rng(v), k = P.int(r, 2, 6), m = P.int(r, 2, 5);
    return { q: `A ratio has ${k + 1} parts in the whole and the first part is ${k === 2 ? "twice" : k + " times"} the second. Find the ratio. Now find one with ${m} times as many parts in the whole.`,
      a: `${k} : 1; then ${k * m} : ${m} (${(k + 1) * m} parts)`, parts: [{ t: "ratio", v: [k, 1], form: "exact", label: "First ratio" }, { t: "ratio", v: [k * m, m], form: "exact", label: `With ${m} times as many parts` }], hint: "If the second part is 1 box, the first is " + k + " boxes. To get more parts, multiply both sides by the same number." }; };
  return S; })();
