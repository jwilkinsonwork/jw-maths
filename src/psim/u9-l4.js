// U9-L4: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // two classes, how they travel: pie charts given as fractions of each class
  const M = ["walk", "bus", "car", "cycle"];
  const CL = (r) => { const make = () => { const n = P.pick(r, [20, 24, 30, 40, 36, 32]); let c; do { const a = P.shuffle(r, [2, 3, 4, 5, 6, 8, 10, 12].filter((d) => n % d === 0)); c = [n / a[0], n / a[1], n / a[2]]; } while (P.sum(c) >= n);
      const cnt = [...c, n - P.sum(c)]; return { n, cnt, fr: cnt.map((x) => P.frac(x, n)) }; };
    let A, B; do { A = make(); B = make(); } while (A.cnt[2] === B.cnt[2] || A.cnt[0] === B.cnt[0] || A.cnt[2] * B.n === B.cnt[2] * A.n); return { A, B };
  };
  const pie = (c, name) => `Class ${name} (${c.n} students): ${M.map((m, i) => `${m} ${c.fr[i]}`).join(", ")}`;
  const ask = (side, i, kind) => (v) => { const r = P.rng(v), { A, B } = CL(r), c = side === "A" ? A : B, x = c.cnt[i];
    return kind === "frac" ? { q: `A pie chart shows ${pie(c, side)}. What fraction of Class ${side} ${M[i] === "bus" ? "take the bus" : M[i] === "car" ? "come by car" : M[i]}?`, a: c.fr[i], parts: [P.num(x / c.n, "Fraction")], hint: "Read it off the pie chart." }
      : kind === "pc" ? { q: `A pie chart shows ${pie(c, side)}. What percentage of Class ${side} come by ${M[i]}?`, a: `${c.fr[i]} = ${P.f(P.r(100 * x / c.n, 2))}%`, parts: [P.num(P.r(100 * x / c.n, 2), "Percentage", { alt: [100 * x / c.n] })], hint: "Change the fraction to a percentage." }
      : { q: `A pie chart shows ${pie(c, side)}. How many in Class ${side} ${M[i] === "bus" ? "take the bus" : M[i] === "car" ? "come by car" : M[i]}?`, a: `${c.fr[i]} of ${c.n} = ${x}`, parts: [P.num(x, "Students")], hint: "Find that fraction of the class." }; };
  S["bronze-0"] = ask("A", 0, "frac"); S["bronze-1"] = ask("A", 1, "n"); S["bronze-3"] = ask("A", 3, "n"); S["silver-0"] = ask("B", 0, "frac"); S["silver-2"] = ask("B", 2, "pc");
  S["silver-1"] = (v) => { const { A, B } = CL(P.rng(v)), more = A.cnt[0] > B.cnt[0] ? "A" : "B";
    return { q: `Pie charts show ${pie(A, "A")}; ${pie(B, "B")}. Which class has more walkers? By how many?`, a: `A: ${A.cnt[0]}, B: ${B.cnt[0]}. Class ${more}, by ${Math.abs(A.cnt[0] - B.cnt[0])}`, parts: [P.choice(["Class A", "Class B"], more === "A" ? 0 : 1, "More walkers"), P.num(Math.abs(A.cnt[0] - B.cnt[0]), "By how many")], hint: "Work out the number of walkers in each class first." }; };
  S["gold-1"] = (v) => { const { A, B } = CL(P.rng(v)), pa = A.cnt[2] / A.n, pb = B.cnt[2] / B.n;
    return { q: `Pie charts show ${pie(A, "A")}; ${pie(B, "B")}. Which class has the bigger proportion coming by car?`, a: `Class ${pa > pb ? "A" : "B"}: ${pa > pb ? A.fr[2] : B.fr[2]} is more than ${pa > pb ? B.fr[2] : A.fr[2]}`, parts: [P.choice(["Class A", "Class B"], pa > pb ? 0 : 1, "Bigger proportion")], hint: "Compare the fractions, not the numbers of students." }; };
  S["gold-2"] = (v) => { const { A, B } = CL(P.rng(v)); return { q: `Pie charts show ${pie(A, "A")}; ${pie(B, "B")}. Both classes together: how many of the ${A.n + B.n} students walk?`, a: `${A.cnt[0]} + ${B.cnt[0]} = ${A.cnt[0] + B.cnt[0]}`, parts: [P.num(A.cnt[0] + B.cnt[0], "Walkers")], hint: "Find the walkers in each class, then add." }; };
  S["gold-4"] = (v) => { const r = P.rng(v); let A, B; do { ({ A, B } = CL(r)); } while (!((A.cnt[2] / A.n - B.cnt[2] / B.n) * (A.cnt[2] - B.cnt[2]) < 0 || r() < 0.4));
    const bigSec = A.cnt[2] / A.n > B.cnt[2] / B.n ? "A" : "B", moreN = A.cnt[2] > B.cnt[2] ? "A" : "B";
    return { q: `Pie charts show ${pie(A, "A")}; ${pie(B, "B")}. Class ${bigSec}'s car sector is bigger. Do more Class ${bigSec} students come by car?`, a: `${bigSec === moreN ? "Yes" : "No"}: Class A ${A.cnt[2]}, Class B ${B.cnt[2]}. A bigger sector means a bigger fraction, not always more people`,
      parts: [P.yn(bigSec === moreN, "More students?"), P.num(A.cnt[2], "Class A by car"), P.num(B.cnt[2], "Class B by car")], hint: "Work out the actual numbers: the classes are different sizes." }; };
  S["bronze-4"] = P.bank([
    { q: "A pie chart and a bar chart show the same data. Which makes it easier to read exactly how many cycle?", a: "The bar chart: you read the number off the axis.", parts: [P.choice(["The bar chart", "The pie chart"], 0, "Chart")] },
    { q: "A pie chart and a bar chart show the same data. Which makes it easier to see what fraction of the class walk?", a: "The pie chart: it shows each part of the whole.", parts: [P.choice(["The bar chart", "The pie chart"], 1, "Chart")] },
    { q: "Which chart makes it easier to compare the numbers in two categories that are very close: a pie chart or a bar chart?", a: "A bar chart: you can compare the heights against the axis.", parts: [P.choice(["The bar chart", "The pie chart"], 0, "Chart")] },
    { q: "Which chart shows that exactly half the class walk at a glance: a pie chart or a bar chart?", a: "The pie chart: half the circle.", parts: [P.choice(["The bar chart", "The pie chart"], 1, "Chart")] },
    { q: "Can you read the total number of people from a pie chart with no labels? From a bar chart?", a: "Not from the pie chart; yes from the bar chart (add the bars).", parts: [P.yn(false, "From the pie chart?"), P.yn(true, "From the bar chart?")] },
    { q: "Two classes of different sizes: which chart compares the proportions who walk fairly?", a: "Pie charts: they show the fraction of each class.", parts: [P.choice(["Bar charts", "Pie charts"], 1, "Chart")] },
  ]);
  S["gold-3"] = S["bronze-4"];
  return S; })();
