// U5-L2: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-2"] = (v) => { const r = P.rng(v), st = P.pick(r, [1, 0.1, 10]), k = st === 1 ? P.int(r, 2, 19) : st === 0.1 ? (P.int(r, 1, 9) * 10 + P.int(r, 1, 9)) / 10 : P.int(r, 2, 19) * 10;
    const lo = P.r(k - st / 2), hi = P.r(k + st / 2), deg = st === 1 ? "the nearest 1" : st === 0.1 ? "1 decimal place" : "the nearest 10";
    const k2 = P.r(k * 10), st2 = P.r(st * 10), lo2 = P.r(k2 - st2 / 2), hi2 = P.r(k2 + st2 / 2);
    return { q: `A value has the range ${P.f(lo)} ≤ x < ${P.f(hi)}. What was it rounded to, and to what degree of accuracy? Write the range for ${P.f(k2)} to the nearest ${P.f(st2)}. How many times wider is the second range?`,
      a: `${P.f(k)}, to ${deg}. ${P.f(lo2)} ≤ x < ${P.f(hi2)}: 10 times wider`,
      parts: [P.num(k, "It was rounded to"), P.choice(["1 decimal place", "the nearest 1", "the nearest 10"], deg, "Degree of accuracy"), P.num(lo2, "Second range: lower"), P.num(hi2, "Second range: upper"), P.num(10, "Times wider")],
      hint: "The rounded value is halfway between the ends of the range. The width of the range is the step it was rounded to." }; };
  S["gold-3"] = (v) => { const r = P.rng(v), A = P.pick(r, [1000, 1000, 100]), B = A === 1000 ? P.pick(r, [100, 10]) : 10, N = P.int(r, 12, 79) * 1000;
    const aLo = N - A / 2, aHi = N + A / 2 - 1, bLo = N - B / 2, bHi = N + B / 2 - 1, d = Math.max(aHi - bLo, bHi - aLo);
    return { q: `Match A had ${P.f(N)} fans to the nearest ${P.f(A)}. Match B had ${P.f(N)} fans to the nearest ${P.f(B)}. What is the biggest possible difference between the two crowds?`,
      a: `A: ${P.f(aLo)} to ${P.f(aHi)}. B: ${P.f(bLo)} to ${P.f(bHi)}. Biggest difference: ${P.f(aHi)} − ${P.f(bLo)} = ${P.f(d)}`,
      parts: [P.num(d, "Biggest difference")], hint: "Write the smallest and largest whole number of fans for each match. The biggest difference is the biggest A take away the smallest B." }; };
  S["silver-4"] = (v) => { const r = P.rng(v), [st, what] = P.pick(r, [[100, "students"], [10, "people at a party"], [1000, "runners in a race"], [100, "books in a library"], [10, "cars in a car park"]]), n = P.int(r, 3, 19) * st;
    return { q: `There are ${P.f(n)} ${what}, to the nearest ${P.f(st)}. How many fewer than ${P.f(n)} could there be? How many more?`,
      a: `Up to ${P.f(st / 2)} fewer (${P.f(n - st / 2)}). Up to ${P.f(st / 2 - 1)} more (${P.f(n + st / 2 - 1)})`,
      parts: [P.num(st / 2, "Fewer: up to"), P.num(st / 2 - 1, "More: up to")], hint: "Find the smallest and largest whole numbers that round to it. Counting things gives whole numbers, so the top is one less than halfway." }; };
  return S; })();
