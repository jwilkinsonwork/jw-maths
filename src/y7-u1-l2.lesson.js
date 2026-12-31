// Y7-U1-L2 Addition and subtraction: lesson-specific interactive code (column addition and subtraction with exchanges)
const SEEDY2 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const FMTY2 = (v) => Number(v).toLocaleString("en-GB");
const NY2 = (v, label = "Answer") => ({ t: "num", v, label });
const CARRY2 = (a, b) => { let c = 0, n = 0; while (a || b || c) { const s = (a % 10) + (b % 10) + c; c = s >= 10 ? 1 : 0; n += c; a = Math.floor(a / 10); b = Math.floor(b / 10); } return n; };
const EXCH2 = (a, b) => { const d = String(a).split("").reverse().map(Number), e = String(b).split("").reverse().map(Number); let n = 0; for (let i = 0; i < d.length; i++) { if (d[i] < (e[i] || 0)) { let j = i + 1; while (d[j] === 0) { d[j] = 9; n++; j++; } d[j]--; n++; d[i] += 10; } } return n; };
const BIGMIN2 = (a, b) => { let s = 0, p = 1; while (a || b) { s += Math.abs((a % 10) - (b % 10)) * p; a = Math.floor(a / 10); b = Math.floor(b / 10); p *= 10; } return s; };

// ---------- explorer: the column method board ----------
function mountExplorer(host) {
  return mountColm(host, { steps: [
    { a: "243", b: "135", op: "+", t: "No exchanges", how: "Type each answer digit, starting with the ones column. Press Check (or Enter) after each one." },
    { a: "268", b: "157", op: "+", t: "Exchange when you add", how: "8 + 7 = 15: more than 9. Press Exchange to swap 10 ones for 1 ten, then type the ones digit. Watch the blocks." },
    { a: "452", b: "128", op: "−", t: "Exchange when you subtract", how: "2 − 8: not enough ones. Press Exchange to get 10 more ones from the tens." },
    { a: "503", b: "278", op: "−", t: "Exchange across a zero", how: "There are no tens to exchange. Press Exchange: a hundred becomes 10 tens, then a ten becomes 10 ones." },
  ] });
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "column method": (t) => { const d = Math.floor(t / 1.5) % 5; return { spec: COLM(346, 128, "+", { done: Math.min(d, 3) }), cap: d === 0 ? "Line up the columns: ones under ones." : d < 4 ? `Work from the right: column ${d} done.` : "346 + 128 = <b>474</b>." }; },
  exchange: (t) => { const f = Math.floor(t / 1.8) % 3, S = [[{ t: 0, o: 15 }, {}, "8 ones + 7 ones = 15 ones."], [{ t: 0, o: 15 }, { cross: { o: 10 } }, "Exchange 10 of them …"], [{ t: 1, o: 5 }, { add: { t: 1 } }, "… for 1 ten: 1 ten and 5 ones."]][f];
    return { spec: B10(S[0], { cols: ["h", "t", "o"], ...S[1] }), cap: S[2] }; },
  carry: (t) => { const d = Math.floor(t / 1.8) % 3; return { spec: COLM(57, 28, "+", { done: d }), cap: d === 0 ? "57 + 28: start with the ones." : d === 1 ? "7 + 8 = 15: write 5 and <b>carry 1</b> into the tens." : "5 + 2 + 1 = 8: the answer is <b>85</b>." }; },
  difference: (t) => { const d = Math.floor(t / 1.6) % 5; return { spec: COLM(4103, 2976, "−", { done: Math.min(d, 4) }), cap: d < 4 ? "The difference between 4,103 and 2,976: bigger minus smaller." : "The difference is <b>1,127</b>." }; },
  inverse: (t) => { const f = Math.floor(t / 2.4) % 2; return { spec: f ? COLM(357, 268, "+") : COLM(625, 268, "−"), cap: f ? "Check by adding: 357 + 268 = <b>625</b>, where we started." : "625 − 268 = <b>357</b>." }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  carry: (t) => { const d = Math.floor((t % 10) / 2.2); return { spec: COLM(268, 157, "+", { done: Math.min(d, 3) }), step: ["268 + 157", "8 + 7 = 15", "6 + 5 + 1 = 12", "2 + 1 + 1 = 4", "425"][Math.min(d, 4)], cap: d === 0 ? "Line up the columns." : d < 3 ? "10 or more: write the ones digit and carry 1." : "268 + 157 = <b>425</b>." }; },
  borrow: (t) => { const d = Math.floor((t % 10) / 2.2); return { spec: COLM(503, 278, "−", { done: Math.min(d, 3) }), step: ["503 − 278", "No tens: exchange a hundred", "9 − 7 = 2", "4 − 2 = 2", "225"][Math.min(d, 4)], cap: d === 0 ? "3 − 8: not enough ones, and no tens to exchange." : d < 3 ? "A hundred becomes 10 tens; a ten becomes 10 ones: 13 − 8 = 5." : "503 − 278 = <b>225</b>." }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDY2(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const add = (lo1, hi1, lo2, hi2, cmin, cmax) => { const a = int(lo1, hi1), b = int(lo2, hi2), c = CARRY2(a, b); return c >= cmin && c <= cmax ? [a, b] : null; };
    const sub = (lo1, hi1, lo2, hi2, emin, emax) => { const a = int(lo1, hi1), b = int(lo2, Math.min(hi2, a - 1)); if (b < lo2) return null; const e = EXCH2(a, b); return e >= emin && e <= emax ? [a, b] : null; };
    const AQ = (p, extra = "") => p && { q: `Work out ${FMTY2(p[0])} + ${FMTY2(p[1])}.${extra}`, a: FMTY2(p[0] + p[1]), parts: [NY2(p[0] + p[1])] };
    const SQ = (p, extra = "") => p && { q: `Work out ${FMTY2(p[0])} − ${FMTY2(p[1])}.${extra}`, a: FMTY2(p[0] - p[1]), parts: [NY2(p[0] - p[1])] };
    const G = {
      // part 1: column addition
      "0-green-0": () => AQ(add(11, 88, 11, 88, 0, 0)),
      "0-green-1": () => { const big = R() < 0.5, x = int(3, 9), y = int(Math.max(1, 10 - x), 9), s = x + y, [u, v] = big ? ["tens", "hundreds"] : ["ones", "tens"]; return { q: `${x} ${u} + ${y} ${u} = ${s} ${u}. Exchange 10 ${u}: how many ${v} and ${u} is that?`, a: `1 ${v.replace(/s$/, "")} and ${s - 10} ${u}`, parts: [NY2(1, v[0].toUpperCase() + v.slice(1)), NY2(s - 10, u[0].toUpperCase() + u.slice(1))] }; },
      "0-green-2": () => { const p = add(12, 79, 12, 79, 1, 1); if (!p || (p[0] % 10) + (p[1] % 10) < 10) return null; const s = (p[0] % 10) + (p[1] % 10); return { ...AQ(p, ` The ones make ${s}: write ${s - 10} and carry 1.`), graph: COLM(p[0], p[1], "+", { done: 1 }) }; },
      "0-green-3": () => AQ(add(101, 699, 101, 299, 1, 1)),
      "0-green-4": () => AQ(add(101, 699, 101, 299, 2, 2)),
      "0-yellow-0": () => AQ(add(1001, 6999, 1001, 2999, 1, 1)),
      "0-yellow-1": () => AQ(add(1001, 6999, 1001, 2999, 2, 3)),
      "0-yellow-2": () => { const p = add(1001, 8999, 101, 999, 1, 3); return p && AQ(R() < 0.3 ? [p[1], p[0]] : p); },
      "0-yellow-3": () => { const a = pick([999, 989, 998, 899, 995]), b = int(102, 899); return CARRY2(a, b) >= 2 ? AQ([a, b]) : null; },
      "0-yellow-4": () => { const a = int(1001, 4999), b = int(101, 999), c = int(11, 99), s = a + b + c; return { q: `Work out ${FMTY2(a)} + ${b} + ${c}.`, a: FMTY2(s), parts: [NY2(s)] }; },
      "0-red-0": () => { const p = add(201, 699, 101, 299, 1, 2); if (!p) return null; const S = String(p[0]), s = p[0] + p[1]; return { q: `Find the missing digit: ${S[0]}□${S[2]} + ${p[1]} = ${FMTY2(s)}.`, a: `${S[1]}: ${p[0]} + ${p[1]} = ${FMTY2(s)}`, parts: [NY2(+S[1], "Digit")] }; },
      "0-red-1": () => { const a = int(1001, 8999), b = int(11, 99), w = a + b * 100, nm = pick(["Ali", "Sam", "Kai", "Ben"]); return { q: `${nm} works out ${FMTY2(a)} + ${b} and gets ${FMTY2(w)}. What should the answer be?`, a: `${FMTY2(a + b)}: ${nm} lined ${b} up on the left`, parts: [NY2(a + b)] }; },
      "0-red-2": () => { const D = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => R() - 0.5).slice(0, 6), tot = new Map();
        const go = (u, rest) => { if (!rest.length) { const x = +u.slice(0, 3).join(""), y = +u.slice(3).join(""); if (x < y && !tot.has(x + y)) tot.set(x + y, [x, y]); return; } rest.forEach((d, i) => go([...u, d], rest.filter((_, j) => j !== i))); };
        go([], D); const T = [...tot.keys()].sort((x, y) => Math.abs(x - 1000) - Math.abs(y - 1000)); if (Math.abs(T[0] - 1000) === Math.abs(T[1] - 1000)) return null; // one closest total only
        const [x, y] = tot.get(T[0]);
        return { q: `Use the digits ${D.slice().sort((x, y) => x - y).join(", ").replace(/, (\d)$/, " and $1")} once each to make two 3-digit numbers with a total as close to 1,000 as possible. What is the total?`, a: `${FMTY2(T[0])}: e.g. ${x} + ${y}`, parts: [NY2(T[0], "Total")] }; },
      "0-red-3": () => { const p = add(1001, 8999, 1001, 8999, 2, 4); return p && { q: `How many carries are there in ${FMTY2(p[0])} + ${FMTY2(p[1])}?`, a: `${CARRY2(p[0], p[1])}: the answer is ${FMTY2(p[0] + p[1])}`, parts: [NY2(CARRY2(p[0], p[1]), "Carries")] }; },
      "0-red-4": () => { const x = int(101, 899), b = int(101, 499), s = x + b; if (EXCH2(s, b) < 1) return null; return { q: `A number add ${b} is ${FMTY2(s)}. What is the number?`, a: `${x}: ${FMTY2(s)} − ${b}`, parts: [NY2(x, "Number")] }; },
      // part 2: column subtraction
      "1-green-0": () => SQ(sub(301, 999, 101, 899, 0, 0)),
      "1-green-1": () => { const big = R() < 0.4, x = int(1, 7), y = int(x + 1, 9), [u, v] = big ? ["tens", "hundred"] : ["ones", "ten"]; return { q: `You need to take away ${y} ${u} but have only ${x}. Exchange 1 ${v}: how many ${u} do you have now?`, a: String(x + 10), parts: [NY2(x + 10, u[0].toUpperCase() + u.slice(1))] }; },
      "1-green-2": () => { const p = sub(31, 99, 12, 89, 1, 1); if (!p || p[0] % 10 >= p[1] % 10) return null; return { ...SQ(p, ` Exchange 1 ten so there are ${(p[0] % 10) + 10} ones.`), graph: COLM(p[0], p[1], "−", { done: 0, mk: 1 }) }; },
      "1-green-3": () => SQ(sub(301, 999, 101, 899, 1, 1)),
      "1-green-4": () => SQ(sub(301, 999, 101, 899, 2, 2)),
      "1-yellow-0": () => SQ(sub(3001, 9999, 1001, 8999, 2, 3)),
      "1-yellow-1": () => { const a = int(2, 9) * 1000 + pick([0, 0, int(1, 9)]) * 100 + int(0, 9), b = int(1001, a - 1); if (String(a)[2] !== "0" || b < 1000) return null; return EXCH2(a, b) >= 3 ? SQ([a, b]) : null; },
      "1-yellow-2": () => { const a = int(2, 9) * 1000, b = int(1001, a - 1); return b % 10 ? SQ([a, b]) : null; },
      "1-yellow-3": () => SQ(sub(1001, 9999, 101, 999, 2, 3)),
      "1-yellow-4": () => { const p = sub(3001, 9999, 1001, 8999, 2, 3); return p && { q: `Work out ${FMTY2(p[0])} − ${FMTY2(p[1])}, then check by adding.`, a: `${FMTY2(p[0] - p[1])}: ${FMTY2(p[0] - p[1])} + ${FMTY2(p[1])} = ${FMTY2(p[0])}`, parts: [NY2(p[0] - p[1])] }; },
      "1-red-0": () => { const r = int(101, 599), b = int(101, 399), a = r + b; if (a > 999 || EXCH2(a, b) < 1) return null; const S = String(a); return { q: `Find the missing digit: ${S[0]}□${S[2]} − ${b} = ${r}.`, a: `${S[1]}: ${a} − ${b} = ${r}`, parts: [NY2(+S[1], "Digit")] }; },
      "1-red-1": () => { const p = sub(501, 999, 101, 499, 2, 2); if (!p) return null; const w = BIGMIN2(p[0], p[1]), nm = pick(["Zara", "Ava", "Mia", "Leo"]); if (w === p[0] - p[1]) return null; return { q: `${nm} works out ${p[0]} − ${p[1]} and gets ${w}. What should the answer be?`, a: `${p[0] - p[1]}: ${nm} did bigger minus smaller in each column`, parts: [NY2(p[0] - p[1])] }; },
      "1-red-2": () => { const T = pick([2000, 3000, 5000, 6000, 8000, 10000]), h = int(1001, T - 101), [who, what] = pick([["A school", "raise"], ["A club", "raise"], ["A charity", "collect"]]); return h % 10 ? { q: `${who} wants to ${what} £${FMTY2(T)}. It has £${FMTY2(h)} so far. How much more does it need?`, a: `£${FMTY2(T - h)}`, parts: [NY2(T - h, "£")] } : null; },
      "1-red-3": () => { const p = sub(2001, 9999, 1001, 8999, 2, 4); return p && { q: `How much more is ${FMTY2(p[0])} than ${FMTY2(p[1])}?`, a: FMTY2(p[0] - p[1]), parts: [NY2(p[0] - p[1])] }; },
      "1-red-4": () => { const a = int(11, 89), b = int(11, 89); if ((a % 10) + (b % 10) < 10) return null; const s = a + b; return { q: `Work out ${a / 10} + ${b / 10}. Think of it as ${a} tenths + ${b} tenths.`, a: `${s / 10}: ${s} tenths`, parts: [NY2(s / 10)] }; },
    };
    let out = null; for (let k = 0; k < 400 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Line up the columns and add from the right.", look: [/Work out/] }, "0-green-1": { how: 0, t: "10 of them make 1 of the next column. What's left?", look: [/Exchange/] },
    "0-green-2": { how: 0, t: "Add the tens, and don't forget the 1 you carried.", look: [/carry/] }, "0-green-3": { how: 0, t: "10 or more in a column: write the ones digit and carry 1.", look: [/Work out/] },
    "0-green-4": { how: 1, t: "There are two carries. Add each one into the next column.", look: [/Work out/] },
    "0-yellow-0": { how: 0, t: "Line up all four columns. Carry when a column makes 10 or more.", look: [/Work out/] }, "0-yellow-1": { how: 1, t: "Several carries: add each one in.", look: [/Work out/] },
    "0-yellow-2": { how: 2, t: "Line up the ones, not the first digits.", look: [/Work out/] }, "0-yellow-3": { how: 1, t: "Carries can make the answer one digit longer.", look: [/Work out/] },
    "0-yellow-4": { how: 2, t: "Line up the ones of all three numbers. A column can carry 2.", look: [/Work out/] },
    "0-red-0": { how: 0, t: "Start with the ones: is there a carry into the tens? Then work out the tens.", look: [/missing/] }, "0-red-1": { how: 2, t: "Line up the ones properly and add again.", look: [/works out/] },
    "0-red-2": { how: 1, t: "Put the biggest digits in the hundreds, the next in the tens.", look: [/largest/] }, "0-red-3": { how: 1, t: "Do the addition and count every column that makes 10 or more.", look: [/carries/] },
    "0-red-4": { how: 0, t: "Undo adding by subtracting.", look: [/add/] },
    "1-green-0": { how: 0, t: "Top minus bottom in each column.", look: [/Work out/] }, "1-green-1": { how: 0, t: "Exchanging gives 10 more.", look: [/Exchange/] },
    "1-green-2": { how: 0, t: "Now take away the ones, then the tens (one fewer ten now).", look: [/Exchange/] }, "1-green-3": { how: 0, t: "Top digit too small? Exchange 1 from the left.", look: [/Work out/] },
    "1-green-4": { how: 0, t: "Two exchanges. Remember the column you took from is 1 smaller.", look: [/Work out/] },
    "1-yellow-0": { how: 0, t: "Exchange whenever the top digit is too small.", look: [/Work out/] }, "1-yellow-1": { how: 1, t: "A zero can't give: go further left and exchange across it.", look: [/Work out/] },
    "1-yellow-2": { how: 1, t: "Exchange across all the zeros: they become 9s.", look: [/Work out/] }, "1-yellow-3": { how: 0, t: "Line up the ones first.", look: [/Work out/] },
    "1-yellow-4": { how: 2, t: "Answer + the number you took away should give the first number.", look: [/check/] },
    "1-red-0": { how: 2, t: "Add the answer and the number taken away to find the first number.", look: [/missing/] }, "1-red-1": { how: 0, t: "Do it properly: top minus bottom, exchanging when needed.", look: [/works out/] },
    "1-red-2": { how: 1, t: "How much more: subtract what it has from the target.", look: [/How much more/] }, "1-red-3": { how: 1, t: "How much more: bigger minus smaller.", look: [/How much more/] },
    "1-red-4": { how: 0, t: "Add the tenths like whole numbers, then put the point back.", look: [/tenths/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Column calculations", intro: "A new question every time. Pick your level.", visLabel: "Show the columns",
  note: "Easy: 3-digit addition with carries. Medium: 4-digit subtraction with exchanges. Hard: subtraction across zeros, or adding three numbers.",
  make(level) {
    const R = SEEDY2(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    for (let k = 0; k < 200; k++) {
      if (level === "easy") { const a = int(101, 799), b = int(101, 199); if (CARRY2(a, b) < 1) continue; return { q: `Work out ${a} + ${b}.`, ans: a + b, work: `Line up and add from the right, carrying when a column makes 10 or more: ${a + b}.`, spec: COLM(a, b, "+") }; }
      if (level === "medium") { const a = int(3001, 9999), b = int(1001, a - 1); if (EXCH2(a, b) < 2) continue; return { q: `Work out ${FMTY2(a)} − ${FMTY2(b)}.`, ans: a - b, work: `Exchange whenever the top digit is too small: ${FMTY2(a - b)}. Check: ${FMTY2(a - b)} + ${FMTY2(b)} = ${FMTY2(a)}.`, spec: COLM(a, b, "−") }; }
      if (R() < 0.6) { const a = int(2, 9) * 1000 + int(0, 1) * 100 + int(0, 9), b = int(1001, a - 1); if (String(a)[2] !== "0" || EXCH2(a, b) < 3) continue; return { q: `Work out ${FMTY2(a)} − ${FMTY2(b)}.`, ans: a - b, work: `Exchange across the zero${String(a)[1] === "0" ? "s" : ""}: ${FMTY2(a - b)}.`, spec: COLM(a, b, "−") }; }
      const a = int(1001, 4999), b = int(201, 999), c = int(11, 99); return { q: `Work out ${FMTY2(a)} + ${b} + ${c}.`, ans: a + b + c, work: `Line up the ones of all three numbers. Or add two first: ${b} + ${c} = ${b + c}, then ${FMTY2(a)} + ${b + c} = ${FMTY2(a + b + c)}.`, spec: COLM(a, b + c, "+") };
    }
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice set-ups", sub: "Bronze 4 uses Set-up 1 and Silver 3 uses Set-up 2.", items: [{ label: "Set-up 1", spec: L.tiered.bronze[3][3].graph }, { label: "Set-up 2", spec: L.tiered.silver[2][3].graph }] };

// ---------- Build it up (Part 1): the ones digit → the carry → the tens digit → the answer ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDY2(Math.floor(Math.random() * 1e9)); for (;;) { const a = 100 + Math.floor(R() * 800), b = 100 + Math.floor(R() * 99) * 1 + Math.floor(R() * 2) * 100, s0 = (a % 10) + (b % 10); if (a + b < 1000 && s0 >= 10 === R() < 0.75) return { a, b, c1: s0 >= 10 ? 1 : 0, s0 }; } };
  const s1 = (M) => ({ kind: "num", ans: M.s0 % 10, label: "Ones digit of the answer", why: () => `${M.a % 10} + ${M.b % 10} = ${M.s0}`, hint: "add the ones; write only the ones digit" });
  const s2 = (M) => ({ kind: "pick", label: "Carry 1 into the tens?", options: [{ t: "Yes", v: "1" }, { t: "No", v: "0" }], ans: String(M.c1), why: () => (M.c1 ? `${M.s0} is 10 or more` : `${M.s0} is less than 10`), hint: "did the ones make 10 or more?" });
  const s3 = (M) => { const t = Math.floor(M.a / 10) % 10 + Math.floor(M.b / 10) % 10 + M.c1; return { kind: "num", ans: t % 10, label: "Tens digit of the answer", why: () => `${Math.floor(M.a / 10) % 10} + ${Math.floor(M.b / 10) % 10}${M.c1 ? " + 1" : ""} = ${t}`, hint: "add the tens and any carry" }; };
  const s4 = (M) => ({ kind: "num", ans: M.a + M.b, label: "The answer", why: () => `${M.a} + ${M.b}`, hint: "finish the hundreds, with any carry" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Work out ${M.a} + ${M.b}.`, spec: COLM(M.a, M.b, "+", { done: 0 }), steps: steps(M) }; } });
  return { 0: { title: "column addition", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.",
    cards: [card("The ones", "New: add the ones.", (M) => [s1(M)]), card("The carry", "New: carry or not?", (M) => [s1(M), s2(M)]), card("The tens", "New: the tens, with the carry.", (M) => [s1(M), s2(M), s3(M)]), card("The answer", "New: the whole answer.", (M) => [s1(M), s2(M), s3(M), s4(M)])] } };
})();

const DRAWQ = false; // no Draw graphs tab in this unit
