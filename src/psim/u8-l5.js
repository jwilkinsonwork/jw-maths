// U8-L5: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-0"] = (v) => { const r = P.rng(v); let n1, c1, n2, c2, d; do { n1 = P.int(r, 4, 10); c1 = P.r(n1 * P.int(r, 70, 120) / 100, 2); n2 = P.int(r, n1 + 1, 16); c2 = P.int(r, Math.ceil(n2 * 0.6), Math.floor(n2 * 1.2)); d = P.r((c1 / n1 - c2 / n2) * 100, 1); } while (Math.abs(d) < 0.5);
    const better = d > 0 ? 1 : 0;
    return { q: `A shop sells ${n1} packs for ${P.m(c1, 2)}. Another offer is ${n2} packs for £${c2}. Which is better value? By how many pence per pack?`, a: `${P.f(P.r(c1 / n1 * 100, 1))}p against ${P.f(P.r(c2 / n2 * 100, 1))}p per pack: the ${better ? n2 : n1}-pack offer, by about ${P.f(Math.abs(d))}p`,
      parts: [P.choice([`${n1} packs`, `${n2} packs`], better, "Better value"), P.num(Math.abs(d), "Pence per pack", { alt: [Math.round(Math.abs(d)), P.r(Math.abs(d), 2)] })], hint: "Find the cost of one pack in each offer." }; };
  S["gold-3"] = (v) => { const r = P.rng(v); let a, b; do { a = P.int(r, 2, 9); b = P.int(r, 2, 9); } while (a === b || P.gcd(a, b) > 1); const x = a * P.int(r, 2, 12);
    return { q: `Explain why ÷ ${a} then × ${b} is the same as × ${b} then ÷ ${a}. Check it with ${x}: what do you get?`, a: `Both are × ${b}/${a}. ${x} ÷ ${a} × ${b} = ${x * b / a}`, parts: [P.num(x * b / a, "Answer")], hint: "Both orders multiply by the fraction " + b + "/" + a + "." }; };
  S["silver-2"] = (v) => { const r = P.rng(v), n1 = P.pick(r, [4, 6, 8, 10, 12]), n2 = P.int(r, 2, 15), [ing, u] = P.pick(r, [["flour", "g"], ["sugar", "g"], ["milk", "ml"], ["rice", "g"]]); let per; do { per = P.int(r, 2, 30) * 5; } while ((per * n2) % 1);
    const amt = per * n1, ans = per * n2, g = P.gcd(n2, n1);
    return { q: `A recipe for ${n1} uses ${amt} ${u} of ${ing}. Use a single fraction to find the ${ing} for ${n2} people.`, a: `${amt} × ${n2 / g}/${n1 / g} = ${ans} ${u}`, parts: [P.num(ans, `${ing[0].toUpperCase() + ing.slice(1)} (${u})`)], hint: `Multiply by ${n2}/${n1}.` }; };
  return S; })();
