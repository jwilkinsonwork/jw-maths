// Mind the Gap, Unit 5: extra question generators for the types a level had none of.
// Key "<subtopic>-<type>-<level>", level 0 Emerging, 1 Expected, 2 Exceeding. Each returns { q, a, parts } or null (try again).
// Runs inside the built lesson page, so U5's helpers are there.
const GAPX = (() => {
  const { R, pick, fix, fmt, roundTo } = U5, F = (v, o) => fmt(v, o), M = (v) => fmt(v, { money: true, dp: 2 });
  const N = (v, label, keep) => { const p = { t: "num", v: fix(v), label: label || "Answer" }; if (keep) p.keep = keep; return p; };
  const YN = (v, label) => ({ t: "yn", v, label });
  const CH = (opts, v, label) => ({ t: "choice", opts, v, label });
  const who = () => pick(["Ava", "Ben", "Leo", "Mia", "Sam", "Isla"]);
  const d1 = (a, b) => fix(R(a * 10, b * 10) / 10), d2 = (a, b) => fix(R(a * 100, b * 100) / 100);
  return {
    "U5-L1": {
      // rounds up (pence over 50, no carry)
      "0-1-1": () => { let p = R(1, 8) * 10 + R(1, 8), d = R(51, 99); if ((p + 1) % 10 === 0) return null; const x = fix(p + d / 100); return { q: `Round ${M(x)} to the nearest £1.`, a: `£${p + 1}`, parts: [N(p + 1, "£")] }; },
      "0-1-2": () => { let p = R(1, 8) * 10 + R(1, 8), d = R(51, 99); if ((p + 1) % 10 === 0) return null; const x = fix(p + d / 100), w = who(); return { q: `${w} says '${M(x)} rounds to £${p} to the nearest £1, because the pounds part is ${p}.' Round ${M(x)} correctly.`, a: `${d}p is past halfway (50p), so £${p + 1}`, parts: [N(p + 1, "£")] }; },
      // halfway, or carries into the next £10
      "0-2-2": () => { const p = R(1, 9) * 10 - 1, x = fix(p + 0.5), w = who(); return { q: `${w} rounds ${M(x)} to the nearest £1 and writes £${p}. What should it be?`, a: `Exactly halfway rounds up: £${p + 1}`, parts: [N(p + 1, "£")] }; },
      // nearest 10 / 100 / 1000 at the levels that had none, and carrying at Exceeding
      "1-0-2": () => { const n = R(1, 9) * 1000 + R(0, 9) * 100 + R(1, 9) * 10 + R(5, 9), r = roundTo(n, 10), w = who(), wr = roundTo(n, 100); if (r % 100 === 0 || wr === r) return null; return { q: `${w} rounds ${F(n)} to the nearest 10 and writes ${F(wr)}. What should it be?`, a: `${F(n)} is between ${F(r - 10)} and ${F(r)}: ${F(r)}`, parts: [N(r)] }; },
      "1-1-1": () => { const n = R(1, 9) * 1000 + R(0, 8) * 100 + R(0, 9) * 10 + R(0, 9), r = roundTo(n, 100); if (Math.floor(r / 1000) !== Math.floor(n / 1000)) return null; return { q: `Round ${F(n)} to the nearest 100.`, a: F(r), parts: [N(r)] }; },
      "1-1-2": () => { const n = R(10, 98) * 1000 + R(0, 8) * 100 + R(50, 99), r = roundTo(n, 100), w = who(), wr = roundTo(n, 1000); if (Math.floor(r / 1000) !== Math.floor(n / 1000) || wr === r) return null; return { q: `${w} rounds ${F(n)} to the nearest 100 and writes ${F(wr)}. What should it be?`, a: F(r), parts: [N(r)] }; },
      "1-2-1": () => { const n = R(11, 98) * 1000 + R(0, 9) * 100 + R(0, 9) * 10 + R(0, 9), r = roundTo(n, 1000); if (Math.floor(r / 10000) !== Math.floor(n / 10000)) return null; return { q: `Round ${F(n)} to the nearest 1000.`, a: F(r), parts: [N(r)] }; },
      "1-2-2": () => { const k = R(1, 8) * 10 + R(1, 8), a = k * 1000 + 499, b = k * 1000 + 500; return { q: `Round ${F(a)} and ${F(b)} to the nearest 1000.`, a: `${F(a)} → ${F(k * 1000)}, ${F(b)} → ${F((k + 1) * 1000)}`, parts: [N(k * 1000, F(a)), N((k + 1) * 1000, F(b))] }; },
      "1-3-2": () => { const k = R(1, 9), n = k * 10000 - 100 + R(5, 9) * 10 + R(0, 9), r = k * 10000, w = who(); return { q: `${w} rounds ${F(n)} to the nearest 100 and writes ${F(n - (n % 1000))}. What should it be?`, a: `It carries into the next place: ${F(r)}`, parts: [N(r)] }; },
    },
    "U5-L2": {
      "0-0-2": () => { const k = R(2, 9) * 10, w = who(); return { q: `A whole number rounds to ${k} to the nearest 10. ${w} says the largest it could be is ${k + 5}. What is it really?`, a: `${k + 5} rounds up to ${k + 10}, so ${k + 4}`, parts: [N(k + 4, "Largest")] }; },
      "0-2-0": () => { const k = R(2, 49) * 1000; return { q: `A number rounds to ${F(k)} to the nearest 1000. Half of 1000 is 500. What is the smallest whole number it could be?`, a: F(k - 500), parts: [N(k - 500, "Smallest")] }; },
      "0-2-2": () => { const k = R(2, 9) * 1000, w = who(); return { q: `${w} says a whole number that rounds to ${F(k)} to the nearest 1000 could be ${F(k + 500)}. Is ${w} right? What is the largest it could be?`, a: `No: ${F(k + 500)} rounds up. The largest is ${F(k + 499)}`, parts: [YN(false, `Is ${w} right?`), N(k + 499, "Largest")] }; },
    },
    "U5-L2b": {
      "1-2-1": () => { const k = R(2, 49) * 10; return { q: `A length is ${k} cm, to the nearest 10 cm. Does ${F(k + 4.9)} cm fit? Does ${k + 5} cm? Does ${k - 5} cm?`, a: `${k - 5} ≤ length < ${k + 5}: yes, no, yes`, parts: [YN(true, `${F(k + 4.9)} cm`), YN(false, `${k + 5} cm`), YN(true, `${k - 5} cm`)] }; },
      "1-2-2": () => { const p = R(3, 19); return { q: `A price is £${p}, to the nearest £1. Could it be ${M(p - 0.51)}? ${M(p - 0.5)}? ${M(p + 0.49)}? ${M(p + 0.5)}?`, a: `${M(p - 0.5)} ≤ price ≤ ${M(p + 0.49)} (whole pence)`, parts: [YN(false, M(p - 0.51)), YN(true, M(p - 0.5)), YN(true, M(p + 0.49)), YN(false, M(p + 0.5))] }; },
    },
    "U5-L3": {
      "0-1-2": () => { const x = fix(R(1, 9) + R(10, 98) / 100 + R(5, 9) / 1000), r = roundTo(x, 0.01), w = who(), wr = fix(Math.floor(x * 100) / 100); if (r === wr) return null; return { q: `${w} rounds ${F(x)} to 2 decimal places and writes ${F(wr, { dp: 2 })}. What should it be?`, a: F(r, { dp: 2 }), parts: [N(r, "Answer", F(r, { dp: 2 }))] }; },
      "0-2-0": () => { const a = R(1, 9), x = fix(a + 0.9 + R(5, 9) / 100); return { q: `${F(x)} is between ${F(a + 0.9, { dp: 1 })} and ${F(a + 1, { dp: 1 })}. Halfway is ${F(a + 0.95, { dp: 2 })}. Round ${F(x)} to 1 decimal place.`, a: `${F(a + 1, { dp: 1 })} (keep the zero)`, parts: [N(a + 1, "Answer", F(a + 1, { dp: 1 }))] }; },
      "0-2-2": () => { const a = R(1, 9), x = fix(a + 0.9 + R(5, 9) / 100), w = who(); return { q: `${w} rounds ${F(x)} to 1 decimal place and writes ${a + 1}. What should ${w} write?`, a: `${F(a + 1, { dp: 1 })}: 1 decimal place needs the zero`, parts: [N(a + 1, "Answer", F(a + 1, { dp: 1 }))] }; },
    },
    "U5-L3b": {
      "1-0-2": () => { const v = d1(2.1, 9.8); if (Math.abs(v * 10 % 10) < 1e-9) return null; const w = who(), up = fix(v + 0.05); return { q: `A length is ${F(v, { dp: 1 })} m to 1 d.p. ${w} says it could be ${F(up, { dp: 2 })} m. Is ${w} right? What is the upper bound?`, a: `No: ${F(up, { dp: 2 })} rounds up. The upper bound is ${F(up, { dp: 2 })}, but it isn't included`, parts: [YN(false, `Is ${w} right?`), N(up, "Upper bound")] }; },
      "1-1-0": () => { const v = d2(1.11, 9.89); if (Math.abs(v * 100 % 10) < 1e-9) return null; return { q: `A number is ${F(v, { dp: 2 })}, to 2 d.p. Half a step is 0.005. What is the lower bound?`, a: F(fix(v - 0.005)), parts: [N(fix(v - 0.005), "Lower bound")] }; },
      "1-2-0": () => { const v = R(2, 39); return { q: `A number is ${v}.0, to 1 d.p. Half a step is 0.05. What is the lower bound?`, a: F(fix(v - 0.05)), parts: [N(fix(v - 0.05), "Lower bound")] }; },
    },
    "U5-L4": {
      "0-0-2": () => { const a = R(3, 8) * 1000 + R(6, 9) * 100 + R(0, 99), b = R(1, 2) * 1000 + R(1, 4) * 100 + R(0, 99), w = who(), wa = Math.floor(a / 1000) * 1000, wb = Math.floor(b / 1000) * 1000, e = roundTo(a, 1000) - roundTo(b, 1000); if (wa - wb === e) return null;
        return { q: `${w} estimates ${F(a)} − ${F(b)} as ${F(wa)} − ${F(wb)} = ${F(wa - wb)}. Round each number to the nearest 1000 properly. What is the estimate?`, a: `${F(roundTo(a, 1000))} − ${F(roundTo(b, 1000))} = ${F(e)}`, parts: [N(e, "Estimate")] }; },
    },
    "U5-L4b": {
      "1-1-2": () => { const a = R(4, 9) * 10 + R(6, 9), b = R(2, 8) * 10 + R(6, 9), w = who(); return { q: `To estimate ${a} × ${b}, ${w} uses ${roundTo(a, 10)} × ${roundTo(b, 10)}. Without a calculator, is the estimate too big or too small?`, a: "Too big: both numbers were rounded up", parts: [CH(["Too big", "Too small"], 0, "The estimate is")] }; },
      "1-2-0": () => { const a = R(2, 9) * 10 + R(1, 3), b = R(2, 9) * 10 + R(1, 3), e = roundTo(a, 10) * roundTo(b, 10), wrong = a * b * 10; return { q: `${a} × ${b} ≈ ${roundTo(a, 10)} × ${roundTo(b, 10)} = ${F(e)}. A calculator says ${F(wrong)}. Is the calculator answer sensible?`, a: `No: it should be close to ${F(e)}`, parts: [YN(false, "Sensible?")] }; },
      "1-2-1": () => { const a = R(2, 9) * 10 + R(1, 4), b = R(2, 9) * 10 + R(1, 4), e = roundTo(a, 10) * roundTo(b, 10), wrong = a * b * 10; return { q: `A calculator says ${a} × ${b} = ${F(wrong)}. Estimate ${a} × ${b}. Is the calculator answer sensible?`, a: `${roundTo(a, 10)} × ${roundTo(b, 10)} = ${F(e)}, so no`, parts: [N(e, "Estimate"), YN(false, "Sensible?")] }; },
    },
    "U5-L5": {
      "0-0-2": () => { const a = R(1, 9), n = a * 10000 + R(1, 9) * 100 + R(0, 99), w = who(); return { q: `${w} says the first significant figure of ${F(n)} is ${String(n)[2]}, because the ${a} is followed by a zero. What is it really?`, a: `${a}: the first non-zero digit`, parts: [N(a, "First significant figure")] }; },
      "0-1-2": () => { const a = R(1, 9), x = fix(a / 1000 + R(1, 9) / 100000), w = who(); return { q: `${w} says the first significant figure of ${F(x)} is 0. What is it really?`, a: `${a}: skip the zeros at the start`, parts: [N(a, "First significant figure")] }; },
    },
    "U5-L5b": {
      "1-0-2": () => { const d = [R(1, 9), R(1, 9), R(1, 9), R(1, 9), R(1, 9)], n = +d.join(""), w = who(); if (d[3] === d[2]) return null; return { q: `${w} says the 3rd significant figure of ${F(n)} is ${d[3]}. What is it really?`, a: `${d[2]}`, parts: [N(d[2], "3rd significant figure")] }; },
      "1-2-0": () => { const d = [R(1, 9), R(1, 9), R(1, 9), R(1, 9)], n = +d.join(""); return { q: `In ${F(n)} the 2nd significant figure is ${d[1]}. It is in the hundreds column. What is its value?`, a: `${d[1] * 100}`, parts: [N(d[1] * 100, "Value")] }; },
      "1-2-1": () => { const a = R(1, 9), b = R(1, 9), c = R(1, 9), x = fix(a / 100 + b / 1000 + c / 10000); return { q: `What is the value of the 2nd significant figure of ${F(x)}?`, a: `${b} thousandths = ${F(b / 1000)}`, parts: [N(b / 1000, "Value")] }; },
    },
    "U5-L6": {
      "0-0-2": () => { const a = R(1, 8), n = a * 10000 + R(0, 4) * 1000 + R(0, 999), w = who(); return { q: `${w} rounds ${F(n)} to 1 significant figure and writes ${a}. What should ${w} write?`, a: `${F(a * 10000)}: keep the place value`, parts: [N(a * 10000, "Answer")] }; },
    },
    "U5-L6b": {
      "1-1-2": () => { const a = R(2, 8), x = a / 10, w = who(); return { q: `A mass is ${F(x)} kg to 1 significant figure. ${w} says the upper bound is ${F(fix(x + 0.1))} kg. Is ${w} right? What is the upper bound?`, a: `No: half a step is 0.05, so ${F(fix(x + 0.05))}`, parts: [YN(false, `Is ${w} right?`), N(fix(x + 0.05), "Upper bound")] }; },
      "1-2-0": () => { const k = R(11, 98) * 100; if (k % 1000 === 0) return null; return { q: `A number is ${F(k)} to 2 significant figures, so it was rounded to the nearest 100. Half of 100 is 50. What is the lower bound?`, a: F(k - 50), parts: [N(k - 50, "Lower bound")] }; },
    },
    "U5-L7": {
      "0-0-0": () => { const x = fix(R(11, 98) + R(11, 99) / 100), t = roundTo(x, 10), o = roundTo(x, 0.1); return { q: `'To the nearest 10' and '1 decimal place' give different answers. Round ${F(x)} (a) to the nearest 10, (b) to 1 decimal place.`, a: `(a) ${F(t)}, (b) ${F(o, { dp: 1 })}`, parts: [N(t, "(a)"), N(o, "(b)", F(o, { dp: 1 }))] }; },
      "0-1-1": () => { const a = R(1, 9), b = R(1, 9), x = fix(a / 100 + b / 1000 + R(1, 9) / 10000); return { q: `Rounding ${F(x)} to 2 significant figures is the same as rounding it to how many decimal places?`, a: "3 decimal places", parts: [N(3, "Decimal places")] }; },
      "0-2-0": () => { const n = R(2, 9), d = pick([3, 6, 7, 9]), x = n + R(1, d - 1) / d, s = x.toFixed(7), r = roundTo(x, 0.1); return { q: `A calculator shows ${s} for a length in cm. Give it to 1 decimal place.`, a: `${F(r, { dp: 1 })} cm`, parts: [N(r, "cm", F(r, { dp: 1 }))] }; },
    },
    "U5-L7b": {
      "1-0-2": () => { const a = fix(R(55, 64) + R(1, 9) / 10), b = fix(R(3, 4) + R(1, 4) / 100 + 0.1), c = pick([0.48, 0.49, 0.51, 0.52]), e = fix(60 * Math.round(b) / 0.5); return { q: `Estimate (${F(a)} × ${F(b)}) ÷ ${F(c)}.`, a: `(60 × ${Math.round(b)}) ÷ 0.5 = ${F(e)}`, parts: [N(e, "Estimate")] }; },
      "1-1-1": () => { const a = fix(R(21, 39) + R(1, 9) / 10), b = fix(0.4 + R(1, 9) / 100), w = who(), wrong = fix(a * b * 10), e = fix(roundTo(a, 10) * 0.5); return { q: `${w}'s calculator says ${F(a)} × ${F(b)} = ${F(wrong)}. Estimate ${F(a)} × ${F(b)}. Is ${w}'s answer sensible?`, a: `${roundTo(a, 10)} × 0.5 = ${F(e)}, so no`, parts: [N(e, "Estimate"), YN(false, "Sensible?")] }; },
      "1-2-0": () => { const a = R(4, 4) * 10 + R(6, 9), b = R(2, 2) * 10 + R(1, 4), w1 = who(); return { q: `To estimate ${a} × ${b}, Ben uses 50 × 20 and Ava uses 45 × 20. Work out both estimates.`, a: `Ben: 1,000. Ava: 900`, parts: [N(1000, "Ben"), N(900, "Ava")] }; },
      "1-2-1": () => { const x = fix(0.6 + R(1, 4) / 100), b = R(31, 44), a1 = fix(0.6 * roundTo(b, 10)), a2 = fix(x * roundTo(b, 10)); return { q: `Estimate ${F(x)} × ${b} two ways: (a) round both numbers to 1 significant figure, (b) round only ${b}, to the nearest 10.`, a: `(a) 0.6 × ${roundTo(b, 10)} = ${F(a1)}, (b) ${F(x)} × ${roundTo(b, 10)} = ${F(a2)}`, parts: [N(a1, "(a)"), N(a2, "(b)")] }; },
    },
    "U5-L8": {
      "0-1-2": () => { const b = fix(R(6, 8) + R(6, 9) / 10), h = fix(R(3, 5) + R(1, 4) / 10), w = who(), rb = Math.round(b), rh = Math.round(h); return { q: `${w} estimates the area of a triangle with base ${F(b)} metres and height ${F(h)} metres as ${rb} × ${rh} = ${rb * rh} square metres. What should the estimate be?`, a: `Halve it: ${rb * rh} ÷ 2 = ${F(rb * rh / 2)} square metres`, parts: [N(rb * rh / 2, "Estimate (square metres)")] }; },
      "0-2-2": () => { const a = fix(R(16, 24) + R(1, 4) / 10), b = fix(R(3, 4) + R(1, 4) / 10), c = fix(R(6, 8) + R(1, 4) / 10), d = fix(R(1, 2) + R(1, 4) / 10), A = roundTo(a, 10) * Math.round(b), B = Math.round(c) * Math.round(d); return { q: `An L-shaped car park is made of a ${F(a)} by ${F(b)} rectangle and a ${F(c)} by ${F(d)} rectangle (metres). Estimate its area.`, a: `${roundTo(a, 10)} × ${Math.round(b)} + ${Math.round(c)} × ${Math.round(d)} = ${A + B} square metres`, parts: [N(A + B, "Estimate (square metres)")] }; },
      "1-1-2": () => { const w = fix(R(5, 6) + R(6, 9) / 10), h = fix(R(2, 2) + R(6, 9) / 10), p = fix(R(9, 12) + 0.9), E = Math.round(w) * Math.round(h), n = Math.ceil(E / 5), c = n * Math.round(p); return { q: `A wall is ${F(w)} metres by ${F(h)} metres. One tin of paint covers 5 square metres and costs ${M(p)}. Estimate the cost of the paint.`, a: `${Math.round(w)} × ${Math.round(h)} = ${E}; ${E} ÷ 5 → ${n} tins; ${n} × £${Math.round(p)} = £${c}`, parts: [N(c, "Estimate (£)")] }; },
      "1-2-0": () => { const a = fix(R(12, 24) + R(1, 4) / 10), r = Math.floor(a); return { q: `A room needs ${F(a)} square metres of carpet. You estimate ${r} square metres. Is buying ${r} square metres definitely enough?`, a: `No: ${r} is less than ${F(a)}`, parts: [YN(false, "Definitely enough?")] }; },
    },
  };
})();
// the second subtopic of some lessons is listed under "<lesson>b" above only to keep the file readable: merge them
["U5-L2", "U5-L3", "U5-L4", "U5-L5", "U5-L6", "U5-L7"].forEach((k) => { Object.assign(GAPX[k], GAPX[k + "b"] || {}); delete GAPX[k + "b"]; });
