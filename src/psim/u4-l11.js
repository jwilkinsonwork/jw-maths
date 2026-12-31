// U4-L11: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // Bronze 5: a real-life equation, with what m and c mean
  S["bronze-4"] = (v) => { const r = P.rng(v), [who, unit, L] = P.pick(r, [["A taxi", "mile", "d"], ["A plumber", "hour", "h"], ["A bike hire", "hour", "h"], ["A gym", "visit", "v"]]), c = P.int(r, 2, 40), m = P.int(r, 2, 25);
    return { q: `${who} charges £${c} plus £${m} per ${unit}. Write the equation for the cost C. What is the cost per ${unit}?`, a: `C = ${m}${L} + ${c}. £${m} per ${unit}; the ${c} is the fixed charge`, parts: [P.num(m, `£ per ${unit}`)], hint: "The rate multiplies the letter; the fixed charge is the number on its own." }; };
  // Silver 3: which of three plans is cheapest
  S["silver-2"] = (v) => { const r = P.rng(v), a = P.int(r, 3, 6), b = P.int(r, 10, 25), d = P.int(r, 7, 10), F = P.int(r, 30, 50), n = P.int(r, 1, 10), cost = [a * n + b, d * n, F], best = cost.indexOf(Math.min(...cost)); if (cost.filter((x) => x === cost[best]).length > 1) return null;
    return { q: `Plan A: C = ${a}v + ${b}. Plan B: C = ${d}v. Plan C: C = ${F}. Which plan is cheapest for ${n} visits?`, a: `Plan ${"ABC"[best]}: £${cost[best]} (A £${cost[0]}, B £${cost[1]}, C £${cost[2]})`, parts: [P.choice(["Plan A", "Plan B", "Plan C"], best, "Cheapest")], hint: "Substitute the visits into each plan." }; };
  // Gold 5: the lines round a square or rectangle
  S["gold-4"] = (v) => { const r = P.rng(v), x = P.int(r, -4, 2), y = P.int(r, -4, 2), w = P.int(r, 2, 5), h = P.pick(r, [w, P.int(r, 2, 5)]);
    return { q: `A ${w === h ? `square of side ${w}` : `rectangle ${w} wide and ${h} tall`} has its bottom-left corner at ${XY4(x, y)}. Write the equation of its top side.`, a: `y = ${NEG4(y + h)} (bottom y = ${NEG4(y)}, left x = ${NEG4(x)}, right x = ${NEG4(x + w)})`, parts: [{ t: "eq", v: `y = ${y + h}`, label: "Top side" }], hint: "The top side is horizontal: add the height to the bottom-left y." }; };
  return S;
})();
