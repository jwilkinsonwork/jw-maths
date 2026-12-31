// Y7-U1-L4: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {}, nz = (r, a, b) => { let v; do v = P.int(r, a, b); while (v % 10 === 0); return v; };
  // Silver 5: a related calculation where the changes cancel, with the mistake to find
  S["silver-4"] = (v) => { const r = P.rng(v), a = nz(r, 12, 49), b = P.int(r, 2, 9), c = a * b, nm = P.pick(r, ["Kai", "Mia", "Zara", "Ben"]);
    return { q: `${nm} says ${NUMY4(a, -1)} × ${b * 10} = ${NUMY4(c, -1)} because ${a} × ${b} = ${c}. What should the answer be?`, a: `${c}: ÷ 10 and × 10 cancel out`, parts: [P.num(c, "Answer")], hint: "One number is ÷ 10 and the other is × 10. What does that do to the answer?" }; };
  // Gold 1: two moves in a row
  S["gold-0"] = (v) => { const r = P.rng(v), m = P.int(r, 1, 9), e = P.pick(r, [-3, -2]), a = P.pick(r, [1, 2]), b = -P.pick(r, [1, 2]), net = a + b; if (e + net < -3) return null; const T = (k) => `${k > 0 ? "×" : "÷"} ${10 ** Math.abs(k)}`;
    return { q: `Start with ${NUMY4(m, e)}. Do ${T(a)}, then ${T(b)}. What do you get?`, a: `${NUMY4(m, e + net)}: ${net ? T(net) : "they cancel"} altogether`, parts: [P.num(VALY4(m, e + net), "Answer")], hint: "Combine the moves: how many columns, which way, altogether?" }; };
  // Gold 2: how many times bigger
  S["gold-1"] = (v) => { const r = P.rng(v), m = nz(r, 11, 99), e = P.pick(r, [-2, -1, 0]), k = P.pick(r, [2, 3]);
    return { q: `How many times bigger is ${NUMY4(m, e + k)} than ${NUMY4(m, e)}?`, a: `${(10 ** k).toLocaleString("en-GB")}: the digits move ${k} columns`, parts: [P.num(10 ** k, "Times bigger")], hint: "Count how many columns each digit moved." }; };
  return S;
})();
