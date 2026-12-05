// U7-L4 Sketching: lesson-specific interactive code
const r1d = (x) => Math.round(x * 10) / 10;
// container shapes: width (0..1) at height u (0..1) from the bottom
const SHAPES = [
  { id: "cyl", name: "Cylinder", w: () => 0.6, prof: [[0, 0.6], [1, 0.6]] },
  { id: "vase", name: "Narrow at the bottom", w: (u) => 0.25 + 0.75 * u, prof: [[0, 0.25], [1, 1]] },
  { id: "flask", name: "Wide at the bottom", w: (u) => 1 - 0.75 * u, prof: [[0, 1], [1, 0.25]] },
  { id: "wn", name: "Wide, then narrow", w: (u) => (u < 0.5 ? 1 : 0.45), prof: [[0, 1], [0.5, 1], [0.5, 0.45], [1, 0.45]] },
  { id: "nw", name: "Narrow, then wide", w: (u) => (u < 0.5 ? 0.45 : 1), prof: [[0, 0.45], [0.5, 0.45], [0.5, 1], [1, 1]] },
  { id: "barrel", name: "Barrel", w: (u) => 0.5 + 0.5 * Math.sin(Math.PI * u), prof: Array.from({ length: 13 }, (_, i) => [i / 12, 0.5 + 0.5 * Math.sin((Math.PI * i) / 12)]) },
];
// fill a shape at a steady rate: 20 cm tall, full after 20 seconds
function fillCurve(S, N = 100) {
  const A = Array.from({ length: N }, (_, i) => S.w((i + 0.5) / N) ** 2), Vt = A.reduce((a, b) => a + b, 0); let v = 0; const pts = [[0, 0]];
  A.forEach((a, i) => { v += a; pts.push([(20 * v) / Vt, (20 * (i + 1)) / N]); });
  return { pts, rateAt: (h) => Vt / (N * A[Math.min(N - 1, Math.floor((h / 20) * N))]), hAt: (t) => { for (let i = 1; i < pts.length; i++) if (pts[i][0] >= t) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + ((t - x0) / (x1 - x0 || 1)) * (y1 - y0); } return 20; } };
}
const thin = (pts, k = 5) => pts.filter((_, i) => i % k === 0 || i === pts.length - 1);

// ---------- explorer: the container filler ----------
function mountExplorer(host) {
  const v = { s: 1, t: 8 }; let timer = null;
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${SHAPES.map((S, i) => `<button type="button" data-s="${i}" style="font-weight:800">${S.name}</button>`).join("")}
    <div class="u6x-ctl"><b>Time (s)</b><button type="button" data-d="-1" aria-label="less">−</button><span data-n></span><button type="button" data-d="1" aria-label="more">+</button></div><button type="button" data-play class="primary">▶ Fill</button></div>
    <div class="u7x-side" style="grid-template-columns:150px minmax(0,1fr) 190px"><div data-c></div><div class="u6x-pic" style="grid-template-columns:1fr"><div data-g style="width:min(100%,340px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Height</b><span data-h></span></div><div class="u6pw"><b>Rising at</b><span data-r></span></div><div class="u6pp"><b>Rate is</b><span data-k style="font-size:17px"></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const S = SHAPES[v.s], F = fillCurve(S), h = F.hAt(v.t), r = F.rateAt(Math.min(19.9, h)), r2 = F.rateAt(Math.min(19.9, h + 1.5));
    host.querySelectorAll("[data-s]").forEach((b) => b.classList.toggle("primary", +b.dataset.s === v.s));
    q("[data-n]").textContent = v.t; q("[data-c]").innerHTML = graph({ ctn: { prof: S.prof, fill: h / 20 } }, 150);
    const done = F.pts.filter(([x]) => x <= v.t).concat([[v.t, h]]);
    q("[data-g]").innerHTML = graph(RLG([0, 20, 1], [0, 20, 2], "Time (seconds)", "Height (cm)", { lines: [LN(thin(F.pts), "#C9D0E0"), LN(thin(done), "accent3")], dots: [DT(v.t, h)], xl: 4, yl: 4 }), 340);
    const trend = v.t >= 20 ? "full" : Math.abs(r2 - r) < 0.05 ? "steady" : r2 > r ? "speeding up" : "slowing down";
    q("[data-h]").textContent = `${r1d(h)} cm`; q("[data-r]").textContent = v.t >= 20 ? "–" : `${r1d(r)} cm/s`; q("[data-k]").textContent = trend;
    q("[data-why]").innerHTML = v.t >= 20 ? "Full. Look at the whole graph: where was it steep, and where was it shallow?" : `The water pours in at the same rate all the time. Here the container is <b>${S.w(h / 20) < 0.5 ? "narrow" : S.w(h / 20) > 0.8 ? "wide" : "medium width"}</b>, so the level rises at <b>${r1d(r)} cm a second</b>${trend === "steady" ? ": a constant rate, so the graph is straight here." : trend === "speeding up" ? ". It's getting narrower, so the graph is getting <b>steeper</b>." : ". It's getting wider, so the graph is getting <b>flatter</b>."}`;
  }
  host.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => { v.s = +b.dataset.s; draw(); }));
  host.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { v.t = Math.min(20, Math.max(0, v.t + +b.dataset.d)); draw(); }));
  q("[data-play]").onclick = () => { clearInterval(timer); v.t = 0; draw(); timer = setInterval(() => { if (!host.isConnected || v.t >= 20) return clearInterval(timer); v.t += 1; draw(); }, 350); };
  draw();
}

// ---------- key words: animated visualisations ----------
const upF = (T, H, n = 12) => Array.from({ length: n + 1 }, (_, i) => [(T * i) / n, H * (1 - (1 - i / n) ** 2)]);
const upS = (T, H, n = 12) => Array.from({ length: n + 1 }, (_, i) => [(T * i) / n, H * (i / n) ** 2]);
const SKG = (o) => RLG([0, 10, 1], [0, 10, 1], "Time", "Amount", { sketch: true, ...o });
const KWVIZ = {
  sketch: (t) => ({ spec: SKG({ curves: [{ pts: upF(9, 8).slice(0, 2 + (Math.floor(t * 3) % 12)), color: "accent3" }] }), cap: "A sketch shows the <b>shape</b>, not exact values" }),
  curve: (t) => ({ spec: SKG({ curves: [{ pts: upF(9, 8), color: "accent3" }] }), cap: "A curve: the rate keeps <b>changing</b>" }),
  steepness: (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: SKG({ lines: [LN([[0, 0], [k ? 4 : 9, 9]], "accent1")] }), cap: k ? "<b>Steeper</b>: changing faster" : "<b>Less steep</b>: changing more slowly" }; },
  "constant rate": (t) => ({ spec: SKG({ lines: [LN([[0, 0], [9, 7]], "accent1")] }), cap: "A straight line: the rate stays the <b>same</b>" }),
  "rate of change": (t) => { const k = Math.floor(t / 1.6) % 2; return { spec: SKG({ curves: [{ pts: upF(9, 8), color: "#C9D0E0" }], lines: [LN(k ? [[6, 6.5], [9, 8]] : [[0, 0], [3, 4.4]], "accent1")] }), cap: k ? "Later: <b>slower</b>" : "At first: <b>faster</b>" }; },
};

// ---------- objective title animations ----------
const VASEF = fillCurve(SHAPES[1]);
const SECVIZ = {
  vase: (t) => { const x = (t * 3) % 23, tt = Math.min(20, x), h = VASEF.hAt(tt); return { spec: RLG([0, 20, 1], [0, 20, 2], "Time (seconds)", "Height (cm)", { lines: [LN(thin(VASEF.pts.filter(([a]) => a <= tt).concat([[tt, h]]), 5), "accent3")], dots: [DT(tt, h)], xl: 4, yl: 4 }), step: `${h.toFixed(0)} cm`, cap: tt < 6 ? "Narrow at the bottom: rises <b>fast</b>" : tt < 20 ? "Getting wider: rises <b>more slowly</b>" : "The curve gets <b>flatter</b>" }; },
  shapes: (t) => { const i = Math.floor(t / 2) % 3, sh = [{ lines: [LN([[0, 0], [9, 8]], "accent1")] }, { curves: [{ pts: upS(9, 8), color: "accent1" }] }, { curves: [{ pts: upF(9, 8), color: "accent1" }] }][i]; return { spec: SKG(sh), step: ["steady", "speeding up", "slowing down"][i], cap: ["Steady: <b>straight</b>", "Speeding up: <b>steeper</b>", "Slowing down: <b>flatter</b>"][i] }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const SH3 = ["A straight line", "A curve that gets steeper", "A curve that gets flatter"];
  const CT3 = ["Narrow at the bottom and wide at the top", "Wide at the bottom and narrow at the top", "A cylinder"];
  const ctn = (k) => ({ ctn: { prof: [SHAPES[0].prof, SHAPES[1].prof, SHAPES[2].prof][k] } });
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const G = {
      "0-green-0": () => { const k = int(0, 2), nm = ["a cylinder", "a container that is narrow at the bottom and wide at the top", "a container that is wide at the bottom and narrow at the top"][k]; return { q: `Water is poured steadily into ${nm}. Is the graph of height against time a straight line, a curve that gets steeper, or a curve that gets flatter?`, a: SH3[[0, 2, 1][k]], parts: [{ t: "choice", opts: SH3, v: [0, 2, 1][k], label: "Graph" }], graph: ctn(k) }; },
      "0-green-1": () => { const k = int(0, 2), nm = ["a cylinder", "a container that is narrow at the bottom and wide at the top", "a container that is wide at the bottom and narrow at the top"][k], O = ["At the start", "At the end", "The same all the time"]; return { q: `Water is poured steadily into ${nm}. When does the water level rise faster: at the start or at the end?`, a: O[[2, 0, 1][k]], parts: [{ t: "choice", opts: O, v: [2, 0, 1][k], label: "Faster" }], graph: ctn(k) }; },
      "0-green-2": () => { const k = int(2, 6), t = int(3, 6), h = k * t; return { q: `A curve goes through (0, 0) and (${t}, ${h}). What is the average rate of change of height for the first ${t} seconds, in cm per second?`, a: `${h} ÷ ${t} = ${k}`, parts: [{ t: "num", v: k, label: "cm per second" }], graph: RLG([0, Math.ceil(t * 1.8), 1], niceAxis(h * 1.35, 6), "Time (seconds)", "Height (cm)", { curves: [{ pts: [[0, 0], [t / 2, h * 0.65], [t, h], [t * 1.6, h * 1.25]], color: "accent3" }], dots: [DT(t, h, `(${t}, ${h})`, "accent1", { dx: -1.8 })] }) }; },
      "0-yellow-0": () => { let a, b, t1, t2; do { a = int(1, 6); b = int(1, 6); t1 = int(2, 6); t2 = int(2, 6); } while (a === b); const y1 = a * t1, y2 = y1 + b * t2; return { q: `A curve goes through (0, 0), (${t1}, ${y1}) and (${t1 + t2}, ${y2}). Find the average rate from 0 to ${t1} seconds and from ${t1} to ${t1 + t2} seconds.`, a: `${a} and ${b} cm per second`, parts: [{ t: "num", v: a, label: `0 to ${t1} s` }, { t: "num", v: b, label: `${t1} to ${t1 + t2} s` }] }; },
      "0-yellow-1": () => { let r1, r2, s1, s2; do { r1 = int(1, 5); r2 = int(1, 5); s1 = int(2, 6); s2 = int(2, 8); } while (r1 === r2); const h1 = r1 * s1, h2 = r2 * s2, O = ["The bottom one", "The top one"]; return { q: `A container is two cylinders. The bottom one is ${h1} cm tall and fills in ${s1} seconds. The top one is ${h2} cm tall and fills in ${s2} seconds. Find how fast the level rises in each. Which cylinder is wider?`, a: `${r1} and ${r2} cm per second. ${O[r1 < r2 ? 0 : 1]} is wider.`, parts: [{ t: "num", v: r1, label: "Bottom (cm/s)" }, { t: "num", v: r2, label: "Top (cm/s)" }, { t: "choice", opts: O, v: r1 < r2 ? 0 : 1, label: "Wider" }] }; },
      "0-yellow-2": () => { const k = int(0, 2); return { q: `A graph of height against time is ${["a curve that gets flatter", "a curve that gets steeper", "a straight line"][k]}. Which container could it be: narrow at the bottom and wide at the top, wide at the bottom and narrow at the top, or a cylinder?`, a: CT3[k], parts: [{ t: "choice", opts: CT3, v: k, label: "Container" }] }; },
      "0-red-0": () => { let A1, A2, Q; do { A1 = pick([10, 12, 15, 20, 25, 30]); A2 = pick([10, 12, 15, 20, 25, 30, 40, 50, 60]); Q = pick([60, 120, 150, 180, 300]); } while (A2 <= A1 || Q % A1 || Q % A2); return { q: `Water pours at ${Q} cm³ a second into a cylinder with a cross-section of ${A1} cm². Then it reaches a wider cylinder with a cross-section of ${A2} cm². How fast does the level rise in each?`, a: `${Q} ÷ ${A1} = ${Q / A1} and ${Q} ÷ ${A2} = ${Q / A2} cm per second`, parts: [{ t: "num", v: Q / A1, label: "Bottom (cm/s)" }, { t: "num", v: Q / A2, label: "Top (cm/s)" }] }; },
      "0-red-1": () => { let Q, A1, h1, A2, h2; do { Q = pick([20, 30, 40, 50, 60]); A1 = pick([5, 10, 15, 20]); h1 = int(4, 12); A2 = pick([10, 15, 20, 25, 30]); h2 = int(4, 12); } while ((A1 * h1) % Q || (A2 * h2) % Q || A2 === A1); const t1 = (A1 * h1) / Q, t2 = (A2 * h2) / Q; return { q: `Water pours at ${Q} cm³ a second. The bottom cylinder has a cross-section of ${A1} cm² and is ${h1} cm tall. The top cylinder has a cross-section of ${A2} cm² and is ${h2} cm tall. How long does it take to fill both?`, a: `${A1 * h1} ÷ ${Q} = ${t1} s, ${A2 * h2} ÷ ${Q} = ${t2} s: ${t1 + t2} seconds`, parts: [{ t: "num", v: t1 + t2, label: "Seconds" }] }; },
      "0-red-2": () => { const k = int(2, 6), x1 = int(1, 4), d = int(3, 6), y1 = int(2, 8); return { q: `A curve goes through (${x1}, ${y1}) and (${x1 + d}, ${y1 + k * d}). What is the average rate between these points?`, a: `${k * d} ÷ ${d} = ${k}`, parts: [{ t: "num", v: k, label: "Rate" }] }; },
      "1-green-0": () => { const L3 = ["A", "B", "C"], ord = [0, 1, 2].sort(() => r() - 0.5), k = int(0, 2), want = ["increasing at a constant rate", "increasing faster and faster", "increasing more and more slowly"][k]; const sh = [{ lines: [LN([[0, 0], [9, 9]], "accent1", L3[ord[0]], 8.2, 9.6)] }, { curves: [{ pts: upS(9, 9), color: "accent3", label: L3[ord[1]], lx: 9.4, ly: 8.8 }] }, { curves: [{ pts: upF(9, 6), color: "accent4", label: L3[ord[2]], lx: 9.4, ly: 6.4 }] }]; return { q: `Look at the graph. Which shows something ${want}: A, B or C?`, a: L3[ord[k]], parts: [{ t: "choice", opts: L3, v: ord[k], label: "Graph" }], graph: SKG({ lines: sh[0].lines, curves: [...sh[1].curves, ...sh[2].curves] }) }; },
      "1-green-1": () => { const k = int(0, 2), O = ["Faster and faster", "More and more slowly", "At a constant rate"]; return { q: `A graph of height against time is ${["a curve going up that gets steeper", "a curve going up that gets flatter", "a straight line going up"][k]}. Is the height increasing faster and faster, more and more slowly, or at a constant rate?`, a: O[k], parts: [{ t: "choice", opts: O, v: k, label: "Increasing" }] }; },
      "1-green-2": () => { const S = pick([["A cup of tea cools quickly at first, then more slowly.", 1, 1], ["A cold drink warms up quickly at first, then more slowly.", 0, 1], ["A snowball rolling down a hill grows faster and faster.", 0, 0], ["Bacteria grow faster and faster.", 0, 0], ["In a heatwave, a pond's water level falls slowly at first, then faster and faster.", 1, 0], ["A hot iron cools quickly at first, then more slowly.", 1, 1]]); return { q: `${S[0]} Does its graph go up or down? Does it get steeper or flatter?`, a: `${["Up", "Down"][S[1]]}, and it gets ${["steeper", "flatter"][S[2]]}`, parts: [{ t: "choice", opts: ["Up", "Down"], v: S[1], label: "Up or down" }, { t: "choice", opts: ["Steeper", "Flatter"], v: S[2], label: "Steeper or flatter" }] }; },
      "1-yellow-0": () => { const s = int(3, 9), a = int(1, 4), d = pick([-1, 0, 1, 2]), g = [a, a + d, a + 2 * d]; if (g[2] <= 0) g.forEach((_, i) => (g[i] = a + 2 - i)); const tot = s + g[0] + g[1] + g[2], dd = g[1] - g[0], k = dd > 0 ? 1 : dd < 0 ? 2 : 0; return { q: `A plant is ${s} cm tall. It grows ${g[0]} cm in week 1, ${g[1]} cm in week 2 and ${g[2]} cm in week 3. How tall is it after 3 weeks? Is its graph a straight line, a curve that gets steeper or a curve that gets flatter?`, a: `${tot} cm. ${SH3[k]}.`, parts: [{ t: "num", v: tot, label: "Height (cm)" }, { t: "choice", opts: SH3, v: k, label: "Graph" }] }; },
      "1-yellow-1": () => { let r1, r2; do { r1 = int(8, 20); r2 = int(1, 7); } while (r2 >= r1); const st = pick([5, 10]), T0 = 20, a = T0 + r1 * st, b = a + r2 * st; return { q: `An oven graph goes (0, ${T0}) → (${st}, ${a}) → (${2 * st}, ${b}) → (${3 * st}, ${b}), with time in minutes and temperature in °C. Find the average rate in the first ${st} minutes and in the next ${st} minutes.`, a: `${r1} and ${r2} °C per minute`, parts: [{ t: "num", v: r1, label: `First ${st} min` }, { t: "num", v: r2, label: `Next ${st} min` }] }; },
      "1-yellow-2": () => { const O = ["A smooth arch", "A straight line up, then a straight line down", "Up, then flat"], S = pick([["A ball is thrown up and caught at the same height. Which sketch shows its height against time", 0], ["A ball is kicked high into the air and lands on the ground. Which sketch shows its height against time", 0], ["Ana walks up a hill at a steady speed, then walks back down at the same steady speed. Which sketch shows her height against time", 1], ["A lift goes up at a steady speed, then stops at the top floor. Which sketch shows its height against time", 2], ["A drone rises at a steady speed, then hovers. Which sketch shows its height against time", 2], ["A cable car goes up a mountain at a steady speed, then straight back down at the same steady speed. Which sketch shows its height against time", 1], ["A frog jumps from the ground and lands on the ground. Which sketch shows its height against time", 0]]); return { q: `${S[0]}: a smooth arch, a straight line up then a straight line down, or up then flat?`, a: O[S[1]], parts: [{ t: "choice", opts: O, v: S[1], label: "Sketch" }] }; },
      "1-red-0": () => { const O = ["Up, flat, then a sudden jump up, then flat", "Up, then a sudden jump up, then flat", "Up, flat, then down"], nm = pick(["Sam", "Ali", "Mia", "Leo"]), S = pick([[`A bath fills steadily. The tap is turned off. Then ${nm} gets in.`, 0], [`A bath fills steadily. ${nm} turns the tap off and gets in at the same moment.`, 1], [`A bath fills steadily. The tap is turned off. Then the plug is pulled out.`, 2]]); return { q: `${S[0]} Which sketch of the water level fits: up, flat, then a sudden jump up, then flat; up, then a jump up, then flat; or up, flat, then down?`, a: O[S[1]], parts: [{ t: "choice", opts: O, v: S[1], label: "Sketch" }] }; },
      "1-red-1": () => { const up = r() < 0.5, g = up ? [int(5, 15), 0, 0] : [int(40, 70), 0, 0]; if (up) { g[1] = g[0] + int(10, 20); g[2] = g[1] + int(10, 20); } else { g[1] = g[0] - int(10, 20); g[2] = g[1] - int(5, 15); } const c = [g[0], g[0] + g[1], g[0] + g[1] + g[2]]; return { q: `A car park has 0 cars at 7 am, ${c[0]} at 8 am, ${c[1]} at 9 am and ${c[2]} at 10 am. Find the number of cars arriving each hour. Is the graph getting steeper or flatter?`, a: `${g.join(", ")}. ${up ? "Steeper" : "Flatter"}.`, parts: [{ t: "num", v: g[0], label: "7–8 am" }, { t: "num", v: g[1], label: "8–9 am" }, { t: "num", v: g[2], label: "9–10 am" }, { t: "choice", opts: ["Steeper", "Flatter"], v: up ? 0 : 1, label: "Graph" }] }; },
      "1-red-2": () => { const H = pick([10, 12, 16, 20, 24]), T = pick([10, 20, 30, 40]), nb = r() < 0.5; return { q: `Two containers are both ${H} cm tall and both take ${T} seconds to fill at the same steady rate. A is a cylinder. B is ${nb ? "narrow at the bottom and wide at the top" : "wide at the bottom and narrow at the top"}. How high is the water in A after ${T / 2} seconds? Which is higher after ${T / 2} seconds?`, a: `${H / 2} cm. ${nb ? "B is higher: its narrow bottom fills faster." : "A is higher: B's wide bottom fills slowly."}`, parts: [{ t: "num", v: H / 2, label: "Height in A (cm)" }, { t: "choice", opts: ["A", "B"], v: nb ? 1 : 0, label: "Higher" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Does the container get wider, narrower, or stay the same going up?", look: [/poured steadily into/] },
    "0-green-1": { how: 1, t: "Narrow parts fill faster than wide parts.", look: [/narrow|wide|cylinder/] },
    "0-green-2": { how: 2, t: "Change in height ÷ change in time.", look: [/goes through/] },
    "0-yellow-0": { how: 2, t: "Do each interval on its own: change in y ÷ change in x.", look: [/goes through/] },
    "0-yellow-1": { how: 0, t: "Height ÷ time for each. The slower one is wider.", look: [/fills in/] },
    "0-yellow-2": { how: 1, t: "Flatter means slowing down: is the container getting wider or narrower?", look: [/curve|straight/] },
    "0-red-0": { how: 0, t: "Volume each second ÷ cross-section = how fast the height rises.", look: [/cm³ a second/] },
    "0-red-1": { how: 0, t: "Volume of each part = area × height. Then volume ÷ rate gives the time.", look: [/cross-section/] },
    "0-red-2": { how: 2, t: "Change in y ÷ change in x, between the two points.", look: [/goes through/] },
    "1-green-0": { how: 2, t: "Straight is constant. Steeper is speeding up. Flatter is slowing down.", look: [/Which shows/] },
    "1-green-1": { how: 1, t: "Steeper means faster.", look: [/curve|straight/] },
    "1-green-2": { how: 0, t: "Is the amount going up or down? Is it speeding up or slowing down?", look: [/quickly|faster/] },
    "1-yellow-0": { how: 1, t: "Add up the growth. Is it growing more each week, less, or the same?", look: [/grows/] },
    "1-yellow-1": { how: 1, t: "Change in temperature ÷ change in time, for each part.", look: [/→/] },
    "1-yellow-2": { how: 2, t: "Is the speed steady, or does it change smoothly?", look: [/steady|thrown|kicked/] },
    "1-red-0": { how: 0, t: "Take the story one step at a time. What does each step do to the water level?", look: [/tap/] },
    "1-red-1": { how: 1, t: "Subtract to find each hour's arrivals. More each hour means steeper.", look: [/cars at/] },
    "1-red-2": { how: 1, t: "A cylinder rises at a steady rate. Where does B fill fastest?", look: [/narrow|wide/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Rates and containers", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: the average rate between two points. Medium: how fast the level rises in a cylinder. Hard: how long a two-part container takes to fill.",
  make(level) {
    const R = U7.R, P = U7.pick;
    if (level === "easy") { const k = R(2, 8), x1 = R(0, 4), d = R(2, 6), y1 = R(0, 10); return { q: `A curve goes through (${x1}, ${y1}) and (${x1 + d}, ${y1 + k * d}). What is the average rate between these points?`, ans: k, work: `${k * d} ÷ ${d} = ${k}.` }; }
    if (level === "medium") { let A, Q; do { A = P([5, 10, 12, 15, 20, 25, 30, 40]); Q = P([30, 40, 60, 80, 100, 120]); } while (Q % A); return { q: `Water pours at ${Q} cm³ a second into a cylinder with a cross-section of ${A} cm². How many cm a second does the level rise?`, ans: Q / A, spec: { ctn: { prof: SHAPES[0].prof, fill: 0.4 } }, work: `${Q} ÷ ${A} = ${Q / A} cm a second.` }; }
    let Q, A1, h1, A2, h2; do { Q = P([20, 30, 40, 50, 60]); A1 = P([5, 10, 15, 20]); h1 = R(4, 12); A2 = P([10, 15, 20, 25, 30]); h2 = R(4, 12); } while ((A1 * h1) % Q || (A2 * h2) % Q || A1 === A2);
    return { q: `Water pours at ${Q} cm³ a second. The bottom cylinder has a cross-section of ${A1} cm² and is ${h1} cm tall. The top cylinder has a cross-section of ${A2} cm² and is ${h2} cm tall. How many seconds to fill both?`, ans: (A1 * h1 + A2 * h2) / Q, spec: { ctn: { prof: A1 < A2 ? SHAPES[4].prof : SHAPES[3].prof } }, work: `${A1} × ${h1} = ${A1 * h1} cm³: ${(A1 * h1) / Q} s. ${A2} × ${h2} = ${A2 * h2} cm³: ${(A2 * h2) / Q} s. Total ${(A1 * h1 + A2 * h2) / Q} s.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 0 };
const PRACTICE_VIS = { title: "practice graph", sub: "Graph 1 is for Bronze 1 and 2, Silver 1 and 2, and Gold 1.", items: [{ label: "Graph 1: water in a container", spec: RLG([0, 16, 1], [0, 24, 4], "Time (seconds)", "Height (cm)", { curves: [{ pts: [[0, 0], [2, 7], [4, 12], [7, 16], [10, 18], [13, 19.4], [16, 20]], color: "accent3" }], dots: [DT(4, 12, "(4, 12)", "accent1", { dx: -1.6 }), DT(10, 18, "(10, 18)", "accent1", { dx: 0.8, dy: 2.4 }), DT(16, 20, "(16, 20)", "accent1", { dx: -1.6 })], xl: 2 }) }] };

// ---------- Build it up: how long a two-part container takes to fill ----------
const BUILDUP = (() => {
  const R = U7.R, P = U7.pick;
  const mix = () => { let Q, A1, h1, A2, h2; do { Q = P([20, 30, 40, 50, 60]); A1 = P([5, 10, 15, 20]); h1 = R(4, 12); A2 = P([10, 15, 20, 25, 30]); h2 = R(4, 12); } while ((A1 * h1) % Q || (A2 * h2) % Q || A1 === A2); return { Q, A1, h1, A2, h2, V1: A1 * h1, V2: A2 * h2, t1: (A1 * h1) / Q, t2: (A2 * h2) / Q }; };
  const pic = (M) => ({ ctn: { prof: M.A1 < M.A2 ? SHAPES[4].prof : SHAPES[3].prof, labels: [{ y: 0.25, t: `${M.A1} cm², ${M.h1} cm` }, { y: 0.75, t: `${M.A2} cm², ${M.h2} cm` }] } });
  const q = (M) => `Water pours at ${M.Q} cm³ a second. The bottom cylinder has a cross-section of ${M.A1} cm² and is ${M.h1} cm tall. The top cylinder has a cross-section of ${M.A2} cm² and is ${M.h2} cm tall. How long does it take to fill both?`;
  const v1 = (M) => ({ kind: "num", ans: M.V1, label: "Volume of the bottom part: <b>area × height</b> (cm³)", why: () => "A prism: cross-section × height.", hint: `${M.A1} × ${M.h1}` });
  const s1 = (M) => ({ kind: "num", ans: M.t1, label: "Time for the bottom part: <b>volume ÷ rate</b> (s)", why: () => "How many seconds of pouring that volume takes.", hint: `${M.V1} ÷ ${M.Q}` });
  const v2 = (M) => ({ kind: "num", ans: M.V2, label: "Volume of the top part (cm³)", why: () => "Area × height again.", hint: `${M.A2} × ${M.h2}` });
  const s2 = (M) => ({ kind: "num", ans: M.t2, label: "Time for the top part (s)", why: () => "Volume ÷ rate.", hint: `${M.V2} ÷ ${M.Q}` });
  const tot = (M) => ({ kind: "num", ans: M.t1 + M.t2, label: "Total time (s)", why: () => "Add the two times.", hint: "Add." });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Volume of the bottom", "New: area × height.", (M) => [v1(M)]),
    card("Time for the bottom", "New: volume ÷ rate.", (M) => [v1(M), s1(M)]),
    card("The top part too", "New: the same again for the top.", (M) => [v1(M), s1(M), v2(M), s2(M)]),
    card("The total", "New: add the times.", (M) => [v1(M), s1(M), v2(M), s2(M), tot(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each volume and time, then the total. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "bottom volume:", ans: M.V1, why: () => "Area × height.", hint: "Multiply." },
        { kind: "num", pre: "bottom time:", ans: M.t1, why: () => "Volume ÷ rate.", hint: "Divide." },
        { kind: "num", pre: "top volume:", ans: M.V2, why: () => "Area × height.", hint: "Multiply." },
        { kind: "num", pre: "top time:", ans: M.t2, why: () => "Volume ÷ rate.", hint: "Divide." },
        { kind: "num", pre: "total time:", ans: M.t1 + M.t2, why: () => "Add.", hint: "Add." }] }] }; } },
  ];
  return { 0: { title: "how long a container takes to fill", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
