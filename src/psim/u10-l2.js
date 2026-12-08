// U10-L2: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // students' heights and arm spans (cm), as crosses on a scatter graph
  const HA = (r) => { let h; do { h = [...Array(7)].map(() => P.int(r, 140, 178)); } while (new Set(h).size < 7); const a = h.map((x) => x + P.int(r, -6, 5)); return { h, a, txt: h.map((x, i) => `(${x}, ${a[i]})`).join(", ") }; };
  const gq = (g) => `A scatter graph of height (across) against arm span (up), in cm, has crosses at ${g.txt}.`;
  S["bronze-1"] = (v) => { const r = P.rng(v), g = HA(r), i = P.int(r, 0, 6); return { q: `${gq(g)} What is the arm span of the student who is ${g.h[i]} cm tall?`, a: `${g.a[i]} cm`, parts: [P.num(g.a[i], "Arm span (cm)")], hint: "Find the cross with that height." }; };
  S["bronze-2"] = (v) => { const r = P.rng(v); let g; do { g = HA(r); } while (g.a.filter((x) => x === Math.min(...g.a)).length > 1); const i = g.a.indexOf(Math.min(...g.a));
    return { q: `${gq(g)} How tall is the student with the shortest arm span?`, a: `${g.h[i]} cm`, parts: [P.num(g.h[i], "Height (cm)")], hint: "Find the lowest cross." }; };
  S["silver-2"] = (v) => { const g = HA(P.rng(v)); return { q: `${gq(g)} What is the difference in arm span between the longest and the shortest arm span?`, a: `${Math.max(...g.a)} − ${Math.min(...g.a)} = ${P.range(g.a)} cm`, parts: [P.num(P.range(g.a), "Difference (cm)")], hint: "Highest cross minus lowest cross." }; };
  S["gold-0"] = (v) => { const r = P.rng(v); let g, top; do { g = HA(r); top = g.h.map((x, i) => [x, g.a[i]]).sort((x, y) => y[0] - x[0]).slice(0, 3); } while (P.sum(top.map((x) => x[1])) % 3);
    return { q: `${gq(g)} Find the mean arm span of the three tallest students.`, a: `(${top.map((x) => x[1]).join(" + ")}) ÷ 3 = ${P.sum(top.map((x) => x[1])) / 3} cm`, parts: [P.num(P.sum(top.map((x) => x[1])) / 3, "Mean (cm)")], hint: "The three tallest are the three crosses furthest right." }; };
  S["gold-1"] = (v) => { const r = P.rng(v); let g, d; do { g = HA(r); d = g.h.map((x, i) => x - g.a[i]); } while (Math.max(...d) <= 0 || d.filter((x) => x === Math.max(...d)).length > 1); const i = d.indexOf(Math.max(...d));
    return { q: `${gq(g)} One student's arm span is less than their height by the most. How tall are they? By how much?`, a: `The ${g.h[i]} cm student: ${d[i]} cm`, parts: [P.num(g.h[i], "Height (cm)"), P.num(d[i], "By (cm)")], hint: "Work out height − arm span for each cross." }; };
  S["silver-4"] = P.bank([
    { q: "Why can't 'favourite instrument' be added to a scatter graph of height and arm span?", a: "It isn't a number (it's qualitative).", parts: [P.choice(["It isn't a number", "It is continuous", "It has too many values"], 0, "Because")] },
    { q: "Could 'shoe size' be shown on a scatter graph against height?", a: "Yes: both are numbers.", parts: [P.yn(true, "Could it?")] },
    { q: "Could 'eye colour' be shown on a scatter graph against height?", a: "No: eye colour isn't a number.", parts: [P.yn(false, "Could it?")] },
    { q: "Which pair can go on a scatter graph: (A) height and favourite colour, (B) height and mass?", a: "B: both are numbers.", parts: [P.choice(["A", "B"], 1, "Pair")] },
    { q: "Why does a scatter graph need two numerical variables for each person?", a: "Each person is one cross, plotted at (x, y): both must be numbers.", parts: [P.yn(true, "Two numbers each?")] },
    { q: "Could 'favourite sport' and 'hours of exercise' be shown on a scatter graph?", a: "No: favourite sport isn't a number.", parts: [P.yn(false, "Could it?")] },
  ]);
  // practice hours and scores
  const PR = (r) => { const x = P.shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6).sort((a, b) => a - b); const y = x.map((h) => Math.min(99, 15 + 8 * h + P.int(r, -4, 4))); return { x, y, txt: x.map((h, i) => `${h} hours: ${y[i]}`).join(", ") }; };
  S["bronze-3"] = (v) => { const r = P.rng(v), t = PR(r), sq = P.pick(r, [8, 10, 12]), steps = [1, 2, 5, 10, 20], st = steps.find((s) => s * sq >= Math.max(...t.y));
    return { q: `Practice hours and scores: ${t.txt}. What is the largest score? The score axis starts at 0 and has ${sq} squares: which step per square (1, 2, 5, 10 or 20) fits best?`, a: `${Math.max(...t.y)}; ${st} per square (${st * sq} at the top)`, parts: [P.num(Math.max(...t.y), "Largest score"), P.num(st, "Step per square")], hint: "The smallest step that still reaches the largest score." }; };
  S["bronze-4"] = (v) => { const t = PR(P.rng(v)); return { q: `Practice hours and scores: ${t.txt}. Plot the crosses on a scatter graph. How many crosses are there, and where is the highest one?`, a: `${t.x.length} crosses: ${t.x.map((h, i) => `(${h}, ${t.y[i]})`).join(", ")}. Highest (${t.x[t.y.indexOf(Math.max(...t.y))]}, ${Math.max(...t.y)})`,
    parts: [P.num(t.x.length, "Crosses"), P.num(Math.max(...t.y), "Highest score")], hint: "One cross per student: hours across, score up." }; };
  S["silver-3"] = (v) => { const t = PR(P.rng(v)); return { q: `Practice hours and scores: ${t.txt}. You draw a scatter graph. Which variable goes across?`, a: "Hours of practice across, score up (the one that might affect the other goes across)", parts: [P.choice(["Hours of practice", "Score"], 0, "Across")], hint: "The variable that might cause a change usually goes across." }; };
  S["gold-2"] = (v) => { const r = P.rng(v), t = PR(r); if (r() < 0.6) { const i = P.int(r, 1, 5); t.y[i] = t.y[i - 1] - P.int(r, 0, 3); t.txt = t.x.map((h, k) => `${h} hours: ${t.y[k]}`).join(", "); }
    const who = t.x.filter((_, i) => i > 0 && t.y[i] <= t.y[i - 1]);
    return { q: `Practice hours and scores: ${t.txt}. Which student practised more than the student before them but scored the same or less?`, a: who.length ? `The ${who.join(" and ")}-hour student${who.length > 1 ? "s" : ""}` : "None: each score is higher", parts: [P.num(who.length, "How many students")], hint: "Compare each score with the one before it." }; };
  S["gold-4"] = (v) => { const t = PR(P.rng(v)); return { q: `Practice hours and scores: ${t.txt}. Describe the pattern in a sentence.`, a: "Students who practised more tended to score more (positive correlation)", parts: [P.choice(["More practice tended to go with higher scores", "More practice tended to go with lower scores", "There is no pattern"], 0, "Pattern")], hint: "As the hours go up, what happens to the scores?" }; };
  return S; })();
