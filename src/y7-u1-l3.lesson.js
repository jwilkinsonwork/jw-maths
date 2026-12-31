// Y7-U1-L3 Base 10 – decimals: lesson-specific interactive code (decimal place value and exchanging; adding and subtracting decimals in columns)
const SEEDY3 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const FMTY3 = (v) => Number(v).toLocaleString("en-GB", { maximumFractionDigits: 3 });
const NY3 = (v, label = "Answer") => ({ t: "num", v, label });
const PNY3 = { 2: "hundreds", 1: "tens", 0: "ones", "-1": "tenths", "-2": "hundredths", "-3": "thousandths" };
const VY3 = (d, p) => +`${d}e${p}`;                                  // the value of digit d in place p (0 = ones, −1 = tenths): exact, e.g. 6e-2 = 0.06
const DIGY3 = (S) => { const i = S.indexOf("."), ip = i < 0 ? S : S.slice(0, i), dp = i < 0 ? "" : S.slice(i + 1); return [...ip.split("").map((d, k) => [+d, ip.length - 1 - k]), ...dp.split("").map((d, k) => [+d, -1 - k])]; }; // [digit, place] pairs
const EXY3 = (a, b, op) => { const dp = Math.max(...[a, b].map((x) => (String(x).split(".")[1] || "").length)), sc = (x) => Math.round(+x * 10 ** dp); let A = sc(a), B = sc(b), c = 0, n = 0; // exchanges (carries or borrows) in a column calculation
  while (A || B) { const x = A % 10, y = B % 10; if (op === "+") { c = x + y + c >= 10 ? 1 : 0; n += c; } else { const z = x - c; c = z < y ? 1 : 0; n += c; } A = Math.floor(A / 10); B = Math.floor(B / 10); } return n; };
const GRIDY3 = (n) => ["h", "t", "o"].filter((k) => n[k] != null).map((k) => `${n[k]} ${n[k] === 1 ? B10D[k][0].replace(/s$/, "") : B10D[k][0]}`).join(", ").replace(/, ([^,]*)$/, " and $1");

// ---------- explorer: the decimal base 10 board (a flat is 1 whole) ----------
function mountExplorer(host) {
  return mountB10(host, { dec: true, cols: ["h", "t", "o"], start: {}, steps: [
    { t: "Make a decimal", how: "A flat is 1 whole, a rod is a tenth and a small cube is a hundredth. Use the + buttons to make 2.35.", ok: (n, v) => (v === 2.35 ? true : v > 2.35 ? "Too much: take some away." : ""), yes: "2 ones, 3 tenths and 5 hundredths: 2 + 0.3 + 0.05 = 2.35." },
    { t: "Exchange", start: { h: 2, t: 3, o: 5 }, how: "Exchange one of the ones for ten tenths (press 1 → 10 tenths under the ones). Is the number still 2.35?", ok: (n) => (n.h === 1 && n.t === 13 && n.o === 5 ? true : ""), yes: "1 one, 13 tenths and 5 hundredths: 1 + 1.3 + 0.05 = 2.35. Same number, different blocks." },
    { t: "Use exactly 12 hundredths", start: {}, how: "Make 0.42 using exactly 12 hundredths. How many tenths do you need?", ok: (n, v) => (v === 0.42 && n.o === 12 ? true : v === 0.42 ? `That's 0.42, but with ${n.o || 0} hundredths. Exchange until there are 12.` : ""), yes: "3 tenths and 12 hundredths: 0.3 + 0.12 = 0.42." },
    { t: "Ten of a column", start: { t: 9, o: 9 }, how: "This is 0.99. Add 1 hundredth, then exchange 10 for 1 until no column has more than 9. What number is it?", ok: (n) => (n.h === 1 && !n.t && !n.o ? true : (n.o || 0) > 9 || (n.t || 0) > 9 ? "A column has 10 or more: exchange 10 of them for 1 on the left." : ""), yes: "0.99 + 0.01 = 1. 10 hundredths make a tenth, and 10 tenths make a one." },
  ], free: { how: "Make any decimal and show it in different ways. Can you make 1.6 using only tenths? Or 0.15 using only hundredths?" } });
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  decimal: (t) => { const L = [[{ h: 2, t: 3, o: 5 }, "2.35"], [{ h: 0, t: 4, o: 0 }, "0.4"], [{ h: 1, t: 0, o: 7 }, "1.07"]], k = Math.floor(t / 2.4) % 3;
    return { spec: B10(L[k][0], { dec: true, cols: ["h", "t", "o"] }), cap: `<b>${L[k][1]}</b> is a decimal: whole ones, then pieces of a one after the point.` }; },
  "decimal point": (t) => { const k = Math.floor(t / 2.2) % 3, d = "407"[k], nm = ["ones", "tenths", "hundredths"][k];
    return { spec: { pvc: { num: "4.07", focus: k + 1 } }, cap: `In 4.07 the point sits after the ones. The <b>${d}</b> is in the ${nm} column${k ? `: it comes ${k === 1 ? "first" : "second"} after the point` : ""}.` }; },
  tenth: (t) => { const f = Math.floor(t / 1.8) % 3, S = [[{ h: 1 }, {}, "1 one: a whole flat."], [{ h: 1 }, { cross: { h: 1 } }, "Split it into 10 equal parts …"], [{ t: 10 }, { add: { t: 10 } }, "… 10 tenths. Each rod is 0.1."]][f];
    return { spec: B10(S[0], { dec: true, cols: ["h", "t", "o"], ...S[1] }), cap: S[2] }; },
  hundredth: (t) => { const f = Math.floor(t / 1.8) % 3, S = [[{ t: 1 }, {}, "1 tenth: a rod."], [{ t: 1 }, { cross: { t: 1 } }, "Split it into 10 equal parts …"], [{ o: 10 }, { add: { o: 10 } }, "… 10 hundredths. Each cube is 0.01."]][f];
    return { spec: B10(S[0], { dec: true, cols: ["h", "t", "o"], ...S[1] }), cap: S[2] }; },
  thousandth: (t) => { const L = [["2.405", 4, "0.005"], ["0.008", 4, "0.008"], ["3.142", 4, "0.002"]], k = Math.floor(t / 2.4) % 3;
    return { spec: { pvc: { num: L[k][0], focus: L[k][1] } }, cap: `The third column after the point is thousandths: in ${L[k][0]} the last digit is worth <b>${L[k][2]}</b>.` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // tenths pile up; at 10 they become a one
  tenths: (t) => { const s = t % 14, n = Math.min(10, Math.floor(s) + 1), done = s >= 11.5;
    return { spec: B10(done ? { h: 1 } : { t: n }, { dec: true, cols: ["h", "t", "o"], add: done ? { h: 1 } : n === 10 ? { t: 10 } : undefined }), step: done ? "1 one" : `${n} tenth${n > 1 ? "s" : ""}`, cap: done ? "<b>10 tenths = 1 one.</b> After the point, each column is still worth 10 times the one to its right." : n === 10 ? "Ten tenths … exchange them!" : "Adding tenths …" }; },
  // 4.75 + 2.6, one column at a time
  align: (t) => { const f = Math.floor((t % 10) / 2.5), S = ["Line up the points: 2.6 = 2.60", "Hundredths: 5 + 0 = 5", "Tenths: 7 + 6 = 13: write 3, carry 1", "Ones: 4 + 2 + 1 = 7"];
    return { spec: COLM("4.75", "2.6", "+", { done: f }), step: S[f], cap: f < 3 ? "Points lined up, so tenths are under tenths." : "<b>4.75 + 2.6 = 7.35.</b> The point in the answer goes straight below." }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDY3(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const F = (h, dp = 2) => FMTY3(h / 10 ** dp);                     // h in hundredths (or thousandths when dp = 3) → "2.35"
    const decS = (ni, nd, z = 0.1) => { let s = String(int(1, 9)); for (let i = 1; i < ni; i++) s += R() < z ? "0" : int(1, 9); s += "."; for (let i = 0; i < nd; i++) s += i === nd - 1 ? int(1, 9) : R() < z ? "0" : int(1, 9); return s; };
    const valQ = (S, places) => { const P = DIGY3(S).filter(([d, p]) => d && places.includes(p) && S.split(String(d)).length === 2); if (!P.length) return null; const [d, p] = pick(P);
      return { q: `What is the value of the ${d} in ${S}?`, a: `${FMTY3(VY3(d, p))}: ${d} ${PNY3[p].replace(/s$/, d === 1 ? "" : "s")}`, parts: [NY3(VY3(d, p), "Value")] }; };
    const addQ = (a, b, dpA, dpB, need) => { if ((dpA && a % 10 === 0) || (dpB && b % 10 === 0)) return null; const dp = Math.max(dpA, dpB), A = a * 10 ** (dp - dpA), B = b * 10 ** (dp - dpB), ex = EXY3(F(a, dpA), F(b, dpB), "+"); if (need != null && (need ? ex < need : ex > 0)) return null; return { q: `Work out ${F(a, dpA)} + ${F(b, dpB)}.`, a: F(A + B, dp), parts: [NY3((A + B) / 10 ** dp)] }; };
    const subQ = (a, b, dpA, dpB, need) => { if ((dpA && a % 10 === 0) || (dpB && b % 10 === 0)) return null; const dp = Math.max(dpA, dpB), A = a * 10 ** (dp - dpA), B = b * 10 ** (dp - dpB); if (B >= A) return null; const ex = EXY3(F(a, dpA), F(b, dpB), "−"); if (need != null && (need ? ex < need : ex > 0)) return null; return { q: `Work out ${F(a, dpA)} − ${F(b, dpB)}.`, a: F(A - B, dp), parts: [NY3((A - B) / 10 ** dp)] }; };
    const G = {
      // part 1: decimal place value and exchanging
      "0-green-0": () => valQ(decS(1, 2), [-1, -2]),
      "0-green-1": () => { const n = { h: int(1, 9), t: int(0, 9), o: int(1, 9) }, v = B10DV(n); return { q: "Write the number shown in the place value grid.", a: `${FMTY3(v)}: ${GRIDY3(n)}`, parts: [NY3(v, "Number")], graph: B10(n, { dec: true, cols: ["h", "t", "o"], digits: false }) }; },
      "0-green-2": () => { const C = ["ones", "tenths", "hundredths", "thousandths"], [a, b] = pick([[1, 0], [2, 1], [3, 2], [2, 0], [3, 1], [3, 0]]), cnt = 10 ** (a - b); return { q: `How many ${C[a]} make one ${C[b].replace(/s$/, "")}?`, a: `${FMTY3(cnt)}${a - b > 1 ? `: ${Array(a - b).fill("× 10").join(" ")}` : ""}`, parts: [NY3(cnt, "How many")] }; },
      "0-green-3": () => valQ(decS(2, 3), [-1, -2, -3]),
      "0-green-4": () => { const k = int(0, 2), a = int(1, 9), b = int(1, 9);
        const [q, v] = [[`${a} ones and ${b} hundredths`, `${a}.0${b}`], [`${a} tens and ${b} tenths`, `${a}0.${b}`], [`${a} ones and ${b} thousandths`, `${a}.00${b}`]][k];
        return { q: `Write ${q} as a decimal.`, a: `${v}: a 0 holds each empty column`, parts: [NY3(+v, "Decimal")] }; },
      "0-yellow-0": () => valQ(decS(2, 3), [-3, -2]),
      "0-yellow-1": () => { const d = [int(1, 9), int(1, 9), int(1, 9), int(1, 9), int(1, 9)], gap = int(2, 3); d[gap] = 0; const P = [d[0] * 10, d[1], VY3(d[2], -1), VY3(d[3], -2), VY3(d[4], -3)], S = `${d[0]}${d[1]}.${d[2]}${d[3]}${d[4]}`;
        return { q: `Write ${P.filter((x) => x).map(FMTY3).join(" + ")} as a decimal.`, a: `${S}: a 0 holds the ${PNY3[1 - gap]}`, parts: [NY3(+S, "Decimal")] }; },
      "0-yellow-2": () => { const S = `${int(1, 9)}.${[int(0, 9), int(0, 9), int(1, 9)].join("")}`; if (!S.slice(2).includes("0")) return null; const D = DIGY3(S);
        return { q: `Partition ${S} into ones, tenths, hundredths and thousandths.`, a: D.map(([d, p]) => FMTY3(VY3(d, p))).join(" + "), parts: D.map(([d, p]) => NY3(VY3(d, p), PNY3[p][0].toUpperCase() + PNY3[p].slice(1))) }; },
      "0-yellow-3": () => { const S = decS(2, 3, 0.05), [d, p] = pick(DIGY3(S).filter(([, p]) => p < 0 || p === 1)); return { q: `Which digit is in the ${PNY3[p]} column of ${S}?`, a: String(d), parts: [NY3(d, "Digit")] }; },
      "0-yellow-4": () => { const d = int(1, 9), p1 = int(-1, 0), p2 = int(-3, p1 - 1), mk = (p) => { const s = [int(1, 9), int(0, 9), int(0, 9), int(1, 9)].map((x) => (x === d ? (d % 9) + 1 : x)); s[-p] = d; if (!s[0] || !s[3]) return null; return `${s[0]}.${s[1]}${s[2]}${s[3]}`; };
        const A = mk(p1), B = mk(p2); if (!A || !B || A.split(String(d)).length !== 2 || B.split(String(d)).length !== 2) return null; const ratio = 10 ** (p1 - p2);
        return { q: `How many times greater is the value of the ${d} in ${A} than the ${d} in ${B}?`, a: `${FMTY3(ratio)}: ${FMTY3(VY3(d, p1))} and ${FMTY3(VY3(d, p2))}`, parts: [NY3(ratio, "Times greater")] }; },
      "0-red-0": () => { const D = [0, ...[1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => R() - 0.5).slice(0, 3)], s = D.slice().sort((a, b) => b - a), big = `${s[0]}${s[1]}.${s[2]}${s[3]}`;
        return { q: `Use the digits ${D.slice().sort(() => R() - 0.5).join(", ").replace(/, (\d)$/, " and $1")} once each to make the largest number with two decimal places.`, a: big, parts: [NY3(+big, "Largest")] }; },
      "0-red-1": () => { const a = int(1, 8), b = int(1, 9), c = int(a + 1, 9), nm = pick(["Mia", "Sam", "Kai", "Ana"]); return { q: `${nm} says 0.${a}${b} is bigger than 0.${c} because ${a}${b} is bigger than ${c}. Is ${nm} right? How many hundredths is 0.${c}?`, a: `No: 0.${c} is ${c * 10} hundredths, and ${c * 10} is bigger than ${a}${b}`, parts: [{ t: "yn", v: false, label: "Right?" }, NY3(c * 10, "Hundredths")] }; },
      "0-red-2": () => { const n = { h: int(1, 8), t: int(10, 19), o: R() < 0.6 ? int(10, 19) : int(1, 9) }, v = B10DV(n); return { q: `A number has ${n.h} ones, ${n.t} tenths and ${n.o} hundredths. What is the number?`, a: `${FMTY3(v)}: ${n.h} + ${FMTY3(n.t / 10)} + ${FMTY3(n.o / 100)}`, parts: [NY3(v, "Number")] }; },
      "0-red-3": () => { const S = decS(1, 3), P = DIGY3(S).filter(([d, p]) => d && p < 0 && S.split(String(d)).length === 2); if (!P.length) return null; const [d, p] = pick(P);
        return { q: `What is 10 times the value of the ${d} in ${S}?`, a: `${FMTY3(VY3(d, p + 1))}: the ${d} is worth ${FMTY3(VY3(d, p))}`, parts: [NY3(VY3(d, p + 1), "10 times")] }; },
      "0-red-4": () => { const k = int(0, 2), a = int(1, 9), b = int(1, 9), c = int(1, 9); const [S, u, v] = [[`${a}.${b}`, "hundredths", a * 100 + b * 10], [`${a}.${b}${c}`, "hundredths", a * 100 + b * 10 + c], [`${a}${c}.${b}`, "tenths", a * 100 + c * 10 + b]][k];
        return { q: `How many ${u} are there altogether in ${S}?`, a: `${FMTY3(v)}`, parts: [NY3(v, u[0].toUpperCase() + u.slice(1))] }; },
      // part 2: adding and subtracting decimals
      "1-green-0": () => addQ(int(11, 79), int(11, 79), 1, 1, 0),
      "1-green-1": () => { const [u, v, U] = pick([["tenths", "ones", "Ones"], ["hundredths", "tenths", "Tenths"]]), x = int(2, 9), y = int(10 - x, 9), s = x + y; if (s < 11) return null;
        return { q: `${x} ${u} + ${y} ${u} = ${s} ${u}. Exchange 10 ${u}: how many ${v} and ${u} is that?`, a: `1 ${v.replace(/s$/, "")} and ${s - 10} ${u}`, parts: [NY3(1, U), NY3(s - 10, u[0].toUpperCase() + u.slice(1))] }; },
      "1-green-2": () => { const a = int(11, 79), b = int(11, 79), s = (a % 10) + (b % 10); if (s < 11 || Math.floor(a / 10) + Math.floor(b / 10) + 1 > 9) return null; const r = addQ(a, b, 1, 1); return r && { ...r, q: `${r.q} The tenths make ${s}: write ${s - 10} and carry 1.` }; },
      "1-green-3": () => { const r = addQ(int(111, 599), int(111, 399), 2, 2, 1); return r && EXY3(r.q.match(/out (\S+) \+/)[1], r.q.match(/\+ (\S+)\./)[1], "+") === 1 ? r : null; },
      "1-green-4": () => subQ(int(41, 99), int(11, 39), 1, 1, 0),
      "1-yellow-0": () => addQ(int(311, 899), int(11, 79), 2, 1, 2),
      "1-yellow-1": () => addQ(int(101, 299), int(101, 899), 1, 2, 1),
      "1-yellow-2": () => subQ(int(401, 999), int(101, 499), 2, 2, 2),
      "1-yellow-3": () => subQ(int(41, 99), int(101, 599), 1, 2, 2),
      "1-yellow-4": () => subQ(int(3, 9), int(101, 799), 0, 2, 2),
      "1-red-0": () => { const a = int(101, 699), b = int(101, 399), s = a + b, A = F(a), d = A[2]; if (A.length !== 4 || s >= 1000) return null; const sol = [...Array(10).keys()].filter((x) => +A[0] * 100 + x * 10 + +A[3] + b === s); if (sol.length !== 1 || EXY3(A, F(b), "+") < 1) return null;
        return { q: `Find the missing digit: ${A[0]}.□${A[3]} + ${F(b)} = ${F(s)}.`, a: `${d}: ${A} + ${F(b)} = ${F(s)}`, parts: [NY3(+d, "Digit")] }; },
      "1-red-1": () => { const a = int(101, 299), b = int(101, 599), w = a + b, nm = pick(["Ali", "Sam", "Kai", "Ben"]), A = F(a, 1), B = F(b); if (A.length !== 4 || B.length !== 4 || w >= 1000) return null;
        return { q: `${nm} works out ${A} + ${B} and gets ${F(w)}. What should the answer be?`, a: `${F(a * 10 + b)}: ${nm} lined up the right-hand digits`, parts: [NY3((a * 10 + b) / 100)] }; },
      "1-red-2": () => { const k = int(0, 2), b = int(51, 299), [T, u, txt] = [[pick([3, 4, 5]), "m", (T, x) => `A ribbon is ${T} m long. ${pick(["Ana", "Leo", "Mia"])} cuts off ${x} m. How much is left?`], [pick([2, 3]), "litres", (T, x) => `A jug holds ${T} litres of juice. ${pick(["Sam", "Ava", "Kai"])} pours out ${x} litres. How much juice is left?`], [pick([5, 10]), "£", (T, x) => `${pick(["Ben", "Zara", "Ali"])} pays for a £${x} snack with a £${T} note. How much change should there be?`]][k];
        if (b >= T * 100) return null; const x = F(b), left = T * 100 - b; return { q: txt(T, u === "£" ? (b / 100).toFixed(2) : x), a: u === "£" ? `£${(left / 100).toFixed(2)}` : `${F(left)} ${u}`, parts: [NY3(left / 100, u === "£" ? "£" : u)] }; },
      "1-red-3": () => { const T = pick([10, 10, 1, 5]), b = T === 1 ? int(11, 89) : int(101, T * 100 - 101); if (b % 10 === 0) return null; return { q: `What must be added to ${F(b)} to make ${T}?`, a: F(T * 100 - b), parts: [NY3((T * 100 - b) / 100)] }; },
      "1-red-4": () => { const a = int(11, 49), b = int(101, 499), c = int(1, 9), s = a * 10 + b + c * 10; return { q: `Work out ${F(a, 1)} + ${F(b)} + ${F(c, 1)}.`, a: F(s), parts: [NY3(s / 100)] }; },
    };
    let out = null; for (let k = 0; k < 300 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "After the point: tenths, then hundredths.", look: [/value/] }, "0-green-1": { how: 1, t: "Count each column. The point goes after the ones.", look: [/grid/] },
    "0-green-2": { how: 2, t: "Each column is 10 times the one to its right, after the point too.", look: [/make one/] }, "0-green-3": { how: 0, t: "After the point: tenths, hundredths, thousandths.", look: [/value/] },
    "0-green-4": { how: 1, t: "One digit per column. An empty column gets a 0.", look: [/as a decimal/] },
    "0-yellow-0": { how: 0, t: "Count the columns after the point: tenths, hundredths, thousandths.", look: [/value/] }, "0-yellow-1": { how: 1, t: "Which column has nothing? Put a 0 there.", look: [/as a decimal/] },
    "0-yellow-2": { how: 0, t: "Write each digit's value. A 0 digit is worth 0.", look: [/Partition/] }, "0-yellow-3": { how: 0, t: "Name the columns: tens, ones, then tenths, hundredths, thousandths.", look: [/column/] },
    "0-yellow-4": { how: 0, t: "Write both values. Each column between is another × 10.", look: [/times greater/] },
    "0-red-0": { how: 1, t: "Two digits before the point, two after. Biggest digits first.", look: [/largest/] }, "0-red-1": { how: 2, t: "Write both numbers in hundredths, then compare.", look: [/says/] },
    "0-red-2": { how: 2, t: "Work out what each column is worth, then add.", look: [/tenths/] }, "0-red-3": { how: 0, t: "Find the digit's value first, then times it by 10.", look: [/10 times/] },
    "0-red-4": { how: 2, t: "1 one is 100 hundredths, and 1 tenth is 10 hundredths.", look: [/altogether/] },
    "1-green-0": { how: 0, t: "Line up the points, then add each column.", look: [/Work out/] }, "1-green-1": { how: 0, t: "10 of a column make 1 of the column to its left.", look: [/Exchange/] },
    "1-green-2": { how: 0, t: "Write the 5 in the tenths and carry the 1 into the ones.", look: [/Work out/] }, "1-green-3": { how: 0, t: "Line up the points. Carry when a column makes 10 or more.", look: [/Work out/] },
    "1-green-4": { how: 1, t: "Line up the points, then subtract each column.", look: [/Work out/] },
    "1-yellow-0": { how: 0, t: "Fill the gap with a 0 so both numbers have two decimal places.", look: [/Work out/] }, "1-yellow-1": { how: 0, t: "Line up the points, not the right-hand digits.", look: [/Work out/] },
    "1-yellow-2": { how: 1, t: "Exchange 1 from the left when the top digit is too small.", look: [/Work out/] }, "1-yellow-3": { how: 1, t: "Fill the gap with a 0 first, then exchange.", look: [/Work out/] },
    "1-yellow-4": { how: 2, t: "Write the whole number with a point and two zeros.", look: [/Work out/] },
    "1-red-0": { how: 0, t: "Work from the right: which digit makes the tenths column work, with the carry?", look: [/missing/] }, "1-red-1": { how: 0, t: "Line up the decimal points and add properly.", look: [/gets/] },
    "1-red-2": { how: 2, t: "Take away from the whole number: write it with zeros after the point.", look: [/left|change/] }, "1-red-3": { how: 2, t: "Subtract from the target: write it with zeros after the point.", look: [/added/] },
    "1-red-4": { how: 0, t: "Line up all three points and fill the gaps with zeros.", look: [/Work out/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Decimal place value and columns", intro: "A new question every time. Pick your level.", visLabel: "Show a diagram",
  note: "Easy: the value of a digit in a decimal. Medium: a grid with more than 9 in a column. Hard: adding or subtracting decimals with different numbers of decimal places.",
  make(level) {
    const R = SEEDY3(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { for (let k = 0; k < 50; k++) { const S = `${int(1, 99)}.${int(1, 9)}${int(0, 9)}${int(1, 9)}`, P = DIGY3(S).filter(([d, p]) => d && p < 0 && S.split(String(d)).length === 2); if (!P.length) continue; const [d, p] = P[int(0, P.length - 1)];
      return { q: `What is the value of the ${d} in ${S}?`, ans: VY3(d, p), work: `The ${d} is in the ${PNY3[p]} column: ${d} ${PNY3[p]} = ${FMTY3(VY3(d, p))}.`, spec: { pvc: { num: S } } }; } }
    if (level === "medium") { const n = { h: int(1, 8), t: int(10, 19), o: int(4, 19) }, v = B10DV(n); return { q: `What number is ${n.h} ones, ${n.t} tenths and ${n.o} hundredths?`, ans: v, work: `${n.h} + ${FMTY3(n.t / 10)} + ${FMTY3(n.o / 100)} = ${FMTY3(v)}.`, spec: B10(n, { dec: true, cols: ["h", "t", "o"] }) }; }
    for (let k = 0; k < 50; k++) { const sub = R() < 0.6, a = sub ? int(3, 19) * 10 + int(0, 9) : int(101, 999), b = int(101, 899), A = (a / 10).toString(), B = (b / 100).toFixed(2);
      if (sub && b >= a * 10) continue; const ans = sub ? (a * 10 - b) / 100 : (a * 10 + b) / 100, op = sub ? "−" : "+";
      return { q: `Work out ${A} ${op} ${B}.`, ans, work: `Line up the points: ${(a / 10).toFixed(2)} ${op} ${B} = ${FMTY3(ans)}.`, spec: COLM(A, B, op, { done: 0 }) }; }
  },
});

const GRAPHQ = { "0-green": 1, "1-green": 2 };
const PRACTICE_VIS = { title: "practice grids", sub: "Bronze 4 uses Grid 1 and Silver 3 uses Grid 2.", items: [{ label: "Grid 1", spec: { b10: { ...L.tiered.bronze[3][3].graph.b10, top: 26 } } }, { label: "Grid 2", spec: { b10: { ...L.tiered.silver[2][3].graph.b10, top: 26 } } }] }; // room above the grid for its label

// ---------- Build it up (Part 1): the column → what one is worth → the digit's value ----------
const BUILDUP = (() => {
  const mix = (big) => { const R = SEEDY3(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)); for (;;) { const S = `${int(1, big ? 99 : 9)}.${int(0, 9)}${int(0, 9)}${big ? int(1, 9) : ""}`, P = DIGY3(S).filter(([d, p]) => d && p < 0 && S.split(String(d)).length === 2); if (P.length) { const [d, p] = P[int(0, P.length - 1)]; return { S, d, p }; } } };
  const s1 = (M) => ({ kind: "pick", label: "Which column is it in?", options: DIGY3(M.S).map(([, p]) => ({ t: PNY3[p], v: String(p) })), ans: String(M.p), why: () => "After the point: tenths, hundredths, thousandths …", hint: "count from the decimal point" });
  const s2 = (M) => ({ kind: "num", ans: VY3(1, M.p), label: `What is 1 in the ${PNY3[M.p]} column worth?`, why: () => `each column is worth 10 times less than the one to its left`, hint: "0.1, 0.01, 0.001 …" });
  const s3 = (M) => ({ kind: "num", ans: VY3(M.d, M.p), label: `Value of the ${M.d}`, why: () => `${M.d} ${PNY3[M.p]} = ${FMTY3(VY3(M.d, M.p))}`, hint: "the digit times what 1 in its column is worth" });
  const card = (title, sub, steps, big) => ({ title, sub, make() { const M = mix(big); return { q: `What is the value of the ${M.d} in ${M.S}?`, spec: { pvc: { num: M.S } }, steps: steps(M) }; } });
  return { 0: { title: "the value of a digit in a decimal", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.",
    cards: [card("The column", "New: find the digit's column.", (M) => [s1(M)]), card("One of that column", "New: what 1 in that column is worth.", (M) => [s1(M), s2(M)]), card("The value", "New: the digit in that column.", (M) => [s1(M), s2(M), s3(M)]), card("Thousandths", "Now with three decimal places.", (M) => [s1(M), s2(M), s3(M)], true)] } };
})();

const DRAWQ = false; // no Draw graphs tab in this unit
