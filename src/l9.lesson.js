// L9 Parallel and perpendicular lines: lesson-specific interactive code
// ---------- explorer (parallel and perpendicular grid) ----------
function mountExplorer(host) {
  host.innerHTML = `<div class="explorer">
    <div class="stagebox"><canvas aria-label="Grid with two lines you can drag"></canvas></div>
    <div class="ctl">
      <div class="row"><span class="tag" style="background:var(--a)">A</span><input type="text" data-k="A" aria-label="Equation of line A"><button data-go="A">Draw</button></div>
      <div class="row"><span class="tag" style="background:var(--b)">B</span><input type="text" data-k="B" aria-label="Equation of line B"><button data-go="B">Draw</button></div>
      <div class="err"></div>
      <div class="status"></div>
      <div class="row"><button data-act="par">Make B parallel</button><button data-act="perp">Make B perpendicular</button><button data-act="turn" class="primary">Turn B 90°</button><button data-act="reset">Start again</button></div>
      <div class="muted small">Drag a dot to turn a line. Drag the middle of a line to slide it.</div>
    </div></div>`;
  const q = (s) => host.querySelector(s);
  const start = () => ({ A: { p: { x: 0, y: 1 }, q: { x: 2, y: 5 } }, B: { p: { x: 0, y: -4 }, q: { x: 2, y: 0 } } });
  let S = start(), anim = null;
  const lineOf = (k) => lineThrough(S[k].p, S[k].q);
  const dir = (k) => ({ dx: S[k].q.x - S[k].p.x, dy: S[k].q.y - S[k].p.y });
  function status() {
    const A = lineOf("A"), B = lineOf("B"), da = dir("A"), db = dir("B");
    const dot = da.dx * db.dx + da.dy * db.dy, cross = da.dx * db.dy - da.dy * db.dx;
    const ma = gradientOf(A), mb = gradientOf(B), st = q(".status");
    const same = Math.abs(cross) < 1e-9 && Math.abs((A.A * B.C - B.A * A.C)) < 1e-9 && Math.abs((A.B * B.C - B.B * A.C)) < 1e-9;
    const fmt = (m) => (isFinite(m) ? Frac.text(m) : "undefined");
    const prod = isFinite(ma) && isFinite(mb) ? `${Frac.text(ma)} × ${mb < 0 ? "(" + Frac.text(mb) + ")" : Frac.text(mb)} = ${Frac.text(ma * mb)}` : "";
    if (same) { st.style.background = "var(--warn)"; st.innerHTML = "Same line<small>Both equations describe one line.</small>"; }
    else if (Math.abs(cross) < 1e-9) { st.style.background = "var(--good)"; st.innerHTML = `Parallel<small>Both gradients are ${fmt(ma)}. They never meet.</small>`; }
    else if (Math.abs(dot) < 1e-9) { st.style.background = "var(--b)"; st.innerHTML = `Perpendicular<small>${prod || "Horizontal and vertical"}: they meet at 90°.</small>`; }
    else { st.style.background = "var(--muted)"; st.innerHTML = `Neither<small>Gradients ${fmt(ma)} and ${fmt(mb)}. ${prod ? prod + ", not −1." : ""} They meet at about ${Math.round(Math.atan2(Math.abs(cross), Math.abs(dot)) * 180 / Math.PI)}°.</small>`; }
    for (const k of ["A", "B"]) { const inp = q(`input[data-k=${k}]`); if (document.activeElement !== inp) inp.value = eqText(lineOf(k)); }
  }
  const g = new Grid(q("canvas"), {
    onDraw(G) {
      for (const k of ["A", "B"]) G.line(lineOf(k), G.css(k === "A" ? "--a" : "--b"), 4);
      for (const k of ["A", "B"]) {
        const L2 = S[k]; if (Math.abs(L2.q.x - L2.p.x) > 1e-9 && Math.abs(L2.q.y - L2.p.y) > 1e-9) { const [a, b] = L2.p.x < L2.q.x ? [L2.p, L2.q] : [L2.q, L2.p]; G.triangle(a, b, G.css(k === "A" ? "--a" : "--b")); }
        G.dot(L2.p.x, L2.p.y, G.css(k === "A" ? "--a" : "--b"), 9, true); G.dot(L2.q.x, L2.q.y, G.css(k === "A" ? "--a" : "--b"), 9, true);
      }
      status();
    },
  });
  for (const k of ["A", "B"]) {
    g.handles.push({ get: () => S[k].p, set: (w) => { if (w.x !== S[k].q.x || w.y !== S[k].q.y) S[k].p = { x: w.x, y: w.y }; } });
    g.handles.push({ get: () => S[k].q, set: (w) => { if (w.x !== S[k].p.x || w.y !== S[k].p.y) S[k].q = { x: w.x, y: w.y }; } });
    g.handles.push({
      hit(px, py) { const a = S[k], ax = g.sx(a.p.x), ay = g.sy(a.p.y), bx = g.sx(a.q.x), by = g.sy(a.q.y), dx = bx - ax, dy = by - ay, t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1); if (Math.hypot(px - ax, py - ay) < 22 || Math.hypot(px - bx, py - by) < 22) return 99; return Math.hypot(px - ax - t * dx, py - ay - t * dy) + 6; },
      get: () => S[k].p, start: () => ({ p: { ...S[k].p }, q: { ...S[k].q } }),
      set: (w, o) => { S[k].p = { x: o.p.x + w.dx, y: o.p.y + w.dy }; S[k].q = { x: o.q.x + w.dx, y: o.q.y + w.dy }; },
    });
  }
  host.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => fromEq(b.dataset.go)));
  host.querySelectorAll("input[data-k]").forEach((i) => (i.onkeydown = (e) => { if (e.key === "Enter") fromEq(i.dataset.k); e.stopPropagation(); }));
  function fromEq(k) {
    const r = parseLine(q(`input[data-k=${k}]`).value);
    if (r.error) { q(".err").textContent = `${k}: ${r.error}`; return; }
    q(".err").textContent = "";
    if (isVertical(r)) { const x = r.C / r.A; S[k] = { p: { x, y: 0 }, q: { x, y: 2 } }; }
    else { const m = gradientOf(r), c = interceptOf(r), f = Frac.approx(m, 6); S[k] = { p: { x: 0, y: c }, q: { x: f ? f[1] : 1, y: c + (f ? f[0] : m) } }; }
    g.draw();
  }
  host.querySelector("[data-act=par]").onclick = () => { const d = dir("A"); S.B.q = { x: S.B.p.x + d.dx, y: S.B.p.y + d.dy }; g.draw(); };
  host.querySelector("[data-act=perp]").onclick = () => { const d = dir("A"); S.B.q = { x: S.B.p.x - d.dy, y: S.B.p.y + d.dx }; g.draw(); };
  host.querySelector("[data-act=reset]").onclick = () => { S = start(); q(".err").textContent = ""; g.draw(); };
  host.querySelector("[data-act=turn]").onclick = () => {
    if (anim) return;
    const piv = { ...S.B.p }, v0 = { x: S.B.q.x - piv.x, y: S.B.q.y - piv.y }, t0 = performance.now();
    const dur = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900;
    const step = (now) => {
      const t = dur ? Math.min(1, (now - t0) / dur) : 1, a = (Math.PI / 2) * (1 - Math.cos(Math.PI * t)) / 2;
      S.B.q = { x: piv.x + v0.x * Math.cos(a) - v0.y * Math.sin(a), y: piv.y + v0.x * Math.sin(a) + v0.y * Math.cos(a) };
      if (t >= 1) { S.B.q = { x: piv.x - v0.y, y: piv.y + v0.x }; anim = null; g.draw(); return; }
      g.draw(); anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  };
  return g;
}


const KWVIZ = {
  gradient: (t) => {
    const ms = [0.5, 1, 2, 3, -1, -2, 0.5], seg = (t / 2.2) % (ms.length - 1), i = Math.floor(seg), u = ease(Math.min(1, (seg - i) * 1.6));
    const m = ms[i] + (ms[i + 1] - ms[i]) * u;
    return { spec: { lines: [{ m, c: 0, width: 3.4 }], tris: [{ x1: 0, y1: 0, x2: 2, y2: 2 * m, short: true, runL: "run 2", riseL: `rise ${f1(2 * m)}` }], pts: [{ x: 0, y: 0 }, { x: 2, y: 2 * m }] },
      cap: `Gradient = rise ÷ run = ${f1(2 * m)} ÷ 2 = <b>${f1(m)}</b><br><span class="muted">Steeper line, bigger gradient. Going downhill, the gradient is negative.</span>` };
  },
  "rise and run": (t) => {
    const k = 1 + (Math.floor(t / 1.6) % 3), u = ease(Math.min(1, (t % 1.6) / 0.8)), run = Math.max(0.15, k * u);
    return { spec: { lines: [{ m: 2, c: -1, width: 3 }], tris: [{ x1: -1, y1: -3, x2: -1 + run, y2: -3 + 2 * run, runL: `run ${f1(run)}`, riseL: `rise ${f1(2 * run)}` }], pts: [{ x: -1, y: -3 }, { x: -1 + run, y: -3 + 2 * run, color: "accent3" }] },
      cap: `Run = how far across: <b>${f1(run)}</b><br>Rise = how far up: <b>${f1(2 * run)}</b><br><span class="muted">However far you go, rise ÷ run = 2 for this line.</span>` };
  },
  parallel: (t) => {
    const m = 1.6 * Math.sin(t / 1.4);
    return { spec: { lines: [{ m, c: 2, width: 3.4 }, { m, c: -2, color: "accent3", width: 3.4 }] },
      cap: `Both lines have gradient <b>${f1(m)}</b>.<br><span class="muted">Same gradient: they point the same way and never meet, however they turn.</span>` };
  },
  perpendicular: (t) => {
    const P = [[2, "2", "−½"], [3, "3", "−⅓"], [1, "1", "−1"], [0.5, "½", "−2"], [2, "2", "−½"]];
    const seg = (t / 2.4) % (P.length - 1), i = Math.floor(seg), u = ease(Math.min(1, (seg - i) * 2.2));
    const a0 = Math.atan(P[i][0]), a1 = Math.atan(P[i + 1][0]), m = Math.tan(a0 + (a1 - a0) * u), n = -1 / m;
    const q = u < 1 ? P[i] : P[i + 1];
    return { spec: { lines: [{ m, c: 0, width: 3.4 }, { m: n, c: 0, color: "accent3", width: 3.4 }], ras: [{ x: 0, y: 0, ax: 1, ay: m, bx: -m, by: 1 }] },
      cap: `Gradients <b>${q[1]}</b> and <b>${q[2]}</b><br>${tex(`${q[1]} × (${q[2]}) = −1`)}<br><span class="muted">The lines turn together and always meet at 90°.</span>` };
  },
  "negative reciprocal": (t) => {
    const st = Math.floor(t / 1.6) % 5;
    const steps = ["Start with the gradient: <b>3</b>", `Write it as a fraction: <b>${tex("³⁄₁")}</b>`, `Flip it: <b>${tex("⅓")}</b>`, `Change the sign: <b>${tex("−⅓")}</b>`, `Check: ${tex("3 × (−⅓) = −1")}<br>so the lines are perpendicular`];
    const lines = [{ m: 3, c: 0, width: 3.4 }]; if (st === 4) lines.push({ m: -1 / 3, c: 0, color: "accent3", width: 3.4 });
    return { spec: { lines, ras: st === 4 ? [{ x: 0, y: 0, ax: 1, ay: 3, bx: -3, by: 1 }] : [] }, cap: `<span class="kw-step">${st < 4 ? `Step ${st + 1}` : "Check"}</span><br>${steps[st]}` };
  },
};

// ---------- objective title animations (cycle.sectionAnim names one of these) ----------
// each returns { spec, step, cap } for time t in seconds; the loop repeats forever
const SECVIZ = {
  parallel: (t) => {
    const T = t % 15, A = { m: 2, c: 1, label: "A", lx: 0.95, ly: 4.3, width: 3.6 };
    let m = 2, c, step, cap;
    if (T < 7) { // slide B up and down: gradient never changes
      c = -1.5 + 2.6 * Math.sin((T / 7) * 2 * Math.PI);
      step = "Same gradient";
      cap = `A: <b>y = 2x + 1</b><br>B: <b>y = 2x ${c < -0.05 ? "−" : "+"} ${f1(Math.abs(c)).replace("−", "")}</b><br><span class="muted">Slide B up or down. Both still go up 2 for every 1 across, so they never meet.</span>`;
    } else if (T < 12) { // tilt B to gradient 1: now they cross
      c = -1.5; const u = T < 9 ? ease((T - 7) / 2) : T < 10.5 ? 1 : 1 - ease((T - 10.5) / 1.5);
      m = 2 - u; step = "Change the gradient";
      cap = `A: gradient <b>2</b><br>B: gradient <b>${f1(m)}</b><br><span class="muted">${m < 1.95 ? "Different gradients: the lines cross at the green dot, so they are <b>not</b> parallel." : "Watch what happens when B's gradient changes."}</span>`;
    } else { c = -1.5; step = "Parallel"; cap = `A and B both have gradient <b>2</b>.<br><span class="muted">Parallel lines have equal gradients. Where they cross the y-axis doesn't matter.</span>`; }
    const B = { m, c, color: "accent3", label: "B", lx: 3.2, ly: Math.min(4.4, 3.2 * m + c - 1.3), width: 3.6 };
    const spec = { lines: [A, B], tris: [{ x1: -2.5, y1: -4, x2: -1.5, y2: -2, runL: "1", riseL: "2", short: true }, { x1: 1, y1: m + c, x2: 2, y2: 2 * m + c, runL: "1", riseL: f1(m), color: "accent3", short: true }], pts: [], txt: [] };
    if (m < 1.95) { const x = (c - 1) / (2 - m), y = 2 * x + 1; if (Math.abs(x) < 4.8 && Math.abs(y) < 4.8) { spec.pts.push({ x, y, color: "accent2" }); } }
    return { spec, step, cap };
  },
  perpendicular: (t) => {
    // [up, across, gradient P, gradient Q]; the lines meet at (1, 1), away from the axes
    const P = [[2, 1, "2", "−½"], [3, 1, "3", "−⅓"], [1, 2, "½", "−2"]], D = 6.5, h = 1, k0 = 1;
    const k = Math.floor(t / D) % P.length, T = t % D, [a, b, gp, gq] = P[k], m = a / b;
    const th = T < 1.6 ? 0 : T < 3.4 ? (Math.PI / 2) * ease((T - 1.6) / 1.8) : Math.PI / 2, cs = Math.cos(th), sn = Math.sin(th);
    const R = ([x, y]) => [h + x * cs - y * sn, k0 + x * sn + y * cs];
    const done = T >= 3.4;
    const py = 1 + 3.3 * m - 0.7, ppos = py <= 4.6 ? [4.3, py] : [1 + 3.4 / m + 0.3, 4.4];
    const spec = { lines: [{ m, c: k0 - m * h, label: "P", lx: ppos[0], ly: ppos[1], width: 3.6 }], polys: [], txt: [] };
    if (done) spec.polys.push({ pts: [[h, k0], [h + b, k0], [h + b, k0 + a]], color: "accent1", dash: true, fill: 0.06, opacity: 0.5 });
    spec.polys.push({ pts: [[0, 0], [b, 0], [b, a]].map(R), color: done ? "accent3" : "accent1", fill: 0.2 });
    if (done) {
      const qy = 1 + 5.5 / m + 0.6, qpos = qy <= 4.6 ? [-4.5, qy] : [1 - m * 3.5 - 0.75, 4.5];
      spec.lines.push({ m: -1 / m, c: k0 + h / m, color: "accent3", label: "Q", lx: qpos[0], ly: qpos[1], width: 3.6 });
      spec.ras = [{ x: h, y: k0, ax: 1, ay: m, bx: -m, by: 1 }];
      const acx = h - a / 2; // keep the label off the y-axis numbers
      spec.txt.push({ x: Math.abs(acx) < 0.75 ? acx - 0.75 : acx, y: k0 + b + 0.5, t: `across ${a}`, color: "accent3" }, { x: h + 0.2 + (m >= 1 ? b / (2 * m) + 0.15 : 0), y: k0 + b * (m >= 1 ? 0.5 : 0.72), t: `down ${b}`, color: "accent3", anchor: "start" });
    } else {
      const [ax, ay] = R([b / 2, -0.45]), [ux, uy] = R([b + 0.25, a / 2]);
      spec.txt.push({ x: ax, y: ay, t: `across ${b}`, color: "accent1" }, { x: ux, y: uy, t: `up ${a}`, color: "accent1", anchor: th > 0.6 ? "middle" : "start" });
    }
    const step = T < 1.6 ? "1 · Line P" : T < 3.4 ? "2 · Turn the triangle" : "3 · Line Q";
    const cap = T < 1.6 ? `P goes across <b>${b}</b>, up <b>${a}</b>.<br>Gradient of P = <b>${gp}</b>`
      : T < 3.4 ? `Turn the triangle 90° about the point where the lines meet.<br><span class="muted">Same triangle, just turned.</span>`
      : `Q goes across <b>${a}</b>, down <b>${b}</b>.<br>Gradient of Q = <b>${gq}</b><br>${gp} × (${gq}) = <b>−1</b><br><span class="muted">Flip the gradient and change the sign.</span>`;
    return { spec, step, cap };
  },
};

// ---------- similar questions for Part 1 and 2 activities (after three wrong answers) ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const R = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const g = gcd(Math.abs(p), q) || 1; return [p / g, q / g]; };
  const V = (r) => r[0] / r[1];
  const mul = (a, b) => R(a[0] * b[0], a[1] * b[1]);
  const VUL = { "1/2": "½", "1/3": "⅓", "2/3": "⅔", "1/4": "¼", "3/4": "¾", "1/5": "⅕", "2/5": "⅖", "3/5": "⅗", "4/5": "⅘", "1/6": "⅙", "5/6": "⅚", "1/8": "⅛" };
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUB = "₀₁₂₃₄₅₆₇₈₉";
  const sup = (n) => String(n).split("").map((d) => SUP[+d]).join(""), sub = (n) => String(n).split("").map((d) => SUB[+d]).join("");
  const neg = (n) => (n < 0 ? "−" : "");
  const s = (n) => neg(n) + Math.abs(n);
  const ssf = (p, q) => `${neg(p)}${sup(Math.abs(p))}⁄${sub(q)}`; // e.g. ³⁄₁, written as a fraction on purpose
  const fr = (r) => { r = R(r[0], r[1]); if (r[1] === 1) return s(r[0]); const k = `${Math.abs(r[0])}/${r[1]}`; return neg(r[0]) + (VUL[k] || `${sup(Math.abs(r[0]))}⁄${sub(r[1])}`); };
  const pfr = (r) => (V(r) < 0 ? `(${fr(r)})` : fr(r));
  const coef = (r) => { r = R(r[0], r[1]); if (r[0] === r[1]) return "x"; if (r[0] === -r[1]) return "−x"; return `${fr(r)}x`; };
  const cTail = (c) => (c === 0 ? "" : c > 0 ? ` + ${c}` : ` − ${-c}`);
  const eq = (m, c) => `y = ${coef(m)}${cTail(c)}`;
  const rev = (m, c) => { m = R(m[0], m[1]); const a = coef([Math.abs(m[0]), m[1]]); return `y = ${s(c)} ${m[0] < 0 ? "−" : "+"} ${a}`; };
  const eqA = (m, c) => { m = R(m[0], m[1]); return `y = ${m[1] === 1 ? m[0] : `${m[0]}/${m[1]}`}x + ${c}`; };
  const pt = (x, y) => `(${s(x)}, ${s(y)})`;
  // label a line inside the −5..5 grid
  const lab = (m, c) => { for (const x of [-4.2, 4.2, -3.2, 3.2, -2.2, 2.2, -1.2]) { const y = V(m) * x + c; if (Math.abs(y) <= 4.1) return { lx: x + 0.2, ly: y + 0.5 }; } return { lx: 0.3, ly: c + 0.5 }; };
  function make(slot, seed) {
    const r = rng(seed), pick = (a) => a[Math.floor(r() * a.length)], yes = (p) => r() < p, int = (a, b) => a + Math.floor(r() * (b - a + 1));
    const nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    const G = {
      // Q1 is always a parallel pair; Q2 is always a NOT parallel pair (usually same digits, opposite sign)
      "0-green-0": () => {
        const a = nz(-6, 6);
        return { q: `Line A has gradient ${s(a)}. Line B has gradient ${s(a)}. Are they parallel?`, a: "Yes: the gradients are equal", parts: [{ t: "yn", v: true }] };
      },
      "0-green-1": () => {
        const a = nz(-5, 5), y = yes(0.6), mB = y ? a : pick([a + 1, a - 1, -a].filter((x) => x !== 0 && x !== a)), run = int(1, 3), rise = mB * run;
        return { q: `Line A has gradient ${s(a)}. Line B goes ${rise > 0 ? "up" : "down"} ${Math.abs(rise)} for every ${run} across. Are they parallel?`, a: `B: ${s(rise)} ÷ ${run} = ${s(mB)}, so ${y ? "yes: parallel" : `no: A's gradient is ${s(a)}`}`, parts: [{ t: "num", v: mB, label: "Gradient of B" }, { t: "yn", v: y, label: "Parallel?" }] };
      },
      "0-green-2": () => {
        const m = pick([2, 3, 4, 5, 6, -2, -3, -4, -5]), c1 = nz(-7, 7); let c2; do c2 = nz(-7, 7); while (c2 === c1);
        const y = yes(0.7), m2 = y ? m : pick([m + 1, m - 1, -m].filter((x) => x !== 0 && x !== m));
        return { q: `${eq([m, 1], c1)} has gradient ${s(m)}. What is the gradient of ${eq([m2, 1], c2)}? Are the lines parallel?`, a: `${s(m2)}, so ${y ? "yes: parallel" : "no: not parallel"}`, parts: [{ t: "num", v: m2, label: "Gradient" }, { t: "yn", v: y, label: "Parallel?" }] };
      },
      "0-yellow-0": () => {
        let m, c, d; do { m = nz(-8, 8); c = nz(-8, 8); d = nz(-8, 8); } while (Math.abs(m) < 2 || Math.abs(c) < 2 || m === c || d === c || m === -c);
        const L1 = eq([m, 1], c), L2 = eq([c, 1], m), L3 = eq([m, 1], d);
        const order = [L1, L2, L3].sort(() => r() - 0.5), pairs = [[0, 1], [0, 2], [1, 2]];
        const opts = pairs.map(([i, j]) => `${order[i]} and ${order[j]}`);
        const v = pairs.findIndex(([i, j]) => [order[i], order[j]].includes(L1) && [order[i], order[j]].includes(L3));
        return { q: `Which two are parallel: ${order.join(", ")}?`, a: opts[v], parts: [{ t: "choice", opts, v }] };
      },
      "0-yellow-1": () => {
        const mA = nz(-5, 5), y = yes(0.5), mB = y ? mA : pick([mA + 1, mA - 1, mA + 2].filter((x) => x !== 0 && x !== mA)), run = int(1, 3), x1 = int(-3, 2), y1 = int(-4, 4), c = nz(-6, 6);
        return { q: `Line A is ${eq([mA, 1], c)}. Line B goes through ${pt(x1, y1)} and ${pt(x1 + run, y1 + mB * run)}. Are A and B parallel?`, a: `${y ? "Yes" : "No"}: B's gradient is ${s(mB * run)} ÷ ${run} = ${s(mB)}${y ? ", the same as A" : `, but A's gradient is ${s(mA)}`}`, parts: [{ t: "num", v: mB, label: "Gradient of B" }, { t: "yn", v: y, label: "Parallel?" }] };
      },
      "0-yellow-2": () => {
        const G2 = [[1, 2], [1, 1], [2, 1], [-1, 2], [-1, 1], [-2, 1], [1, 3], [-1, 3]];
        const line = (m, c) => { const t = Math.abs(m[1]) >= 3 ? 1 : pick([1, 2]); let x2 = m[1] * t, y2 = c + m[0] * t; if (Math.abs(y2) > 4.5 || x2 > 4.5) { x2 = m[1]; y2 = c + m[0]; } return [[0, c], [x2, y2]]; };
        const mP = pick(G2), y = yes(0.6), mQ = y ? mP : pick(G2.filter((g) => V(g) !== V(mP)));
        const cP = int(-3, 3); let cQ; do cQ = int(-3, 3); while (Math.abs(cQ - cP) < 2);
        const P = line(mP, cP), Q = line(mQ, cQ);
        const graphSpec = { lines: [Object.assign({ m: V(mP), c: cP, label: "P", lfs: 10 }, lab(mP, cP)), Object.assign({ m: V(mQ), c: cQ, color: "accent3", label: "Q", lfs: 10 }, lab(mQ, cQ))], pts: [{ x: P[0][0], y: P[0][1] }, { x: P[1][0], y: P[1][1] }, { x: Q[0][0], y: Q[0][1], color: "accent3" }, { x: Q[1][0], y: Q[1][1], color: "accent3" }] };
        return { q: `Lines P (through ${pt(...P[0])} and ${pt(...P[1])}) and Q (through ${pt(...Q[0])} and ${pt(...Q[1])}) on the graph: find both gradients. Are they parallel?`, a: `P: ${fr(mP)} and Q: ${fr(mQ)}, so ${y ? "parallel" : "not parallel"}`, parts: [{ t: "num", v: V(mP), label: "Gradient of P" }, { t: "num", v: V(mQ), label: "Gradient of Q" }, { t: "yn", v: y, label: "Parallel?" }], graph: graphSpec };
      },
      "0-red-0": () => {
        const m = pick([[2, 1], [3, 1], [-2, 1], [-4, 1], [5, 1], [1, 2], [-1, 2], [2, 3], [-3, 4]]), c = nz(-6, 6); let k; do k = nz(-6, 6); while (k === c);
        return { q: `Write the equation of a line parallel to ${eq(m, c)} that crosses the y-axis at ${s(k)}.`, a: eq(m, k), parts: [{ t: "eq", v: eqA(m, k), label: "Equation" }] };
      },
      "0-red-1": () => {
        const mA = nz(-4, 4), y = yes(0.6), mB = y ? mA : pick([mA + 1, mA - 1, -mA].filter((x) => x !== 0 && x !== mA));
        const ra = int(1, 3), rb = int(1, 3), xa = int(-3, 1), ya = int(-3, 3), xb = int(-2, 2), yb = int(-3, 3);
        return { q: `Line A goes through ${pt(xa, ya)} and ${pt(xa + ra, ya + mA * ra)}. Line B goes through ${pt(xb, yb)} and ${pt(xb + rb, yb + mB * rb)}. Are they parallel? Show how you know.`, a: `A: ${s(mA * ra)} ÷ ${ra} = ${s(mA)}. B: ${s(mB * rb)} ÷ ${rb} = ${s(mB)}. ${y ? "Same gradient, so parallel" : "Different gradients, so not parallel"}`, parts: [{ t: "num", v: mA, label: "Gradient of A" }, { t: "num", v: mB, label: "Gradient of B" }, { t: "yn", v: y, label: "Parallel?" }] };
      },
      "0-red-2": () => {
        const m = pick([2, 3, 4, 5, -2, -3, -4]), c = nz(-6, 6), kind = pick(["same", "par", "cross"]);
        let d; do d = nz(-6, 6); while (d === c);
        const n = pick([m + 1, -m, m - 1].filter((x) => x !== 0 && x !== m));
        const L2 = kind === "same" ? rev([m, 1], c) : kind === "par" ? rev([m, 1], d) : rev([n, 1], c);
        const v = { par: 0, cross: 1, same: 2 }[kind];
        const a = { same: "They are the same line: same gradient and same y-intercept, so they lie on top of each other", par: `Parallel: both have gradient ${s(m)}, but they cross the y-axis at ${s(c)} and ${s(d)}`, cross: `They cross: the gradients are ${s(m)} and ${s(n)}` }[kind];
        return { q: `Are ${eq([m, 1], c)} and ${L2} parallel? Explain.`, a, parts: [{ t: "choice", opts: ["Yes, they are parallel", "No, they cross", "They are the same line"], v }] };
      },
      "1-green-0": () => {
        const m = pick([2, 3, 4, 5, 6, 7, -2, -3, -4, -5]);
        return { q: `A line has gradient ${s(m)}. Write ${s(m)} as ${ssf(m, 1)}, flip it, then change the sign. What is the perpendicular gradient?`, a: `${ssf(m, 1)} flips to ${fr([1, m])}; change the sign: ${fr([-1, m])}`, parts: [{ t: "num", v: -1 / m, label: "Perpendicular gradient" }] };
      },
      "1-green-1": () => {
        const m = pick([2, 3, 4, 5, 6, -2, -3, -4, -5]), y = yes(0.65), o = y ? [-1, m] : [1, m], prod = mul([m, 1], o);
        return { q: `Work out ${s(m)} × ${pfr(o)}. Are ${s(m)} and ${fr(o)} perpendicular gradients?\nHint: perpendicular gradients multiply to −1.`, a: `${s(m)} × ${pfr(o)} = ${fr(prod)}, so ${y ? "yes" : "no"}`, parts: [{ t: "num", v: V(prod), label: `${s(m)} × ${pfr(o)}` }, { t: "yn", v: y, label: "Perpendicular?" }] };
      },
      "1-green-2": () => {
        const f = pick([[3, 4], [2, 5], [3, 5], [4, 5], [5, 2], [4, 3], [5, 3], [2, 7]]);
        return { q: `Find the gradient perpendicular to ${fr(f)} by filling in the steps.\nStep 1. Flip it: ______\nStep 2. Change the sign: ______`, a: `Flip: ${fr([f[1], f[0]])}. Change the sign: ${fr([-f[1], f[0]])}`, parts: [{ t: "num", v: f[1] / f[0], label: "Step 1: flip it" }, { t: "num", v: -f[1] / f[0], label: "Step 2: change the sign" }] };
      },
      "1-yellow-0": () => {
        const f = pick([[-2, 3], [-3, 4], [-2, 5], [-3, 2], [-4, 3], [-5, 2], [-4, 1], [-5, 1], [3, 4], [2, 5]]);
        return { q: `Write the gradient perpendicular to ${fr(f)}.`, a: fr([-f[1], f[0]]), parts: [{ t: "num", v: -f[1] / f[0], label: "Perpendicular gradient" }] };
      },
      "1-yellow-1": () => {
        const m = pick([2, 3, 4, 5, -2, -3, -4, -5]), y = yes(0.6), n = y ? [-1, m] : pick([[1, m], [-m, 1], [m, 1]]), c = nz(-5, 5), d = nz(-5, 5), prod = mul([m, 1], n);
        return { q: `Are ${eq([m, 1], c)} and ${eq(n, d)} perpendicular?`, a: `${y ? "Yes" : "No"}: ${s(m)} × ${pfr(n)} = ${fr(prod)}`, parts: [{ t: "yn", v: y }] };
      },
      "1-yellow-2": () => {
        const m = pick([2, 3, 4, -2, -3, -4]), y = yes(0.5), mB = y ? R(-1, m) : pick([R(-m, 1), R(1, m)]), c = nz(-4, 4), b0 = int(-3, 3);
        const t = mB[1] === 1 ? pick([1, 2]) : 1, x2 = mB[1] * t, y2 = b0 + mB[0] * t, prod = mul([m, 1], mB);
        return { q: `Line A is ${eq([m, 1], c)}. Line B goes through ${pt(0, b0)} and ${pt(x2, y2)}. Are A and B perpendicular?`, a: `${y ? "Yes" : "No"}: B's gradient is ${s(y2 - b0)} ÷ ${x2} = ${fr(mB)}, and ${s(m)} × ${pfr(mB)} = ${fr(prod)}${y ? "" : ", not −1"}`, parts: [{ t: "num", v: V(mB), label: "Gradient of B" }, { t: "yn", v: y, label: "Perpendicular?" }] };
      },
      "1-red-0": () => {
        const opts = [[2, 1], [1, 2], [3, 1], [1, 3], [-2, 1], [-1, 2], [1, 1], [-1, 1]];
        const mA = pick(opts), y = yes(0.5), perp = R(-mA[1], mA[0]);
        const near = [R(-mA[0], mA[1]), R(-mA[1] * 2, mA[0] * 3), R(-mA[1] * 3, mA[0] * 2)].filter((g) => V(g) !== V(perp) && Math.abs(g[0]) <= 3 && g[1] <= 3);
        const mB = y ? perp : pick(near), c = int(-1, 1);
        const end = (m) => { const q = m[1], p = m[0]; for (const t of [2, 1, -1, -2]) { const x = q * t, yy = c + p * t; if (Math.abs(x) <= 4 && Math.abs(yy) <= 4 && x !== 0) return [x, yy]; } return null; };
        const A2 = end(mA), B2 = end(mB), prod = mul(mA, mB);
        if (!A2 || !B2) return G["1-red-0"]();
        const graphSpec = { lines: [Object.assign({ m: V(mA), c, label: "A", lfs: 10 }, lab(mA, c)), Object.assign({ m: V(mB), c, color: "accent3", label: "B", lfs: 10 }, lab(mB, c))], pts: [{ x: 0, y: c }, { x: A2[0], y: A2[1] }, { x: B2[0], y: B2[1], color: "accent3" }] };
        return { q: `Lines A (through ${pt(0, c)} and ${pt(...A2)}) and B (through ${pt(0, c)} and ${pt(...B2)}) look perpendicular. Are they? Check with the gradients.`, a: `A: ${fr(mA)} and B: ${fr(mB)}. ${fr(mA)} × ${pfr(mB)} = ${fr(prod)}${y ? ", so perpendicular" : ", not −1, so not perpendicular"}`, parts: [{ t: "num", v: V(mA), label: "Gradient of A" }, { t: "num", v: V(mB), label: "Gradient of B" }, { t: "yn", v: y, label: "Perpendicular?" }], graph: graphSpec };
      },
      "1-red-1": () => {
        const m = pick([[2, 1], [3, 1], [5, 1], [-2, 1], [-3, 1], [1, 2], [-1, 3], [2, 3], [-3, 4]]), c = nz(-5, 5); let k; do k = nz(-5, 5); while (k === c);
        const pm = R(-m[1], m[0]);
        return { q: `Write the equation of a line perpendicular to ${eq(m, c)} that crosses the y-axis at ${s(k)}.`, a: eq(pm, k), parts: [{ t: "eq", v: eqA(pm, k), label: "Equation" }] };
      },
      "1-red-2": () => {
        const mA = pick([[2, 3], [3, 4], [2, 5], [-3, 2], [-4, 3], [3, 1], [-2, 1], [1, 4]]), mB = R(-mA[1], mA[0]), both = yes(0.6), mC = both ? mA : mB;
        const v = both ? 0 : 1;
        return { q: `Line A has gradient ${fr(mA)}. Line B is perpendicular to A. Line C is ${both ? "perpendicular" : "parallel"} to B. Find the gradients of B and C. What can you say about A and C?`, a: `B: ${fr(mB)}. C: ${fr(mC)}. ${both ? "A and C have the same gradient, so they are parallel" : `${fr(mA)} × ${pfr(mC)} = −1, so A and C are perpendicular`}`, parts: [{ t: "num", v: V(mB), label: "Gradient of B" }, { t: "num", v: V(mC), label: "Gradient of C" }, { t: "choice", opts: ["Parallel", "Perpendicular", "Neither"], v, label: "A and C are" }] };
      },
    };
    return G[slot] ? G[slot]() : null;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Parallel lines have exactly the same gradient, sign included.", look: ["num", /gradient/] },
    "0-green-1": { how: 1, t: "Gradient = rise ÷ run: how far B goes up (or down) for each step across. Then compare it with A's gradient.", look: ["num", /up/, /across/] },
    "0-green-2": { how: 0, t: "In y = mx + c the gradient is m, the number multiplying x.", look: ["m"] },
    "0-yellow-0": { how: 0, t: "Find each line's gradient: the number multiplying x. Which two match? Watch out for the numbers swapping places.", look: ["m"] },
    "0-yellow-1": { how: 1, t: "A's gradient is the number multiplying x. For B, work out rise ÷ run between its two points.", look: ["m", "pt"] },
    "0-yellow-2": { how: 2, t: "For each line, count the rise and the run between its two points. Gradient = rise ÷ run.", look: ["pt"] },
    "0-red-0": { how: 0, t: "Parallel means the same gradient. Crossing the y-axis at k means c = k.", look: ["m", "num", /crosses the/] },
    "0-red-1": { how: 2, t: "Work out rise ÷ run for each line, then compare the two gradients.", look: ["pt"] },
    "0-red-2": { how: 0, t: "Rewrite y = c + mx as y = mx + c. Compare the gradients first, then the y-intercepts.", look: ["m"] },
    "1-green-0": { how: 0, t: "Write the gradient over 1, swap the top and bottom, then change + to − (or − to +).", look: ["num", /flip it/, /change the sign/] },
    "1-green-1": { how: 1, t: "Multiply the two numbers. Perpendicular gradients multiply to −1.", look: ["num"] },
    "1-green-2": { how: 0, t: "Flip: the top and bottom swap places. Then change the sign: + becomes −.", look: ["num", /Flip it/, /Change the sign/] },
    "1-yellow-0": { how: 0, t: "Flip the fraction (swap top and bottom), then change the sign. A negative gradient gives a positive answer.", look: ["num"] },
    "1-yellow-1": { how: 1, t: "Multiply the two gradients. Only −1 means perpendicular.", look: ["m"] },
    "1-yellow-2": { how: 1, t: "A's gradient is the number multiplying x. Find B's gradient with rise ÷ run, then multiply the two gradients.", look: ["m", "pt"] },
    "1-red-0": { how: 1, t: "Find each gradient with rise ÷ run, then multiply them. Only −1 means perpendicular.", look: ["pt"] },
    "1-red-1": { how: 0, t: "Perpendicular gradient: flip and change the sign. Crossing the y-axis at k means c = k.", look: ["m", "num", /crosses the/] },
    "1-red-2": { how: 0, t: "Perpendicular: flip and change the sign. If you do that twice, what gradient do you get back to?", look: ["num", /perpendicular/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension: find the missing coordinate (random questions) ----------
const EXT = (() => {
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const R = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const g = gcd(Math.abs(p), q) || 1; return [p / g, q / g]; };
  const val = (r) => r[0] / r[1];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const chance = (p) => Math.random() < p;
  const K = (s) => { try { return window.katex ? katex.renderToString(s, { throwOnError: false }) : esc(s); } catch (e) { return esc(s); } };
  // numbers: integers, .5 decimals, or fractions
  const num = (v) => { const r = Math.round(v * 2) / 2; return (r < 0 ? "-" : "") + String(Math.abs(r)); };
  const paren = (v) => (v < 0 ? `(${num(v)})` : num(v));
  const frac = (r) => (r[1] === 1 ? num(r[0]) : `${r[0] < 0 ? "-" : ""}\\dfrac{${Math.abs(r[0])}}{${r[1]}}`);
  const fracParen = (r) => (r[0] < 0 ? `\\left(${frac(r)}\\right)` : frac(r));
  const coef = (r) => (r[0] === r[1] ? "x" : r[0] === -r[1] ? "-x" : `${frac(r)}x`);
  const plusC = (c) => (c === 0 ? "" : c > 0 ? ` + ${c}` : ` - ${-c}`);
  const pt = (x, y) => `(${num(x)},\\ ${y === null ? "k" : num(y)})`;
  const ptK = (x, y, miss) => (miss === "x" ? `(k,\\ ${num(y)})` : `(${num(x)},\\ k)`);
  // gradient of A by level and mode; B's gradient follows from it
  const POOL = {
    easy: { par: [[1], [2], [3], [4], [5]], perp: [[-1, 2], [-1, 3], [-1, 4], [-1, 5]] },
    medium: { par: [[1], [2], [3], [4], [5], [6], [-1], [-2], [-3], [-4], [-5], [1, 2], [1, 3], [1, 4], [-1, 2], [-1, 3], [-1, 4]],
              perp: [[2], [3], [4], [5], [-2], [-3], [-4], [-5], [1, 2], [1, 3], [1, 4], [-1, 2], [-1, 3], [-1, 4], [-1, 5]] },
    hard: { par: [[2, 3], [3, 4], [2, 5], [3, 5], [3, 2], [4, 3], [5, 2], [5, 3], [-2, 3], [-3, 4], [-2, 5], [-3, 2], [-4, 3], [-5, 2]],
            perp: [[2, 3], [3, 4], [2, 5], [3, 5], [3, 2], [4, 3], [5, 2], [5, 3], [-2, 3], [-3, 4], [-2, 5], [-3, 2], [-4, 3], [-5, 2]] },
  };
  function make(level, mode) {
    for (let guard = 0; guard < 200; guard++) {
      const a = pick(POOL[level][mode]); const mA = R(a[0], a[1] || 1);
      const mB = mode === "par" ? mA : R(-mA[1], mA[0]);
      const ts = level === "easy" ? [1, 2] : mB[1] === 1 ? [1, 2, 3, -1, -2] : [1, 2, -1];
      const t = pick(ts); const run = mB[1] * t; const rise = mB[0] * t;
      if (Math.abs(rise) > (level === "easy" ? 10 : 14) || Math.abs(run) > 9) continue;
      const half = level === "hard" && chance(0.6);
      let x1 = level === "easy" ? pick([0, 1, 2, 3, 4]) : pick([-4, -3, -2, -1, 0, 1, 2, 3, 4]);
      let y1 = level === "easy" ? pick([0, 1, 2, 3, 4, 5]) : pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
      if (half) { if (chance(0.5)) x1 += 0.5; else y1 += 0.5; }
      const x2 = x1 + run, y2 = y1 + rise;
      if (level === "easy" && y2 < 0) continue;
      const miss = level === "easy" ? "y" : chance(0.5) ? "x" : "y";
      const knownFirst = level === "easy" || chance(0.7);
      const c = pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
      // how line A is written
      let form = "std";
      if (level === "medium" && chance(0.3)) form = "rev";
      if (level === "hard") form = chance(0.35) ? "mult" : chance(0.3) ? "rev" : "std";
      let eqA, divide = null;
      if (form === "std") eqA = `y = ${coef(mA)}${plusC(c)}`;
      else if (form === "rev") eqA = `y = ${c}${mA[0] < 0 ? " - " : " + "}${coef([Math.abs(mA[0]), mA[1]])}`;
      else {
        const k = mA[1] > 1 ? mA[1] : pick([2, 3]);
        const kx = mA[0] * k / mA[1], kc = c * k;
        eqA = `${k}y = ${kx === 1 ? "" : kx === -1 ? "-" : kx}x${plusC(kc)}`;
        divide = { k, std: `y = ${coef(mA)}${plusC(c)}` };
      }
      const ans = miss === "y" ? y2 : x2;
      return { level, mode, mA, mB, x1, y1, x2, y2, run, rise, miss, knownFirst, eqA, divide, ans };
    }
    return make("easy", mode);
  }
  function questionHTML(q) {
    const known = pt(q.x1, q.y1), other = ptK(q.x2, q.y2, q.miss);
    const pts = q.knownFirst ? `${K(known)} and ${K(other)}` : `${K(other)} and ${K(known)}`;
    return `<div class="ext-q"><div>Line A: <span class="ext-eq">${K(q.eqA)}</span></div>
      <div>Line B passes through ${pts}.</div>
      <div>Line B is <b>${q.mode === "par" ? "parallel" : "perpendicular"}</b> to line A. Find ${K("k")}.</div></div>`;
  }
  function workingHTML(q) {
    const s = [];
    if (q.divide) s.push(`Divide everything by ${q.divide.k}: ${K(q.divide.std)}. So A's gradient is ${K(frac(q.mA))}.`);
    else s.push(`A's gradient is the number multiplying ${K("x")}: ${K(frac(q.mA))}.`);
    if (q.mode === "par") s.push(`Parallel lines have the same gradient, so B's gradient is ${K(frac(q.mB))}.`);
    else s.push(`Perpendicular: flip ${K(frac(q.mA))} and change the sign, so B's gradient is ${K(frac(q.mB))}. Check: ${K(`${fracParen(q.mA)} \\times ${fracParen(q.mB)} = -1`)}.`);
    const from = K(pt(q.x1, q.y1));
    if (q.miss === "y") {
      s.push(`Run from ${from} to ${K(`x = ${num(q.x2)}`)}: ${K(`${num(q.x2)} - ${paren(q.x1)} = ${num(q.run)}`)}.`);
      s.push(`Rise = gradient × run: ${K(`${fracParen(q.mB)} \\times ${paren(q.run)} = ${num(q.rise)}`)}.`);
      s.push(`${K(`k = ${num(q.y1)} + ${paren(q.rise)} = ${num(q.ans)}`)}`);
    } else {
      s.push(`Rise from ${from} to ${K(`y = ${num(q.y2)}`)}: ${K(`${num(q.y2)} - ${paren(q.y1)} = ${num(q.rise)}`)}.`);
      s.push(`Run = rise ÷ gradient: ${K(`${paren(q.rise)} \\div ${fracParen(q.mB)} = ${num(q.run)}`)}.`);
      s.push(`${K(`k = ${num(q.x1)} + ${paren(q.run)} = ${num(q.ans)}`)}`);
    }
    return `<ol class="ext-work">${s.map((x) => `<li>${x}</li>`).join("")}</ol>`;
  }
  // the widget: used in the student tab and on the last teacher slide
  function widget(big) {
    const S = state.ext || (state.ext = { level: "easy", mode: "par", correct: 0, tried: 0, streak: 0, best: 0, top: "" });
    const d = document.createElement("div");
    d.className = "ext" + (big ? " ext-big" : "");
    d.innerHTML = `<div class="ext-ctl"><div class="tierpick" data-g="mode"><button data-v="par">Parallel</button><button data-v="perp">Perpendicular</button></div>
      <div class="tierpick" data-g="level"><button class="g" data-v="easy">Easy</button><button class="y" data-v="medium">Medium</button><button class="r" data-v="hard">Hard</button></div>
      <div class="ext-score small" data-score></div></div>
      <div class="q"><div data-q></div>
      <div class="part"><label>${K("k =")}</label><input type="text" inputmode="decimal" placeholder="e.g. 7, −2.5 or 3/2" aria-label="k"><span class="res"></span></div>
      <div class="qactions"><button class="primary" data-check>Check</button><button data-work>Show working</button><button data-new>New question</button><span class="fb small"></span></div>
      <div class="model hidden" data-w></div></div>
      <p class="small muted ext-note">Easy: positive whole-number gradients, find ${K("y")}. Medium: negative and fractional gradients, find ${K("x")} or ${K("y")}. Hard: harder fractions, coordinates ending in .5, and equations like ${K("3y = 2x + 6")}.</p>`;
    let q, tries, helped;
    const inp = d.querySelector("input"), fb = d.querySelector(".fb"), w = d.querySelector("[data-w]");
    const score = () => { d.querySelector("[data-score]").innerHTML = `Correct: <b>${S.correct}</b> · Streak: <b>${S.streak}</b> · Best streak: <b>${S.best}</b>`; };
    const sync = () => d.querySelectorAll(".tierpick button").forEach((b) => b.classList.toggle("primary", b.dataset.v === S[b.parentElement.dataset.g]));
    const fresh = () => {
      q = make(S.level, S.mode); tries = 0; helped = false;
      d.querySelector("[data-q]").innerHTML = questionHTML(q);
      w.innerHTML = workingHTML(q); w.classList.add("hidden");
      inp.value = ""; fb.textContent = ""; d.querySelector(".res").textContent = "";
    };
    d.querySelectorAll(".tierpick button").forEach((b) => (b.onclick = () => { S[b.parentElement.dataset.g] = b.dataset.v; save(); sync(); fresh(); }));
    const check = () => {
      const v = parseNum(inp.value); if (!isFinite(v)) { fb.textContent = "Type a number, like 7, −2.5 or 3/2."; fb.style.color = "var(--coral)"; return; }
      tries++;
      const ok = Math.abs(v - q.ans) < 1e-6;
      d.querySelector(".res").textContent = ok ? "✓" : "✗";
      d.querySelector(".res").style.color = ok ? "var(--teal)" : "var(--coral)";
      if (ok) {
        if (tries === 1 || !helped) { S.correct++; S.streak = helped ? 0 : S.streak + 1; S.best = Math.max(S.best, S.streak); }
        const rank = { easy: 1, medium: 2, hard: 3 };
        if (!helped && (!S.top || rank[S.level] > rank[S.top])) S.top = S.level;
        fb.textContent = helped ? "Correct. Try the next one without the working." : "Correct! Press New question for another.";
        fb.style.color = "var(--teal)";
      } else {
        S.streak = 0;
        fb.textContent = tries >= 2 ? "Not yet. Press Show working to see the method." : "Not quite. Check B's gradient first, then the rise and run.";
        fb.style.color = "var(--coral)";
      }
      if (tries === 1) S.tried++;
      save(); score();
    };
    d.querySelector("[data-check]").onclick = check;
    inp.onkeydown = (e) => { e.stopPropagation(); if (e.key === "Enter") check(); };
    d.querySelector("[data-work]").onclick = () => { helped = true; S.streak = 0; w.classList.toggle("hidden"); save(); score(); };
    d.querySelector("[data-new]").onclick = fresh;
    sync(); score(); fresh();
    return d;
  }
  return { widget, make, title: "find the missing coordinate", intro: "Line B goes through two points, but one coordinate is missing. Use line A to find it. Choose parallel or perpendicular, and pick your level. Every question is new." };
})();

// which activity question the activity graph belongs to (part-tier: question index)
const GRAPHQ = { "0-yellow": 2, "1-red": 0 };
// the six graphs on the practice slide
const PRACTICE_VIS = { title: "practice pairs", sub: "Line a is dark, line b is blue. Parallel, perpendicular or neither?", items: PRACTICE_PAIRS.map((p, i) => ({ label: `Pair ${i + 1}`, spec: { lines: [p.a, Object.assign({ color: "accent3" }, p.b)] } })) };

// ---------- Game: Gradient Slash (parallel and perpendicular) ----------
const GAME = (() => {
  const { num, lineTex, lineText, close } = GX;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const nzc = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
  const REF = [
    [1, 2, 3, 4, -1, -2, -3],
    [1, 2, 3, 4, -1, -2, -3, -4],
    [2, 3, 4, 5, -2, -3, -4, 0.5, -0.5, 1 / 3, -1 / 3],
    [2, 3, -2, -3, 4, 0.5, -0.5, 1 / 3, -1 / 3, 2 / 3, -2 / 3, 3 / 4, -3 / 4, 1.5, -1.5],
  ];
  const fracTex = (v) => { const [p, q] = GX.frac(Math.abs(v)); return (v < 0 ? "-" : "") + (q === 1 ? p : `\\tfrac{${p}}{${q}}`); };
  function makeRule(stage, prev) {
    let kind = "parallel";
    if (stage >= 1) kind = prev && Math.random() < (stage === 1 ? 0.75 : 0.6) ? (prev.kind === "parallel" ? "perpendicular" : "parallel") : pick(["parallel", "perpendicular"]);
    let m; do m = pick(REF[stage]); while (prev && close(m, prev.ref.m));
    const c = nzc(-5, 5), target = kind === "parallel" ? m : -1 / m;
    return { kind, label: kind.toUpperCase(), ref: { m, c }, refTex: lineTex(m, c), target, hintTex: fracTex(target) };
  }
  const TRAPS = [["other"], ["other", "sign", "par"], ["other", "sign", "par", "flip", "cfirst"], ["other", "sign", "par", "flip", "cfirst", "scaled"]];
  function makeTile(rule, stage, wantCorrect, focus) {
    const t = rule.target, P = rule.kind === "parallel", ref = rule.ref.m;
    // choose a form for correct lines
    const formFor = (m) => {
      const r = Math.random();
      if (stage >= 3 && r < 0.25) { const k = pick([2, 3]); if (Number.isInteger(k * m)) return { k }; }
      if (stage >= 2 && r < 0.55) return "rev";
      return "std";
    };
    const cFor = (form) => (form && form.k ? nzc(-7, 7) / form.k : nzc(-6, 6));
    if (wantCorrect) {
      const form = formFor(t); let c = cFor(form);
      if (P && close(c, rule.rule_c ?? rule.ref.c)) c = c + 1 || 2;
      return { tex: lineTex(t, c, form), ok: true, okText: `${P ? "Parallel" : "Perpendicular"} ✓ · gradient ${num(t)}`, missWhy: `it has gradient ${num(t)}, so it was ${rule.kind}.` };
    }
    let kinds = TRAPS[stage].filter((k) => !(k === "par" && P));
    if (focus && focus.length && Math.random() < 0.7) { const f = kinds.filter((k) => focus.includes(k)); if (f.length) kinds = f; }
    for (let tries = 0; tries < 12; tries++) {
      const kind = pick(kinds);
      let m, c = nzc(-6, 6), form = stage >= 2 && Math.random() < 0.4 ? "rev" : "std", why;
      if (kind === "other") { const opts = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 0.5, -0.5].filter((v) => Math.abs(v - t) >= (stage === 0 ? 2 : 1) && !close(v, -t) && !close(v, 1 / t) && !close(v, -1 / t)); m = pick(stage === 0 ? opts.filter(Number.isInteger) : opts); why = `Gradient ${num(m)}. You need ${num(t)}.`; }
      if (kind === "sign") { m = -t; why = P ? `Wrong sign: gradient ${num(m)}, you need ${num(t)}.` : `You flipped it but didn't change the sign. You need ${num(t)}.`; }
      if (kind === "par") { m = ref; why = `That's parallel (gradient ${num(m)}). Perpendicular needs ${num(t)}.`; }
      if (kind === "flip") { if (P) { m = 1 / t; why = `That's the reciprocal. Parallel lines keep the same gradient: ${num(t)}.`; } else { m = -ref; why = `You changed the sign but didn't flip it. You need ${num(t)}.`; } }
      if (kind === "cfirst") { m = pick([-4, -3, -2, 2, 3, 4, 5].filter((v) => !close(v, t))); c = t; form = "rev"; why = `${num(t)} is the y-intercept here. The gradient is ${num(m)}.`; }
      if (kind === "scaled") { if (!Number.isInteger(t) || Math.abs(t) < 2) continue; const k = pick([2, 3]); m = t / k; form = { k }; c = nzc(-7, 7) / k; why = `Divide by ${k} first: the gradient is ${num(m)}, not ${num(t)}.`; }
      if (m === undefined || !isFinite(m) || close(m, t) || Math.abs(m) > 6) continue;
      if (form === "rev" && c === 0) form = "std";
      if (form && form.k && !Number.isInteger(form.k * m)) form = "std";
      return { tex: lineTex(m, c, form), ok: false, trap: kind, why };
    }
    const m = t + (t > 0 ? -3 : 3);
    return { tex: lineTex(m, nzc(-6, 6)), ok: false, trap: "other", why: `Gradient ${num(m)}. You need ${num(t)}.` };
  }
  return {
    title: "Gradient Slash", kicker: "Year 8 · Parallel and perpendicular",
    stages: [
      { name: "Warm up", desc: "Parallel only. Optional hint on the sign. Few wrong lines.", trap: 0.2 },
      { name: "Perpendicular", desc: "Perpendicular joins. Optional hint. Sign traps start to appear.", trap: 0.35 },
      { name: "Switches", desc: "The rule switches often. Reordered equations like y = 5 − 2x.", trap: 0.5 },
      { name: "Expert", desc: "Fractions and forms like 2y = 6x + 1. Most lines are traps.", trap: 0.65 },
    ],
    makeRule, makeTile,
    // the optional hint reminds students of the method; it never gives the gradient they need
    hint: (rule) => rule.kind === "parallel"
      ? "Parallel lines have the same gradient. Work out the gradient of the line on the sign, then slash lines with that gradient."
      : "Perpendicular gradients multiply to −1. Take the gradient of the line on the sign, flip it upside down and change its sign.",
  };
})();

// ---------- Build it up (Part 1): gradient of A, gradient of B, compare ... until students decide "parallel?" on their own ----------
const BUILDUP = (() => {
  const { pick, n, eq, pt, line, tri, same } = BU;
  const ALL = [1, 2, 3, -1, -2, -3], LAB = (L1, lab) => Object.assign({ label: lab }, L1);
  // two lines: parallel about half the time, and close but different otherwise (the usual trap)
  function pair(ms = ALL) {
    for (let t = 0; t < 300; t++) {
      const A = line(ms), par = Math.random() < 0.5, mB = par ? A.m : pick(ms.filter((m) => m !== A.m && (Math.abs(m - A.m) <= 2 || m === -A.m)));
      const B = line([mB], [-4, -3, -2, -1, 1, 2, 3, 4].filter((c) => c !== A.c));
      if (B.L.length >= 3) return { A: LAB(A, "A"), B: LAB(B, "B"), par: A.m === B.m };
    }
  }
  const mStep = (who, m, pre = "m =") => ({ kind: "num", pre, ans: m, loneMinus: true, label: `The gradient of line <b>${who}</b>: the number multiplying <i>x</i>.`,
    why: (v) => same(v, -m) ? "Keep the sign: it's part of the gradient." : "The gradient is the number in front of x, not the number on its own.", hint: "In y = mx + c the gradient is m, the number multiplying x, sign included." });
  const triStep = (i) => ({ kind: "tri", line: i, label: `Draw a <b>triangle</b> on line <b>${i ? "B" : "A"}</b>: click two points where it goes exactly through a grid corner.`, hint: "The dashed rings show where the line goes exactly through a corner.", flash: "lattice" });
  const gradTri = (who) => ({ kind: "num", pre: "m =", ans: (x) => x.G.tri.rise / x.G.tri.run, loneMinus: true, label: `Gradient of line <b>${who}</b> = rise ÷ run.`,
    why: (v, x) => { const t = x.G.tri; return same(v, t.run / t.rise) ? "Upside down: rise goes on top." : same(v, -t.rise / t.run) ? "Check the sign: up is positive, down is negative." : "Count the rise and the run, then divide."; }, hint: "Count the run across, then the rise up (+) or down (−). Then rise ÷ run." });
  const decide = (par) => ({ kind: "pick", ans: par ? "yes" : "no", options: [{ v: "yes", t: "Parallel" }, { v: "no", t: "Not parallel" }], label: "So, are the lines <b>parallel</b>?",
    why: (v) => v === "yes" ? "Parallel lines have exactly the same gradient, sign included. Are yours the same?" : "Look again: the gradients are the same. Where they cross the y-axis doesn't matter.", hint: "Same gradient means parallel. Ignore c." });
  const cards = [
    { title: "Gradient from an equation", sub: "New: the gradient is the number multiplying x.",
      make() { const A = LAB(line(ALL), "A"); return { q: `Line A is ${eq(A.m, A.c)}. What is its gradient?`, line: A, steps: [mStep("A", A.m)] }; } },
    { title: "Two gradients", sub: "New: find the gradient of each line.",
      make() { const P = pair(); return { q: `Line A is ${eq(P.A.m, P.A.c)} and line B is ${eq(P.B.m, P.B.c)}.`, line: P.A, lines: [P.B], steps: [mStep("A", P.A.m), mStep("B", P.B.m)] }; } },
    { title: "Parallel or not?", sub: "New: same gradient means parallel.",
      make() { const P = pair(); return { q: `Line A is ${eq(P.A.m, P.A.c)} and line B is ${eq(P.B.m, P.B.c)}. Are they parallel?`, line: P.A, lines: [P.B], steps: [mStep("A", P.A.m), mStep("B", P.B.m), decide(P.par)] }; } },
    { title: "Gradient from a graph", sub: "New: gradient = rise ÷ run, with the triangle drawn for you.",
      make() { const B = LAB(line([1, 2, 3, -1, -2]), "B"), T = tri(B, [1, 2]); return { q: "A triangle is drawn on line B. What is its gradient?", line: B, tri: T, steps: [
        { kind: "num", pre: "run =", ans: (x) => x.G.tri.run, label: "How far <b>across</b>?", flash: "run", hint: "Count along the blue side." },
        { kind: "num", pre: "rise =", ans: (x) => x.G.tri.rise, loneMinus: true, label: "How far <b>up or down</b>? Down is negative.", flash: "rise", why: (v, x) => same(v, -x.G.tri.rise) ? "Right size, wrong direction: down is negative." : "Count along the purple side.", hint: "Count along the purple side. Going down means negative." },
        gradTri("B")] }; } },
    { title: "An equation and a graph", sub: "New: draw the triangle yourself.",
      make() { const P = pair([1, 2, 3, -1, -2]); return { q: `Line A is ${eq(P.A.m, P.A.c)}. Line B is drawn on the grid. Are they parallel?`, line: P.B, lines: [], steps: [mStep("A", P.A.m), Object.assign(triStep(0), { label: "Draw a <b>triangle</b> on line <b>B</b>: click two points where it goes exactly through a grid corner." }), gradTri("B"), decide(P.par)] }; } },
    { title: "Both from the graph", sub: "New: a triangle on each line.",
      make() { const P = pair([1, 2, -1, -2, 3]); return { q: "Lines A and B are drawn on the grid. Are they parallel?", line: P.A, lines: [P.B], steps: [triStep(0), gradTri("A"), triStep(1), gradTri("B"), decide(P.par)] }; } },
    { title: "Watch the order", sub: "New: the x-term isn't always first.",
      make() { const P = pair(); const swap = (L1) => (Math.random() < 0.6 ? `y = ${n(L1.c)} ${L1.m < 0 ? "−" : "+"} ${Math.abs(L1.m) === 1 ? "" : n(Math.abs(L1.m))}x` : eq(L1.m, L1.c));
        return { q: `Line A is ${swap(P.A)} and line B is ${swap(P.B)}. Are they parallel?`, line: P.A, lines: [P.B], remind: "Find the <b>x</b>-term first, wherever it sits. Its number (with its sign) is the gradient.", steps: [mStep("A", P.A.m), mStep("B", P.B.m), decide(P.par)] }; } },
    { title: "On your own", sub: "Write the gradients in your own handwriting, then decide.",
      make() { const P = pair([1, 2, 3, -1, -2]), T = tri(P.B, [1, 2, 3]);
        return { q: `Line A is ${eq(P.A.m, P.A.c)}. Line B goes through ${pt(T[0])} and ${pt(T[1])}. Are they parallel?`, line: P.A, lines: [P.B], steps: [
          { kind: "page", label: "Write the gradient of each line, then press <b>Mark my working</b>.", lines: [
            { kind: "num", pre: "A: m =", ans: P.A.m, loneMinus: true, why: (v) => same(v, -P.A.m) ? "Keep the sign." : "The number multiplying x.", hint: "The number multiplying x." },
            { kind: "num", pre: "B: m =", ans: P.B.m, loneMinus: true, why: () => "Rise ÷ run between the two points: change in y ÷ change in x.", hint: "Change in y ÷ change in x between the two points." }] },
          decide(P.par)] }; } },
  ];
  return { 0: { title: "decide whether two lines are parallel", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();
