// U5-L4: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-3"] = (v) => { const r = P.rng(v), st = P.pick(r, [10, 10, 100]), M = st === 10 ? P.int(r, 3, 9) * 10 : P.int(r, 3, 9) * 100, lo = M - st / 2, hi = M + st / 2 - 1;
    const dl = M * M - lo * lo, dh = hi * hi - M * M, best = dl >= dh ? lo : hi, prod = best * best;
    return { q: `Find two whole numbers that each round to ${M} (to the nearest ${st}) whose product is as far as possible from ${M} × ${M}. How far away is it?`,
      a: `${best} × ${best} = ${P.f(prod)} is ${P.f(Math.abs(prod - M * M))} ${best < M ? "less" : "more"} than ${P.f(M * M)} (${best < M ? `${hi} × ${hi} = ${P.f(hi * hi)} is only ${P.f(dh)} more` : `${lo} × ${lo} = ${P.f(lo * lo)} is only ${P.f(dl)} less`})`,
      parts: [P.num(best, "Each number"), P.num(prod, "Product"), P.num(Math.abs(prod - M * M), "How far from " + M + " × " + M)], hint: `The smallest whole number that rounds to ${M} is ${lo}; the largest is ${hi}. Try both.` }; };
  S["gold-4"] = (v) => { const r = P.rng(v), n = P.int(r, 12, 29), w = P.int(r, 210, 480) / 10, ex = P.r(n * w, 1), sf = (x) => { const e = 10 ** Math.floor(Math.log10(x)); return Math.round(x / e) * e; };
    const est = sf(n) * sf(w), cap = P.pick(r, [Math.ceil(ex / 50) * 50, Math.floor(ex / 50) * 50]), fits = ex <= cap;
    return { q: `A van can carry ${P.f(cap)} kg. Can it carry ${n} boxes weighing ${P.f(w, 1)} kg each? Estimate first (round each number to 1 significant figure), then work it out exactly.`,
      a: `${sf(n)} × ${sf(w)} = ${P.f(est)} kg is ${est > ex ? "an overestimate" : "an underestimate"}. Exact: ${n} × ${P.f(w, 1)} = ${P.f(ex, 1)} kg, so ${fits ? "yes, it can" : "no, it can't"}.`,
      parts: [P.num(est, "Estimate (kg)"), P.num(ex, "Exact (kg)"), P.yn(fits, "Can it carry them?")], hint: "Round each number to 1 significant figure for the estimate. Is the estimate close enough to decide? If not, work it out exactly." }; };
  return S; })();
