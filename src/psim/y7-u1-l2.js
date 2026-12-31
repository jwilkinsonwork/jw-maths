// Y7-U1-L2: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // Silver 2: two missing digits, one in each number
  S["silver-1"] = (v) => { const r = P.rng(v), a = P.int(r, 101, 699), b = P.int(r, 101, 299), s = a + b; if (s > 999 || CARRY2(a, b) < 2) return null; const A = String(a), B = String(b);
    return { q: `Find the missing digits: □${A.slice(1)} + ${B.slice(0, 2)}□ = ${s}.`, a: `${A[0]} and ${B[2]}: ${a} + ${b} = ${s}`, parts: [P.num(+A[0], "First □"), P.num(+B[2], "Second □")], hint: "Start with the ones: which digit makes the ones column work? Then go left, with the carries." }; };
  // Gold 2: the smallest positive difference
  S["gold-1"] = (v) => { const r = P.rng(v), D = P.shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).sort((x, y) => x - y); let best = 1e9;
    for (const p of [[0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 1, 3], [0, 2, 3, 1], [0, 3, 1, 2], [0, 3, 2, 1], [1, 0, 2, 3], [1, 0, 3, 2], [1, 2, 0, 3], [1, 2, 3, 0], [1, 3, 0, 2], [1, 3, 2, 0], [2, 0, 1, 3], [2, 0, 3, 1], [2, 1, 0, 3], [2, 1, 3, 0], [2, 3, 0, 1], [2, 3, 1, 0], [3, 0, 1, 2], [3, 0, 2, 1], [3, 1, 0, 2], [3, 1, 2, 0], [3, 2, 0, 1], [3, 2, 1, 0]]) { const x = D[p[0]] * 10 + D[p[1]], y = D[p[2]] * 10 + D[p[3]]; if (x > y) best = Math.min(best, x - y); }
    return { q: `Use the digits ${D.join(", ").replace(/, (\d)$/, " and $1")} once each to make two 2-digit numbers with the smallest positive difference. What is the difference?`, a: String(best), parts: [P.num(best, "Smallest difference")], hint: "Make the tens digits as close as you can, then use the ones to shrink the gap." }; };
  // Gold 3: difference and sum
  S["gold-2"] = (v) => { const r = P.rng(v), big = P.int(r, 4001, 9999), d = P.int(r, 1001, big - 1001), sm = big - d;
    return { q: `Two numbers have a difference of ${d.toLocaleString("en-GB")}. The bigger one is ${big.toLocaleString("en-GB")}. What do they add up to?`, a: `${(big + sm).toLocaleString("en-GB")}: the smaller is ${sm.toLocaleString("en-GB")}`, parts: [P.num(big + sm, "Total")], hint: "Find the smaller number first: bigger − difference." }; };
  return S;
})();
