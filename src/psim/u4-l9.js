// U4-L9: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // Bronze 3: two lines on a grid: parallel or not?
  S["bronze-2"] = (v) => { const r = P.rng(v), mA = P.pick(r, [1, 2, 3, -1, -2]), yes = r() < 0.5, mB = yes ? mA : P.pick(r, [mA + 1, mA - 1, -mA].filter((m) => m && m !== mA && Math.abs(m) <= 3)), cA = P.int(r, -2, 3); let cB; do cB = P.int(r, -4, 3); while (cB === cA);
    const A = [[0, cA], [1, cA + mA]], B = [[0, cB], [1, cB + mB]], spec = { xr: [-6, 6, 1], yr: [-6, 6, 1], lines: [{ m: mA, c: cA, color: "accent3", label: "A", ...LAB4(mA, cA) }, { m: mB, c: cB, color: "accent1", label: "B", ...LAB4(mB, cB) }], pts: [...A.map((p) => DOT4(...p, { label: false })), ...B.map((p) => DOT4(...p, { label: false, color: "accent1" }))] };
    return { q: "Find the gradients of lines A and B. Are they parallel?", a: yes ? `Yes: both have gradient ${NEG4(mA)}` : `No: A has ${NEG4(mA)} and B has ${NEG4(mB)}`, parts: [P.yn(yes, "Parallel?")], graph: spec, hint: "Go 1 across on each line: how far up or down?" }; };
  // Silver 5: which two of three lines are perpendicular?
  S["silver-4"] = (v) => { const r = P.rng(v), a = P.pick(r, [2, 3, 4, 5]), s = P.pick(r, [1, -1]), dec = P.pick(r, [[-s * a, 1], [s, a]]), c = () => P.int(r, -5, 6);
    const L = P.shuffle(r, [[ALG4(s * a, c()), 1], [ALGF4(-s, a, c()), 1], [ALGF4(dec[0], dec[1], c()), 0]]), O = [[0, 1], [0, 2], [1, 2]], k = O.findIndex(([i, j]) => L[i][1] && L[j][1]);
    return { q: `Which two are perpendicular: ${L[0][0]}, ${L[1][0]} or ${L[2][0]}?`, a: `${L[O[k][0]][0]} and ${L[O[k][1]][0]}: ${NEG4(s * a)} × ${PR4(FR4(-s, a))} = −1`, parts: [P.choice(O.map(([i, j]) => `${L[i][0]} and ${L[j][0]}`), k, "Perpendicular pair")], hint: "Find the three gradients. Which two multiply to −1?" }; };
  // Gold 2: is a triangle right-angled at a corner?
  S["gold-1"] = (v) => { const r = P.rng(v), B = [P.int(r, 1, 4), P.int(r, 1, 3)], p = P.pick(r, [1, 2, 3]), q = P.pick(r, [1, 2]) * P.pick(r, [1, -1]), t = P.pick(r, [1, 2]), yes = r() < 0.5;
    const A = [B[0] - p * t, B[1] - q * t], d = yes ? [-q, p] : [-q + P.pick(r, [1, -1]), p]; if (!d[0] || !d[1] || !q) return null; const C = [B[0] + d[0], B[1] + d[1]], g1 = [q * t, p * t], g2 = d.slice().reverse(), prod = (g1[0] * g2[0]) / (g1[1] * g2[1]);
    if ((Math.abs(prod + 1) < 1e-9) !== yes) return null;
    return { q: `Is the triangle with corners ${XY4(...A)}, ${XY4(...B)} and ${XY4(...C)} right-angled at ${XY4(...B)}?`, a: `${yes ? "Yes" : "No"}: gradients ${FR4(g1[0], g1[1])} and ${FR4(g2[0], g2[1])} multiply to ${FR4(g1[0] * g2[0], g1[1] * g2[1])}`, parts: [P.yn(yes, "Right-angled?")], hint: `Find the gradients of the two sides that meet at ${XY4(...B)}, then multiply.` }; };
  // Gold 3: a line not written as y = mx + c
  S["gold-2"] = (v) => { const r = P.rng(v), k = P.int(r, 2, 5), n = P.pick(r, [2, 3]), c = P.int(r, -4, 6), d = P.int(r, 1, 9), yes = r() < 0.5, nk = yes ? n * k : n * k + 1;
    return { q: `Are y = ${k}x ${c < 0 ? "− " + -c : "+ " + c} and ${n}y = ${nk}x + ${d} parallel?`, a: yes ? `Yes: divide by ${n}: y = ${k}x + ${FR4(d, n)}, so both have gradient ${k}` : `No: divide by ${n}: the gradient is ${FR4(nk, n)}, not ${k}`, parts: [P.yn(yes, "Parallel?")], hint: `Divide ${n}y = … by ${n} to get y = …` }; };
  return S;
})();
