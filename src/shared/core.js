// Shared helpers for the Year 8 linear graphs explorers: fractions, equation reading, a coordinate grid.
const MINUS = "−";

const Frac = {
  gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; },
  approx(x, maxDen = 12) {
    if (!isFinite(x)) return null;
    for (let d = 1; d <= maxDen; d++) {
      const n = Math.round(x * d);
      if (Math.abs(n / d - x) < 1e-9) { const g = Frac.gcd(n, d); return [n / g, d / g]; }
    }
    return null;
  },
  // Plain text: 2, −1/2, 0.37
  text(x) {
    if (x === null || x === undefined || !isFinite(x)) return "undefined";
    const f = Frac.approx(x);
    if (!f) return String(Math.round(x * 100) / 100).replace("-", MINUS);
    const [n, d] = f, s = n < 0 ? MINUS : "";
    return d === 1 ? s + Math.abs(n) : `${s}${Math.abs(n)}/${d}`;
  },
  // HTML with a stacked fraction
  html(x, { sign = true } = {}) {
    if (x === null || x === undefined || !isFinite(x)) return `<span class="word">undefined</span>`;
    const f = Frac.approx(x);
    if (!f) return (sign && x < 0 ? MINUS : "") + String(Math.round(Math.abs(x) * 100) / 100);
    const [n, d] = f, s = sign && n < 0 ? MINUS : "";
    return d === 1 ? s + Math.abs(n) : `${s}<span class="fr"><span>${Math.abs(n)}</span><span>${d}</span></span>`;
  },
};

const V = (v) => `<i>${v}</i>`;

// Equation of a line {A, B, C}: A x + B y = C
function lineFromMC(m, c) { return { A: -m, B: 1, C: c }; }
function lineVertical(k) { return { A: 1, B: 0, C: k }; }
function lineThrough(p, q) {
  if (Math.abs(p.x - q.x) < 1e-12) return lineVertical(p.x);
  const m = (q.y - p.y) / (q.x - p.x);
  return lineFromMC(m, p.y - m * p.x);
}
const isVertical = (L) => Math.abs(L.B) < 1e-12;
const gradientOf = (L) => (isVertical(L) ? Infinity : -L.A / L.B);
const interceptOf = (L) => (isVertical(L) ? null : L.C / L.B);
const yAt = (L, x) => (L.C - L.A * x) / L.B;

function eqHTML(L, ylab = "y", xlab = "x") {
  if (isVertical(L)) return `${V(xlab)} = ${Frac.html(L.C / L.A)}`;
  const m = gradientOf(L), c = interceptOf(L);
  if (Math.abs(m) < 1e-12) return `${V(ylab)} = ${Frac.html(c)}`;
  let mx;
  if (Math.abs(m - 1) < 1e-12) mx = V(xlab);
  else if (Math.abs(m + 1) < 1e-12) mx = MINUS + V(xlab);
  else mx = Frac.html(m) + V(xlab);
  const cs = Math.abs(c) < 1e-12 ? "" : (c > 0 ? ` + ${Frac.html(c)}` : ` ${MINUS} ${Frac.html(-c)}`);
  return `${V(ylab)} = ${mx}${cs}`;
}

function eqText(L, ylab = "y", xlab = "x") {
  if (isVertical(L)) return `${xlab} = ${Frac.text(L.C / L.A)}`;
  const m = gradientOf(L), c = interceptOf(L);
  if (Math.abs(m) < 1e-12) return `${ylab} = ${Frac.text(c)}`;
  let mx;
  if (Math.abs(m - 1) < 1e-12) mx = xlab;
  else if (Math.abs(m + 1) < 1e-12) mx = MINUS + xlab;
  else { const t = Frac.text(m); mx = t.includes("/") ? `${t}${xlab}` : t + xlab; }
  const cs = Math.abs(c) < 1e-12 ? "" : (c > 0 ? ` + ${Frac.text(c)}` : ` ${MINUS} ${Frac.text(-c)}`);
  return `${ylab} = ${mx}${cs}`;
}

// Read an equation typed by a teacher: y = 2x + 1, y = -1/2x + 3, 2x + 3y = 12, x = 4, y = 3 - x.
function parseLine(str) {
  const FR = { "½": "(1/2)", "⅓": "(1/3)", "⅔": "(2/3)", "¼": "(1/4)", "¾": "(3/4)", "⅕": "(1/5)", "⅖": "(2/5)", "⅗": "(3/5)", "⅘": "(4/5)" };
  let s = String(str).toLowerCase().replace(/\s+/g, "").replace(/[−–]/g, "-").replace(/[×*]/g, "");
  s = s.replace(/[½⅓⅔¼¾⅕⅖⅗⅘]/g, (ch) => FR[ch]);
  const parts = s.split("=");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return { error: "Type an equation with one = sign, like y = 2x + 1." };
  const l = side(parts[0]), r = side(parts[1]);
  if (!l || !r) return { error: "That equation can't be read. Try y = 2x + 1, x = 3 or 2x + 3y = 12." };
  const A = l.x - r.x, B = l.y - r.y, C = r.k - l.k;
  if (Math.abs(A) < 1e-12 && Math.abs(B) < 1e-12) return { error: "The equation needs an x or a y." };
  return { A, B, C };
  function side(t) {
    const terms = t.replace(/(?!^)-/g, "+-").split("+").filter((z) => z !== "");
    if (!terms.length) return null;
    const acc = { x: 0, y: 0, k: 0 };
    for (let term of terms) {
      let v = null;
      if (/[xy]$/.test(term)) { v = term.slice(-1); term = term.slice(0, -1); }
      term = term.replace(/[()]/g, "");
      let coef;
      if (term === "") coef = 1;
      else if (term === "-") coef = -1;
      else {
        const m = term.match(/^(-?)(\d*\.?\d+)(?:\/(\d*\.?\d+))?$/);
        if (!m) return null;
        coef = parseFloat(m[2]) / (m[3] ? parseFloat(m[3]) : 1);
        if (m[1]) coef = -coef;
      }
      if (!isFinite(coef)) return null;
      if (v) acc[v] += coef; else acc.k += coef;
    }
    return acc;
  }
}

// Coordinate grid on a canvas, with pointer dragging.
class Grid {
  constructor(canvas, o = {}) {
    this.cv = canvas; this.ctx = canvas.getContext("2d");
    this.xmin = o.xmin ?? -10; this.xmax = o.xmax ?? 10; this.ymin = o.ymin ?? -10; this.ymax = o.ymax ?? 10;
    this.labelStep = o.labelStep ?? 2; this.xTitle = o.xTitle || "x"; this.yTitle = o.yTitle || "y";
    this.step = o.step ?? 1; this.xstep = o.xstep ?? this.step; this.ystep = o.ystep ?? this.step;
    this.xLabelStep = o.xLabelStep ?? this.labelStep; this.yLabelStep = o.yLabelStep ?? this.labelStep;
    this.handles = []; this.drag = null; this.onDraw = o.onDraw || (() => {});
    this.onClick = o.onClick || null;
    const ro = new ResizeObserver(() => this.resize()); ro.observe(canvas.parentElement);
    canvas.addEventListener("pointerdown", (e) => this.down(e));
    canvas.addEventListener("pointermove", (e) => this.move(e));
    canvas.addEventListener("pointerup", (e) => this.up(e));
    canvas.addEventListener("pointercancel", (e) => this.up(e));
    this.resize();
  }
  resize() {
    const par = this.cv.parentElement;
    const size = Math.max(240, Math.floor(Math.min(par.clientWidth || 300, par.clientHeight || 300)));
    const dpr = window.devicePixelRatio || 1;
    this.cv.style.width = size + "px"; this.cv.style.height = size + "px";
    this.cv.width = size * dpr; this.cv.height = size * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.size = size; this.pad = Math.round(size * 0.06);
    this.draw();
  }
  sx(x) { return this.pad + ((x - this.xmin) / (this.xmax - this.xmin)) * (this.size - 2 * this.pad); }
  sy(y) { return this.size - this.pad - ((y - this.ymin) / (this.ymax - this.ymin)) * (this.size - 2 * this.pad); }
  wx(px) { return this.xmin + ((px - this.pad) / (this.size - 2 * this.pad)) * (this.xmax - this.xmin); }
  wy(py) { return this.ymin + ((this.size - this.pad - py) / (this.size - 2 * this.pad)) * (this.ymax - this.ymin); }
  css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  draw() {
    const c = this.ctx, s = this.size;
    c.clearRect(0, 0, s, s);
    c.fillStyle = this.css("--paper"); c.fillRect(0, 0, s, s);
    c.lineWidth = 1; c.strokeStyle = this.css("--grid");
    for (let x = Math.ceil(this.xmin / this.xstep) * this.xstep; x <= this.xmax + 1e-9; x += this.xstep) { c.beginPath(); c.moveTo(this.sx(x), this.sy(this.ymin)); c.lineTo(this.sx(x), this.sy(this.ymax)); c.stroke(); }
    for (let y = Math.ceil(this.ymin / this.ystep) * this.ystep; y <= this.ymax + 1e-9; y += this.ystep) { c.beginPath(); c.moveTo(this.sx(this.xmin), this.sy(y)); c.lineTo(this.sx(this.xmax), this.sy(y)); c.stroke(); }
    c.strokeStyle = this.css("--axis"); c.lineWidth = 2;
    const ax = Math.min(Math.max(0, this.xmin), this.xmax), ay = Math.min(Math.max(0, this.ymin), this.ymax);
    c.beginPath(); c.moveTo(this.sx(this.xmin), this.sy(ay)); c.lineTo(this.sx(this.xmax), this.sy(ay)); c.stroke();
    c.beginPath(); c.moveTo(this.sx(ax), this.sy(this.ymin)); c.lineTo(this.sx(ax), this.sy(this.ymax)); c.stroke();
    c.fillStyle = this.css("--muted"); c.font = `${Math.max(11, Math.round(s / 52))}px "STIX Two Text", serif`;
    c.textAlign = "center"; c.textBaseline = "top";
    for (let x = Math.ceil(this.xmin / this.xLabelStep) * this.xLabelStep; x <= this.xmax + 1e-9; x += this.xLabelStep) if (x !== ax) c.fillText(Frac.text(x), this.sx(x), this.sy(ay) + 4);
    c.textAlign = "right"; c.textBaseline = "middle";
    for (let y = Math.ceil(this.ymin / this.yLabelStep) * this.yLabelStep; y <= this.ymax + 1e-9; y += this.yLabelStep) if (y !== ay) c.fillText(Frac.text(y), this.sx(ax) - 5, this.sy(y));
    c.font = `italic ${Math.max(13, Math.round(s / 40))}px "STIX Two Text", serif`; c.fillStyle = this.css("--ink");
    c.textAlign = "right"; c.textBaseline = "bottom"; c.fillText(this.xTitle, this.sx(this.xmax), this.sy(ay) - 4);
    c.textAlign = "left"; c.textBaseline = "top"; c.fillText(this.yTitle, this.sx(ax) + 6, this.sy(this.ymax));
    this.onDraw(this);
  }
  // Draw an infinite line clipped to the grid
  line(L, color, width = 4, dash = null) {
    const c = this.ctx; let p, q;
    if (isVertical(L)) { const x = L.C / L.A; p = [x, this.ymin]; q = [x, this.ymax]; }
    else {
      const m = gradientOf(L), b = interceptOf(L);
      let x1 = this.xmin, x2 = this.xmax;
      if (Math.abs(m) > 1e-12) {
        const xa = (this.ymin - b) / m, xb = (this.ymax - b) / m;
        x1 = Math.max(this.xmin, Math.min(xa, xb)); x2 = Math.min(this.xmax, Math.max(xa, xb));
      }
      p = [x1, m * x1 + b]; q = [x2, m * x2 + b];
    }
    c.save(); c.beginPath(); c.rect(this.pad, this.pad, this.size - 2 * this.pad, this.size - 2 * this.pad); c.clip();
    c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; if (dash) c.setLineDash(dash);
    c.beginPath(); c.moveTo(this.sx(p[0]), this.sy(p[1])); c.lineTo(this.sx(q[0]), this.sy(q[1])); c.stroke(); c.restore();
  }
  seg(x1, y1, x2, y2, color, width = 2, dash = null) {
    const c = this.ctx; c.save(); c.strokeStyle = color; c.lineWidth = width; if (dash) c.setLineDash(dash);
    c.beginPath(); c.moveTo(this.sx(x1), this.sy(y1)); c.lineTo(this.sx(x2), this.sy(y2)); c.stroke(); c.restore();
  }
  dot(x, y, color, r = 7, ring = false) {
    const c = this.ctx; c.beginPath(); c.arc(this.sx(x), this.sy(y), r, 0, Math.PI * 2);
    c.fillStyle = ring ? this.css("--paper") : color; c.fill(); c.lineWidth = 3; c.strokeStyle = color; c.stroke();
  }
  label(text, x, y, color, dx = 10, dy = -10, align = "left", size = 1) {
    const c = this.ctx; c.font = `600 ${Math.round(Math.max(13, this.size / 38) * size)}px "Lexend", sans-serif`;
    c.textAlign = align; c.textBaseline = "middle";
    const px = this.sx(x) + dx, py = this.sy(y) + dy, w = c.measureText(text).width;
    const bx = align === "left" ? px - 4 : align === "right" ? px - w - 4 : px - w / 2 - 4;
    c.fillStyle = this.css("--paper"); c.globalAlpha = 0.85; c.fillRect(bx, py - 12 * size, w + 8, 24 * size); c.globalAlpha = 1;
    c.fillStyle = color; c.fillText(text, px, py);
  }
  // Rise/run triangle from p to q
  triangle(p, q, color) {
    this.seg(p.x, p.y, q.x, p.y, color, 3, [8, 6]); this.seg(q.x, p.y, q.x, q.y, color, 3, [8, 6]);
    const run = q.x - p.x, rise = q.y - p.y;
    this.label(`run ${Frac.text(run)}`, (p.x + q.x) / 2, p.y, color, 0, rise > 0 ? 18 : -18, "center", 0.85);
    this.label(`rise ${Frac.text(rise)}`, q.x, (p.y + q.y) / 2, color, 10, 0, "left", 0.85);
  }
  snap(v) { return Math.round(v); }
  // Pointer position in the canvas's own pixels, even when a parent is scaled with a CSS transform
  pos(e) { const r = this.cv.getBoundingClientRect(), k = r.width / (this.cv.offsetWidth || r.width); return { px: (e.clientX - r.left) / k, py: (e.clientY - r.top) / k }; }
  down(e) {
    const { px, py } = this.pos(e);
    let best = null, bd = 26;
    for (const h of this.handles) {
      const d = h.hit ? h.hit(px, py) : Math.hypot(this.sx(h.get().x) - px, this.sy(h.get().y) - py);
      if (d < bd) { bd = d; best = h; }
    }
    if (best) {
      this.drag = { h: best, start: { x: this.wx(px), y: this.wy(py) }, orig: best.start ? best.start() : null };
      this.cv.setPointerCapture(e.pointerId); e.preventDefault();
    } else if (this.onClick) this.onClick(this.wx(px), this.wy(py));
  }
  move(e) {
    const { px, py } = this.pos(e);
    if (!this.drag) {
      const over = this.handles.some((h) => (h.hit ? h.hit(px, py) : Math.hypot(this.sx(h.get().x) - px, this.sy(h.get().y) - py)) < 26);
      this.cv.style.cursor = over ? "grab" : this.onClick ? "crosshair" : "default";
      return;
    }
    this.cv.style.cursor = "grabbing";
    const x = Math.min(this.xmax, Math.max(this.xmin, this.wx(px))), y = Math.min(this.ymax, Math.max(this.ymin, this.wy(py)));
    this.drag.h.set({ x: this.snap(x), y: this.snap(y), dx: this.snap(x - this.drag.start.x), dy: this.snap(y - this.drag.start.y) }, this.drag.orig);
    this.draw();
  }
  up() { if (this.drag) { this.drag = null; this.cv.style.cursor = "grab"; if (this.onDrop) this.onDrop(); } }
}

function el(id) { return document.getElementById(id); }
