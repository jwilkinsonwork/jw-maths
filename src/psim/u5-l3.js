// U5-L3: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  S["gold-1"] = P.mix((v) => { const r = P.rng(v), a = P.int(r, 1, 19), b = P.int(r, 0, 8), c = P.int(r, 5, 9), x = P.r(a + b / 10 + 0.04 + c / 1000, 3);
    const t2 = P.r(Math.round(x * 100) / 100, 2), ali = P.r(Math.round(t2 * 10) / 10, 1), ken = P.r(Math.round(x * 10) / 10, 1);
    return { q: `Ali rounds ${x.toFixed(3)} to 2 d.p., then rounds that to 1 d.p. Ken rounds ${x.toFixed(3)} straight to 1 d.p. What does each of them get?`,
      a: `Ali: ${t2.toFixed(2)}, then ${ali.toFixed(1)}. Ken: ${ken.toFixed(1)}, which is right: rounding twice can push a number over the halfway point.`,
      parts: [P.num(t2, "Ali's 2 d.p.", { keep: t2.toFixed(2) }), P.num(ali, "Ali's 1 d.p.", { keep: ali.toFixed(1) }), P.num(ken, "Ken's 1 d.p.", { keep: ken.toFixed(1) })], hint: "To 1 d.p. you only look at the 2nd decimal place. Rounding to 2 d.p. first can change that digit." }; },
  (v) => { const r = P.rng(v), a = P.int(r, 1, 9), b = P.int(r, 0, 8), good = P.r(a + b / 10 + 0.04 + P.int(r, 5, 9) / 1000, 3);
    const bad = [P.r(a + b / 10 + 0.03 + P.int(r, 5, 9) / 1000, 3), P.r(a + b / 10 + 0.04 + P.int(r, 0, 4) / 1000, 3), P.r(a + b / 10 + 0.06 + P.int(r, 1, 9) / 1000, 3)];
    const opts = P.shuffle(r, [good, ...bad]).map((x) => x.toFixed(3));
    return { q: `Ali says 'Rounding to 2 d.p. and then to 1 d.p. always gives the same answer as rounding straight to 1 d.p.' Which of these numbers proves him wrong? ${opts.join(", ")}`,
      a: `${good.toFixed(3)}: to 2 d.p. it is ${(Math.round(good * 100) / 100).toFixed(2)}, then ${(Math.round(Math.round(good * 100) / 10) / 10).toFixed(1)}. Straight to 1 d.p. it is ${(Math.round(good * 10) / 10).toFixed(1)}.`,
      parts: [P.choice(opts, good.toFixed(3), "This one")], hint: "Try each number both ways. Look for a 4 in the 2nd decimal place followed by 5 or more." }; });
  return S; })();
