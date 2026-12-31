// Y7-U1-L1: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // Gold 3: the digit puzzle
  S["gold-2"] = (v) => { const r = P.rng(v), o = P.int(r, 1, 4), k = P.pick(r, [2, 3]), j = P.int(r, 1, 5); if (k * o > 9 || o + j > 9) return null; const N = +`${k * o}0${o + j}${o}`, sum = k * o + o + j + o;
    return { q: `I am a 4-digit number. My hundreds digit is 0. My thousands digit is ${k === 2 ? "double" : "three times"} my ones digit. My tens digit is ${j} more than my ones digit. My digits add up to ${sum}. What am I?`, a: `${N.toLocaleString("en-GB")}`, parts: [P.num(N, "Number")], hint: "Try ones digits 1, 2, 3 … and check the total." }; };
  // Gold 5: what a number becomes without its placeholder 0
  S["gold-4"] = (v) => { const r = P.rng(v), len = P.pick(r, [4, 5]), z = P.int(r, 1, len - 2), d = [...Array(len)].map((_, i) => (i === z ? 0 : P.int(r, 1, 9))), N = +d.join(""), W = +d.filter((_, i) => i !== z).join("");
    return { q: `What would ${N.toLocaleString("en-GB")} be if you left out its 0?`, a: `${W.toLocaleString("en-GB")}: every digit in front of the 0 drops one column, so it's about 10 times smaller`, parts: [P.num(W, "Number")], hint: "Write the digits without the 0, then read the number." }; };
  return S;
})();
