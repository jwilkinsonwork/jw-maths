// U8-L8 Inverse proportion (2): lesson-specific interactive code
const G2 = (a, b) => (b ? G2(b, a % b) : a);
const frac = (n, d) => { const g = G2(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
const r3 = (x) => Math.round(x * 1000) / 1000;
const d = (x) => `${r3(x)}`;
const ALT = (v) => (Math.abs(v * 1000 - Math.round(v * 1000)) > 1e-9 ? { alt: [Math.round(v * 100) / 100, r3(v)] } : {});
const HYP = (k, x0, x1, n = 30) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / n; return [r3(x), r3(k / x)]; });

// ---------- explorer: the job board ----------
function mountExplorer(host) {
  const JOBS = [24, 36, 48, 60], v = { j: 0, a: 4, b: 6 };
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><div class="u6x-ctl"><b style="min-width:auto">Job (worker-days)</b><button type="button" data-d="j:-1" aria-label="less">−</button><span data-n="j"></span><button type="button" data-d="j:1" aria-label="more">+</button></div>
    ${[["a", "Workers before"], ["b", "Workers after"]].map(([id, n]) => `<div class="u6x-ctl"><b style="min-width:auto">${n}</b><button type="button" data-d="${id}:-1" aria-label="less">−</button><span data-n="${id}"></span><button type="button" data-d="${id}:1" aria-label="more">+</button></div>`).join("")}</div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,380px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Days before</b><span data-da></span></div><div class="u6pw"><b>Days after</b><span data-db></span></div><div class="u6pp"><b>Workers multiplied by</b><span data-s></span></div><div class="u6pw"><b>Days multiplied by</b><span data-r></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const k = JOBS[v.j], da = k / v.a, db = k / v.b;
    q('[data-n="j"]').textContent = k; q('[data-n="a"]').textContent = v.a; q('[data-n="b"]').textContent = v.b;
    q("[data-g]").innerHTML = graph(PT(["Workers", "Days"], [[v.a, d(da)], [v.b, d(db)]], { down: [{ from: 0, to: 1, t: `× ${frac(v.b, v.a)}` }] }), 380);
    q("[data-da]").textContent = `${k} ÷ ${v.a} = ${d(da)}`; q("[data-db]").textContent = `${k} ÷ ${v.b} = ${d(db)}`;
    q("[data-s]").textContent = `× ${frac(v.b, v.a)}`; q("[data-r]").textContent = `× ${frac(v.a, v.b)}`;
    q("[data-why]").innerHTML = v.a === v.b ? "Same workers, same days." : `The workers are multiplied by <b>${frac(v.b, v.a)}</b>, so the days are multiplied by the reciprocal, <b>${frac(v.a, v.b)}</b>. The job stays at ${k} worker-days.`;
  }
  host.querySelectorAll("[data-d]").forEach((bt) => (bt.onclick = () => { const [id, dd] = bt.dataset.d.split(":"); if (id === "j") v.j = Math.min(JOBS.length - 1, Math.max(0, v.j + +dd)); else v[id] = Math.min(12, Math.max(1, v[id] + +dd)); draw(); }));
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "inversely proportional": (t) => { const x = [2, 3, 4, 6][Math.floor(t / 1.2) % 4]; return { spec: RLG([0, 12, 2], [0, 24, 4], "Workers", "Days", { curves: [{ pts: HYP(24, 1, 12), color: "accent3" }], dots: [DT(x, 24 / x, `(${x}, ${24 / x})`, "accent1", { dx: 1.8 })] }), cap: `${x} workers: <b>${24 / x} days</b>` }; },
  product: (t) => { const [a, b] = [[3, 8], [4, 6], [6, 4], [8, 3]][Math.floor(t / 1.2) % 4]; return { spec: PT(["Builders", "Days"], [[a, b]]), cap: `${a} × ${b} = <b>24 builder-days</b>` }; },
  reciprocal: (t) => { const [s, r] = [["2", "1/2"], ["3/2", "2/3"], ["4", "1/4"]][Math.floor(t / 1.4) % 3]; return { spec: PT(["x", "y"], [["…", "…"], ["…", "…"]], { down: [{ from: 0, to: 1, t: `× ${s}` }] }), cap: `x × ${s}, so y × <b>${r}</b>` }; },
  "scale factor": (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: PT(["Workers", "Days"], [[4, 12], [6, k ? 8 : "?"]], { down: [{ from: 0, to: 1, t: "× 3/2" }] }), cap: k ? "Days × <b>2/3</b>: 8" : "Workers × <b>3/2</b>" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  life: (t) => { const x = [3, 4, 6, 8][Math.floor(t / 1.4) % 4]; return { spec: RLG([0, 12, 2], [0, 24, 4], "Builders", "Days", { curves: [{ pts: HYP(24, 1, 12), color: "accent3" }], dots: [DT(x, 24 / x, `(${x}, ${24 / x})`, "accent1", { dx: 1.8 })] }), step: `${x} builders`, cap: `${x} builders take <b>${24 / x} days</b>` }; },
  scale: (t) => { const k = Math.floor(t / 2) % 2; return { spec: PT(["Workers", "Days"], [[4, 12], [6, k ? 8 : "?"]], { down: [{ from: 0, to: 1, t: "× 3/2" }] }), step: k ? "× 2/3" : "× 3/2", cap: k ? "Days × <b>2/3</b> = 8" : "Workers × <b>3/2</b>" }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const W = [["builders", "days", "builder-days"], ["painters", "hours", "painter-hours"], ["cleaners", "hours", "cleaner-hours"], ["gardeners", "days", "gardener-days"]];
  const facs = (k) => { const f = []; for (let i = 2; i < k; i++) if (k % i === 0) f.push(i); return f; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const pair = (k) => { const f = facs(k).filter((x) => x <= 12); const a = pick(f); let b; do { b = pick(f); } while (b === a); return [a, b]; };
    const G = {
      "0-green-0": () => { const [w, u, wu] = pick(W), a = int(2, 6), t = int(3, 12); return { q: `${a} ${w} take ${t} ${u} to do a job. How many ${wu} of work is that?`, a: `${a * t}`, parts: [{ t: "num", v: a * t, label: wu[0].toUpperCase() + wu.slice(1) }] }; },
      "0-green-1": () => { const [w, u, wu] = pick(W), k = pick([24, 30, 36, 48, 60]), b = pick(facs(k).filter((x) => x <= 12)); return { q: `A job is ${k} ${wu} of work. How long do ${b} ${w} take?`, a: `${k / b} ${u}`, parts: [{ t: "num", v: k / b, label: u[0].toUpperCase() + u.slice(1) }] }; },
      "0-green-2": () => { const k = pick([24, 36, 48, 60]), [a, b] = pair(k); return { q: "Look at the table. Workers × days stays the same. Find the missing number of days.", a: `${k / b}`, parts: [{ t: "num", v: k / b, label: "Days" }], graph: PT(["Workers", "Days"], [[a, k / a], [b, "?"]]) }; },
      "0-yellow-0": () => { const [w, u] = pick(W), k = pick([24, 30, 36, 48, 60, 72]), [a, b] = pair(k); return { q: `${a} ${w} take ${k / a} ${u} to do a job. How long would ${b} ${w} take?`, a: `${k / b} ${u}`, parts: [{ t: "num", v: k / b, label: u[0].toUpperCase() + u.slice(1) }] }; },
      "0-yellow-1": () => { const D = pick([60, 120, 180, 240]); const sp = facs(D).filter((x) => x >= 20 && x <= 120); const a = pick(sp); let b; do { b = pick(sp); } while (b === a); return { q: `A journey takes ${D / a} hours at ${a} km/h. How long does it take at ${b} km/h?`, a: `${d(D / b)} hours`, parts: [{ t: "num", v: r3(D / b), label: "Hours" }] }; },
      "0-yellow-2": () => { const P = pick([60, 72, 90, 120]), [a, b] = pair(P), e = pick(facs(P).filter((x) => x !== P / a && x !== P / b && P / x <= 20)); return { q: `A £${P} prize is shared equally. ${a} people get £${P / a} each. How much does each get if ${b} people share it? If each gets £${e}, how many people share it?`, a: `£${P / b}; ${P / e}`, parts: [{ t: "num", v: P / b, label: "Each (£)" }, { t: "num", v: P / e, label: "People" }] }; },
      "0-red-0": () => { const k = pick([18, 24, 36]), [a, b] = pair(k), H = pick(facs(k).filter((x) => x !== k / a && x !== k / b && k / x <= 12)); return { q: `${a} taps fill a pool in ${k / a} hours. How long do ${b} taps take? How many taps would fill it in ${H} hours?`, a: `${k / b} hours; ${k / H}`, parts: [{ t: "num", v: k / b, label: "Hours" }, { t: "num", v: k / H, label: "Taps" }] }; },
      "0-red-1": () => { const [t, s1, s2] = pick([[2.5, 48, 60], [1.5, 40, 60], [2.5, 40, 50], [1.5, 60, 45], [0.5, 60, 40]]); return { q: `A car journey takes ${t} hours at ${s1} km/h. How long does it take at ${s2} km/h?`, a: `${d((t * s1) / s2)} hours`, parts: [{ t: "num", v: r3((t * s1) / s2), label: "Hours" }] }; },
      "0-red-2": () => { const [n, dd, m] = pick([[12, 10, 4], [10, 12, 5], [8, 15, 4], [6, 20, 2], [9, 8, 3]]); return { q: `Food for ${n} dogs lasts ${dd} days. ${m} more dogs arrive. How long will the food last now?`, a: `${d((n * dd) / (n + m))} days`, parts: [{ t: "num", v: r3((n * dd) / (n + m)), label: "Days" }] }; },
      "1-green-0": () => { const s = int(2, 6), up = r() < 0.6; return { q: up ? `x and y are inversely proportional. x is multiplied by ${s}. What is y multiplied by?` : `x and y are inversely proportional. x is divided by ${s}. What is y multiplied by?`, a: up ? `1/${s}` : `${s}`, parts: [{ t: "num", v: up ? 1 / s : s, label: "y is multiplied by", ...(up ? ALT(1 / s) : {}) }] }; },
      "1-green-1": () => { const [p, q2] = pick([[3, 2], [5, 2], [4, 3], [5, 4], [2, 3], [3, 4], [5, 3]]); return { q: `x is multiplied by ${p}/${q2}. In inverse proportion, what is y multiplied by?`, a: `${q2}/${p}`, parts: [{ t: "num", v: q2 / p, label: "y is multiplied by", ...ALT(q2 / p) }] }; },
      "1-green-2": () => { const a = int(2, 5), s = pick([2, 3, 4]), y = s * int(2, 6); return { q: "Look at the table. x and y are inversely proportional. Find the missing y.", a: `${y / s}`, parts: [{ t: "num", v: y / s, label: "y" }], graph: PT(["x", "y"], [[a, y], [a * s, "?"]], { down: [{ from: 0, to: 1, t: `× ${s}` }] }) }; },
      "1-yellow-0": () => { const [w, u] = pick(W), s = pick([2, 3, 4]), b = int(2, 4), t = int(3, 9), a = b * s; return { q: `${a} ${w} take ${t} ${u}. How long do ${b} ${w} take?`, a: `${t * s} ${u}`, parts: [{ t: "num", v: t * s, label: u[0].toUpperCase() + u.slice(1) }] }; },
      "1-yellow-1": () => { const [a, b] = pick([[4, 6], [2, 3], [6, 9], [4, 10], [3, 4], [6, 8]]), g = G2(a, b), t = (a / g) * (b / g) * int(1, 3) * (a > b ? 1 : 1), T = (b / g) * int(2, 5); return { q: `${a} workers take ${T} days. What is the scale factor from ${a} workers to ${b} workers? How many days do ${b} workers take?`, a: `${frac(b, a)}; ${d((T * a) / b)}`, parts: [{ t: "num", v: b / a, label: "Scale factor", ...ALT(b / a) }, { t: "num", v: r3((T * a) / b), label: "Days" }] }; },
      "1-yellow-2": () => { const [a, b] = pick([[6, 9], [4, 6], [4, 10], [6, 8], [10, 4], [9, 6]]), y = b * int(1, 4); return { q: `y is inversely proportional to x. When x = ${a}, y = ${y}. Find y when x = ${b}.`, a: `${d((a * y) / b)}`, parts: [{ t: "num", v: r3((a * y) / b), label: "y" }] }; },
      "1-red-0": () => { const [a, b] = pick([[6, 4], [9, 6], [8, 6], [10, 4], [6, 9]]), T = b * int(1, 4); return { q: `${a} workers take ${T} days. How long would ${b} workers take?`, a: `${d((a * T) / b)} days`, parts: [{ t: "num", v: r3((a * T) / b), label: "Days" }] }; },
      "1-red-1": () => { const [a, b] = pick([[4, 10], [6, 9], [4, 6], [10, 4], [8, 12]]), y = b * int(1, 3); return { q: `y is inversely proportional to x. x goes from ${a} to ${b}. What is the scale factor for x? When x = ${a}, y = ${y}. Find y when x = ${b}.`, a: `${frac(b, a)}; ${d((a * y) / b)}`, parts: [{ t: "num", v: b / a, label: "Scale factor", ...ALT(b / a) }, { t: "num", v: r3((a * y) / b), label: "y" }] }; },
      "1-red-2": () => { const [p, t1, t2] = pick([[8, 15, 12], [6, 10, 12], [12, 5, 6], [4, 15, 10], [10, 6, 4], [9, 4, 6], [6, 8, 12], [15, 4, 6], [5, 12, 10]]); return { q: `A job takes ${p} people ${t1} days. It must be done in ${t2} days. How many people are needed?`, a: `${(p * t1) / t2}`, parts: [{ t: "num", v: (p * t1) / t2, label: "People" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Workers × time.", look: [/take/] },
    "0-green-1": { how: 0, t: "Total work ÷ workers.", look: [/A job is/] },
    "0-green-2": { how: 0, t: "Multiply the full row, then divide.", look: [/Look at the table/] },
    "0-yellow-0": { how: 0, t: "Find the total work, then divide.", look: [/take/] },
    "0-yellow-1": { how: 1, t: "Distance first: speed × time.", look: [/journey/] },
    "0-yellow-2": { how: 2, t: "The prize stays the same. Divide it.", look: [/prize/] },
    "0-red-0": { how: 2, t: "Find the tap-hours, then divide.", look: [/taps/] },
    "0-red-1": { how: 1, t: "Distance = speed × time. Then ÷ the new speed.", look: [/journey/] },
    "0-red-2": { how: 0, t: "Dog-days of food. How many dogs now?", look: [/dogs/] },
    "1-green-0": { how: 0, t: "The reciprocal of the scale factor.", look: [/x is/] },
    "1-green-1": { how: 1, t: "Flip the fraction.", look: [/multiplied by/] },
    "1-green-2": { how: 0, t: "x × s, so y ÷ s.", look: [/Look at the table/] },
    "1-yellow-0": { how: 0, t: "Fewer workers: more time. By the same factor.", look: [/take/] },
    "1-yellow-1": { how: 1, t: "new ÷ old for the workers. Then flip it for the days.", look: [/scale factor/] },
    "1-yellow-2": { how: 2, t: "Scale factor for x, then the reciprocal for y.", look: [/inversely/] },
    "1-red-0": { how: 1, t: "Workers × a fraction. Days × its reciprocal.", look: [/take/] },
    "1-red-1": { how: 2, t: "new ÷ old, then flip it for y.", look: [/goes from/] },
    "1-red-2": { how: 1, t: "Person-days, then ÷ the new days.", look: [/must be done/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Workers and time generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: whole-number scale factors. Medium: speed and time. Hard: fraction scale factors.",
  make(level) {
    const R = U8.R, P = U8.pick;
    if (level === "easy") { const b = R(2, 4), s = P([2, 3]), t = R(2, 8); return { q: `${b * s} workers take ${t} days. How long do ${b} workers take?`, ans: t * s, work: `Workers ÷ ${s}, so days × ${s}: ${t * s}.` }; }
    if (level === "medium") { const [a, b, T] = P([[40, 60, 3], [30, 40, 4], [50, 75, 3], [60, 40, 2], [30, 45, 3]]); return { q: `A journey takes ${T} hours at ${a} km/h. How long does it take at ${b} km/h?`, ans: (a * T) / b, work: `${a} × ${T} = ${a * T} km. ${a * T} ÷ ${b} = ${(a * T) / b}.` }; }
    const [a, b] = P([[4, 6], [6, 4], [6, 9], [9, 6], [4, 10]]), T = b * R(1, 4); return { q: `${a} workers take ${T} days. How long do ${b} workers take?`, ans: (a * T) / b, spec: PT(["Workers", "Days"], [[a, T], [b, "?"]], { down: [{ from: 0, to: 1, t: `× ${frac(b, a)}` }] }), work: `Workers × ${frac(b, a)}, so days × ${frac(a, b)}: ${T} × ${frac(a, b)} = ${d((a * T) / b)}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice table", sub: "Table 1 is for Bronze 1–3, Silver 1 and Gold 1.", items: [{ label: "Table 1: workers and days for one job", spec: PT(["Workers", "Days"], [[1, 24], [2, "?"], [3, 8], [4, "?"], [6, "?"], [8, 3], [12, "?"]]) }] };

// ---------- Build it up: scale factors in inverse proportion ----------
const BUILDUP = (() => {
  const R = U8.R, P = U8.pick;
  const mix = () => { const [a, b] = P([[4, 6], [6, 4], [6, 9], [9, 6], [4, 10], [10, 4], [8, 12]]), T = b * R(1, 4); return { a, b, T, s: b / a, r: a / b, ans: (a * T) / b }; };
  const pic = (M) => PT(["Workers", "Days"], [[M.a, M.T], [M.b, "?"]], { down: [{ from: 0, to: 1, t: "× ?" }] });
  const q = (M) => `${M.a} workers take ${M.T} days. How long do ${M.b} workers take?`;
  const s1 = (M) => ({ kind: "num", ans: M.s, ...ALT(M.s), label: "Scale factor for the <b>workers</b>", why: () => `${M.b} ÷ ${M.a} = ${frac(M.b, M.a)}.`, hint: "new ÷ old" });
  const s2 = (M) => ({ kind: "num", ans: M.r, ...ALT(M.r), label: "Scale factor for the <b>days</b>", why: () => `The reciprocal: ${frac(M.a, M.b)}.`, hint: "flip it" });
  const s3 = (M) => ({ kind: "num", ans: M.ans, label: "Days", why: () => `${M.T} × ${frac(M.a, M.b)} = ${d(M.ans)}.`, hint: "multiply" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Workers", "New: the scale factor for the workers.", (M) => [s1(M)]),
    card("Flip it", "New: the reciprocal for the days.", (M) => [s1(M), s2(M)]),
    card("Answer", "New: multiply the days.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "days × ", ans: M.r, ...ALT(M.r), why: () => "Reciprocal.", hint: "flip" },
        { kind: "num", pre: "days =", ans: M.ans, why: () => "Multiply.", hint: "multiply" }] }] }; } },
  ];
  return { 1: { title: "inverse scale factors", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
