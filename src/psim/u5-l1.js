// U5-L1: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-1"] = (v) => { const r = P.rng(v); let p;
    do { p = [0, 0, 0, 0].map(() => P.int(r, 105, 995) / 100); } while (p.some((x) => Math.round(x * 100) % 100 === 50));
    const rs = p.reduce((a, x) => a + Math.round(x), 0), ex = P.r(p.reduce((a, x) => a + x, 0), 2), er = Math.round(ex), same = rs === er;
    return { q: `Four items cost ${p.map((x) => P.m(x)).join(", ").replace(/, ([^,]*)$/, " and $1")}. Round each to the nearest £1 and add. Then add the exact prices and round the total to the nearest £1. Are the answers the same?`,
      a: `Rounded: ${p.map((x) => Math.round(x)).join(" + ")} = £${rs}. Exact: ${P.m(ex)}, which rounds to £${er}. ${same ? "The same this time" : "Different"}: rounding each price first can add up the rounding errors.`,
      parts: [P.num(rs, "Rounded first, then added (£)"), P.num(er, "Exact total, rounded (£)"), P.choice(["The same", "Different"], same ? 0 : 1, "Are they")],
      hint: "Round each price to the nearest whole pound first. Then do it the other way round: add the exact prices, then round." }; };
  S["gold-3"] = (v) => { const r = P.rng(v), th = P.int(r, 12, 89), h = P.pick(r, [5, 5, 4, 6, 7, 3]), n = th * 1000 + h * 100;
    const lo = n - 50, hi = n + 49, sayK = Math.round(n / 1000), ok = Math.round(lo / 1000) === Math.round(hi / 1000);
    return { q: `A town's population is ${P.f(n)} to the nearest 100. Sam says 'so it's ${P.f(sayK * 1000)} to the nearest 1000'. Is Sam definitely right? What is the smallest the population could be?`,
      a: `The population could be ${P.f(lo)} to ${P.f(hi)}. ${ok ? `All of these round to ${P.f(sayK * 1000)}, so yes.` : `${P.f(lo)} rounds to ${P.f(Math.round(lo / 1000) * 1000)} but ${P.f(hi)} rounds to ${P.f(Math.round(hi / 1000) * 1000)}, so no: he can't be sure.`}`,
      parts: [P.yn(ok, "Definitely right?"), P.num(lo, "Smallest possible population")],
      hint: "First find the smallest and largest whole numbers that round to the population to the nearest 100. Then round both of those to the nearest 1000." }; };
  return S; })();
