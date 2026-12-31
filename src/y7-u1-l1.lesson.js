// Y7-U1-L1 Base 10 – integers: lesson-specific interactive code (place value and the role of 10; exchanging between columns)
const SEEDY1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const FMTY1 = (v) => Number(v).toLocaleString("en-GB");
const COLY1 = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions"];
const NY1 = (v, label) => ({ t: "num", v, label });
const VALY1 = (N, pos) => +String(N)[String(N).length - 1 - pos] * 10 ** pos;      // the value of the digit in place pos (0 = ones)
const PLURY1 = (c, k) => `${c} ${c === 1 ? B10C[k][0].replace(/s$/, "") : B10C[k][0]}`;
const GRIDY1 = (n) => B10K.filter((k) => n[k] != null && (n[k] || B10K.indexOf(k) > B10K.findIndex((j) => n[j]))).map((k) => PLURY1(n[k] || 0, k)).join(", ").replace(/, ([^,]*)$/, " and $1");

// ---------- explorer: the base 10 board ----------
function mountExplorer(host) {
  return mountB10(host, { cols: ["th", "h", "t", "o"], start: {}, steps: [
    { t: "Make a number", how: "Use the + buttons to make 234.", ok: (n, v) => (v === 234 ? true : v > 234 ? "Too many: take some away." : ""), yes: "2 hundreds, 3 tens and 4 ones: 200 + 30 + 4 = 234." },
    { t: "Exchange", start: { h: 2, t: 3, o: 4 }, how: "Exchange one hundred for ten tens (press 1 → 10 tens under the hundreds). Is the number still 234?", ok: (n) => (n.h === 1 && n.t === 13 && n.o === 4 && !n.th ? true : ""), yes: "1 hundred, 13 tens and 4 ones: 100 + 130 + 4 = 234. Same number, different blocks." },
    { t: "Use exactly 14 tens", start: {}, how: "Make 345 using exactly 14 tens. How many hundreds do you need?", ok: (n, v) => (v === 345 && n.t === 14 ? true : v === 345 ? `That's 345, but with ${n.t || 0} tens. Exchange until there are 14.` : ""), yes: "2 hundreds, 14 tens and 5 ones: 200 + 140 + 5 = 345." },
    { t: "Ten of a column", start: { h: 9, t: 9, o: 9 }, how: "This is 999. Add 1 one, then exchange 10 for 1 until no column has more than 9. What number is it?", ok: (n) => (n.th === 1 && !n.h && !n.t && !n.o ? true : (n.o || 0) > 9 || (n.t || 0) > 9 || (n.h || 0) > 9 ? "A column has 10 or more: exchange 10 of them for 1 on the left." : ""), yes: "999 + 1 = 1,000. 10 ones make a ten, 10 tens make a hundred and 10 hundreds make a thousand." },
  ], free: { how: "Make any number up to 9,999 and show it in different ways. Can you make 1,206 with 12 hundreds? Or 1,000 using only tens?" } });
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "place value": (t) => { const k = Math.floor(t / 2) % 4, d = "3472"[k], cols = ["thousands", "hundreds", "tens", "ones"];
    return { spec: { pvc: { num: "3472", focus: k + 1 } }, cap: `In 3,472 the <b>${d}</b> is in the ${cols[k]} column, so it is worth <b>${FMTY1(+d * 10 ** (3 - k))}</b>.` }; },
  digit: (t) => { const L = ["507", "5070", "50700"], k = Math.floor(t / 2.2) % 3, N = L[k];
    return { spec: { pvc: { num: N, focus: 1 } }, cap: `The digit <b>5</b> in ${FMTY1(+N)} is worth <b>${FMTY1(5 * 10 ** (N.length - 1))}</b>. Same digit, different column.` }; },
  integer: (t) => { const L = [7, 40, 306, 1250], k = Math.floor(t / 2) % L.length, N = L[k], n = { th: Math.floor(N / 1000), h: Math.floor(N / 100) % 10, t: Math.floor(N / 10) % 10, o: N % 10 };
    return { spec: B10(n, { cols: ["th", "h", "t", "o"] }), cap: `<b>${FMTY1(N)}</b> is an integer: a whole number, made of whole blocks. No pieces of a block.` }; },
  exchange: (t) => { const f = Math.floor(t / 1.8) % 3, S = [[{ h: 1, t: 2, o: 4 }, {}, "1 hundred, 2 tens and 4 ones: 124."], [{ h: 1, t: 2, o: 4 }, { cross: { h: 1 } }, "Exchange the hundred …"], [{ t: 12, o: 4 }, { add: { t: 10 } }, "… for 10 tens: 12 tens and 4 ones. Still 124."]][f];
    return { spec: B10(S[0], { cols: ["h", "t", "o"], ...S[1] }), cap: S[2] }; },
  partition: (t) => { const P = [["3,000 + 400 + 70 + 2", { th: 3, h: 4, t: 7, o: 2 }], ["3,000 + 300 + 170 + 2", { th: 3, h: 3, t: 17, o: 2 }], ["2,000 + 1,400 + 70 + 2", { th: 2, h: 14, t: 7, o: 2 }]], k = Math.floor(t / 2.2) % 3;
    return { spec: B10(P[k][1], { counters: true }), cap: `3,472 = <b>${P[k][0]}</b>. One number, many ways to split it.` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // ones pile up; at 10 they become a ten
  role: (t) => { const s = t % 14, n = Math.min(10, Math.floor(s) + 1), done = s >= 11.5;
    return { spec: B10(done ? { t: 1, o: 0 } : { o: n }, { cols: ["h", "t", "o"], add: done ? { t: 1 } : n === 10 ? { o: 10 } : undefined }), step: done ? "1 ten" : `${n} one${n > 1 ? "s" : ""}`, cap: done ? "<b>10 ones = 1 ten.</b> Each column is worth 10 times the one to its right." : n === 10 ? "Ten ones … exchange them!" : "Adding ones …" }; },
  // 345 shown two ways
  exchange: (t) => { const f = Math.floor((t % 9) / 3), S = [[{ h: 3, t: 4, o: 5 }, {}, "3 hundreds, 4 tens, 5 ones"], [{ h: 3, t: 4, o: 5 }, { cross: { h: 1 } }, "Exchange 1 hundred"], [{ h: 2, t: 14, o: 5 }, { add: { t: 10 } }, "2 hundreds, 14 tens, 5 ones"]][f];
    return { spec: B10(S[0], { cols: ["h", "t", "o"], ...S[1] }), step: S[2], cap: f < 2 ? "345 in hundreds, tens and ones." : "Still <b>345</b>: 200 + 140 + 5. Exchanging changes the blocks, not the number." }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDY1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const numD = (len, o = {}) => { let s; do { s = String(int(1, 9)); for (let i = 1; i < len; i++) s += String(R() < (o.zeros || 0.12) ? 0 : int(1, 9)); } while (o.distinct && new Set(s).size < len); return +s; };
    const valQ = (len) => { const N = numD(len), pos = int(0, len - 1), d = +String(N)[len - 1 - pos]; if (d === 0) return null; const S = String(N); if (S.split(String(d)).length > 2) return null;
      return { q: `What is the value of the ${d} in ${FMTY1(N)}?`, a: `${FMTY1(d * 10 ** pos)}: the ${d} is in the ${COLY1[pos]} column`, parts: [NY1(d * 10 ** pos, "Value")] }; };
    const G = {
      // part 1: place value and the role of 10
      "0-green-0": () => { const r = valQ(3); return r && { ...r, q: r.q + " Which column is it in?" }; },
      "0-green-1": () => { const n = { h: int(1, 9), t: int(0, 9), o: int(1, 9) }, v = B10VAL(n); return { q: "Write the number shown in the place value grid.", a: `${v}: ${GRIDY1(n)}`, parts: [NY1(v, "Number")], graph: B10(n, { cols: ["h", "t", "o"], digits: false }) }; },
      "0-green-2": () => { const [a, b] = pick([[0, 1], [1, 2], [2, 3], [0, 2], [1, 3], [0, 3]]), cnt = 10 ** (b - a); return { q: `How many ${COLY1[a]} make one ${COLY1[b].replace(/s$/, "")}?`, a: `${FMTY1(cnt)}${b - a > 1 ? `: ${Array(b - a).fill("× 10").join(" ")}` : ""}`, parts: [NY1(cnt, "How many")] }; },
      "0-green-3": () => valQ(4),
      "0-green-4": () => { const n = { th: int(1, 9), h: int(0, 9), t: int(0, 9), o: int(0, 9) }; if (n.h && n.t && n.o) n[pick(["h", "t", "o"])] = 0; const v = B10VAL(n); return { q: `Write ${GRIDY1(n)} as a number.`, a: `${FMTY1(v)}: a 0 holds any empty column`, parts: [NY1(v, "Number")] }; },
      "0-yellow-0": () => valQ(pick([5, 5, 6])),
      "0-yellow-1": () => { const th = int(1, 9), h = int(0, 9), t = int(0, 9), o = int(0, 9), parts = [[th, 1000], [h, 100], [t, 10], [o, 1]].filter(([d]) => d).map(([d, p]) => FMTY1(d * p)); if (parts.length === 4) return null; const v = th * 1000 + h * 100 + t * 10 + o;
        return { q: `Write ${parts.join(" + ")} as a number.`, a: `${FMTY1(v)}: empty columns get a 0`, parts: [NY1(v, "Number")] }; },
      "0-yellow-2": () => { const N = numD(4, { zeros: 0.3 }), d = String(N).split("").map(Number); if (!d.includes(0)) return null; return { q: `Partition ${FMTY1(N)} into thousands, hundreds, tens and ones.`, a: `${FMTY1(d[0] * 1000)} + ${d[1] * 100} + ${d[2] * 10} + ${d[3]}`, parts: [NY1(d[0] * 1000, "Thousands"), NY1(d[1] * 100, "Hundreds"), NY1(d[2] * 10, "Tens"), NY1(d[3], "Ones")] }; },
      "0-yellow-3": () => { const len = pick([5, 6]), N = numD(len, { zeros: 0.05 }), pos = int(1, len - 1), d = +String(N)[len - 1 - pos]; return { q: `Which digit is in the ${COLY1[pos]} column of ${FMTY1(N)}?`, a: String(d), parts: [NY1(d, "Digit")] }; },
      "0-yellow-4": () => { const d = int(1, 9), p1 = int(2, 4), p2 = int(0, p1 - 1), mk = (p) => { let s = String(numD(p1 + 1 > 4 ? 5 : 4)).split(""); const L = s.length; s[L - 1 - p] = String(d); for (let i = 0; i < L; i++) if (i !== L - 1 - p && s[i] === String(d)) s[i] = String((d % 9) + 1); if (s[0] === "0") return null; return s.join(""); };
        const A = mk(p1), B = mk(p2); if (!A || !B || A.length < p1 + 1) return null; const ratio = 10 ** (p1 - p2);
        return { q: `How many times greater is the value of the ${d} in ${FMTY1(+A)} than the ${d} in ${FMTY1(+B)}?`, a: `${FMTY1(ratio)}: ${FMTY1(d * 10 ** p1)} and ${FMTY1(d * 10 ** p2)}`, parts: [NY1(ratio, "Times greater")] }; },
      "0-red-0": () => { const D = [0, ...[1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => R() - 0.5).slice(0, 3)], big = +D.slice().sort((a, b) => b - a).join(""); return { q: `Write the largest 4-digit number you can make with the digits ${D.slice().sort(() => R() - 0.5).join(", ").replace(/, (\d)$/, " and $1")}.`, a: FMTY1(big), parts: [NY1(big, "Largest")] }; },
      "0-red-1": () => { const D = [0, ...[1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => R() - 0.5).slice(0, 3)], s = D.slice().sort((a, b) => a - b), sm = +[s[1], s[0], s[2], s[3]].join(""); return { q: `Write the smallest 4-digit number you can make with the digits ${D.slice().sort(() => R() - 0.5).join(", ").replace(/, (\d)$/, " and $1")}.`, a: `${FMTY1(sm)}: it can't start with 0`, parts: [NY1(sm, "Smallest")] }; },
      "0-red-2": () => { const d = int(1, 9), gap = pick([1, 2, 2, 3]), p2 = int(0, 3 - gap), p1 = p2 + gap, s = ["0", "0", "0", "0"]; s[3 - p1] = String(d); s[3 - p2] = String(d); for (let i = 0; i < 4; i++) if (s[i] === "0" && R() < 0.5) s[i] = String(int(1, 9)).replace(String(d), "0"); if (s[0] === "0") return null; const N = +s.join(""), ratio = 10 ** gap, nm = pick(["Mia", "Sam", "Kai", "Ana"]);
        if (String(N).split(String(d)).length !== 3) return null;
        return { q: `${nm} says the first ${d} in ${FMTY1(N)} is worth 10 times the second ${d}. Is ${nm} right? How many times is it?`, a: `${ratio === 10 ? "Yes" : "No"}: ${FMTY1(d * 10 ** p1)} and ${FMTY1(d * 10 ** p2)}, so ${FMTY1(ratio)} times`, parts: [{ t: "yn", v: ratio === 10, label: "Right?" }, NY1(ratio, "How many times")] }; },
      "0-red-3": () => { const N = numD(4), pos = int(0, 3), d = +String(N)[3 - pos]; if (!d || String(N).split(String(d)).length > 2) return null; return { q: `What is 10 times the value of the ${d} in ${FMTY1(N)}?`, a: `${FMTY1(10 * d * 10 ** pos)}: the ${d} is worth ${FMTY1(d * 10 ** pos)}`, parts: [NY1(10 * d * 10 ** pos, "10 times")] }; },
      "0-red-4": () => { const th = int(1, 8), h = int(10, 19), o = int(1, 9), v = th * 1000 + h * 100 + o; return { q: `A number has ${th} thousands, ${h} hundreds and ${o} ones. What is the number?`, a: `${FMTY1(v)}: ${h} hundreds is ${FMTY1(h * 100)}`, parts: [NY1(v, "Number")] }; },
      // part 2: exchanging
      "1-green-0": () => { const t = int(2, 9), o = int(0, 9); return { q: `Exchange 1 ten for ones. ${t} tens and ${o} ones becomes ${t - 1} tens and how many ones?`, a: `${o + 10}: ${o} + 10`, parts: [NY1(o + 10, "Ones")] }; },
      "1-green-1": () => { const n = { h: int(1, 8), t: int(10, 19), o: int(0, 9) }, v = B10VAL(n); return { q: `What number does the grid show? Work out ${n.h * 100} + ${n.t * 10} + ${n.o}.`, a: String(v), parts: [NY1(v, "Number")], graph: B10(n, { cols: ["h", "t", "o"] }) }; },
      "1-green-2": () => { const h = int(2, 9), t = int(0, 9), o = int(0, 9), N = h * 100 + t * 10 + o; return { q: `Exchange 1 hundred in ${N} for tens. How many tens are there now?`, a: `${t + 10}: ${t} + 10`, parts: [NY1(t + 10, "Tens")] }; },
      "1-green-3": () => { const t = int(1, 9), o = int(10, 19); return { q: `What number is ${t} tens and ${o} ones?`, a: `${t * 10 + o}: ${t * 10} + ${o}`, parts: [NY1(t * 10 + o, "Number")] }; },
      "1-green-4": () => { const h = int(1, 9), t = int(1, 9), o = int(0, 9), N = h * 100 + t * 10 + o; return { q: `Complete: ${N} = ${h} hundreds, ? tens and ${o + 10} ones.`, a: `${t - 1}: ${h * 100} + ${(t - 1) * 10} + ${o + 10} = ${N}`, parts: [NY1(t - 1, "Tens")] }; },
      "1-yellow-0": () => { const h = int(1, 8), t = int(10, 19), o = R() < 0.5 ? int(10, 19) : int(0, 9), v = h * 100 + t * 10 + o; return { q: `What number is ${h} hundreds, ${t} tens and ${o} ones?`, a: `${FMTY1(v)}: ${h * 100} + ${t * 10} + ${o}`, parts: [NY1(v, "Number")] }; },
      "1-yellow-1": () => { const th = int(2, 9), h = int(0, 9), N = th * 1000 + h * 100 + int(0, 99); return { q: `Exchange 1 thousand in ${FMTY1(N)} for hundreds. How many hundreds are there now?`, a: `${h + 10}: ${h} + 10`, parts: [NY1(h + 10, "Hundreds")] }; },
      "1-yellow-2": () => { const N = int(250, 999), H = Math.floor(N / 100), k = H - 1, r = N - 100 * k; if (k < 1) return null; return { q: `Write ${N} using exactly ${k} hundred${k > 1 ? "s" : ""}. How many tens and ones are there?`, a: `${Math.floor(r / 10)} tens and ${r % 10} ones: ${N} − ${100 * k} = ${r}`, parts: [NY1(Math.floor(r / 10), "Tens"), NY1(r % 10, "Ones")] }; },
      "1-yellow-3": () => { const th = int(1, 7), h = int(10, 19), t = int(10, 29), v = th * 1000 + h * 100 + t * 10; return { q: `What number is ${th} thousands, ${h} hundreds and ${t} tens?`, a: `${FMTY1(v)}: ${FMTY1(th * 1000)} + ${FMTY1(h * 100)} + ${t * 10}`, parts: [NY1(v, "Number")] }; },
      "1-yellow-4": () => { const th = int(2, 9), h = int(0, 9), t = int(1, 9), o = int(0, 9), N = th * 1000 + h * 100 + t * 10 + o;
        const right = `${th - 1} thousands, ${h + 10} hundreds, ${t} tens, ${o} ones`, wrong = pick([`${th - 1} thousands, ${h} hundreds, ${t + 10} tens, ${o} ones`, `${th} thousands, ${h + 10} hundreds, ${t} tens, ${o} ones`, `${th - 1} thousands, ${h + 1} hundreds, ${t} tens, ${o} ones`]), O = R() < 0.5 ? [right, wrong] : [wrong, right];
        return { q: `Which is the same as ${FMTY1(N)}: ${O[0]} or ${O[1]}?`, a: right, parts: [{ t: "choice", opts: O, v: O.indexOf(right), label: "Same as" }] }; },
      "1-red-0": () => { const N = int(101, 999) * 10; return { q: `How many tens are there altogether in ${FMTY1(N)}?`, a: `${N / 10}: ${FMTY1(N)} ÷ 10`, parts: [NY1(N / 10, "Tens")] }; },
      "1-red-1": () => { const h = int(5, 9), t = int(1, 9), o = int(10, 19), nm = pick(["Leo", "Ava", "Sam", "Mia"]), v = h * 100 + t * 10 + o; return { q: `${nm} has ${h} hundreds, ${t} tens and ${o} ones. ${nm === "Ava" || nm === "Mia" ? "She" : "He"} says the number is ${FMTY1(+`${h}${t}${o}`)}. What is it really?`, a: `${FMTY1(v)}: ${h * 100} + ${t * 10} + ${o}`, parts: [NY1(v, "Number")] }; },
      "1-red-2": () => { const M = pick([1000, 2000, 1500, 3000, 2500, 4000, 1200]), u = M % 100 === 0 && R() < 0.5 ? ["hundreds", 100] : ["tens", 10]; return { q: `${FMTY1(M)} is made only of ${u[0]}. How many ${u[0]} is that?`, a: `${FMTY1(M / u[1])}`, parts: [NY1(M / u[1], "How many")] }; },
      "1-red-3": () => { const th = int(1, 6), h = int(12, 29), t = int(0, 9), o = int(0, 9), v = th * 1000 + h * 100 + t * 10 + o; return { q: `A number has ${th} thousands, ${h} hundreds, ${t} tens and ${o} ones. What is the number?`, a: `${FMTY1(v)}: ${h} hundreds is ${FMTY1(h * 100)}`, parts: [NY1(v, "Number")] }; },
      "1-red-4": () => { const A = int(3, 9) * 100 + int(1, 9) * 10 + int(0, 5), b0 = A % 10, B = int(1, Math.floor(A / 100) - 1) * 100 + int(0, Math.floor(A / 10) % 10 - 1) * 10 + int(b0 + 1, 9); if (B % 10 <= b0 || B >= A) return null; const h = Math.floor(A / 100), t = Math.floor(A / 10) % 10;
        return { q: `Work out ${A} − ${B}. Write ${A} as ${h} hundreds, ${t - 1} tens and ${b0 + 10} ones first.`, a: `${A - B}`, parts: [NY1(A - B, "Answer")] }; },
    };
    let out = null; for (let k = 0; k < 300 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Count the columns from the right: ones, tens, hundreds.", look: [/value/] }, "0-green-1": { how: 1, t: "Count the blocks in each column, then write the digits in order.", look: [/grid/] },
    "0-green-2": { how: 2, t: "Each column is 10 times the one to its right.", look: [/make one/] }, "0-green-3": { how: 0, t: "Ones, tens, hundreds, thousands: which column?", look: [/value/] },
    "0-green-4": { how: 1, t: "One digit per column. An empty column gets a 0.", look: [/as a number/] },
    "0-yellow-0": { how: 0, t: "Count the columns from the right.", look: [/value/] }, "0-yellow-1": { how: 1, t: "Which column has nothing? Put a 0 there.", look: [/as a number/] },
    "0-yellow-2": { how: 1, t: "Write each digit's value. A 0 digit is worth 0.", look: [/Partition/] }, "0-yellow-3": { how: 0, t: "Count the columns from the right: ones, tens, hundreds, thousands, ten thousands.", look: [/column/] },
    "0-yellow-4": { how: 2, t: "Write both values. Each column between is another × 10.", look: [/times greater/] },
    "0-red-0": { how: 0, t: "Put the biggest digit in the biggest column.", look: [/largest/] }, "0-red-1": { how: 0, t: "Smallest digit first, but a number can't start with 0.", look: [/smallest/] },
    "0-red-2": { how: 2, t: "Write both values, then compare.", look: [/says/] }, "0-red-3": { how: 0, t: "Find the digit's value first, then times it by 10.", look: [/10 times/] },
    "0-red-4": { how: 1, t: "Work out what the hundreds are worth, then add.", look: [/hundreds/] },
    "1-green-0": { how: 0, t: "1 ten is 10 ones. Add them to the ones.", look: [/Exchange/] }, "1-green-1": { how: 1, t: "Work out each column's value and add.", look: [/Work out/] },
    "1-green-2": { how: 0, t: "1 hundred is 10 tens. Add them to the tens.", look: [/Exchange/] }, "1-green-3": { how: 1, t: "Tens are worth 10 each. Add the ones.", look: [/tens and/] },
    "1-green-4": { how: 0, t: "10 ones came from 1 ten, so there's one fewer ten.", look: [/Complete/] },
    "1-yellow-0": { how: 1, t: "Hundreds × 100, tens × 10, then add.", look: [/hundreds/] }, "1-yellow-1": { how: 0, t: "1 thousand is 10 hundreds.", look: [/Exchange/] },
    "1-yellow-2": { how: 2, t: "Take away the hundreds' value. Write what's left in tens and ones.", look: [/exactly/] }, "1-yellow-3": { how: 1, t: "Work out each column's value and add.", look: [/thousands/] },
    "1-yellow-4": { how: 0, t: "Check each option: does it add up to the number?", look: [/same as/] },
    "1-red-0": { how: 2, t: "Every ten is 10. How many 10s fit in the number?", look: [/altogether/] }, "1-red-1": { how: 1, t: "Work out each column's value and add. Don't just write the digits together.", look: [/says/] },
    "1-red-2": { how: 2, t: "Divide by what one of them is worth.", look: [/only/] }, "1-red-3": { how: 1, t: "Work out each column's value and add.", look: [/thousands/] },
    "1-red-4": { how: 0, t: "With the ones exchanged, take away column by column.", look: [/Work out/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Place value grids", intro: "A new question every time. Pick your level.", visLabel: "Show the grid",
  note: "Easy: the value of a digit. Medium: a grid with more than 9 in a column. Hard: a 4-column grid with several big columns.",
  make(level) {
    const R = SEEDY1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { for (let k = 0; k < 50; k++) { const N = int(1000, 99999), S = String(N), pos = int(1, S.length - 1), d = +S[S.length - 1 - pos]; if (!d || S.split(String(d)).length > 2) continue; const n = { th: Math.floor(N / 1000) % 10, h: Math.floor(N / 100) % 10, t: Math.floor(N / 10) % 10, o: N % 10 };
      return { q: `What is the value of the ${d} in ${FMTY1(N)}?`, ans: d * 10 ** pos, work: `The ${d} is in the ${COLY1[pos]} column: ${d} × ${FMTY1(10 ** pos)} = ${FMTY1(d * 10 ** pos)}.`, spec: { pvc: { num: S } } }; } }
    if (level === "medium") { const n = { h: int(1, 8), t: int(10, 19), o: int(4, 19) }, v = B10VAL(n); return { q: `What number is ${n.h} hundreds, ${n.t} tens and ${n.o} ones?`, ans: v, work: `${n.h * 100} + ${n.t * 10} + ${n.o} = ${FMTY1(v)}.`, spec: B10(n, { cols: ["h", "t", "o"] }) }; }
    const n = { th: int(1, 4), h: int(10, 16), t: int(10, 16), o: int(10, 16) }, v = B10VAL(n);
    return { q: `What number is ${n.th} thousands, ${n.h} hundreds, ${n.t} tens and ${n.o} ones?`, ans: v, work: `${FMTY1(n.th * 1000)} + ${FMTY1(n.h * 100)} + ${n.t * 10} + ${n.o} = ${FMTY1(v)}.`, spec: B10(n, { counters: true }) };
  },
});

const GRAPHQ = { "0-green": 1, "1-green": 1 };
const PRACTICE_VIS = { title: "practice grids", sub: "Bronze 4 uses Grid 1 and Silver 3 uses Grid 2.", items: [{ label: "Grid 1", spec: { b10: { ...L.tiered.bronze[3][3].graph.b10, top: 26 } } }, { label: "Grid 2", spec: { b10: { ...L.tiered.silver[2][3].graph.b10, top: 26 } } }] }; // room above the grid for its label

// ---------- Build it up (Part 1): the column → what one is worth → the digit's value ----------
const BUILDUP = (() => {
  const mix = (big) => { const R = SEEDY1(Math.floor(Math.random() * 1e9)); for (;;) { const len = big ? 5 : 4, N = Math.floor(10 ** (len - 1) + R() * 9 * 10 ** (len - 1)), S = String(N), pos = Math.floor(R() * len), d = +S[len - 1 - pos]; if (d && S.split(String(d)).length === 2) return { N, S, pos, d }; } };
  const s1 = (M) => ({ kind: "pick", label: "Which column is it in?", options: COLY1.slice(0, M.S.length).map((c, i) => ({ t: c, v: String(i) })).reverse(), ans: String(M.pos), why: () => "Count the columns from the right: ones, tens, hundreds …", hint: "count from the right" });
  const s2 = (M) => ({ kind: "num", ans: 10 ** M.pos, label: `What is 1 in the ${COLY1[M.pos]} column worth?`, why: () => `each column is 10 times the one to its right`, hint: "1, 10, 100, 1,000 …" });
  const s3 = (M) => ({ kind: "num", ans: M.d * 10 ** M.pos, label: `Value of the ${M.d}`, why: () => `${M.d} × ${FMTY1(10 ** M.pos)}`, hint: "the digit times what one in its column is worth" });
  const card = (title, sub, steps, big) => ({ title, sub, make() { const M = mix(big); return { q: `What is the value of the ${M.d} in ${FMTY1(M.N)}?`, spec: { pvc: { num: M.S } }, steps: steps(M) }; } });
  return { 0: { title: "the value of a digit", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.",
    cards: [card("The column", "New: find the digit's column.", (M) => [s1(M)]), card("One of that column", "New: what 1 in that column is worth.", (M) => [s1(M), s2(M)]), card("The value", "New: the digit times the column.", (M) => [s1(M), s2(M), s3(M)]), card("Bigger numbers", "Now with ten thousands.", (M) => [s1(M), s2(M), s3(M)], true)] } };
})();

const DRAWQ = false; // no Draw graphs tab in this unit
