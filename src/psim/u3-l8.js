// U3-L8: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {}, SY = ["<", "≤", ">", "≥"], M = (n) => (n < 0 ? "−" + -n : String(n));
  // Gold 1: expand two brackets, collect, solve
  S["gold-0"] = (v) => { const r = P.rng(v), c = P.int(r, 2, 4), a = c + 1, b = P.int(r, 1, 5), d = P.int(r, 1, 6), x0 = P.int(r, 1, 6), e = x0 + c * d - a * b, sym = P.pick(r, [">", "≥", "<", "≤"]);
    return { q: `Solve ${a}(x − ${b}) − ${c}(x − ${d}) ${sym} ${M(e)}.`, a: `x ${sym} ${x0}`, parts: [P.choice(SY, sym, "x"), P.num(x0, "number")],
      hint: `Expand: ${a}x − ${a * b} − ${c}x + ${c * d}. Be careful: −${c} × −${d} = +${c * d}.` }; };
  // Gold 2: integers that satisfy two inequalities, one with a negative coefficient
  S["gold-1"] = (v) => { const r = P.rng(v), k = P.int(r, 2, 3), lo = P.int(r, 1, 4), c = P.int(r, k * lo + 1, k * lo + 9), d = c - k * lo, m = P.int(r, 2, 4), hi = lo + P.int(r, 2, 4), n = P.int(r, 1, 6), p = m * hi - n;
    const L = []; for (let x = lo + 1; x <= hi; x++) L.push(x);
    return { q: `Find the integers that satisfy both ${c} − ${k}x < ${d} and ${m}x − ${n} ≤ ${p}. Give the smallest and the largest.`, a: `${L.join(", ")}: smallest ${lo + 1}, largest ${hi}`,
      parts: [P.num(lo + 1, "Smallest"), P.num(hi, "Largest")], hint: `Solve each one. The first needs a divide by −${k}, so reverse: x > ${lo}.` }; };
  // Gold 4: is the equation's solution in the inequality's solution set?
  S["gold-3"] = (v) => { const r = P.rng(v), a = P.int(r, 2, 4), c = a + P.int(r, 1, 2), x0 = P.int(r, 2, 7), b = P.int(r, 1, 9), d = a * x0 + b - c * x0, sym = P.pick(r, SY);
    const yes = sym === "≤" || sym === "≥", dd = d < 0 ? `− ${-d}` : `+ ${d}`;
    return { q: `Is the solution of ${a}x + ${b} = ${c}x ${dd} in the solution set of ${a}x + ${b} ${sym} ${c}x ${dd}?`, a: `${yes ? "Yes" : "No"}: the equation gives x = ${x0}, and ${yes ? `${sym} includes the boundary` : `${sym} leaves the boundary out`}`,
      parts: [P.num(x0, "Equation: x ="), P.yn(yes, "In the set?")], hint: `Solve the equation first. Then ask: does ${sym} include the boundary?` }; };
  // Gold 5: cooling, the first whole minute below a temperature
  S["gold-4"] = (v) => { const r = P.rng(v), k = P.int(r, 2, 6), T = P.int(r, 6, 12) * 5, L = P.int(r, 1, Math.floor((T - 2 * k) / 5)) * 5, t = Math.floor((T - L) / k) + 1;
    return { q: `A drink at ${T} °C cools by ${k} °C a minute. After how many whole minutes is it first below ${L} °C?`, a: `${t} minutes: ${T} − ${k}t < ${L} gives ${k}t > ${T - L}`,
      parts: [P.num(t, "Minutes")], hint: `Write ${T} − ${k}t < ${L}. Divide by −${k} and reverse, then take the next whole number.` }; };
  return S;
})();
