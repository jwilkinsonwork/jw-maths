// U5-L7: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-3"] = (v) => { const r = P.rng(v); let a, b;
    do { a = P.int(r, 21, 98) / 10; b = P.int(r, 21, 98) / 10; } while (Math.round(a) === a || Math.round(b) === b || (Math.round(a) > a) === (Math.round(b) > b) || Math.abs(a % 1 - 0.5) < 0.01 || Math.abs(b % 1 - 0.5) < 0.01 || Math.abs(a * b - Math.round(a) * Math.round(b)) < 0.3);
    const e = Math.round(a) * Math.round(b), x = P.r(a * b, 2), over = e > x;
    return { q: `${P.f(a)} × ${P.f(b)} ≈ ${Math.round(a)} × ${Math.round(b)} = ${e}. Is ${e} an overestimate or an underestimate? Work out the exact answer, then explain.`,
      a: `${over ? "Overestimate" : "Underestimate"}: ${P.f(a)} × ${P.f(b)} = ${P.f(x)}. One number was rounded up and one down, so you can only tell by checking.`,
      parts: [P.num(x, "Exact answer"), P.choice(["Overestimate", "Underestimate"], over ? 0 : 1, "The estimate is an")], hint: "One number was rounded up and the other down, so you can't tell from the rounding alone. Work out the exact answer and compare." }; };
  S["gold-4"] = (v) => { const r = P.rng(v), l = P.int(r, 315, 890) / 10, w = P.int(r, 115, 390) / 10, c = P.pick(r, [15, 25, 35, 45, 18, 28]);
    const sf = (x) => { const e = 10 ** Math.floor(Math.log10(x)); return Math.round(x / e) * e; }, est = sf(l) * sf(w) / sf(c), need = Math.ceil(P.r(l * w / c, 6)), enough = Math.round(est) >= need;
    return { q: `A field is ${P.f(l)} metres by ${P.f(w)} metres. One box of grass seed covers ${c} square metres. Estimate the number of boxes needed (round each number to 1 significant figure). How many boxes are really needed? Is your estimate enough?`,
      a: `${sf(l)} × ${sf(w)} ÷ ${sf(c)} ≈ ${P.f(est, 1)}, about ${Math.round(est)} boxes. Exact: ${P.f(P.r(l * w, 2))} ÷ ${c} = ${P.f(P.r(l * w / c, 2))}…, so ${need} boxes are needed: the estimate is ${enough ? "enough" : "not enough"}.`,
      parts: [P.num(Math.round(est), "Estimate (boxes)", { alt: [Math.floor(est), Math.ceil(est)] }), P.num(need, "Boxes really needed"), P.yn(enough, "Is the estimate enough?")],
      hint: "You can't buy part of a box, so round the exact number of boxes up." }; };
  return S; })();
