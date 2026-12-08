// U10-L3: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // crosses close to a straight line, with one outlier
  const OUT = (r) => { const a = P.int(r, 1, 4), b = P.pick(r, [-1, 1]) * P.int(r, 1, 3), c = b > 0 ? P.int(r, 1, 6) : P.int(r, 20, 30); const xs = [1, 2, 3, 4, 5, 6, 7], k = P.int(r, 1, 5);
    const pts = xs.map((x) => [x, c + b * x]); const oy = pts[k][1] + (b > 0 ? -1 : 1) * P.int(r, 5, 9); pts[k] = [xs[k], oy]; return { pts, k, b, txt: pts.map(([x, y]) => `(${x}, ${y})`).join(", ") }; };
  S["silver-2"] = (v) => { const o = OUT(P.rng(v)); return { q: `A scatter graph has crosses at ${o.txt}. Give the coordinates of the outlier.`, a: `(${o.pts[o.k][0]}, ${o.pts[o.k][1]})`, parts: [P.num(o.pts[o.k][0], "x"), P.num(o.pts[o.k][1], "y")], hint: "Which cross doesn't fit the pattern of the others?" }; };
  S["gold-1"] = P.bank([
    { q: "A scatter graph of revision time and test score has one student who revised a lot but scored very low. Suggest a reason for the outlier.", a: "e.g. they were ill on the day, or the score was recorded wrongly", ms: ["A sensible reason that explains why this one point doesn't follow the pattern"] },
    { q: "A scatter graph of height and shoe size has one very tall person with very small feet. Suggest two reasons for the outlier.", a: "e.g. a recording mistake (numbers swapped), or an unusual person", ms: ["A mistake in recording or measuring", "Or a real but unusual value"] },
    { q: "Should you always remove an outlier from a scatter graph? Explain.", a: "No: only if it is a mistake. A real value tells you something too.", parts: [P.yn(false, "Always remove it?")] },
    { q: "A scatter graph of temperature and ice creams sold has a hot day with very few sales. Suggest a reason.", a: "e.g. the shop was shut for part of the day, or it rained", ms: ["A sensible reason linked to the situation"] },
    { q: "An outlier on a scatter graph of age and height is at (12, 18). What mistake might have been made?", a: "e.g. the height was written in the wrong unit, or a digit was missed (180 cm? 148 cm?)", ms: ["A recording or unit mistake"] },
    { q: "A scatter graph of hours practised and goals scored has one player with 0 hours who scored the most. Suggest a reason.", a: "e.g. they already play for another team, or the data was recorded wrongly", ms: ["A sensible reason"] },
  ]);
  S["gold-0"] = P.bank([
    { q: "Explain how a correlation can be strong and negative at the same time.", a: "Strong means the crosses are close to a line; negative means the line goes down. They describe different things.", parts: [P.yn(true, "Can it be both?")] },
    { q: "Can a correlation be weak and positive? Explain.", a: "Yes: the crosses go up from left to right, but are spread out from the line.", parts: [P.yn(true, "Can it?")] },
    { q: "Which shows the closer link: a strong negative correlation or a weak positive one?", a: "The strong negative one: 'strong' is about how close the link is, not its direction.", parts: [P.choice(["Strong negative", "Weak positive"], 0, "Closer link")] },
    { q: "Does 'negative correlation' mean the link is weak? Explain.", a: "No: negative is the direction (going down); strength is how close the crosses are to a line.", parts: [P.yn(false, "Does it?")] },
    { q: "Two scatter graphs: A is a strong positive correlation, B is a strong negative correlation. Which is the stronger link?", a: "They are as strong as each other: only the direction is different.", parts: [P.choice(["A", "B", "The same"], 2, "Stronger")] },
    { q: "What two things do you need to describe a correlation fully?", a: "Its direction (positive or negative) and its strength (strong or weak).", ms: ["Direction: positive or negative", "Strength: strong or weak"] },
  ]);
  S["gold-2"] = (v) => { const r = P.rng(v), none = P.pick(r, [["shoe size", "favourite number"], ["house number", "height"], ["birthday month", "test score"], ["hair length", "maths score"], ["phone number's last digit", "age"], ["number of letters in your name", "height"], ["day of the month you were born", "shoe size"], ["colour of your front door", "distance to school"].slice(0, 2)]), cor = P.shuffle(r, [["height", "arm span"], ["temperature", "ice creams sold"], ["age of a car", "its value"], ["revision time", "test score"]]).slice(0, 2);
    const opts = P.shuffle(r, [none.join(" and "), ...cor.map((x) => x.join(" and "))]);
    return { q: `Which two variables probably have no correlation? Then give an example of your own.`, a: `${none.join(" and ")}: one doesn't affect the other`, parts: [P.choice(opts, none.join(" and "), "No correlation")], hint: "Would knowing one help you guess the other?" }; };
  S["gold-3"] = (v) => { const r = P.rng(v), d = P.shuffle(r, [["very close to a straight line", 3], ["fairly close to a line", 2], ["spread out, but going up overall", 1], ["no pattern at all", 0]]).slice(0, 3), L = ["B", "E", "F"].map((x, i) => [x, d[i]]);
    const order = L.slice().sort((a, b) => b[1][1] - a[1][1]).map((x) => x[0]).join(", "), opts = P.shuffle(r, [order, ...[["B", "E", "F"], ["F", "E", "B"], ["E", "B", "F"], ["B", "F", "E"], ["E", "F", "B"], ["F", "B", "E"]].map((x) => x.join(", ")).filter((x) => x !== order).slice(0, 3)]);
    return { q: `Graph B: the crosses are ${L[0][1][0]}. Graph E: ${L[1][1][0]}. Graph F: ${L[2][1][0]}. Put B, E and F in order from strongest to weakest correlation.`, a: order, parts: [P.choice(opts, order, "Strongest to weakest")], hint: "The closer the crosses are to a line, the stronger the correlation." }; };
  S["gold-4"] = (v) => { const r = P.rng(v), a = P.int(r, 9, 11), xs = [1, 2, 3, 4, 5, 6, 8], pts = xs.map((x) => [x, P.r(a - 0.5 * x + P.pick(r, [-0.5, 0, 0, 0.5]), 1)]), x0 = 7, est = a - 0.5 * x0;
    return { q: `Phone use (hours) and sleep (hours) for some students: ${pts.map(([x, y]) => `(${x}, ${P.f(y)})`).join(", ")}. A student uses their phone for ${x0} hours a day. Estimate how long they sleep, and say why it's only an estimate.`, a: `About ${P.f(est)} hours: it follows the trend, but the correlation isn't perfect`,
      parts: [P.num(est, "Estimate (hours)", { alt: [est - 0.5, est + 0.5, est - 0.25, est + 0.25] })], hint: "Look at the students either side of " + x0 + " hours." }; };
  return S; })();
