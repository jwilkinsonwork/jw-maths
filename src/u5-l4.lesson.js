// U5-L4 Estimation: lesson-specific interactive code
const { fmt: F, fix: FX, roundTo: rnd } = U5;
// round to the first digit (1 significant figure, before students meet the name): 48 → 50, 612 → 600, 3.8 → 4, 0.48 → 0.5
const R1 = (x) => { if (!x) return 0; const p = 10 ** Math.floor(Math.log10(Math.abs(x)) + 1e-9); return rnd(x, p); };
const OPS = { "×": (a, b) => a * b, "÷": (a, b) => a / b, "+": (a, b) => a + b, "−": (a, b) => a - b };
const ex = (x) => { const r = FX(+x.toFixed(2)); return F(r) + (Math.abs(r - x) > 1e-9 ? "…" : ""); }; // a calculator answer: up to 2 d.p., "…" when it carries on
const nice = (x) => { const p = 10 ** Math.floor(Math.log10(x)), m = x / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }; // 1, 2, 5 or 10 × a power of 10, at least x
// a number line with the estimate and the exact answer on it (about 4 labelled steps; labels kept apart)
function cmpLine(E, X) {
  const lo0 = Math.min(E, X), hi0 = Math.max(E, X), span = Math.max(hi0 - lo0, Math.abs(hi0) * 0.05, 1e-6), st = nice(span * 2.2 / 4);
  const from = FX(Math.floor((lo0 - span * 0.5) / st) * st), to = FX(Math.ceil((hi0 + span * 0.5) / st) * st), close = Math.abs(E - X) < (to - from) * 0.3;
  return { nl: { from, to, major: st, minor: st / 5, dp: U5.dpOf(st), marks: [{ v: X, label: "exact " + ex(X), color: "accent3" }, { v: E, label: "≈ " + F(E), color: "accent1", lift: close ? 2.3 : undefined }] } };
}
const verdict = (E, X) => (Math.abs(E - X) < 1e-9 ? "exactly right" : E > X ? "an overestimate" : "an underestimate");

// ---------- explorer: the estimator ----------
function mountExplorer(host) {
  let op = "×", a = 48, b = 31;
  host.innerHTML = `<div class="u5x"><div class="u5x-top"><span class="lbl">Operation</span>${Object.keys(OPS).map((o) => `<button type="button" data-op="${o}">${o}</button>`).join("")}<span style="flex:1"></span><button type="button" data-rand>🎲 New calculation</button></div>
    <div class="u5x-row u5q-row"><label>First number <input type="text" inputmode="decimal" data-a aria-label="First number"></label><b class="u5q-op" data-o></b><label>Second number <input type="text" inputmode="decimal" data-b aria-label="Second number"></label></div>
    <div class="u5q-vis"><div class="u5x-line" data-line></div><div data-area></div></div>
    <div class="u5x-read"><div><b>Rounded</b><span data-r></span></div><div><b>Estimate</b><span data-e></span></div><div><b>Exact</b><span data-x></span></div><div class="ans"><b>The estimate is</b><span data-v></span></div></div>
    <div class="u5x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const A = R1(a), B = R1(b), E = FX(OPS[op](A, B)), X = OPS[op](a, b);
    host.querySelectorAll("[data-op]").forEach((x) => x.classList.toggle("on", x.dataset.op === op)); q("[data-o]").textContent = op;
    if (document.activeElement !== q("[data-a]")) q("[data-a]").value = F(a, { comma: false }); if (document.activeElement !== q("[data-b]")) q("[data-b]").value = F(b, { comma: false });
    q("[data-r]").textContent = `${F(a)} → ${F(A)}, ${F(b)} → ${F(B)}`; q("[data-e]").textContent = `${F(A)} ${op} ${F(B)} = ${F(E)}`; q("[data-x]").textContent = ex(X); q("[data-v]").textContent = verdict(E, X);
    q("[data-line]").innerHTML = isFinite(X) && isFinite(E) ? graph(cmpLine(E, X), 460) : "";
    const ud = (v, r) => (Math.abs(r - v) < 1e-9 ? "stayed the same" : r > v ? "was rounded up" : "was rounded down"), off = Math.abs(E - X), pc = X ? Math.round((off / Math.abs(X)) * 100) : 0;
    q("[data-why]").innerHTML = `${F(a)} ${ud(a, A)} and ${F(b)} ${ud(b, B)}. The estimate is <b>${ex(off)} ${E >= X ? "more" : "less"}</b> than the exact answer${pc ? `, about <b>${pc}%</b> out` : ""}.${op === "÷" && B !== b ? ` Rounding the number you divide by ${B > b ? "up makes the answer smaller" : "down makes the answer bigger"}.` : ""}`;
    // area model for ×: the exact rectangle and the estimate rectangle
    if (op === "×" && a > 0 && b > 0) { const W = 300, H = 190, k = Math.min(W / Math.max(a, A), H / Math.max(b, B));
      q("[data-area]").innerHTML = `<svg viewBox="0 0 ${W + 20} ${H + 26}" class="u5q-area" role="img" aria-label="Rectangles for the exact and estimated products"><rect x="10" y="10" width="${a * k}" height="${b * k}" fill="rgba(47,91,211,.18)" stroke="var(--blue)" stroke-width="2"/><rect x="10" y="10" width="${A * k}" height="${B * k}" fill="none" stroke="var(--coral)" stroke-width="3" stroke-dasharray="8 5"/><text x="12" y="${H + 24}" font-size="13" font-family="Nunito,sans-serif" font-weight="700"><tspan fill="var(--blue)">■ exact ${F(a)} × ${F(b)}</tspan><tspan dx="10" fill="var(--coral)">┅ estimate ${F(A)} × ${F(B)}</tspan></text></svg>`; }
    else q("[data-area]").innerHTML = "";
  }
  const read = (el, set) => el.addEventListener("input", () => { const v = parseNum(el.value); if (isFinite(v) && v > 0) { set(v); draw(); } });
  read(q("[data-a]"), (v) => (a = v)); read(q("[data-b]"), (v) => (b = v));
  host.querySelectorAll("[data-op]").forEach((x) => (x.onclick = () => { op = x.dataset.op; if (op === "−" && b > a) [a, b] = [b, a]; draw(); }));
  q("[data-rand]").onclick = () => { const R = U5.R, P = U5.pick; const two = () => R(1, 9) * 10 + P([1, 2, 3, 4, 6, 7, 8, 9]);
    [a, b] = op === "×" ? P([[two(), two()], [FX(R(2, 9) + R(1, 9) / 10), FX(R(2, 9) + R(1, 9) / 10)], [R(2, 9) * 100 + R(1, 49), two()]]) : op === "÷" ? [R(2, 9) * 100 + P([-1, 1]) * R(1, 40), R(2, 5) * 10 + P([-1, 1]) * R(1, 4)] : [R(2, 9) * 100 + R(1, 49), R(1, 4) * 100 + R(1, 49)];
    if (op === "−" && b > a) [a, b] = [b, a]; draw(); };
  draw();
}
(() => { const st = document.createElement("style"); st.textContent = `.u5q-row { gap: 12px; flex-wrap: wrap; } .u5q-row input { width: 110px; font: 800 22px var(--body); padding: 4px 8px; border: 2px solid var(--ink); border-radius: 8px; } .u5q-op { font: 800 30px var(--body); }
.u5q-vis { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; } .u5q-vis .u5x-line { flex: 2 1 320px; } .u5q-vis [data-area] { flex: 1 1 220px; } .u5q-area { width: 100%; max-width: 330px; height: auto; display: block; margin: 0 auto; }
.slide .u5q-row input { width: 80px; font-size: 16px; } .slide .u5q-op { font-size: 20px; } .slide .u5q-area { max-width: 200px; }`; document.head.appendChild(st); })();

// ---------- key words: animated visualisations ----------
const CALCS = [[48, 31, "×"], [387, 412, "+"], [3.8, 6.2, "×"], [612, 29, "÷"], [41, 22, "×"], [6820, 2190, "−"]];
const showCalc = (c) => { const [a, b, o] = c, A = R1(a), B = R1(b), E = FX(OPS[o](A, B)), X = OPS[o](a, b); return { a, b, o, A, B, E, X }; };
const KWVIZ = {
  estimate: (t) => { const s = showCalc(CALCS[Math.floor(t / 3) % CALCS.length]); return { spec: cmpLine(s.E, s.X), cap: `${F(s.a)} ${s.o} ${F(s.b)} ≈ ${F(s.A)} ${s.o} ${F(s.B)} = <b>${F(s.E)}</b>` }; },
  "approximately equal to": (t) => { const s = showCalc(CALCS[Math.floor(t / 3) % CALCS.length]); return { spec: cmpLine(s.E, s.X), cap: `${F(s.a)} ${s.o} ${F(s.b)} <b style="color:var(--coral);font-size:1.3em">≈</b> ${F(s.E)}: close, but not equal` }; },
  exact: (t) => { const s = showCalc(CALCS[Math.floor(t / 3) % CALCS.length]); return { spec: cmpLine(s.E, s.X), cap: `Exact: ${F(s.a)} ${s.o} ${F(s.b)} = <b>${ex(s.X)}</b>` }; },
  overestimate: (t) => { const C = CALCS.map(show).filter((s) => s.E > s.X), s = C[Math.floor(t / 3) % C.length]; return { spec: cmpLine(s.E, s.X), cap: `${F(s.E)} is <b>bigger</b> than ${ex(s.X)}: an overestimate` }; },
  underestimate: (t) => { const C = CALCS.map(show).filter((s) => s.E < s.X), s = C[Math.floor(t / 3) % C.length]; return { spec: cmpLine(s.E, s.X), cap: `${F(s.E)} is <b>smaller</b> than ${ex(s.X)}: an underestimate` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  est: (t) => { const s = showCalc(CALCS[Math.floor(t / 2.5) % CALCS.length]); return { spec: cmpLine(s.E, s.X), step: `≈ ${F(s.E)}`, cap: `${F(s.a)} ${s.o} ${F(s.b)} ≈ ${F(s.A)} ${s.o} ${F(s.B)} = <b>${F(s.E)}</b>` }; },
  cmp: (t) => { const C = [[612, 29, "÷"], [48, 31, "×"], [7950, 41, "÷"], [41, 22, "×"], [389, 21, "÷"]], s = showCalc(C[Math.floor(t / 2.5) % C.length]);
    return { spec: cmpLine(s.E, s.X), step: verdict(s.E, s.X).replace(/^an /, ""), cap: `≈ <b>${F(s.E)}</b>, exact <b>${ex(s.X)}</b>` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const OU = ["Overestimate", "Underestimate"];
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)], who = pick(["Ben", "Mia", "Ava", "Leo", "Sam", "Isla"]);
    const two = () => int(1, 9) * 10 + pick([1, 2, 3, 4, 6, 7, 8, 9]); // a 2-digit number not ending in 0 or 5
    const three = () => int(1, 8) * 100 + pick([int(1, 44), int(56, 99)]);
    const dec = () => FX(int(2, 9) + pick([1, 2, 3, 4, 6, 7, 8, 9]) / 10);
    const pair = () => { let a, b; do { a = two(); b = two(); } while (Math.abs(R1(a) * R1(b) - a * b) < 1e-9); return [a, b]; };
    const DIV = [[600, 30], [800, 40], [400, 20], [600, 20], [800, 20], [900, 30], [600, 60], [800, 80], [400, 80], [900, 90], [600, 40]].filter(([A, B]) => (A / B) % 1 === 0);
    const divq = () => { const [A, B] = pick(DIV); let a, b; do { a = A + pick([-1, 1]) * int(1, 44); b = B + pick([-1, 1]) * int(1, 4); } while (R1(a) !== A || R1(b) !== B); return { a, b, A, B, E: A / B }; };
    const G = {
      "0-green-0": () => { const a = three(), b = three(); return { q: `Round ${F(a)} and ${F(b)} to the nearest 100. Then estimate ${F(a)} + ${F(b)}.`, a: `${F(R1(a))} and ${F(R1(b))}, so ${F(a)} + ${F(b)} ≈ ${F(R1(a) + R1(b))}`, parts: [{ t: "num", v: R1(a), label: `${F(a)} rounds to` }, { t: "num", v: R1(b), label: `${F(b)} rounds to` }, { t: "num", v: R1(a) + R1(b), label: "Estimate" }], graph: { nl: { from: Math.min(R1(a), R1(b)) - 100, to: Math.max(R1(a), R1(b)) + 100, major: 100, minor: 10, marks: [{ v: a, label: F(a) }, { v: b, label: F(b) }] } } }; },
      "0-green-1": () => { const [a, b] = pair(); return { q: `${a} rounds to ${R1(a)} and ${b} rounds to ${R1(b)}. Estimate ${a} × ${b}.`, a: `${R1(a)} × ${R1(b)} = ${F(R1(a) * R1(b))}`, parts: [{ t: "num", v: R1(a) * R1(b), label: "Estimate" }] }; },
      "0-green-2": () => { const a = dec(), b = dec(); return { q: `Round ${F(a)} and ${F(b)} to the nearest whole number. Then estimate ${F(a)} × ${F(b)}.`, a: `${R1(a)} and ${R1(b)}, so ${F(a)} × ${F(b)} ≈ ${R1(a) * R1(b)}`, parts: [{ t: "num", v: R1(a), label: `${F(a)} rounds to` }, { t: "num", v: R1(b), label: `${F(b)} rounds to` }, { t: "num", v: R1(a) * R1(b), label: "Estimate" }] }; },
      "0-yellow-0": () => { const A = int(4, 9), B = int(1, A - 1), a = A * 1000 + pick([-1, 1]) * int(10, 440), b = B * 1000 + (B === 1 ? 1 : pick([-1, 1])) * int(10, 440); return { q: `Estimate ${F(a)} − ${F(b)}.`, a: `${F(R1(a))} − ${F(R1(b))} = ${F(R1(a) - R1(b))}`, parts: [{ t: "num", v: R1(a) - R1(b), label: "Estimate" }] }; },
      "0-yellow-1": () => { const [a, b] = pair(); return { q: `Estimate ${a} × ${b}.`, a: `${R1(a)} × ${R1(b)} = ${F(R1(a) * R1(b))}`, parts: [{ t: "num", v: R1(a) * R1(b), label: "Estimate" }] }; },
      "0-yellow-2": () => { const a = dec(), b = dec(); return { q: `Estimate ${F(a)} × ${F(b)}.`, a: `${R1(a)} × ${R1(b)} = ${R1(a) * R1(b)}`, parts: [{ t: "num", v: R1(a) * R1(b), label: "Estimate" }] }; },
      "0-red-0": () => { const a = three(), b = two(); return { q: `Estimate ${F(a)} × ${b}.`, a: `${F(R1(a))} × ${R1(b)} = ${F(R1(a) * R1(b))}`, parts: [{ t: "num", v: R1(a) * R1(b), label: "Estimate" }] }; },
      "0-red-1": () => { const a = FX(pick([0.45, 0.46, 0.47, 0.48, 0.49, 0.51, 0.52, 0.53, 0.54])), b = int(2, 9) * 10 + pick([1, 2, 3, 4]), B = R1(b);
        return { q: `${who} estimates ${F(a)} × ${b} ≈ 0 × ${B} = 0. What should the estimate be?`, a: `${F(a)} rounds to 0.5, not 0: 0.5 × ${B} = ${F(B / 2)}`, parts: [{ t: "num", v: B / 2, label: "Estimate" }] }; },
      "0-red-2": () => { const n = two(), p = FX(int(1, 6) + pick([0.95, 0.9, 0.85, 0.1, 0.15, 0.2, 0.05])), it = pick(["coffees", "sandwiches", "drinks", "cookies"]), P = Math.round(p);
        return { q: `A café sells ${n} ${it} at ${U5.money(p)} each. Estimate how much money it takes.`, a: `${R1(n)} × £${P} = £${F(R1(n) * P)}`, parts: [{ t: "num", v: R1(n) * P, label: "Estimate (£)" }] }; },
      "1-green-0": () => { const d = divq(); return { q: `${F(d.a)} rounds to ${F(d.A)} and ${d.b} rounds to ${d.B}. Estimate ${F(d.a)} ÷ ${d.b}.`, a: `${F(d.A)} ÷ ${d.B} = ${F(d.A / 10)} ÷ ${d.B / 10} = ${d.E}`, parts: [{ t: "num", v: d.E, label: "Estimate" }], graph: { nl: { from: d.A - 100, to: d.A + 100, major: 100, minor: 10, marks: [{ v: d.a, label: F(d.a) }], arrows: [{ from: d.a, to: d.A }] } } }; },
      "1-green-1": () => { const [a, b] = pair(), E = R1(a) * R1(b), X = a * b; return { q: `${a} × ${b} ≈ ${F(E)}. A calculator gives ${a} × ${b} = ${F(X)}. Is ${F(E)} an overestimate or an underestimate?`, a: `${F(E)} is ${E > X ? "bigger: an overestimate" : "smaller: an underestimate"}`, parts: [{ t: "choice", opts: OU, v: E > X ? 0 : 1, label: `${F(E)} is an` }] }; },
      "1-green-2": () => { const up = r() < 0.5, A = int(2, 9) * 10, B = int(2, 9) * 10, a = up ? A - int(1, 4) : A + int(1, 4), b = up ? B - int(1, 4) : B + int(1, 4);
        return { q: `${a} × ${b} ≈ ${A} × ${B} = ${F(A * B)}. Both numbers were rounded ${up ? "up" : "down"}. Is ${F(A * B)} an overestimate or an underestimate?`, a: `Both rounded ${up ? "up, so the estimate is too big: an overestimate" : "down, so the estimate is too small: an underestimate"} (exact ${F(a * b)})`, parts: [{ t: "choice", opts: OU, v: up ? 0 : 1, label: `${F(A * B)} is an` }] }; },
      "1-yellow-0": () => { const d = divq(); return { q: `Estimate ${F(d.a)} ÷ ${d.b}.`, a: `${F(d.A)} ÷ ${d.B} = ${d.E}`, parts: [{ t: "num", v: d.E, label: "Estimate" }] }; },
      "1-yellow-1": () => { const [a, b] = pair(), E = R1(a) * R1(b), X = a * b; return { q: `Estimate ${a} × ${b}. Then use a calculator. Is your estimate an overestimate or an underestimate?`, a: `${R1(a)} × ${R1(b)} = ${F(E)}. Exact: ${F(X)}. ${E > X ? "An overestimate" : "An underestimate"}`, parts: [{ t: "num", v: E, label: "Estimate" }, { t: "num", v: X, label: "Exact (calculator)" }, { t: "choice", opts: OU, v: E > X ? 0 : 1, label: "Your estimate is an" }] }; },
      "1-yellow-2": () => { const a = dec(), b = dec(), E = R1(a) * R1(b), X = FX(a * b); return { q: `Estimate ${F(a)} × ${F(b)}. Then use a calculator for the exact answer.`, a: `${R1(a)} × ${R1(b)} = ${E}. Exact: ${F(X)}. ${E > X ? "An overestimate" : "An underestimate"}`, parts: [{ t: "num", v: E, label: "Estimate" }, { t: "num", v: X, label: "Exact (calculator)" }] }; },
      "1-red-0": () => { let A, B, C; do { A = int(2, 9); B = int(2, 9) * 10; C = pick([2, 4, 5]); } while ((A * B) % C); const a = FX(A + pick([-1, 1]) * int(1, 40) / 100), b = FX(B + pick([-1, 1]) * int(1, 40) / 10), c = FX(C + pick([-1, 1]) * int(1, 4) / 100);
        return { q: `Estimate ${F(a)} × ${F(b)} ÷ ${F(c)}.`, a: `${A} × ${B} ÷ ${C} = ${F(A * B / C)}`, parts: [{ t: "num", v: A * B / C, label: "Estimate" }] }; },
      "1-red-1": () => { const a = dec(), b = two(), X = FX(a * b), shown = FX(X / 10); return { q: `${who}'s calculator says ${F(a)} × ${b} = ${F(shown)}. Is that sensible? What is the right answer?`, a: `No: ${R1(a)} × ${R1(b)} = ${F(R1(a) * R1(b))}, so ${F(shown)} is 10 times too small. The answer is ${F(X)}`, parts: [{ t: "yn", v: false, label: `Is ${F(shown)} sensible?` }, { t: "num", v: X, label: "The right answer" }] }; },
      "1-red-2": () => { let a, b, A, B, M, X; do { a = two(); b = two(); A = rnd(a, 10); B = rnd(b, 10); M = b % 10 < 5 ? B + 5 : B - 5; X = a * b; } while (Math.abs(Math.abs(A * B - X) - Math.abs(A * M - X)) < 1);
        const ben = Math.abs(A * B - X) < Math.abs(A * M - X);
        return { q: `To estimate ${a} × ${b}, Ben uses ${A} × ${B} and Mia uses ${A} × ${M}. Use a calculator for the exact answer. Whose estimate is closer?`, a: `Exact: ${F(X)}. Ben: ${F(A * B)} (${F(Math.abs(A * B - X))} out). Mia: ${F(A * M)} (${F(Math.abs(A * M - X))} out). ${ben ? "Ben's" : "Mia's"} is closer`, parts: [{ t: "num", v: X, label: "Exact (calculator)" }, { t: "choice", opts: ["Ben", "Mia"], v: ben ? 0 : 1, label: "Closer estimate" }] }; },
    };
    return (G[slot] || G["0-yellow-1"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Which hundred is each number nearest?", look: [/nearest 100/] },
    "0-green-1": { how: 1, t: "Multiply the first digits, then put back the zeros.", look: [/rounds to \d+/] },
    "0-green-2": { how: 2, t: "Round each decimal to the nearest whole number first. Don't just cut off the decimal.", look: [/nearest whole number/] },
    "0-yellow-0": { how: 0, t: "Round each number to the nearest 1000.", look: [/[\d,]+ − [\d,]+/] },
    "0-yellow-1": { how: 1, t: "Round each number to the nearest 10. Multiply the first digits and put back two zeros.", look: [/\d+ × \d+/] },
    "0-yellow-2": { how: 2, t: "Round each decimal to the nearest whole number.", look: [/[\d.]+ × [\d.]+/] },
    "0-red-0": { how: 1, t: "Round each number to its first digit. Count the zeros carefully.", look: [/[\d,]+ × \d+/] },
    "0-red-1": { how: 2, t: "Is the decimal nearer 0 or nearer 0.5? Multiplying by 0.5 is halving.", look: [/0\.\d+/] },
    "0-red-2": { how: 1, t: "Round the number sold to the nearest 10 and the price to the nearest pound.", look: [/£[\d.]+/] },
    "1-green-0": { how: 0, t: "Take the same number of zeros off both numbers, then divide.", look: [/rounds to [\d,]+/] },
    "1-green-1": { how: 1, t: "Is the estimate bigger or smaller than the calculator answer?", look: [/calculator gives/] },
    "1-green-2": { how: 1, t: "If both numbers got bigger, the answer got bigger too.", look: [/rounded (up|down)/] },
    "1-yellow-0": { how: 0, t: "Round each number to its first digit. Then take the same zeros off both.", look: [/÷/] },
    "1-yellow-1": { how: 1, t: "Estimate first. Then compare with the calculator.", look: [/calculator/] },
    "1-yellow-2": { how: 1, t: "Round each decimal to the nearest whole number.", look: [/[\d.]+ × [\d.]+/] },
    "1-red-0": { how: 0, t: "Round all three numbers, then work left to right.", look: [/÷ [\d.]+/] },
    "1-red-1": { how: 2, t: "Estimate it. How many times bigger is the estimate than the calculator answer?", look: [/calculator says/] },
    "1-red-2": { how: 1, t: "Work out each estimate. Find how far each one is from the exact answer.", look: [/Ben uses/, /Mia uses/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension: an estimation drill ----------
const EXT = u5Ext({
  title: "Estimation drill", intro: "Round each number to its first digit, then estimate. Check, and see how close the estimate is to the exact answer. Pick your level.",
  note: "Easy: adding, subtracting and 2-digit × 2-digit. Medium: decimals and dividing. Hard: three numbers, decimals less than 1 and bigger numbers.",
  make(level) {
    const R = U5.R, P = U5.pick, two = () => R(1, 9) * 10 + P([1, 2, 3, 4, 6, 7, 8, 9]), three = () => R(1, 8) * 100 + P([R(1, 44), R(56, 99)]), dec = () => FX(R(2, 9) + P([1, 2, 3, 4, 6, 7, 8, 9]) / 10);
    const q2 = (a, b, o) => { const A = R1(a), B = R1(b), E = FX(OPS[o](A, B)), X = OPS[o](a, b);
      return { q: `Estimate ${F(a)} ${o} ${F(b)}.`, ans: E, spec: cmpLine(E, X), work: `${F(a)} → ${F(A)} and ${F(b)} → ${F(B)}. ${F(A)} ${o} ${F(B)} = ${F(E)}. The exact answer is ${ex(X)}, so ${F(E)} is ${verdict(E, X)}.` }; };
    const div = () => { const [A, B] = P([[600, 30], [800, 40], [400, 20], [600, 20], [800, 20], [900, 30], [6000, 30], [8000, 40], [900, 90]]); let a, b; do { a = A + P([-1, 1]) * R(1, A / 20); b = B + P([-1, 1]) * R(1, 4); } while (R1(a) !== A || R1(b) !== B); return q2(a, b, "÷"); };
    if (level === "easy") return P([() => q2(three(), three(), "+"), () => { const a = R(5, 9) * 100 + R(1, 44), b = R(1, 4) * 100 + R(1, 44); return q2(a, b, "−"); }, () => q2(two(), two(), "×")])();
    if (level === "medium") return P([() => q2(dec(), dec(), "×"), div, () => q2(three(), two(), "×")])();
    return P([() => { let A, B, C; do { A = R(2, 9); B = R(2, 9) * 10; C = P([2, 4, 5]); } while ((A * B) % C); const a = FX(A + P([-1, 1]) * R(1, 40) / 100), b = FX(B + P([-1, 1]) * R(1, 40) / 10), c = FX(C + P([-1, 1]) * R(1, 4) / 100), E = A * B / C, X = a * b / c;
        return { q: `Estimate ${F(a)} × ${F(b)} ÷ ${F(c)}.`, ans: E, spec: cmpLine(E, X), work: `${A} × ${B} ÷ ${C} = ${F(E)}. The exact answer is ${ex(X)}, so ${F(E)} is ${verdict(E, X)}.` }; },
      () => q2(FX(P([0.45, 0.47, 0.48, 0.52, 0.53, 0.21, 0.19, 0.32, 0.29])), two(), "×"), () => q2(R(2, 9) * 1000 + R(1, 440), two(), "×"), div])();
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "rounding number line", sub: "Number line 1 is for Bronze question 1.", items: [{ label: "Number line 1", spec: { nl: { from: 200, to: 600, major: 100, minor: 10, marks: [{ v: 298, label: "298" }, { v: 513, label: "513" }], arrows: [{ from: 298, to: 300 }, { from: 513, to: 500 }] } } }] };

// ---------- Build it up: estimating a product, one step at a time ----------
const BUILDUP = (() => {
  const R = U5.R, P = U5.pick, two = () => R(1, 9) * 10 + P([1, 2, 3, 4, 6, 7, 8, 9]);
  const mk = (kind) => { let a, b; if (kind === "dec") { a = FX(R(2, 9) + P([1, 2, 3, 4, 6, 7, 8, 9]) / 10); b = FX(R(2, 9) + P([1, 2, 3, 4, 6, 7, 8, 9]) / 10); } else if (kind === "big") { a = R(1, 8) * 100 + P([R(1, 44), R(56, 99)]); b = two(); } else { a = two(); b = two(); }
    const A = R1(a), B = R1(b), da = A / 10 ** Math.floor(Math.log10(A) + 1e-9), db = B / 10 ** Math.floor(Math.log10(B) + 1e-9); return { a, b, A, B, da, db, E: FX(A * B) }; };
  const line = (P2) => ({ nl: { from: Math.max(0, P2.A - (P2.A >= 100 ? 100 : P2.A >= 10 ? 10 : 1)), to: P2.A + (P2.A >= 100 ? 100 : P2.A >= 10 ? 10 : 1), major: P2.A >= 100 ? 100 : P2.A >= 10 ? 10 : 1, minor: P2.A >= 100 ? 10 : P2.A >= 10 ? 1 : 0.1, marks: [{ v: P2.a, label: F(P2.a) }], arrows: [{ from: P2.a, to: P2.A }] } });
  const ra = (p) => ({ kind: "num", ans: p.A, label: `Round <b>${F(p.a)}</b> to its first digit:`, why: (x) => (Math.abs(x - p.A) > 1e-9 && Math.abs(x - Math.trunc(p.a)) < 1e-9 ? "That cuts the decimal off. Round to the nearest instead." : "Which is it nearer?"), hint: p.a < 10 ? "Nearest whole number." : p.a < 100 ? "Nearest 10." : "Nearest 100." });
  const rb = (p) => ({ kind: "num", ans: p.B, label: `Round <b>${F(p.b)}</b> to its first digit:`, why: () => "Which is it nearer?", hint: p.b < 10 ? "Nearest whole number." : "Nearest 10." });
  const dig = (p) => ({ kind: "num", ans: p.da * p.db, label: `Multiply the first digits: ${p.da} × ${p.db} =`, why: () => "Times tables.", hint: `${p.da} × ${p.db}` });
  const est = (p, lab) => ({ kind: "num", ans: p.E, label: lab || `Put back the zeros: ${F(p.A)} × ${F(p.B)} =`, why: (x) => (Math.abs(x - p.da * p.db) < 1e-9 && p.E !== x ? "Don't forget the zeros." : "Count the zeros in both numbers."), hint: `${p.da} × ${p.db} = ${p.da * p.db}, then the zeros.` });
  const card = (title, sub, kind, steps) => ({ title, sub, make() { const p = mk(kind); return { q: `Estimate ${F(p.a)} × ${F(p.b)}.`, spec: line(p), steps: steps(p) }; } });
  const cards = [
    card("Round one", "New: round a number to its first digit.", "two", (p) => [ra(p)]),
    card("Round both", "New: round the second number too.", "two", (p) => [ra(p), rb(p)]),
    card("First digits", "New: multiply the first digits.", "two", (p) => [ra(p), rb(p), dig(p)]),
    card("The estimate", "New: put back the zeros.", "two", (p) => [ra(p), rb(p), dig(p), est(p)]),
    card("Decimals", "The same steps: round to the nearest whole number.", "dec", (p) => [ra(p), rb(p), est(p, `Estimate: ${F(p.A)} × ${F(p.B)} =`)]),
    card("Bigger numbers", "More zeros to put back.", "big", (p) => [ra(p), rb(p), dig(p), est(p)]),
    card("Fewer prompts", "New: you decide the in-between steps.", "two", (p) => [est(p, `${F(p.a)} × ${F(p.b)} ≈`)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const p = mk(P(["two", "dec", "big"])); return { q: `Estimate ${F(p.a)} × ${F(p.b)}.`, spec: line(p), steps: [
      { kind: "page", label: "Write both rounded numbers and your estimate. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: `${F(p.a)} →`, ans: p.A, why: () => "Round to its first digit.", hint: "Which is it nearer?" },
        { kind: "num", pre: `${F(p.b)} →`, ans: p.B, why: () => "Round to its first digit.", hint: "Which is it nearer?" },
        { kind: "num", pre: "estimate", ans: p.E, why: () => "Multiply the rounded numbers.", hint: "First digits, then the zeros." }] }] }; } },
  ];
  return { 0: { title: "estimating a product", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false; // no Draw graphs tab in this unit
