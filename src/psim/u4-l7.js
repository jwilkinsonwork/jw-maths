// U4-L7: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // Bronze 2: positive or negative from the direction
  S["bronze-1"] = (v) => { const r = P.rng(v), up = r() < 0.5; return { q: `A line goes ${up ? "up" : "down"} from left to right. Is its gradient positive or negative?`, a: up ? "Positive" : "Negative", parts: [P.choice(["positive", "negative"], up ? 0 : 1, "Gradient")], hint: "Up from left to right: y increases as x increases." }; };
  // Silver 4: the steepest of three
  S["silver-3"] = (v) => { const r = P.rng(v), vals = P.shuffle(r, [1, 2, 3, 4, 5, 6, 7]).slice(0, 3).map((a) => (r() < 0.5 ? -a : a)), txt = vals.map(NEG4), j = vals.map(Math.abs).indexOf(Math.max(...vals.map(Math.abs)));
    return { q: `Which gradient makes the steepest line: ${txt[0]}, ${txt[1]} or ${txt[2]}?`, a: txt[j], parts: [P.choice(txt.map((t) => `gradient ${t}`), j, "Steepest")], hint: "Ignore the signs: the biggest number is the steepest." }; };
  // Gold 4: a gradient from a real-life rate
  S["gold-3"] = (v) => { const r = P.rng(v), fill = r() < 0.5, start = P.int(r, 10, 40), rate = P.int(r, 2, 6), t = P.int(r, 2, 5), end = fill ? start + rate * t : start + 10 * rate - rate * t, s0 = fill ? start : start + 10 * rate, m = fill ? rate : -rate;
    return { q: fill ? `A plant is ${s0} cm tall and grows at a constant rate. After ${t} weeks it is ${end} cm tall. Find the gradient of the graph of height against weeks.` : `A tank holds ${s0} litres and drains at a constant rate. After ${t} minutes ${end} litres are left. Find the gradient of the graph of litres against minutes.`,
      a: `${NEG4(m)}: ${fill ? `it grows ${rate} cm each week` : `it loses ${rate} litres each minute`}`, parts: [P.num(m, "Gradient")], hint: "Change in the amount ÷ change in time." }; };
  // Gold 5: which of two lines is steeper
  S["gold-4"] = (v) => { const r = P.rng(v), [n1, d1] = P.pick(r, [[1, 2], [2, 3], [3, 4], [1, 3]]), [n2, d2] = P.pick(r, [[3, 5], [1, 4], [4, 5], [2, 5]]); if (n1 * d2 === n2 * d1) return null; const s2 = r() < 0.5 ? -1 : 1, p = [0, P.int(r, -2, 2)], A = `the line through ${XY4(...p)} and ${XY4(p[0] + 2 * d1, p[1] + 2 * n1)}`, B = `the line through ${XY4(0, 0)} and ${XY4(2 * d2, 2 * s2 * n2)}`, first = n1 / d1 > n2 / d2;
    return { q: `Which is steeper: ${A}, or ${B}?`, a: first ? `The first: ${FR4(n1, d1)} is steeper than ${FR4(s2 * n2, d2)}` : `The second: ${FR4(s2 * n2, d2)} is steeper than ${FR4(n1, d1)}`, parts: [P.choice(["the first line", "the second line"], first ? 0 : 1, "Steeper")], hint: "Find both gradients, then compare them ignoring the signs." }; };
  return S;
})();
