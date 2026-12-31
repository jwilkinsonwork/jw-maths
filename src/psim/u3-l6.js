// U3-L6: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {}, SY = ["<", "≤", ">", "≥"], FL = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
  const ex = (k, c, v = "x") => `${k === 1 ? "" : k}${v}${c > 0 ? ` + ${c}` : c < 0 ? ` − ${-c}` : ""}`;
  // Gold 3: when is hire A cheaper, and when do they cost the same?
  S["gold-2"] = (v) => { const r = P.rng(v), p = P.int(r, 2, 5) * 5, qd = P.int(r, 1, 2) * 5, q = p + qd, B = P.int(r, 2, 8), F2 = P.int(r, 1, 8) * 5, F1 = F2 + qd * B, same = F1 + p * B;
    return { q: `Hire A costs £${F1} plus £${p} a day. Hire B costs £${F2} plus £${q} a day. For how many days, d, is hire A cheaper? How much do they cost when the cost is the same?`,
      a: `d > ${B}. They cost the same, £${same}, at ${B} days`, parts: [P.choice(SY, ">", "d"), P.num(B, "number"), P.num(same, "Same cost (£)")],
      hint: `${F1} + ${p}d < ${F2} + ${q}d. Take ${p}d off both sides.` }; };
  // Gold 4: the symbol kept the wrong way round
  S["gold-3"] = (v) => { const r = P.rng(v), a = P.int(r, 1, 3), k = P.int(r, 2, 3), B = P.int(r, 2, 8), d = P.int(r, 1, 9), c = k * B + d, sym = P.pick(r, SY), t = sym === ">" || sym === "≥" ? B + 1 : B - 1, L = a * t + c, R = (a + k) * t + d; // t is in Zac's answer but fails
    return { q: `Zac solves ${ex(a, c)} ${sym} ${ex(a + k, d)} and gets x ${sym} ${B}. Is he right? Solve it correctly.`,
      a: `No: x = ${t} is in his answer, but it gives ${L} ${sym} ${R}, which is false. Correct: x ${FL[sym]} ${B}`,
      parts: [P.yn(false, "Is he right?"), P.choice(SY, FL[sym], "x"), P.num(B, "number")],
      hint: `Take ${ex(a, 0)} off both sides: ${c} ${sym} ${ex(k, d)}. Then read the answer from the x side.` }; };
  return S;
})();
