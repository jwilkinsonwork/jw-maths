// U9-L3: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // phone use (minutes) in groups of 30, a table and a bar chart that should match
  const D = (r) => { const f = [0, 0, 0, 0, 0].map(() => P.int(r, 1, 9)), g = f.map((_, i) => `${i * 30}–${i * 30 + 29}`), bad = P.int(r, 0, 4), extra = P.pick(r, [1, 2, 3]); return { f, g, n: P.sum(f), bad, extra, chart: f.map((x, i) => x + (i === bad ? extra : 0)) }; };
  const tbl = (d) => d.g.map((x, i) => `${x}: ${d.f[i]}`).join("; "), cht = (d) => d.g.map((x, i) => `${x}: ${d.chart[i]}`).join("; ");
  S["bronze-3"] = (v) => { const d = D(P.rng(v)); return { q: `The table says ${tbl(d)}. The bar chart's bars are ${cht(d)}. Which bar doesn't match?`, a: d.g[d.bad], parts: [P.choice(d.g, d.bad, "Bar")], hint: "Compare each bar with the table." }; };
  S["silver-0"] = (v) => { const d = D(P.rng(v)); return { q: `A bar chart of phone use shows ${P.sum(d.chart)} people: ${cht(d)}. The table shows ${d.n}: ${tbl(d)}. Which bar is too tall, and by how much?`, a: `${d.g[d.bad]}, by ${d.extra}`, parts: [P.choice(d.g, d.bad, "Bar"), P.num(d.extra, "Too tall by")], hint: "Compare bar by bar." }; };
  S["silver-3"] = (v) => { const d = D(P.rng(v)); return { q: `The table says ${tbl(d)}. On the bar chart the bars are ${cht(d)}. What height should the wrong bar be?`, a: `${d.g[d.bad]} should be ${d.f[d.bad]}`, parts: [P.num(d.f[d.bad], "Height")], hint: "Find the bar that doesn't match the table." }; };
  S["bronze-4"] = (v) => { const r = P.rng(v); let d; do { d = D(r); } while (d.f.filter((x) => x === Math.max(...d.f)).length > 1); const i = d.f.indexOf(Math.max(...d.f));
    return { q: `A bar chart of phone use (minutes) has bars ${tbl(d)}. Which group is most common?`, a: d.g[i], parts: [P.choice(d.g, i, "Group")], hint: "The tallest bar." }; };
  S["gold-0"] = (v) => { const r = P.rng(v); let d, i; do { d = D(r); i = P.int(r, 0, 4); } while ((100 * d.f[i] / d.n) % 1);
    return { q: `A table of phone use (minutes): ${tbl(d)}. What percentage used a phone for ${d.g[i]} minutes?`, a: `${d.f[i]} out of ${d.n} = ${100 * d.f[i] / d.n}%`, parts: [P.num(100 * d.f[i] / d.n, "Percentage")], hint: "Frequency ÷ total × 100." }; };
  S["silver-1"] = (v) => { const r = P.rng(v), d = D(r), k = P.int(r, 1, 3), m = P.sum(d.f.slice(0, k));
    return { q: `A table of phone use (minutes): ${tbl(d)}. What fraction used a phone for less than ${k * 30} minutes?`, a: `${m}/${d.n}${P.gcd(m, d.n) > 1 ? ` = ${P.frac(m, d.n)}` : ""}`, parts: [P.num(m / d.n, "Fraction")], hint: `Add the groups below ${k * 30}, then divide by the total.` }; };
  S["silver-4"] = (v) => { const r = P.rng(v), d = D(r), k = P.int(r, 2, 8), i = P.int(r, 0, 4);
    return { q: `A table of phone use (minutes): ${tbl(d)}. ${k} more people answer ${d.g[i]} minutes. What is the new total?`, a: `${d.n} + ${k} = ${d.n + k}`, parts: [P.num(d.n + k, "New total")], hint: "Add up the table first." }; };
  S["gold-1"] = P.bank([
    { q: "Why do the bars on a bar chart of times (0–29, 30–59, …) touch?", a: "Time is continuous: there are no gaps between the groups.", parts: [P.choice(["The data is continuous", "The data is qualitative", "To save space"], 0, "Because")] },
    { q: "Should the bars on a bar chart of favourite colours touch? Why?", a: "No: colours are qualitative, separate categories.", parts: [P.yn(false, "Should they touch?")] },
    { q: "Should the bars on a bar chart of heights (140–150 cm, 150–160 cm, …) touch? Why?", a: "Yes: height is continuous, so the groups join up.", parts: [P.yn(true, "Should they touch?")] },
    { q: "Should the bars on a bar chart of the number of pets touch? Why?", a: "No: the number of pets is discrete; 1 and 2 are separate values.", parts: [P.yn(false, "Should they touch?")] },
    { q: "Should the bars on a bar chart of masses (0–5 kg, 5–10 kg, …) touch? Why?", a: "Yes: mass is continuous.", parts: [P.yn(true, "Should they touch?")] },
    { q: "Should the bars on a bar chart of favourite sports touch? Why?", a: "No: sports are separate categories.", parts: [P.yn(false, "Should they touch?")] },
  ]);
  S["gold-3"] = P.bank([
    { q: "Name a mistake on a bar chart you can check for that isn't about bar heights.", a: "e.g. unequal steps on the axis, overlapping groups, missing labels", ms: ["A real mistake that isn't a bar height (axis steps, overlapping groups, gaps, missing labels or title)"] },
    { q: "A frequency axis is numbered 0, 2, 4, 5, 6, 8. What is the mistake?", a: "The steps aren't equal: 4 to 5 is a step of 1.", parts: [P.choice(["Unequal steps on the axis", "A bar is too tall", "The bars should touch"], 0, "Mistake")] },
    { q: "A bar chart's groups are 0–10, 10–20, 20–30. What is the mistake?", a: "The groups overlap: 10 and 20 are in two groups.", parts: [P.choice(["Overlapping groups", "Unequal steps on the axis", "Missing title"], 0, "Mistake")] },
    { q: "A bar chart of heights has groups 140–149, 151–160. What is the mistake?", a: "There is a gap: 150 (and 149.5 to 151) has no group.", parts: [P.choice(["A gap between groups", "Overlapping groups", "Unequal steps on the axis"], 0, "Mistake")] },
    { q: "A bar chart's frequency axis starts at 5, not 0. Why can that be misleading?", a: "Short bars look much smaller compared with tall ones than they really are.", parts: [P.choice(["It changes how the bars compare", "It is always wrong to start at 5", "It makes the data continuous"], 0, "Because")] },
    { q: "A bar chart has no label on the frequency axis. Why is that a mistake?", a: "You can't tell what the bars are counting.", parts: [P.yn(true, "Is it a mistake?")] },
  ]);
  S["gold-4"] = (v) => { const r = P.rng(v), w = P.pick(r, [30, 20, 10]), k = P.int(r, 1, 3), x = k * w - 0.5;
    return { q: `Phone times are grouped ${[0, 1, 2, 3].map((i) => `${i * w}–${i * w + w - 1}`).join(", ")} minutes. Someone used a phone for ${x} minutes. Which group does it go in? What is wrong with the groups?`, a: `None: ${(k - 1) * w + w - 1} to ${k * w} leaves a gap. For continuous data use '${(k - 1) * w} to under ${k * w}'`,
      parts: [P.choice([...[0, 1, 2, 3].map((i) => `${i * w}–${i * w + w - 1}`), "None of them"], 4, "Group")], hint: "Time is continuous. Is there a group for a number between the end of one group and the start of the next?" }; };
  return S; })();
