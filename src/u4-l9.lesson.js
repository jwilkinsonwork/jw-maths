// U4-L9 Parallel and perpendicular line graphs: lesson-specific interactive code (parallel lines have equal gradients; perpendicular gradients multiply to −1)
// The explorer, the objective animations, three key word animations and the Gradient Slash game are J's, from the earlier L9 (l9.lesson.js).
const SEEDC1 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NEG4 = (v) => (v < 0 ? "−" + Math.abs(v) : String(v));
const SGN4 = (v) => (v < 0 ? "−" + Math.abs(v) : "+" + v);
const XY4 = (x, y) => `(${NEG4(x)}, ${NEG4(y)})`;
const N4 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const CH4 = (opts, v, label) => ({ t: "choice", opts, v, label });
const YN4 = (v, label) => ({ t: "yn", v, label });
const GCD4 = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
// a fraction in its simplest form: ½, ⅓, ⅔, ¼, ¾, ⅕, ⅖ … as one character, otherwise 3/2
const FR4 = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = GCD4(n, d); n /= g; d /= g; if (d === 1) return NEG4(n); const s = n < 0 ? "−" : "", a = Math.abs(n), U = { "1/2": "½", "1/3": "⅓", "2/3": "⅔", "1/4": "¼", "3/4": "¾", "1/5": "⅕", "2/5": "⅖", "3/5": "⅗", "4/5": "⅘", "1/6": "⅙", "5/6": "⅚" }; return s + (U[`${a}/${d}`] || `${a}/${d}`); };
const REC4 = (n, d) => (n * 1000 / d) % 1 !== 0; // a recurring decimal: ask for a fraction
const MX4 = (k) => (k === 1 ? "x" : k === -1 ? "−x" : NEG4(k) + "x");
const CT4 = (c) => (c ? (c > 0 ? ` + ${c}` : ` − ${-c}`) : "");
const ALG4 = (k, c) => `y = ${MX4(k)}${CT4(c)}`;
const ALGR4 = (k, c) => `y = ${c} ${k < 0 ? "−" : "+"} ${Math.abs(k) === 1 ? "" : Math.abs(k)}x`; // y = 5 − 2x
// y = (n/d)x + c, with the fraction as one character: y = −½x + 3
const ALGF4 = (n, d, c) => { const g = GCD4(n, d); n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? ALG4(n, c) : `y = ${FR4(n, d)}x${CT4(c)}`; };
const PR4 = (v) => (v < 0 ? `(${v})` : v); // a negative in brackets after ×
const GRID4 = (R = 6) => ({ xr: [-R, R, 1], yr: [-R, R, 1] });
const DOT4 = (x, y, o = {}) => ({ x, y, color: o.color || "accent2", ...(o.label === false ? {} : { label: XY4(x, y), left: x > 2 }) });
const FIT4 = (P) => { const M = Math.max(1, ...P.flat().map(Math.abs)); return M <= 5 ? GRID4(6) : M <= 11 ? GRID4(12) : { xr: [-20, 20, 2], yr: [-20, 20, 2] }; };
const LINEG = (m, c, P = [], o = {}) => ({ ...(o.fit ? FIT4(P) : GRID4(o.R)), lines: [{ m, c, color: "accent3" }], pts: P.map(([x, y]) => DOT4(x, y, o)), ...(o.tris ? { tris: o.tris } : {}) });
const SHUF4 = (a, R = Math.random) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// where to put a line's letter: near the right-hand end, inside a ±R grid
const LAB4 = (m, c, R = 6) => { for (let x = R - 1.4; x > -R; x -= 0.2) { const y = m * x + c; if (Math.abs(y) < R - 0.9) return { lx: x + 0.25, ly: y + (m > 0 ? -0.9 : 0.5) }; } return { lx: 0.3, ly: c + 0.5 }; };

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

// ---------- key words (animated) ----------
const KWVIZ = {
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
  "right angle": () => ({ spec: { ...GRID4(4), lines: [{ m: 1, c: 0, color: "accent3" }, { m: -1, c: 0, color: "accent1" }], ras: [{ x: 0, y: 0, ax: 1, ay: 1, bx: -1, by: 1 }] }, cap: "y = x and y = −x meet at a right angle: 1 × (−1) = −1" }),
  reciprocal: (t) => { const st = Math.floor(t / 1.6) % 3; return { spec: { ...GRID4(4), lines: [{ m: 2 / 3, c: 0, color: "accent3" }] }, cap: ["Start with ⅔", "Flip it upside down: 3/2", "⅔ × 3/2 = 1: a number times its reciprocal is 1"][st] }; },
};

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
      if (kind === "cfirst") { m = pick([-4, -3, -2, 2, 3, 4, 5].filter((v) => !close(v, t))); c = t; form = "rev"; why = `${num(t)} is the number on its own here. The gradient is ${num(m)}.`; }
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
// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDC1(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; };
    const two = (A, B) => (R() < 0.5 ? [[A, B], 0] : [[B, A], 1]);
    const pts2 = (m, x0, y0, dx) => [[x0, y0], [x0 + dx, y0 + m * dx]];
    const gq = (n, d) => (REC4(n, d) ? " Give it as a fraction." : "");
    const FRS = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5]]; const FRS2 = FRS.concat([[3, 2], [5, 2], [4, 3], [5, 4], [1, 6], [1, 8], [3, 8], [5, 3]]);
    const G = {
      // part 1: parallel lines
      "0-green-0": () => { const a = nz(-6, 7), same = R() < 0.5, b = same ? a : pick([-a, a + 1, a - 1].filter((v) => v && v !== a)); return { q: `Line A has gradient ${NEG4(a)}. Line B has gradient ${NEG4(b)}. Are they parallel?`, a: same ? "Yes: the gradients are equal" : `No: gradients ${NEG4(a)} and ${NEG4(b)}`, parts: [YN4(same, "Parallel?")] }; },
      "0-green-1": () => { const k = nz(-6, 7), c1 = nz(-6, 8), same = R() < 0.5, k2 = same ? k : -k; let c2; do c2 = nz(-6, 8); while (c2 === c1); return { q: `Are ${ALG4(k, c1)} and ${ALG4(k2, c2)} parallel?`, a: same ? `Yes: both have gradient ${NEG4(k)}` : `No: gradients ${NEG4(k)} and ${NEG4(k2)}`, parts: [YN4(same, "Parallel?")] }; },
      "0-green-2": () => { const a = int(2, 7), b = int(1, 9), same = R() < 0.5; if (a === b) return null; let c2; do c2 = int(1, 9); while (c2 === b); const E2 = same ? ALG4(a, c2) : ALG4(b, a); return { q: `Are ${ALG4(a, b)} and ${E2} parallel?`, a: same ? `Yes: both have gradient ${a}` : `No: gradients ${a} and ${b}`, parts: [YN4(same, "Parallel?")] }; },
      "0-green-3": () => { const k = nz(-8, 8), c = int(1, 9), rev = k < 0 && R() < 0.5; return { q: `What is the gradient of any line parallel to ${rev ? ALGR4(k, c) : ALG4(k, R() < 0.5 ? c : -c)}?`, a: NEG4(k), parts: [N4(k, "Gradient")] }; },
      "0-green-4": () => { const m = int(1, 5), s = int(2, 4), yes = R() < 0.5, r = yes ? m * s : m * s + pick([1, -1]); if (r <= 0) return null; return { q: `Line A has gradient ${m}. Line B goes up ${r} for every ${s} across. Are they parallel?`, a: yes ? `Yes: ${r} ÷ ${s} = ${m}` : `No: ${r} ÷ ${s} = ${FR4(r, s)}`, parts: [YN4(yes, "Parallel?")] }; },
      "0-yellow-0": () => { const k = nz(-5, 6), c1 = nz(-6, 8); let c2; do c2 = nz(-6, 8); while (c2 === c1); const kd = c1 !== k && c1 !== 0 && Math.abs(c1) <= 9 ? c1 : k + 1, cd = kd === c1 ? k : nz(-6, 6); if (kd === k || !kd) return null;
        const E = SHUF4([[ALG4(k, c1), 1], [ALG4(k, c2), 1], [ALG4(kd, cd), 0]], R), O = [[0, 1], [0, 2], [1, 2]], v = O.findIndex(([i, j]) => E[i][1] && E[j][1]);
        return { q: `Which two are parallel: ${E[0][0]}, ${E[1][0]} or ${E[2][0]}?`, a: `${ALG4(k, c1)} and ${ALG4(k, c2)}`, parts: [CH4(O.map(([i, j]) => `${E[i][0]} and ${E[j][0]}`), v, "Parallel pair")] }; },
      "0-yellow-1": () => { const m = nz(-4, 4), c = nz(-6, 6), yes = R() < 0.5, mB = yes ? m : m + pick([1, -1]); if (!mB) return null; const [P, Q] = pts2(mB, int(-3, 1), int(-4, 4), int(1, 3)); return { q: `Line A is ${ALG4(m, c)}. Line B goes through ${XY4(...P)} and ${XY4(...Q)}. Are A and B parallel?`, a: `${yes ? "Yes" : "No"}: B's gradient is ${NEG4(Q[1] - P[1])} ÷ ${Q[0] - P[0]} = ${NEG4(mB)}`, parts: [YN4(yes, "Parallel?")] }; },
      "0-yellow-2": () => { const [n, d] = pick(FRS), s = pick([1, -1]), k = pick([1, 2]), P = [int(-2, 1), int(-3, 3)], Q = [P[0] + d * k, P[1] + s * n * k]; return { q: `Find the gradient of the line through ${XY4(...P)} and ${XY4(...Q)}.${gq(n, d)}`, a: FR4(s * n, d), parts: [N4((s * n) / d, "Gradient")] }; },
      "0-yellow-3": () => { const k = int(1, 5), c1 = int(2, 9), same = R() < 0.5, c2 = nz(-6, 8); if (c2 === c1) return null; return { q: `Are ${ALGR4(-k, c1)} and ${ALG4(same ? -k : k, c2)} parallel?`, a: same ? `Yes: both have gradient ${NEG4(-k)}` : `No: gradients ${NEG4(-k)} and ${k}`, parts: [YN4(same, "Parallel?")] }; },
      "0-yellow-4": () => { const m = nz(-3, 4), yes = R() < 0.5, mB = yes ? m : pick([m + 1, -m, m - 1].filter((v) => v && v !== m)); const [P1, Q1] = pts2(m, int(-3, 0), int(-3, 2), int(1, 3)), [P2, Q2] = pts2(mB, int(-2, 1), int(-4, 3), int(1, 3)); if (P1[1] - m * P1[0] === P2[1] - m * P2[0] && yes) return null;
        return { q: `Line A goes through ${XY4(...P1)} and ${XY4(...Q1)}. Line B goes through ${XY4(...P2)} and ${XY4(...Q2)}. Are they parallel?`, a: yes ? `Yes: both have gradient ${NEG4(m)}` : `No: gradients ${NEG4(m)} and ${NEG4(mB)}`, parts: [YN4(yes, "Parallel?")] }; },
      "0-red-0": () => { const m = nz(-5, 5), c = nz(-6, 6); let c2; do c2 = nz(-6, 6); while (c2 === c); return { q: `Write the equation of the line parallel to ${ALG4(m, c)} that goes through ${XY4(0, c2)}.`, a: ALG4(m, c2), parts: [{ t: "eq", v: ALG4(m, c2).replace(/−/g, "-"), label: "Equation" }] }; },
      "0-red-1": () => { const m = nz(-4, 4), c = nz(-6, 6), x = int(1, 4), c2 = int(-6, 8), y = m * x + c2; if (c2 === c) return null; return { q: `A line parallel to ${ALG4(m, c)} goes through ${XY4(x, y)}. Find y when x = 0.`, a: NEG4(c2), parts: [N4(c2, "y")] }; },
      "0-red-2": () => { const k = int(1, 6), c = int(1, 9), kind = pick([0, 1, 2]), c2 = kind === 1 ? c + pick([1, 2, 3]) : c, k2 = kind === 2 ? k + pick([1, 2]) : k; return { q: `Are ${ALG4(k, c)} and ${ALGR4(k2, c2)} parallel, not parallel, or the same line?`, a: ["The same line", "Parallel", "Not parallel"][kind], parts: [CH4(["parallel", "not parallel", "the same line"], [2, 0, 1][kind], "Lines")] }; },
      "0-red-3": () => { const m = nz(-3, 4), c = nz(-5, 5), x1 = int(-1, 2), dx = int(1, 3), y2 = int(-4, 9), k = y2 - m * dx; return { q: `The line through (${NEG4(x1)}, k) and ${XY4(x1 + dx, y2)} is parallel to ${ALG4(m, c)}. Find k.`, a: NEG4(k), parts: [N4(k, "k")] }; },
      "0-red-4": () => { const [n, d] = pick(FRS), t = pick([1, 2]), yes = R() < 0.5, a = d * t, b = yes ? n * t : n * t + pick([1, -1]); if (b === 0 || GCD4(b, a) && b * d === n * a && !yes) return null; return { q: `Line P has gradient ${FR4(n, d)}. Line Q goes through (0, 0) and ${XY4(a, b)}. Are they parallel?`, a: `${yes ? "Yes" : "No"}: ${b} ÷ ${a} = ${FR4(b, a)}`, parts: [YN4(yes, "Parallel?")] }; },
      // part 2: perpendicular lines
      "1-green-0": () => { const m = int(2, 10); return { q: `What gradient is perpendicular to ${m}?${gq(1, m)}`, a: FR4(-1, m), parts: [N4(-1 / m, "Gradient")] }; },
      "1-green-1": () => { const a = pick([2, 3, 4, 5]), kind = pick([0, 0, 1, 2]), b = [[-1, a], [1, a], [-a, 1]][kind], bt = FR4(...b), prod = [-1, 1, -a * a][kind]; return { q: `Work out ${a} × ${b[0] < 0 ? `(${bt})` : bt}. Are ${a} and ${bt} perpendicular gradients?`, a: `${kind ? "No" : "Yes"}: ${a} × ${b[0] < 0 ? `(${bt})` : bt} = ${NEG4(prod)}`, parts: [YN4(!kind, "Perpendicular?")] }; },
      "1-green-2": () => { const m = int(2, 10); return { q: `What gradient is perpendicular to −${m}?${gq(1, m)}`, a: FR4(1, m), parts: [N4(1 / m, "Gradient")] }; },
      "1-green-3": () => { const a = pick([2, 3, 4, 5]), c1 = nz(-5, 6), c2 = nz(-5, 6), kind = pick([0, 0, 1, 2]), E2 = [ALGF4(-1, a, c2), ALG4(-a, c2), ALGF4(1, a, c2)][kind], bt = [FR4(-1, a), NEG4(-a), FR4(1, a)][kind], prod = [-1, -a * a, 1][kind];
        return { q: `Are ${ALG4(a, c1)} and ${E2} perpendicular?`, a: `${kind ? "No" : "Yes"}: ${a} × ${kind === 2 ? bt : `(${bt})`} = ${NEG4(prod)}`, parts: [YN4(!kind, "Perpendicular?")] }; },
      "1-green-4": () => { const [n, d] = pick(FRS2); return { q: `What gradient is perpendicular to ${FR4(n, d)}?${gq(d, n)}`, a: FR4(-d, n), parts: [N4(-d / n, "Gradient")] }; },
      "1-yellow-0": () => { const [n, d] = pick(FRS2); return { q: `What gradient is perpendicular to ${FR4(-n, d)}?${gq(d, n)}`, a: FR4(d, n), parts: [N4(d / n, "Gradient")] }; },
      "1-yellow-1": () => { const a = pick([2, 3, 4, 5]), c1 = nz(-5, 6), c2 = nz(-5, 6), kind = pick([0, 0, 1, 2]), E2 = [ALGF4(1, a, c2), ALGF4(-1, a, c2), ALG4(a, c2)][kind], bt = [FR4(1, a), FR4(-1, a), NEG4(a)][kind], prod = [-1, 1, -a * a][kind];
        return { q: `Are ${ALG4(-a, c1)} and ${E2} perpendicular?`, a: `${kind ? "No" : "Yes"}: −${a} × ${kind === 1 ? `(${bt})` : bt} = ${NEG4(prod)}`, parts: [YN4(!kind, "Perpendicular?")] }; },
      "1-yellow-2": () => { const m = pick([1, 2, 3, -1, -2, -3]), c = nz(-5, 5), kind = pick([0, 0, 1, 2]), t = pick([1, 2]), P = [int(-3, 0), int(-3, 3)];
        const [dx, dy] = kind === 0 ? [Math.abs(m) * t, -Math.sign(m) * t] : kind === 1 ? [t, -m * t] : [Math.abs(m) * t, Math.sign(m) * t]; if (kind === 2 && Math.abs(m) === 1) return null; const Q = [P[0] + dx, P[1] + dy], gB = FR4(dy, dx), prod = (m * dy) / dx;
        return { q: `Line A is ${ALG4(m, c)}. Line B goes through ${XY4(...P)} and ${XY4(...Q)}. Are A and B perpendicular?`, a: `${kind ? "No" : "Yes"}: B's gradient is ${gB}, and ${NEG4(m)} × ${dy / dx < 0 ? `(${gB})` : gB} = ${FR4(m * dy, dx)}`, parts: [YN4(prod === -1, "Perpendicular?")] }; },
      "1-yellow-3": () => { const m = nz(-4, 4), [P, Q] = pts2(m, int(-3, 1), int(-3, 3), int(1, 2)); return { q: `Line A goes through ${XY4(...P)} and ${XY4(...Q)}. What gradient is perpendicular to A?${gq(1, Math.abs(m))}`, a: FR4(-1, m), parts: [N4(-1 / m, "Gradient")] }; },
      "1-yellow-4": () => { const m = pick([2, 3, 4, 5, -2, -3, -4, -5]), c = nz(-5, 5), O = SHUF4([[ALGF4(-1, m, nz(-5, 5)), 1], [ALG4(m, nz(-5, 5)), 0], [ALG4(-m, nz(-5, 5)), 0]], R);
        return { q: `Which line is perpendicular to ${ALG4(m, c)}: ${O[0][0]}, ${O[1][0]} or ${O[2][0]}?`, a: O.find((o) => o[1])[0], parts: [CH4(O.map((o) => o[0]), O.findIndex((o) => o[1]), "Line")] }; },
      "1-red-0": () => { const m = pick([1, 2, 3, -1, -2, -3]), kind = pick([0, 0, 1, 2]), P = [0, int(-2, 3)], Q = [P[0] + 1, P[1] + m], t = pick([1, 2]);
        const [dx, dy] = kind === 0 ? [Math.abs(m) * t, -Math.sign(m) * t] : kind === 1 ? [t, -m * t] : [Math.abs(m) + 1, -Math.sign(m)]; const S = [P[0] + dx, P[1] + dy], prod = (m * dy) / dx; if (kind === 2 && prod === -1) return null;
        return { q: `Line A goes through ${XY4(...P)} and ${XY4(...Q)}. Line B goes through ${XY4(...P)} and ${XY4(...S)}. Are they perpendicular?`, a: `${prod === -1 ? "Yes" : "No"}: ${NEG4(m)} × ${dy / dx < 0 ? `(${FR4(dy, dx)})` : FR4(dy, dx)} = ${FR4(m * dy, dx)}`, parts: [YN4(prod === -1, "Perpendicular?")] }; },
      "1-red-1": () => { const k = pick([2, 3, 4, 5]), s = pick([1, -1]), c = nz(-5, 5), c2 = nz(-6, 6); return { q: `Write the equation of the line perpendicular to ${ALGF4(s, k, c)} that goes through ${XY4(0, c2)}.`, a: ALG4(-s * k, c2), parts: [{ t: "eq", v: ALG4(-s * k, c2).replace(/−/g, "-"), label: "Equation" }] }; },
      "1-red-2": () => { const [n, d] = pick(FRS2), s = pick([1, -1]); return { q: `Line A has gradient ${FR4(s * n, d)}. Line B is perpendicular to A. Line C is perpendicular to B. What is the gradient of C?${gq(n, d)}`, a: `${FR4(s * n, d)}: B has ${FR4(-s * d, n)}, so C is parallel to A`, parts: [N4((s * n) / d, "Gradient")] }; },
      "1-red-3": () => { const k = pick([2, 3, 4, -2, -3]), c = nz(-5, 5), t = int(1, 3), x = Math.abs(k) * t, y = int(-4, 6), y0 = y + x / k; return { q: `A line perpendicular to ${ALG4(k, c)} goes through ${XY4(x, y)}. Find y when x = 0.`, a: NEG4(y0), parts: [N4(y0, "y")] }; },
      "1-red-4": () => { const m = pick([2, 3, 4, 5, -2, -3, -4, -5]), c1 = nz(-5, 5), c2 = nz(-5, 5); return { q: `The lines y = kx ${c1 > 0 ? "+ " + c1 : "− " + -c1} and ${ALG4(m, c2)} are perpendicular. Find k.${gq(1, Math.abs(m))}`, a: FR4(-1, m), parts: [N4(-1 / m, "k")] }; },
    };
    let out = null; for (let k = 0; k < 200 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Parallel lines have equal gradients, sign included.", look: [/parallel/] }, "0-green-1": { how: 0, t: "Compare the coefficients of x, signs included.", look: [/parallel/] },
    "0-green-2": { how: 0, t: "The gradient is the coefficient of x, not the number on its own.", look: [/parallel/] }, "0-green-3": { how: 0, t: "A parallel line has the same gradient: the coefficient of x.", look: [/gradient/] },
    "0-green-4": { how: 1, t: "Work out B's gradient: up ÷ across.", look: [/parallel/] },
    "0-yellow-0": { how: 0, t: "Find each gradient: the coefficient of x.", look: [/parallel/] }, "0-yellow-1": { how: 1, t: "Find B's gradient from its two points, then compare.", look: [/parallel/] },
    "0-yellow-2": { how: 1, t: "Change in y ÷ change in x. It can be a fraction.", look: [/gradient/] }, "0-yellow-3": { how: 0, t: "Find the x term in each equation, wherever it is.", look: [/parallel/] },
    "0-yellow-4": { how: 1, t: "Find both gradients from the points.", look: [/parallel/] },
    "0-red-0": { how: 0, t: "Same gradient; the line goes through (0, c), so the number on its own is c.", look: [/equation/] }, "0-red-1": { how: 1, t: "Same gradient. Go back to x = 0 from the point.", look: [/x = 0/] },
    "0-red-2": { how: 0, t: "Compare the gradients, then the numbers on their own.", look: [/parallel/] }, "0-red-3": { how: 1, t: "Change in y = gradient × change in x.", look: [/Find k/] },
    "0-red-4": { how: 1, t: "Find Q's gradient as a fraction, then compare.", look: [/parallel/] },
    "1-green-0": { how: 0, t: "Write it over 1, flip it, change the sign.", look: [/perpendicular/] }, "1-green-1": { how: 1, t: "Perpendicular gradients multiply to −1.", look: [/perpendicular/] },
    "1-green-2": { how: 0, t: "Flip it and change the sign: the answer is positive.", look: [/perpendicular/] }, "1-green-3": { how: 1, t: "Multiply the two gradients. Is the answer −1?", look: [/perpendicular/] },
    "1-green-4": { how: 2, t: "Flip the fraction, then change the sign.", look: [/perpendicular/] },
    "1-yellow-0": { how: 2, t: "Flip the fraction, then change the sign: the answer is positive.", look: [/perpendicular/] }, "1-yellow-1": { how: 1, t: "Multiply the gradients. −1 means perpendicular.", look: [/perpendicular/] },
    "1-yellow-2": { how: 1, t: "Find B's gradient from its points, then multiply.", look: [/perpendicular/] }, "1-yellow-3": { how: 0, t: "Find A's gradient, then flip it and change the sign.", look: [/perpendicular/] },
    "1-yellow-4": { how: 1, t: "You need the negative reciprocal of the gradient.", look: [/perpendicular/] },
    "1-red-0": { how: 1, t: "Find both gradients, then multiply.", look: [/perpendicular/] }, "1-red-1": { how: 2, t: "Flip the gradient and change its sign, then use the point (0, c).", look: [/equation/] },
    "1-red-2": { how: 2, t: "Flip and change the sign twice. Where do you end up?", look: [/gradient of C/] }, "1-red-3": { how: 0, t: "Find the perpendicular gradient, then go back to x = 0.", look: [/x = 0/] },
    "1-red-4": { how: 1, t: "k × the other gradient = −1.", look: [/Find k/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Parallel and perpendicular", intro: "A new question every time. Pick your level.", visLabel: "Show the line",
  note: "Easy: the gradient of a parallel line. Medium: the gradient of a perpendicular line. Hard: a perpendicular line through a point, at x = 0.",
  make(level) {
    const R = SEEDC1(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), nz = (a, b) => { let v; do v = int(a, b); while (v === 0); return v; }, pick = (a) => a[Math.floor(R() * a.length)];
    if (level === "easy" || level === "medium") { const m = level === "easy" ? nz(-5, 5) : pick([1, 2, 3, 4, 5, -1, -2, -3, -4, -5]), P = [int(-3, 1), int(-4, 4)], dx = int(1, 3), Q = [P[0] + dx, P[1] + m * dx]; if (Math.abs(Q[1]) > 20) return this.make(level);
      const line = `the line through ${XY4(...P)} and ${XY4(...Q)}`, work = `Gradient ${NEG4(m * dx)} ÷ ${dx} = ${NEG4(m)}.`, spec = LINEG(m, P[1] - m * P[0], [P, Q], { fit: true });
      return level === "easy" ? { q: `What is the gradient of any line parallel to ${line}?`, ans: m, work: `${work} A parallel line has the same gradient: ${NEG4(m)}.`, spec }
        : { q: `What gradient is perpendicular to ${line}?${REC4(1, Math.abs(m)) ? " Give it as a fraction." : ""}`, ans: -1 / m, work: `${work} Flip it and change the sign: ${FR4(-1, m)}.`, spec }; }
    const k = pick([2, 3, 4, -2, -3, -4]), c = nz(-5, 5), t = int(1, 3), x = Math.abs(k) * t, y = int(-4, 6), y0 = y + x / k;
    return { q: `A line perpendicular to ${ALG4(k, c)} goes through ${XY4(x, y)}. Find y when x = 0.`, ans: y0, work: `The perpendicular gradient is ${FR4(-1, k)}. Back ${x} from x = ${x}: y = ${NEG4(y)} ${k > 0 ? "+" : "−"} ${t} = ${NEG4(y0)}.`, spec: { ...FIT4([[x, y], [0, y0]]), lines: [{ m: k, c, color: "accent1" }, { m: -1 / k, c: y0, color: "accent3" }], pts: [DOT4(x, y), DOT4(0, y0)] } };
  },
});

const GRAPHQ = {};
const PRACTICE_VIS = { title: "practice grid", sub: "Bronze 3 uses this grid.", items: [{ label: "Bronze 3", spec: L.tiered.bronze[2][3].graph }] };

// ---------- Build it up: are two lines perpendicular? ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEEDC1(Math.floor(Math.random() * 1e9)), i = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const mA = pick([1, 2, 3, -1, -2, -3]), kind = Math.abs(mA) === 1 ? pick(["perp", "sign"]) : pick(["perp", "perp", "sign", "flip"]), cA = i(-3, 3); let cB; do cB = i(-3, 3); while (cB === cA);
    const [n, d] = kind === "perp" ? [-Math.sign(mA), Math.abs(mA)] : kind === "sign" ? [-mA, 1] : [Math.sign(mA), Math.abs(mA)], mB = n / d;
    return { mA, mB, n, d, cA, cB, EA: ALG4(mA, cA), EB: ALGF4(n, d, cB), prod: mA * mB, perp: Math.abs(mA * mB + 1) < 1e-9 }; };
  const s1 = (M) => ({ kind: "num", ans: M.mA, label: "What is the gradient of line A?", why: () => "The gradient is the coefficient of x, sign included.", hint: "the number multiplying x" });
  const s2 = (M) => ({ kind: "num", ans: M.mB, label: "What is the gradient of line B? (Type a fraction like −1/2 if you need to.)", why: (v) => (Math.abs(v + M.mB) < 1e-9 ? "Keep the sign: it's part of the gradient." : "The gradient is the coefficient of x."), hint: "the number multiplying x" });
  const s3 = (M) => ({ kind: "num", ans: M.prod, label: "Multiply the two gradients. What do you get?", why: (v) => (Math.abs(v + M.prod) < 1e-9 ? "Check the sign: a positive times a negative is negative." : `${NEG4(M.mA)} × ${PR4(FR4(M.n, M.d))}`), hint: "gradient of A × gradient of B" });
  const s4 = (M) => ({ kind: "pick", ans: M.perp ? "yes" : "no", options: [{ v: "yes", t: "Perpendicular" }, { v: "no", t: "Not perpendicular" }], label: "So are the lines perpendicular?", why: (v) => (v === "yes" ? "Perpendicular gradients multiply to exactly −1. Did yours?" : "The gradients multiply to −1, so the lines meet at a right angle."), hint: "−1 means perpendicular" });
  const spec = (M) => { const a = LAB4(M.mA, M.cA), b = LAB4(M.mB, M.cB); return { ...GRID4(6), lines: [{ m: M.mA, c: M.cA, color: "accent3", label: "A", ...a }, { m: M.mB, c: M.cB, color: "accent1", label: "B", ...b }] }; };
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: `Line A is ${M.EA}. Line B is ${M.EB}. Are they perpendicular?`, spec: spec(M), steps: steps(M) }; } });
  return { 1: { title: "are two lines perpendicular?", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("Two gradients", "New: read both gradients", (M) => [s1(M), s2(M)]), card("Multiply", "New: multiply the gradients", (M) => [s1(M), s2(M), s3(M)]), card("Decide", "New: −1 means perpendicular", (M) => [s1(M), s2(M), s3(M), s4(M)])] } };
})();

// No Draw graphs tab yet: its assisted steps start from the y-intercept, which comes in U4-L10.
const DRAWQ = false;
