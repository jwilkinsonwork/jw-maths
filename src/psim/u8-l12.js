// U8-L12: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const UP = [[25, 20], [100, 50], [300, 75], [400, 80], [60, 37.5], [150, 60], [900, 90], [233.33, 70]].slice(0, 7);
  S["gold-2"] = (v) => { const r = P.rng(v), [p, f] = UP[v % UP.length], what = P.pick(r, ["speed", "number of workers", "flow rate of a tap"]);
    return { q: `Explain why a ${p}% rise in ${what} gives a ${f}% fall in time, not ${p}%. What is the time multiplied by?`, a: `The multiplier for the rise is ${P.f(1 + p / 100)}. Time is inversely proportional, so it is multiplied by 1 ÷ ${P.f(1 + p / 100)} = ${P.f(1 - f / 100)}: a ${f}% fall`,
      parts: [P.num(1 - f / 100, "Time multiplier"), P.num(f, "Percentage fall")], hint: "Find the multiplier for the rise, then its reciprocal." }; };
  S["gold-4"] = (v) => { const r = P.rng(v), a = P.pick(r, [10, 20, 30, 40, 50, 25, 5]), b = P.pick(r, [10, 20, 30, 40, 50, 25, 5]), down = r() < 0.5, m = down ? (1 - a / 100) * (1 + b / 100) : (1 + a / 100) * (1 - b / 100), ch = P.r((m - 1) * 100, 4);
    return { q: `A speed goes ${down ? "down" : "up"} by ${a}%, then ${down ? "up" : "down"} by ${b}%. What is the overall change, as a percentage?`, a: `${P.f(down ? 1 - a / 100 : 1 + a / 100)} × ${P.f(down ? 1 + b / 100 : 1 - b / 100)} = ${P.f(P.r(m, 4))}: ${ch === 0 ? "no change" : `a ${P.f(Math.abs(ch))}% ${ch < 0 ? "decrease" : "increase"}`}`,
      parts: [P.num(P.r(m, 4), "Overall multiplier"), P.choice(["Increase", "Decrease", "No change"], ch > 0 ? 0 : ch < 0 ? 1 : 2, "Overall"), P.num(Math.abs(ch), "By (%)")], hint: "Multiply the two multipliers. They don't just add." }; };
  S["silver-0"] = (v) => { const r = P.rng(v), p = P.pick(r, [25, 100, 300, 400, 60, 150, 900]), m = 1 + p / 100, rec = P.r(1 / m, 4);
    return { q: `What is the multiplier for a ${p}% increase? What is its reciprocal?`, a: `${P.f(m)}; 1 ÷ ${P.f(m)} = ${P.f(rec)}`, parts: [P.num(m, "Multiplier"), P.num(rec, "Reciprocal")], hint: `100% + ${p}% = ${100 + p}%.` }; };
  return S; })();
