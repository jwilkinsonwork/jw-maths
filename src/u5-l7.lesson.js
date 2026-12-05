// U5-L7 Estimating to check calculations: lesson-specific interactive code
const { fmt: F, fix: FX, roundTo: rnd } = U5;
const COLN = { 6: "millions", 5: "hundred thousands", 4: "ten thousands", 3: "thousands", 2: "hundreds", 1: "tens", 0: "ones", "-1": "tenths", "-2": "hundredths", "-3": "thousandths", "-4": "ten thousandths", "-5": "hundred thousandths", "-6": "millionths" };
const comma = (s) => { const [a, b] = String(s).split("."); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (b !== undefined ? "." + b : ""); };
const PVS = (num, o = {}) => ({ pvc: Object.assign({ num }, o) });
const EXPO = (x) => Math.floor(Math.log10(Math.abs(x)) + 1e-9);
const STEP = (x, k) => FX(10 ** (EXPO(x) - k + 1));
const RSF = (x, k) => rnd(x, STEP(x, k));
const FSF = (r, k) => F(r, { dp: Math.max(0, k - 1 - EXPO(r)) });
const KEEPZ = (r, s) => (s !== F(r) ? s : undefined); // only when the written answer keeps a zero on the end
const R1 = (x) => RSF(x, 1);
const PW = (step) => Math.round(Math.log10(step)); // the power of 10 of a step: 100 → 2, 0.1 → −1
// the ways to round, as on the board: each has a step (the column) and a way of writing the answer
const METHODS = [
  { key: "n100", label: "nearest 100", step: () => 100, out: (r) => F(r) },
  { key: "n10", label: "nearest 10", step: () => 10, out: (r) => F(r) },
  { key: "n1", label: "nearest whole number", step: () => 1, out: (r) => F(r) },
  { key: "d1", label: "1 decimal place", step: () => 0.1, out: (r) => F(r, { dp: 1 }) },
  { key: "d2", label: "2 decimal places", step: () => 0.01, out: (r) => F(r, { dp: 2 }) },
  { key: "s1", label: "1 significant figure", step: (v) => STEP(v, 1), out: (r) => FSF(r, 1) },
  { key: "s2", label: "2 significant figures", step: (v) => STEP(v, 2), out: (r) => FSF(r, 2) },
  { key: "s3", label: "3 significant figures", step: (v) => STEP(v, 3), out: (r) => FSF(r, 3) },
];
const MBY = Object.fromEntries(METHODS.map((m) => [m.key, m]));
const ROUND = (v, key) => { const m = MBY[key], st = m.step(v), r = rnd(v, st); return { r, st, txt: m.out(r), col: COLN[PW(st)] }; };
// estimation: a calculator answer to 2 d.p. with "…" when it carries on; a number line with the estimate and the exact answer
const OPS = { "×": (a, b) => a * b, "÷": (a, b) => a / b, "+": (a, b) => a + b, "−": (a, b) => a - b };
const ex = (x) => { const r = FX(+x.toFixed(2)); return F(r) + (Math.abs(r - x) > 1e-9 ? "…" : ""); };
const nice = (x) => { const p = 10 ** Math.floor(Math.log10(x)), m = x / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; };
function cmpLine(E, X, o = {}) {
  const lo0 = Math.min(E, X), hi0 = Math.max(E, X), span = Math.max(hi0 - lo0, Math.abs(hi0) * 0.05, 1e-6), st = nice(span * 2.2 / 4);
  const from = Math.max(o.min ?? -Infinity, FX(Math.floor((lo0 - span * 0.5) / st) * st)), to = FX(Math.ceil((hi0 + span * 0.5) / st) * st), close = Math.abs(E - X) < (to - from) * 0.3;
  return { nl: { from, to, major: st, minor: st / 5, dp: U5.dpOf(st), marks: [{ v: X, label: (o.xLabel || "exact ") + ex(X), color: "accent3" }, { v: E, label: "≈ " + F(E), color: "accent1", lift: close ? 2.3 : undefined }] } };
}
const CALCS = [[[4.87, 21.3, 0.52], ["×", "÷"]], [[38.6, 0.192, 2.1], ["×", "÷"]], [[61.8, 0.29], ["×"]], [[7.92, 31.4, 4.1], ["×", "÷"]], [[0.487, 612], ["×"]], [[3.8, 52, 0.47], ["×", "÷"]]];
// work out a calculation left to right, with or without rounding each number to 1 s.f. first
const run7 = (ns, os, f = (x) => x) => ns.slice(1).reduce((acc, n, i) => FX(OPS[os[i]](acc, f(n))), f(ns[0]));
const show7 = (ns, os, f = (x) => F(x)) => ns.map((n, i) => (i ? ` ${os[i - 1]} ` : "") + f(n)).join("");
const calc = ([ns, os]) => ({ ns, os, E: run7(ns, os, R1), X: run7(ns, os), q: show7(ns, os), qe: show7(ns, os, (x) => F(R1(x))) });

// ---------- explorer: the rounding methods board ----------
function mountExplorer(host) {
  let s = "3847.256", sel = "n100";
  host.innerHTML = `<div class="u5x"><div class="u5x-top"><span class="lbl">The number</span><span class="u7-num" data-n></span><span style="flex:1"></span><label class="small">Type a number <input type="text" inputmode="decimal" data-in aria-label="Number" style="width:130px;font:800 18px var(--body);padding:3px 8px;border:2px solid var(--ink);border-radius:8px"></label><button type="button" data-rand>🎲 New number</button></div>
    <div class="u7-board" data-board></div>
    <div class="u6x-vis"><div class="u5x-line" data-chart></div><div class="u5x-line" data-line></div></div>
    <div class="u5x-why" data-why></div></div>`;
  const q = (x) => host.querySelector(x);
  function draw() {
    const v = +s, res = METHODS.map((m) => Object.assign({ m }, ROUND(v, m.key))), groups = {};
    res.forEach((x) => (groups[x.r] = (groups[x.r] || 0) + 1));
    const tint = {}; let gi = 0; res.forEach((x) => { if (groups[x.r] > 1 && tint[x.r] === undefined) tint[x.r] = gi++; });
    q("[data-n]").textContent = comma(s);
    q("[data-board]").innerHTML = res.map((x) => `<button type="button" data-m="${x.m.key}" class="${x.m.key === sel ? "on" : ""}" ${tint[x.r] !== undefined ? `data-g="${tint[x.r] % 4}"` : ""}><b>${x.m.label}</b><span>${x.txt}</span>${tint[x.r] !== undefined ? `<i>same as ${res.filter((y) => y.r === x.r && y !== x).length} other${res.filter((y) => y.r === x.r && y !== x).length === 1 ? "" : "s"}</i>` : ""}</button>`).join("");
    const cur = res.find((x) => x.m.key === sel), N = U5.nlFor(v, cur.st, { arrow: true, mid: false, label: comma(s) }), nx = SF(s, PW(cur.st) - 1);
    q("[data-chart]").innerHTML = graph(PVS(s, { lead: true }), 480);
    q("[data-line]").innerHTML = graph(N, 460);
    q("[data-why]").innerHTML = `To the <b>${cur.m.label}</b>, round to the <b>${cur.col}</b> column. ${comma(s)} is between <b>${F(N.lo)}</b> and <b>${F(N.hi)}</b>. The next digit is <b>${nx}</b>, so round ${nx >= 5 ? "<b>up</b>" : "<b>down</b>"}: <b>${cur.txt}</b>.` +
      (groups[cur.r] > 1 ? ` The same answer as ${res.filter((y) => y.r === cur.r && y !== cur).map((y) => y.m.label).join(" and ")}: they all round to the ${cur.col}.` : "");
    host.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { sel = b.dataset.m; draw(); }));
  }
  // the digit in the column with power p (0 when there isn't one)
  function SF(str, p) { const [ip, dp = ""] = String(str).split("."); if (p >= 0) return +(ip[ip.length - 1 - p] || 0); return +(dp[-p - 1] || 0); }
  q("[data-in]").addEventListener("change", (ev) => { const t = ev.target.value.replace(/[,\s]/g, ""); if (/^\d*\.?\d+$|^\d+\.?$/.test(t) && /[1-9]/.test(t)) { const [ip, dp = ""] = t.replace(/\.$/, "").split("."); if (dp.length <= 6 && ip.replace(/^0+/, "").length <= 6 && EXPO(+t) >= -3) { s = (ip.replace(/^0+(?=\d)/, "") || "0") + (dp ? "." + dp : ""); draw(); } } ev.target.value = ""; });
  q("[data-rand]").onclick = () => { const R = U5.R, P = U5.pick, dg = () => R(0, 9), nz = () => R(1, 9); s = P([() => `${nz()}${dg()}${dg()}${dg()}.${dg()}${dg()}${nz()}`, () => `0.0${nz()}${dg()}${dg()}${nz()}`, () => `0.${nz()}${dg()}${dg()}${nz()}`, () => `${nz()}${dg()}.${dg()}${dg()}${nz()}`])(); draw(); };
  draw();
}
(() => { const st = document.createElement("style"); st.textContent = `.u7-num { font: 800 26px var(--body); }
.u7-board { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.u7-board button { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; text-align: left; padding: 8px 10px; border: 2px solid var(--line, #E1E6F0); border-radius: 12px; background: #fff; font: inherit; cursor: pointer; }
.u7-board button b { font: 800 12px var(--body); text-transform: uppercase; letter-spacing: .04em; color: var(--muted); }
.u7-board button span { font: 800 22px var(--body); color: var(--ink); }
.u7-board button i { font: 700 12px var(--body); font-style: normal; }
.u7-board button.on { border-color: var(--ink); box-shadow: inset 0 0 0 2px var(--ink); }
.u7-board button[data-g="0"] { background: #E6F4EC; } .u7-board button[data-g="0"] i { color: #1F8A5B; }
.u7-board button[data-g="1"] { background: #E3ECFF; } .u7-board button[data-g="1"] i { color: #2F5BD3; }
.u7-board button[data-g="2"] { background: #FDF3DC; } .u7-board button[data-g="2"] i { color: #A86B00; }
.u7-board button[data-g="3"] { background: #F3E8FF; } .u7-board button[data-g="3"] i { color: #7A3FC2; }
.u6x-vis { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; align-items: center; } .u6x-vis .u5x-line { cursor: default; }
.slide .u7-board button span { font-size: 18px; } .slide .u7-board { gap: 6px; }
@media (max-width: 800px) { .u7-board { grid-template-columns: 1fr 1fr; } .u6x-vis { grid-template-columns: 1fr; } }`; document.head.appendChild(st); })();

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "decimal place": (t) => { const k = (Math.floor(t / 3) % 3) + 1, R = ROUND(3.4762, "d" + Math.min(k, 2)), st = 10 ** -k, r = rnd(3.4762, st);
    return { spec: U5.nlFor(3.4762, st, { arrow: true, mid: false, label: "3.4762" }), cap: `3.4762 to ${k} d.p. is <b>${F(r, { dp: k })}</b>: count ${k} place${k === 1 ? "" : "s"} after the decimal point` }; },
  "significant figure": (t) => { const k = (Math.floor(t / 3) % 3) + 1, r = RSF(0.07158, k);
    return { spec: U5.nlFor(0.07158, STEP(0.07158, k), { arrow: true, mid: false, label: "0.07158" }), cap: `0.07158 to ${k} s.f. is <b>${FSF(r, k)}</b>: count from the 7` }; },
  "degree of accuracy": (t) => { const K = ["n100", "d1", "s2", "s3"], key = K[Math.floor(t / 3) % K.length], x = ROUND(3847.256, key);
    return { spec: U5.nlFor(3847.256, x.st, { arrow: true, mid: false, label: "3,847.256" }), cap: `3,847.256 to the ${MBY[key].label}: <b>${x.txt}</b>` }; },
  estimate: (t) => { const c = calc(CALCS[Math.floor(t / 3) % CALCS.length]); return { spec: cmpLine(c.E, c.X), cap: `${c.q} ≈ ${c.qe} = <b>${F(c.E)}</b>` }; },
  "approximately equal to": (t) => { const c = calc(CALCS[Math.floor(t / 3) % CALCS.length]); return { spec: cmpLine(c.E, c.X), cap: `${c.q} <b style="color:var(--coral);font-size:1.3em">≈</b> ${F(c.E)}: close, but not equal` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // one number, every method in turn
  methods: (t) => { const K = ["n10", "d1", "s3", "n1", "d2", "s2"], key = K[Math.floor(t / 2.5) % K.length], x = ROUND(26.384, key);
    return { spec: U5.nlFor(26.384, x.st, { arrow: true, mid: false, label: "26.384" }), step: `→ ${x.txt}`, cap: `<b>26.384</b> to the ${MBY[key].label}: round to the ${x.col}` }; },
  // calculator answers against estimates: one of them is 10 times out
  check: (t) => { const C = [...CALCS.slice(0, 4), [[3.8, 52, 0.47], ["×", "÷"], 10]], k = Math.floor(t / 2.5) % C.length, c = calc(C[k]), X = C[k][2] ? c.X / C[k][2] : c.X, ok = Math.abs(X / c.E - 1) < 0.5;
    return { spec: cmpLine(c.E, X, { xLabel: "calculator " }), step: ok ? "Sensible ✓" : "10 times out ✗", cap: `${c.q} ≈ <b>${F(c.E)}</b>; the calculator says <b>${ex(X)}</b>` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)], who = pick(["Ben", "Mia", "Ava", "Leo", "Sam", "Isla"]);
    const nz = () => int(1, 9), dg = () => int(0, 9), avoid5 = () => pick([1, 2, 3, 4, 6, 7, 8, 9]);
    const rp = (v, key, label) => { const x = ROUND(v, key), kp = KEEPZ(x.r, x.txt); return Object.assign({ t: "num", v: x.r, label: label || MBY[key].label }, kp ? { keep: kp } : {}); };
    const twoDP = () => FX(int(1, 9) * 10 + avoid5() + int(10, 99) / 100); // like 47.38
    const G = {
      "0-green-0": () => { const v = twoDP(); return { q: `'To the nearest 10' means round to the tens column. Round ${F(v)} to the nearest 10.`, a: ROUND(v, "n10").txt, parts: [rp(v, "n10", "Nearest 10")], graph: PVS(String(v)) }; },
      "0-green-1": () => { const v = FX(twoDP() + int(1, 9) / 1000); return { q: `'1 decimal place' means round to the tenths column. Round ${F(v)} to 1 decimal place.`, a: ROUND(v, "d1").txt, parts: [rp(v, "d1", "1 d.p.")] }; },
      "0-green-2": () => { const v = twoDP(); return { q: `In ${F(v)} the 2nd significant figure, ${Math.floor(v) % 10}, is in the ones column. Round ${F(v)} to 2 significant figures.`, a: ROUND(v, "s2").txt, parts: [rp(v, "s2", "2 s.f.")] }; },
      "0-yellow-0": () => { const v = FX(int(1, 9) * 100 + int(0, 99) + int(100, 999) / 1000); return { q: `Round ${F(v)} (a) to the nearest 100, (b) to 2 decimal places.`, a: `(a) ${ROUND(v, "n100").txt} (b) ${ROUND(v, "d2").txt}`, parts: [rp(v, "n100", "(a) Nearest 100"), rp(v, "d2", "(b) 2 d.p.")] }; },
      "0-yellow-1": () => { const v = +`0.0${nz()}${dg()}${dg()}${nz()}`; return { q: `Round ${F(v)} (a) to 1 decimal place, (b) to 3 significant figures.`, a: `(a) ${ROUND(v, "d1").txt} (b) ${ROUND(v, "s3").txt}`, parts: [rp(v, "d1", "(a) 1 d.p."), rp(v, "s3", "(b) 3 s.f.")] }; },
      "0-yellow-2": () => { const a = int(100, 400), b = pick([7, 11, 13, 17, 19]), v = a / b, it = pick(["length in cm", "mass in kg", "time in seconds"]); return { q: `A calculator shows ${String(+v.toPrecision(10))} for a ${it}. Give it to 3 significant figures.`, a: FSF(RSF(v, 3), 3), parts: [rp(v, "s3", "3 s.f.")] }; },
      "0-red-0": () => { const v = nz() * 10000 + int(0, 9999); return { q: `Rounding ${F(v)} to 2 significant figures gives the same answer as rounding it to the nearest what?`, a: `The nearest 1000 (both give ${F(RSF(v, 2))})`, parts: [{ t: "choice", opts: ["nearest 100", "nearest 1000", "nearest 10,000"], v: 1, label: "The same as the" }] }; },
      "0-red-1": () => { const d = int(2, 8), xs = [FX(d + 0.46), FX(d + 0.52), FX(d + 0.56), FX(d + 0.449)], ord = [0, 1, 2, 3].sort(() => r() - 0.5), shown = ord.map((i) => xs[i]);
        return { q: `Which of these rounds to ${d}.5 to 1 decimal place and to ${d + 1} to 1 significant figure: ${shown.map((x) => F(x)).join(", ")}?`, a: `${F(xs[1])}`, parts: [{ t: "choice", opts: shown.map((x) => F(x)), v: ord.indexOf(1), label: "The number" }] }; },
      "0-red-2": () => { let a, b; do { a = FX(int(2, 9) * 10 + avoid5() + int(1, 9) / 10); b = FX(int(2, 9) + avoid5() / 10); } while (false); const E = R1(a) * R1(b), X = FX(a * b);
        return { q: `A calculator says ${F(a)} × ${F(b)} = ${F(X)}. Round each number to 1 significant figure and multiply. Is the calculator answer sensible?`, a: `${F(R1(a))} × ${F(R1(b))} = ${F(E)}, which is close to ${F(X)}: yes`, parts: [{ t: "num", v: E, label: "Estimate" }, { t: "yn", v: true, label: `Is ${F(X)} sensible?` }] }; },
      "1-green-0": () => { const a = FX(int(2, 9) * 10 + avoid5() + int(1, 9) / 10), b = FX(int(2, 9) + pick([-1, 1]) * int(1, 4) / 10), E = R1(a) * R1(b);
        return { q: `Round ${F(a)} and ${F(b)} to 1 significant figure. Then estimate ${F(a)} × ${F(b)}.`, a: `${F(R1(a))} and ${F(R1(b))}, so ${F(a)} × ${F(b)} ≈ ${F(E)}`, parts: [{ t: "num", v: R1(a), label: `${F(a)} rounds to` }, { t: "num", v: R1(b), label: `${F(b)} rounds to` }, { t: "num", v: E, label: "Estimate" }], graph: cmpLine(E, FX(a * b)) }; },
      "1-green-1": () => { const a = int(2, 9) * 10 + avoid5(), b = FX(int(2, 8) / 10 + avoid5() / 100), E = FX(R1(a) * R1(b)); return { q: `${a} rounds to ${R1(a)} and ${F(b)} rounds to ${F(R1(b))}. Estimate ${a} × ${F(b)}.`, a: `${R1(a)} × ${F(R1(b))} = ${F(E)}`, parts: [{ t: "num", v: E, label: "Estimate" }] }; },
      "1-green-2": () => { const E = pick([20, 30, 40, 200, 300, 600]), ok = r() < 0.5, X = FX(ok ? E * (0.9 + r() * 0.2) : E * pick([0.1, 10]) * (0.9 + r() * 0.2)), Xs = F(FX(+X.toFixed(1)));
        return { q: `Your estimate is ${F(E)}. The calculator says ${Xs}. Is the calculator answer sensible?`, a: ok ? "Yes: it is close to the estimate" : `No: it is about 10 times too ${X > E ? "big" : "small"}`, parts: [{ t: "yn", v: ok, label: `Is ${Xs} sensible?` }] }; },
      "1-yellow-0": () => { let A, B, C; do { A = int(2, 9); B = int(1, 9) * 10; C = pick([2, 3, 4, 5]); } while ((A * B) % C); const a = FX(A + pick([-1, 1]) * int(1, 40) / 100), b = FX(B + pick([-1, 1]) * int(1, 40) / 10), c = FX(C + pick([-1, 1]) * int(1, 3) / 10);
        return { q: `Estimate ${F(a)} × ${F(b)} ÷ ${F(c)}.`, a: `${A} × ${B} ÷ ${C} = ${F(A * B / C)} (exact ${ex(a * b / c)})`, parts: [{ t: "num", v: A * B / C, label: "Estimate" }] }; },
      "1-yellow-1": () => { const a = FX(pick([0.4, 0.5, 0.6, 0.7]) + pick([-1, 1]) * int(1, 4) / 100 + int(0, 9) / 1000), b = int(2, 9) * 100 + pick([-1, 1]) * int(1, 40), E = FX(R1(a) * R1(b));
        return { q: `Estimate ${F(a)} × ${F(b)}.`, a: `${F(R1(a))} × ${F(R1(b))} = ${F(E)} (exact ${ex(a * b)})`, parts: [{ t: "num", v: E, label: "Estimate" }] }; },
      "1-yellow-2": () => { let A, B, C; do { A = int(1, 6) * 10; B = int(1, 6) * 10; C = int(2, 5); } while ((A + B) % C); const a = FX(A + pick([-1, 1]) * int(1, 40) / 10), b = FX(B + pick([-1, 1]) * int(1, 40) / 10), c = FX(C + pick([-1, 1]) * int(1, 3) / 10), X = FX(+((a + b) / c).toFixed(2));
        return { q: `Estimate (${F(a)} + ${F(b)}) ÷ ${F(c)}. Then use a calculator, and give the answer to 2 decimal places.`, a: `(${A} + ${B}) ÷ ${C} = ${(A + B) / C}. Calculator: ${F(X, { dp: 2 })}`, parts: [{ t: "num", v: (A + B) / C, label: "Estimate" }, Object.assign({ t: "num", v: X, label: "Calculator (2 d.p.)" }, KEEPZ(X, F(X, { dp: 2 })) ? { keep: F(X, { dp: 2 }) } : {})] }; },
      "1-red-0": () => { let A, B, C; do { A = int(2, 9); B = int(2, 9) * 10; C = pick([0.2, 0.4, 0.5]); } while (Math.abs((A * B / C) % 1) > 1e-9); const a = FX(A + pick([-1, 1]) * int(1, 40) / 100), b = B + pick([-1, 1]) * int(1, 4), c = FX(C + pick([-1, 1]) * int(1, 4) / 100), X = FX(+(a * b / c).toFixed(1));
        return { q: `${who}'s calculator says ${F(a)} × ${b} ÷ ${F(c)} = ${F(FX(+(a * b / c / 10).toFixed(2)))}. Estimate to show it is wrong. What is the right answer, to 1 decimal place?`, a: `${A} × ${B} ÷ ${F(C)} = ${F(A * B / C)}, so the calculator answer is 10 times too small. The answer is ${F(X, { dp: 1 })}`, parts: [{ t: "num", v: FX(A * B / C), label: "Estimate" }, Object.assign({ t: "num", v: X, label: "Right answer (1 d.p.)" }, KEEPZ(X, F(X, { dp: 1 })) ? { keep: F(X, { dp: 1 }) } : {})] }; },
      "1-red-1": () => { const a = FX(int(1, 4) / 100 + int(10, 49) / 10000 + int(1, 9) / 100000), b = FX(int(2, 8) / 10 + int(1, 4) / 100 + int(1, 9) / 1000), E = FX(R1(a) * R1(b));
        return { q: `Estimate ${F(a)} × ${F(b)} two ways: (a) round both to 1 significant figure, (b) round both to 1 decimal place. Which way is useful?`, a: `(a) ${F(R1(a))} × ${F(R1(b))} = ${F(E)} (b) 0.0 × ${F(rnd(b, 0.1))} = 0. Significant figures: an estimate of 0 is useless`, parts: [{ t: "num", v: E, label: "(a) 1 s.f. estimate" }, { t: "num", v: 0, label: "(b) 1 d.p. estimate" }, { t: "choice", opts: ["1 s.f.", "1 d.p."], v: 0, label: "The useful way" }] }; },
      "1-red-2": () => { const l = FX(int(11, 19) + int(1, 9) / 10), w = FX(int(2, 9) + avoid5() / 10), A = FX(l * w), E = R1(l) * R1(w);
        return { q: `A rectangle is ${F(l)} cm by ${F(w)} cm. ${who}'s calculator says the area is ${F(FX(A * 10))} cm². Estimate the area. Is ${who} right?`, a: `${F(R1(l))} × ${F(R1(w))} = ${F(E)} cm², so ${F(FX(A * 10))} is about 10 times too big: no (it's ${F(A)} cm²)`, parts: [{ t: "num", v: E, label: "Estimate (cm²)" }, { t: "yn", v: false, label: `Is ${who} right?` }] }; },
    };
    return (G[slot] || G["0-yellow-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Which two tens is it between? Look at the ones digit.", look: [/nearest 10/] },
    "0-green-1": { how: 0, t: "Look at the hundredths digit: it decides.", look: [/1 decimal place/] },
    "0-green-2": { how: 0, t: "Keep the first two significant figures. The tenths digit decides.", look: [/2nd significant figure/] },
    "0-yellow-0": { how: 0, t: "(a) The tens digit decides. (b) The thousandths digit decides.", look: [/nearest 100/, /2 decimal places/] },
    "0-yellow-1": { how: 0, t: "Decimal places count from the point; significant figures count from the first digit that isn't zero.", look: [/1 decimal place/, /3 significant figures/] },
    "0-yellow-2": { how: 2, t: "Count three significant figures. The 4th decides. Don't just cut it off.", look: [/3 significant figures/] },
    "0-red-0": { how: 1, t: "Round it to 2 s.f. Which column is the 2nd significant figure in?", look: [/2 significant figures/] },
    "0-red-1": { how: 0, t: "Round each number both ways. Only one works for both.", look: [/1 decimal place/, /1 significant figure/] },
    "0-red-2": { how: 0, t: "Round each number to its first digit, then multiply.", look: [/1 significant figure/] },
    "1-green-0": { how: 0, t: "Round each number to its first digit.", look: [/1 significant figure/] },
    "1-green-1": { how: 0, t: "Multiply the rounded numbers. × 0.3 is × 3 ÷ 10.", look: [/rounds to [\d.]+/] },
    "1-green-2": { how: 1, t: "Is it about the same size as the estimate, or about 10 times bigger or smaller?", look: [/estimate is [\d,]+/] },
    "1-yellow-0": { how: 0, t: "Round all three numbers to 1 s.f. Then work left to right.", look: [/÷ [\d.]+/] },
    "1-yellow-1": { how: 0, t: "Round the decimal to 1 s.f. too: × 0.5 is halving.", look: [/0\.\d+/] },
    "1-yellow-2": { how: 0, t: "Brackets first: add the rounded numbers, then divide.", look: [/\(.+\)/] },
    "1-red-0": { how: 1, t: "Estimate first. How many times bigger is your estimate?", look: [/calculator says/] },
    "1-red-1": { how: 2, t: "What is a tiny decimal to 1 decimal place? Is that useful?", look: [/1 decimal place/] },
    "1-red-2": { how: 1, t: "Estimate length × width with 1 s.f. numbers.", look: [/cm by [\d.]+ cm/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension: round it, then estimate it ----------
const EXT = u5Ext({
  title: "Round it, estimate it", visLabel: "Show the number line", intro: "A new question every time. Round by the method it asks for, or estimate a calculation. Then check. Pick your level.",
  note: "Easy: round to the nearest, to decimal places or to significant figures. Medium: estimate products and quotients. Hard: estimate calculations with three numbers and very small decimals.",
  make(level) {
    const R = U5.R, P = U5.pick, nz = () => R(1, 9), dg = () => R(0, 9), a5 = () => P([1, 2, 3, 4, 6, 7, 8, 9]);
    if (level === "easy") { const s = P([() => `${nz()}${dg()}${dg()}.${dg()}${nz()}`, () => `0.0${nz()}${dg()}${nz()}`, () => `${nz()}.${dg()}${dg()}${nz()}`])(), v = +s, keys = (v < 1 ? ["d1", "d2", "s1", "s2"] : ["n10", "n100", "d1", "d2", "s1", "s2", "s3"]).filter((k) => ROUND(v, k).r !== 0), key = P(keys), x = ROUND(v, key), N = U5.nlFor(v, x.st, { arrow: true, mid: false, label: comma(s) });
      return { q: `Round ${comma(s)} to ${key.startsWith("n") ? "the " : ""}${MBY[key].label}.`, ans: x.r, keep: KEEPZ(x.r, x.txt), spec: N, work: `Round to the ${x.col}. ${comma(s)} is between ${F(N.lo)} and ${F(N.hi)}, so it rounds to ${x.txt}.` }; }
    const q = (ns, os) => { const c = calc([ns, os]); return { q: `Estimate ${c.q}.`, ans: c.E, spec: cmpLine(c.E, c.X), work: `Round each number to 1 significant figure: ${c.qe} = ${F(c.E)}. The exact answer is ${ex(c.X)}.` }; };
    if (level === "medium") return P([() => q([R(2, 9) * 10 + a5(), FX(R(2, 9) + a5() / 10)], ["×"]), () => q([FX(R(2, 8) / 10 + a5() / 100), R(2, 9) * 100 + R(1, 40)], ["×"]),
      () => { const [A, B] = P([[600, 30], [800, 40], [900, 30], [600, 20], [800, 20]]); let a, b; do { a = A + P([-1, 1]) * R(1, 40); b = B + P([-1, 1]) * R(1, 4); } while (R1(a) !== A || R1(b) !== B); return q([a, b], ["÷"]); }])();
    return P([() => { let A, B, C; do { A = R(2, 9); B = R(1, 9) * 10; C = P([0.2, 0.4, 0.5]); } while (Math.abs((A * B / C) % 1) > 1e-9); return q([FX(A + P([-1, 1]) * R(1, 40) / 100), B + P([-1, 1]) * R(1, 4), FX(C + P([-1, 1]) * R(1, 4) / 100)], ["×", "÷"]); },
      () => q([FX(R(1, 4) / 100 + R(10, 40) / 10000), FX(R(2, 8) / 10 + a5() / 100)], ["×"]), () => { let A, B, C; do { A = R(2, 9); B = R(1, 9) * 10; C = P([2, 4, 5]); } while ((A * B) % C); return q([FX(A + P([-1, 1]) * R(1, 40) / 100), FX(B + P([-1, 1]) * R(1, 40) / 10), FX(C + P([-1, 1]) * R(1, 4) / 100)], ["×", "÷"]); }])();
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "place value chart", sub: "Chart 1 is for Bronze questions 1 to 3.", items: [{ label: "Chart 1", spec: PVS("58.637") }] };

// ---------- Build it up: rounding by any method, one step at a time ----------
const BUILDUP = (() => {
  const R = U5.R, P = U5.pick, nz = () => R(1, 9), dg = () => R(0, 9);
  const NUM = { int: () => `${nz()}${dg()}${dg()}.${dg()}${nz()}`, dec: () => `${nz()}${dg()}.${dg()}${dg()}${nz()}`, small: () => `0.0${nz()}${dg()}${dg()}${nz()}` };
  const mk = (kind, keys) => { let s, v, key, x, nxt; do { s = NUM[kind](); v = +s; key = P(keys); x = ROUND(v, key); nxt = digitAt(s, PW(x.st) - 1); } while (nxt === 5 || Math.abs(x.r) < 1e-12); const lo = U5.below(v, x.st); return { s, v, key, x, lo: FX(lo), hi: FX(lo + x.st), nxt }; };
  function digitAt(str, p) { const [ip, dp = ""] = str.split("."); return p >= 0 ? +(ip[ip.length - 1 - p] || 0) : +(dp[-p - 1] || 0); }
  const qtext = (p) => `Round ${comma(p.s)} to ${p.key.startsWith("n") ? "the " : ""}${MBY[p.key].label}.`;
  const line = (p) => U5.nlFor(p.v, p.x.st, { arrow: false, mid: false, label: comma(p.s) });
  const col = (p) => { const c = PW(p.x.st); return { kind: "pick", ans: COLN[c], options: [c + 1, c, c - 1].map((x) => ({ v: COLN[x], t: COLN[x] })), label: `Which column do you round to?`, why: () => (p.key.startsWith("s") ? "Count significant figures from the first digit that isn't zero." : p.key.startsWith("d") ? "Count decimal places from the decimal point." : "'The nearest' names the column."), hint: MBY[p.key].label }; };
  const low = (p) => ({ kind: "num", ans: p.lo, label: `${comma(p.s)} is between ___ and ${p.x.st < 1 ? F(p.hi, { dp: -PW(p.x.st) }) : F(p.hi)}:`, why: () => "Keep the digits up to that column; the rest become zeros.", hint: `The ${COLN[PW(p.x.st)]} just below.` });
  const ud = (p) => ({ kind: "pick", ans: p.nxt >= 5 ? "up" : "down", options: [{ v: "up", t: "Round up" }, { v: "down", t: "Round down" }], label: `The next digit is <b>${p.nxt}</b>. Round up or down?`, why: () => "5 or more rounds up; less than 5 rounds down.", hint: "Is it 5 or more?" });
  const ans = (p, lab) => ({ kind: "num", ans: p.x.r, label: lab || `So the answer is:`, why: () => "Check which of the two values it is nearer to.", hint: `${F(p.lo)} or ${F(p.hi)}?` });
  const card = (title, sub, kind, keys, steps) => ({ title, sub, make() { const p = mk(kind, keys); return { q: qtext(p), spec: line(p), steps: steps(p) }; } });
  const cards = [
    card("Which column?", "New: turn the method into a column.", "int", ["n10", "n100"], (p) => [col(p)]),
    card("The two values", "New: which two values is it between?", "int", ["n10", "n100"], (p) => [col(p), low(p)]),
    card("The answer", "New: the next digit decides.", "int", ["n10", "n100"], (p) => [col(p), low(p), ud(p), ans(p)]),
    card("Decimal places", "The same steps: count from the decimal point.", "dec", ["d1", "d2"], (p) => [col(p), low(p), ud(p), ans(p)]),
    card("Significant figures", "The same steps: count from the first digit that isn't zero.", "dec", ["s2", "s3"], (p) => [col(p), low(p), ud(p), ans(p)]),
    card("Small numbers", "d.p. and s.f. give different answers here.", "small", ["d2", "s2"], (p) => [col(p), ud(p), ans(p)]),
    card("Fewer prompts", "New: you decide the in-between steps.", "dec", ["n10", "d1", "s2", "s3"], (p) => [ans(p, `${qtext(p).replace(/\.$/, "")}:`)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const p = mk(P(["int", "dec", "small"]), ["d1", "d2", "s1", "s2"]); return { q: qtext(p), spec: line(p), steps: [
      { kind: "page", label: "Write the two values it is between, then your answer. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "between", ans: p.lo, why: () => "The value just below, in the right column.", hint: `The ${COLN[PW(p.x.st)]} below.` },
        { kind: "num", pre: "and", ans: p.hi, why: () => "One step up.", hint: "Add one step." },
        { kind: "num", pre: "answer", ans: p.x.r, why: () => "The next digit decides.", hint: "5 or more rounds up." }] }] }; } },
  ];
  return { 0: { title: "rounding by any method", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false; // no Draw graphs tab in this unit
