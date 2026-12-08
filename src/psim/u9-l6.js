// U9-L6: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const BAGS = (r) => { let b; do { b = [0, 0, 0, 0, 0].map(() => P.int(r, 2, 11)); } while (P.sum(b) % 5); return b; };
  S["bronze-1"] = (v) => { const r = P.rng(v), b = BAGS(r), m = P.mean(b), i = P.int(r, 0, 4), known = b.filter((_, k) => k !== i);
    return { q: `Five bags have a mean mass of ${m} kg. Four of them weigh ${P.list(known)} kg. How heavy is the missing bag?`, a: `Total ${m} × 5 = ${5 * m}. ${5 * m} − ${P.sum(known)} = ${b[i]} kg`, parts: [P.num(b[i], "Mass (kg)")], hint: "Mean × number of bags = total." }; };
  S["bronze-4"] = (v) => { const r = P.rng(v), b = BAGS(r).slice(0, 4); return { q: `Four bags weigh ${P.list(b)} kg. What is their mean mass?`, a: `${P.sum(b)} ÷ 4 = ${P.f(P.mean(b))} kg`, parts: [P.num(P.mean(b), "Mean (kg)")], hint: "Add, then divide by 4." }; };
  S["silver-4"] = (v) => { const r = P.rng(v), b = BAGS(r), x = P.int(r, 2, 12), tot = P.sum(b) + x;
    return { q: `Five bags weigh ${P.list(b)} kg. A 6th bag makes the total ${tot} kg. How heavy is it?`, a: `${tot} − ${P.sum(b)} = ${x} kg`, parts: [P.num(x, "Mass (kg)")], hint: "Find the total of the five first." }; };
  // two groups with a mean each
  const GR = (r) => { const n1 = P.int(r, 3, 6), n2 = P.int(r, 3, 6), m1 = P.int(r, 8, 18), m2 = P.int(r, 8, 18); return { n1, n2, m1, m2, t1: n1 * m1, t2: n2 * m2 }; };
  const gt = (g, x) => `The Red group has ${g.n1} students with a mean score of ${g.m1}. The Blue group has ${g.n2} students with a mean of ${g.m2}.`;
  S["bronze-2"] = (v) => { const g = GR(P.rng(v)); return { q: `${gt(g)} What is the Red group's total score?`, a: `${g.n1} × ${g.m1} = ${g.t1}`, parts: [P.num(g.t1, "Total")], hint: "Total = mean × number of students." }; };
  S["bronze-3"] = (v) => { const g = GR(P.rng(v)); return { q: `${gt(g)} What is the Blue group's total score?`, a: `${g.n2} × ${g.m2} = ${g.t2}`, parts: [P.num(g.t2, "Total")], hint: "Total = mean × number of students." }; };
  S["silver-2"] = (v) => { const g = GR(P.rng(v)); return { q: `${gt(g)} What is the total score of both groups together?`, a: `${g.t1} + ${g.t2} = ${g.t1 + g.t2}`, parts: [P.num(g.t1 + g.t2, "Total")], hint: "Find each group's total first." }; };
  S["silver-0"] = (v) => { const r = P.rng(v); let g; do { g = GR(r); } while (g.t1 === g.t2); const red = g.t1 > g.t2;
    return { q: `${gt(g)} Which group scored more altogether? By how many?`, a: `Red ${g.t1}, Blue ${g.t2}: ${red ? "Red" : "Blue"}, by ${Math.abs(g.t1 - g.t2)}`, parts: [P.choice(["Red", "Blue"], red ? 0 : 1, "Group"), P.num(Math.abs(g.t1 - g.t2), "By how many")], hint: "Compare the totals, not the means." }; };
  S["gold-1"] = (v) => { const r = P.rng(v), g = GR(r), x = P.int(r, 5, 20); return { q: `${gt(g)} One more person joins Blue and the Blue total becomes ${g.t2 + x}. What did they score?`, a: `${g.t2 + x} − ${g.t2} = ${x}`, parts: [P.num(x, "Score")], hint: "Find Blue's total before they joined." }; };
  S["gold-3"] = (v) => { const r = P.rng(v); let g; do { g = GR(r); } while (g.t2 - g.t1 + 1 < 1 || g.t2 - g.t1 + 1 > 30); const x = g.t2 - g.t1 + 1;
    return { q: `${gt(g)} A new person joins Red. What is the least whole-number score that gives Red a bigger total than Blue?`, a: `Red ${g.t1}, Blue ${g.t2}. Red needs more than ${g.t2}: ${g.t2} − ${g.t1} + 1 = ${x}`, parts: [P.num(x, "Least score")], hint: "Find both totals. Red needs to go past Blue, not equal it." }; };
  S["gold-0"] = (v) => { const r = P.rng(v); let n, t; do { n = P.int(r, 2, 6); t = P.int(r, 15, 70); } while (t % n === 0); const m = P.r(t / n, 4);
    return { q: `${n} students have a total score of ${t}, so the mean is ${P.f(m)}. Could every student have scored ${P.f(m)} if scores are whole numbers? Explain.`, a: `No: ${P.f(m)} isn't a whole number. A mean needn't be a possible score`, parts: [P.yn(false, "Could they?")], hint: "Can anyone score " + P.f(m) + "?" }; };
  S["gold-2"] = (v) => { const r = P.rng(v), m = P.pick(r, [6.25, 5.5, 7.75, 4.5, 8.25, 6.5]), tot = 4 * m, a = P.int(r, 2, Math.min(12, tot - 6)), b = P.int(r, 2, Math.min(12, tot - a - 4));
    return { q: `Four bags have a mean of ${P.f(m)} kg. Three of them weigh ${a} kg, ${b} kg and ${P.f(tot - a - b - Math.min(6, tot - a - b - 1))} kg. What must the 4th weigh? Then write a different set of 4 weights with the same mean.`, a: `Total 4 × ${P.f(m)} = ${P.f(tot)}. The 4th is ${P.f(Math.min(6, tot - a - b - 1))} kg. Any 4 weights that add to ${P.f(tot)} work`,
      parts: [P.num(Math.min(6, tot - a - b - 1), "4th bag (kg)")], hint: "Any set works if the total is right." }; };
  S["gold-4"] = (v) => { const r = P.rng(v), n = P.int(r, 3, 5), m = P.int(r, 8, 15);
    return { q: `A group of ${n} has a mean score of ${m}. Explain why you can't find each score. Write two different sets of ${n} scores that fit.`, a: `Many sets of ${n} scores have a total of ${n * m}, e.g. ${Array(n).fill(m).join(", ")} or ${[m - 2, m + 2, ...Array(n - 2).fill(m)].join(", ")}`,
      ms: [`The total is ${n} × ${m} = ${n * m}`, "Many different sets of scores have that total", `Two correct sets that each add to ${n * m}`], hint: "The mean only tells you the total." }; };
  return S; })();
