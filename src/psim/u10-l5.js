// U10-L5: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["bronze-4"] = (v) => { const r = P.rng(v), lab = P.pick(r, [10, 5, 20, 2]), sm = P.pick(r, [5, 10, 2, 4].filter((s) => (lab / s) % 1 === 0 || lab / s >= 0.5)), w = P.r(lab / sm, 3);
    return { q: `On a graph's axis the labels go up in ${lab}s, with ${sm} small squares between each label. What is one small square worth?`, a: `${lab} ÷ ${sm} = ${P.f(w)}`, parts: [P.num(w, "One small square")], hint: "Divide the gap between labels by the number of small squares." }; };
  // a line of best fit through two points
  const LN = (r) => { const m = P.pick(r, [2, 3, 4, 5, 6]), c = P.int(r, 2, 15), x1 = P.int(r, 1, 3), x2 = x1 + P.int(r, 4, 7); return { m, c, x1, x2, y1: c + m * x1, y2: c + m * x2, txt: `A line of best fit for hours of practice against points goes through (${x1}, ${c + m * x1}) and (${x2}, ${c + m * x2}). The data goes from ${x1} to ${x2} hours.` }; };
  S["gold-0"] = (v) => { const l = LN(P.rng(v)); return { q: `${l.txt} Using the line, how many points would 0 hours give? Is that sensible?`, a: `${l.c}: possible, but 0 hours is outside the data, so it's less reliable`, parts: [P.num(l.c, "Points")], hint: `The line goes up ${l.m} for each hour. Go back to 0.` }; };
  S["silver-2"] = (v) => { const r = P.rng(v), l = LN(r), x = P.int(r, l.x1 + 1, l.x2 - 1); return { q: `${l.txt} Read the points for ${x} hours from the line.`, a: `${l.c + l.m * x}`, parts: [P.num(l.c + l.m * x, "Points")], hint: `Each hour adds ${l.m} points.` }; };
  S["gold-1"] = P.bank([
    { q: "Give a reason a line of best fit for hours of practice and test score might stop working for large numbers of hours.", a: "e.g. there is a maximum score, so it can't keep rising", ms: ["A real limit, e.g. a maximum score"] },
    { q: "A line of best fit for age and height of children is used to predict the height of a 40-year-old. Why won't that work?", a: "People stop growing, so the line doesn't continue.", ms: ["People stop growing"] },
    { q: "A line of best fit for temperature and ice creams sold is used at 45 °C. Why might it fail?", a: "e.g. people stay indoors when it's that hot, or the shop runs out: it's far outside the data.", ms: ["A sensible reason the pattern changes outside the data"] },
    { q: "A line predicts a 15-year-old car is worth −£500. Why?", a: "The line has been extended outside the data; a car's value can't go below £0.", ms: ["It is outside the data", "Values can't be negative"] },
    { q: "Why is extrapolating a line of best fit less reliable than interpolating?", a: "Outside the data you don't know the pattern carries on.", ms: ["No data there to show the pattern continues"] },
    { q: "A line of best fit for practice and goals goes up forever. Give a reason it might level off.", a: "e.g. players get tired, or there is only so much time in a match", ms: ["A sensible reason for a limit"] },
  ]);
  S["gold-3"] = (v) => { const r = P.rng(v), lo = P.int(r, 12, 17) * 10, hi = lo + P.pick(r, [20, 30, 40]);
    return { q: `A scatter graph of heights from ${lo} to ${hi} cm is redrawn with both axes from 0 to ${hi + 10}. What happens to the crosses?`, a: "They are squashed into one corner, so the pattern is harder to read", parts: [P.choice(["They are squashed into one corner", "They spread out more", "Nothing changes"], 0, "The crosses")], hint: "How much of each axis do the crosses use now?" }; };
  S["gold-4"] = P.bank([
    { q: "Explain the difference between interpolation and extrapolation.", a: "Interpolation estimates inside the range of the data; extrapolation goes outside it. Inside is more reliable.", ms: ["Interpolation: inside the data", "Extrapolation: outside the data", "Interpolation is more reliable"] },
    { q: "The data goes from 2 to 9 hours. Is estimating at 5 hours interpolation or extrapolation?", a: "Interpolation: 5 is inside the data.", parts: [P.choice(["Interpolation", "Extrapolation"], 0, "It is")] },
    { q: "The data goes from 2 to 9 hours. Is estimating at 12 hours interpolation or extrapolation?", a: "Extrapolation: 12 is outside the data.", parts: [P.choice(["Interpolation", "Extrapolation"], 1, "It is")] },
    { q: "Which is more reliable: interpolation or extrapolation? Why?", a: "Interpolation: there is data on both sides.", parts: [P.choice(["Interpolation", "Extrapolation"], 0, "More reliable")] },
    { q: "Heights were measured for ages 5 to 12. Is estimating the height at age 0 interpolation or extrapolation?", a: "Extrapolation: age 0 is outside the data.", parts: [P.choice(["Interpolation", "Extrapolation"], 1, "It is")] },
    { q: "Temperatures from 10 °C to 30 °C were recorded. Is estimating sales at 22 °C interpolation or extrapolation?", a: "Interpolation.", parts: [P.choice(["Interpolation", "Extrapolation"], 0, "It is")] },
  ]);
  return S; })();
