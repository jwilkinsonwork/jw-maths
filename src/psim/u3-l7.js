// U3-L7: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {}, SY = ["<", "≤", ">", "≥"];
  // Gold 5: read an inequality with x on both sides from a bar model, then solve it
  S["gold-4"] = (v) => { const r = P.rng(v), k = P.int(r, 3, 5), c = P.int(r, 2, 9), longer = r() < 0.5, sym = longer ? ">" : "<", xv = longer ? c + 1.5 : Math.max(0.8, c - 1.5);
    return { q: `The bar model shows that ${k}x is ${longer ? "longer" : "shorter"} than ${k - 1}x + ${c}. Write and solve the inequality.`, a: `${k}x ${sym} ${k - 1}x + ${c}, so x ${sym} ${c}`,
      parts: [P.choice(SY, sym, "x"), P.num(c, "number")], hint: `Take ${k - 1}x off both bars.`,
      graph: BMOD([[`${k}x`, Array.from({ length: k }, () => ({ w: xv, t: "x", c: "accent1" }))], [`${k - 1}x + ${c}`, [...Array.from({ length: k - 1 }, () => ({ w: xv, t: "x", c: "accent1" })), { w: c, t: String(c), c: "accent4" }]]], { top: `${k}x ${sym} ${k - 1}x + ${c}` }) }; };
  return S;
})();
