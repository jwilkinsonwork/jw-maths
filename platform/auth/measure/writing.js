// Made-up handwriting for the measurements: digits written without stopping, at a pen's own rate, through today's real pen
// (PEN in src/lesson.html: its smoothing and its choice of which points to keep). Nobody's real writing is used.
import vm from "node:vm";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../../../src/lesson.html", import.meta.url), "utf8");
const from = page.indexOf("const PEN = (() => {"), to = page.indexOf("\n})();", from) + 6;
if (from < 0) throw new Error("lesson.html's pen has moved");
export const penSource = page.slice(from, to);
export const PEN = vm.runInNewContext(`${penSource}\nPEN`, { Math, Uint8Array });

export function randomiser(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// each digit as strokes of points in a box 1 wide and 1.5 high
const arc = (cx, cy, rx, ry, a, b, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const u = a + ((b - a) * i) / n; return [cx + rx * Math.cos(u), cy + ry * Math.sin(u)]; });
const P = Math.PI;
const DIGITS = [
  [arc(0.5, 0.75, 0.45, 0.75, -P / 2, -2.5 * P, 20)],
  [[[0.2, 0.3], [0.55, 0], [0.55, 1.5]]],
  [[...arc(0.5, 0.42, 0.42, 0.42, -P, 0.3), [0.05, 1.5], [0.95, 1.5]]],
  [[...arc(0.45, 0.38, 0.4, 0.38, -P * 0.9, P / 2), ...arc(0.45, 1.12, 0.45, 0.38, -P / 2, P * 0.9)]],
  [[[0.6, 0], [0.05, 1], [0.95, 1]], [[0.7, 0.6], [0.7, 1.5]]],
  [[[0.15, 0], [0.12, 0.6], ...arc(0.45, 1.02, 0.45, 0.48, -P * 0.7, P * 0.85, 14)], [[0.15, 0], [0.9, 0]]],
  [[[0.7, 0], ...arc(0.48, 1.05, 0.42, 0.45, -P * 0.9, -2.8 * P, 18)]],
  [[[0.05, 0], [0.95, 0], [0.35, 1.5]]],
  [[...arc(0.5, 0.38, 0.36, 0.38, 0, -1.5 * P, 12), ...arc(0.5, 1.12, 0.42, 0.38, -P / 2, 1.5 * P, 14)]],
  [[...arc(0.5, 0.42, 0.4, 0.42, 0, -2 * P, 14), [0.88, 0.5], [0.75, 1.5]]],
  [[[0.5, 0.35], [0.5, 1.15]], [[0.1, 0.75], [0.9, 0.75]]], // +
  [[[0.1, 0.6], [0.9, 0.6]], [[0.1, 0.95], [0.9, 0.95]]], // =
];

// One person writing for `seconds`: [{ c, w, pts: [x, y, q, t, ...] }], t in ms from the start, as the pen kept them.
// wide, gap, size: the page (a notepad is 800 wide with lines 40 apart, a board 1,600 wide)
export function writing(seconds, { seed = 1, hz = 120, wide = 800, gap = 40, size = 19, left = 90, colour = "#1D2C7A", w = 3, line = 1 } = {}) {
  const r = randomiser(seed * 7919), out = [];
  let t = r() * 400, x = left, sinceGap = 0, pen = 0;
  while (t < seconds * 1000) {
    const d = DIGITS[Math.floor(r() * DIGITS.length)], y0 = line * gap - size * 1.5 - 4, lean = (r() - 0.5) * 0.15;
    for (const shape of d) {
      const pts = shape.map(([a, b]) => [x + (a + lean * (1 - b)) * size + (r() - 0.5), y0 + b * size + (r() - 0.5)]);
      const lens = [0]; for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const L = lens.at(-1), dur = Math.max(70, (L / (210 + r() * 140)) * 1000 + 60), s = { c: colour, w, p: [], q: [] }, rec = PEN.recorder(s, { steady: true }), T = [];
      const put = (n, at) => { while (T.length < n) T.push(at); };
      for (let u = 0; ; u += 1000 / hz) { // slow at both ends, quick in the middle, as a hand is
        const k = Math.min(1, u / dur), along = L * (0.35 * k + 0.65 * (k * k * (3 - 2 * k)));
        let i = 1; while (i < lens.length - 1 && lens[i] < along) i++;
        const f = lens[i] === lens[i - 1] ? 1 : (along - lens[i - 1]) / (lens[i] - lens[i - 1]);
        rec.add(pts[i - 1][0] + f * (pts[i][0] - pts[i - 1][0]), pts[i - 1][1] + f * (pts[i][1] - pts[i - 1][1]), t + u, { pointerType: "pen", pressure: 0.35 + 0.3 * Math.sin(k * P) + r() * 0.03 });
        put(s.p.length >> 1, t + u);
        if (k >= 1) break;
      }
      rec.finish(); put(s.p.length >> 1, Math.max(t + dur, T.at(-1) || 0));
      out.push({ c: s.c, w: s.w, pts: T.flatMap((at, i) => [s.p[2 * i], s.p[2 * i + 1], s.q[i], Math.round(at)]) });
      pen += dur; t += dur + 70 + r() * 90;
    }
    x += size * 1.35; t += 40 + r() * 90;
    if (++sinceGap > 5 + r() * 5) { sinceGap = 0; x += size; t += 150 + r() * 350; }
    if (x > wide - 60) { x = left; line++; t += 250; }
  }
  out.penDown = pen / t;
  return out;
}

// what's been written between two moments: [{ n: which stroke, s, from, to: which points, ended }]
export function between(all, a, b) {
  const out = [];
  all.forEach((s, n) => {
    const N = s.pts.length / 4, end = s.pts[4 * N - 1];
    if (end <= a || s.pts[3] > b) return;
    let i = 0; while (i < N && s.pts[4 * i + 3] <= a) i++;
    let j = i; while (j < N && s.pts[4 * j + 3] <= b) j++;
    if (j > i) out.push({ n, s, from: i, to: j, ended: j === N });
  });
  return out;
}

// a page being scrolled: short bursts, with stops to read. y at any moment
export function scrolling(seed, seconds) {
  const r = randomiser(seed * 31 + 5), moves = []; let t = 500 + r() * 4000, y = 0;
  while (t < seconds * 1000) { const d = (r() < 0.75 ? 1 : -1) * (150 + r() * 700), ms = 350 + r() * 900; moves.push({ t, ms, y, d: Math.max(-y, d) }); y += Math.max(-y, d); t += ms + 2500 + r() * 9000; }
  const page = (at) => { let v = 0; for (const m of moves) { if (at < m.t) break; const u = Math.min(1, (at - m.t) / m.ms); v = m.y + m.d * (u * u * (3 - 2 * u)); } return Math.round(v); };
  page.moves = moves; return page;
}
