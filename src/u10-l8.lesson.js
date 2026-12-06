// U10-L8 Tabulating bivariate data (two-way tables): lesson-specific interactive code
const SEED8 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// a two-way table with totals: cols, rows [[label, [values]]], hide [[r, c]] (r = rows.length: totals row; c = cols.length: totals column)
function TW8(cols, rows, hide = [], o = {}) {
  const R = rows.map(([, v]) => [...v, v.reduce((a, b) => a + b, 0)]), T = R[0].map((_, c) => R.reduce((a, r) => a + r[c], 0));
  const body = rows.map(([lab], i) => [lab, ...R[i]]).concat([["Total", ...T]]);
  hide.forEach(([r, c]) => (body[r][c + 1] = "?"));
  return TBL(["", ...cols, "Total"], body, o);
}
const PCT8 = (a, b) => Math.round((1000 * a) / b) / 10;

// ---------- explorer: build a two-way table ----------
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation());
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><button type="button" data-new>New students</button><button type="button" data-all>Drop them all in</button><button type="button" data-hide>Hide some cells</button><span style="flex:1"></span><span data-stat style="font-weight:800"></span></div>
    <div data-cards style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0;min-height:44px"></div>
    <div style="display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:16px;align-items:center"><div data-t></div><div data-why class="u6x-why" style="font-size:18px"></div></div></div>`;
  const q = (s) => host.querySelector(s), G = ["Boy", "Girl"], P = ["Cat", "Dog", "No pet"];
  let S = [], done = [], hide = [], seed = 3;
  const fresh = () => { const R = SEED8(seed++), n = 14 + Math.floor(R() * 5); S = [...Array(n)].map(() => [Math.floor(R() * 2), Math.floor(R() * 3)]); done = S.map(() => false); hide = []; draw(); };
  function draw() {
    const cnt = G.map((_, g) => P.map((_, p) => S.filter((s, i) => done[i] && s[0] === g && s[1] === p).length));
    q("[data-t]").innerHTML = graph(TW8(P, G.map((g, i) => [g + "s", cnt[i]]), hide), 420);
    q("[data-cards]").innerHTML = S.map((s, i) => done[i] ? "" : `<button type="button" data-i="${i}" style="padding:6px 10px;border-radius:10px;border:2px solid #23264A;background:#fff;font-weight:700">${G[s[0]]}, ${P[s[1]].toLowerCase()}</button>`).join("") || `<span class="muted">All the students are in the table.</span>`;
    const k = done.filter(Boolean).length, bt = cnt[0].reduce((a, b) => a + b, 0), gt = cnt[1].reduce((a, b) => a + b, 0);
    q("[data-stat]").textContent = `${k} of ${S.length} in the table`;
    q("[data-why]").innerHTML = k ? `<b>Dogs:</b> boys ${cnt[0][1]} of ${bt}${bt ? ` = ${PCT8(cnt[0][1], bt)}%` : ""}; girls ${cnt[1][1]} of ${gt}${gt ? ` = ${PCT8(cnt[1][1], gt)}%` : ""}.<br><span class="small muted">Rows add across to the row totals; columns add down. Both ways reach ${k}.</span>` : "Tap a student card to drop it into the right cell.";
    q("[data-cards]").querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => { done[+b.dataset.i] = true; draw(); }));
  }
  q("[data-new]").onclick = fresh; q("[data-all]").onclick = () => { done = S.map(() => true); draw(); };
  q("[data-hide]").onclick = () => { done = S.map(() => true); const R = SEED8(seed * 13 + hide.length); hide = hide.length ? [] : [[0, Math.floor(R() * 3)], [1, 3], [2, Math.floor(R() * 3)]]; q("[data-hide]").textContent = hide.length ? "Show every cell" : "Hide some cells"; draw(); };
  fresh();
}

// ---------- key words ----------
const LUNCH8 = [["Boys", [18, 12]], ["Girls", [14, 16]]];
const KWVIZ = {
  "two-way table": (t) => { const k = Math.floor(t / 1.6) % 3; return { spec: TW8(["Hot meal", "Packed lunch"], LUNCH8, [], [{ hl: [0] }, { hc: [1] }, { hl: [2], hc: [3] }][k]), cap: ["A row: the boys (30)", "A column: hot meals (32)", "The grand total: 60"][k] }; },
  "bivariate data": () => ({ spec: TW8(["Hot meal", "Packed lunch"], LUNCH8), cap: "Each student: a gender <b>and</b> a lunch" }),
  variable: (t) => { const k = Math.floor(t / 1.8) % 2; return { spec: TW8(["Hot meal", "Packed lunch"], LUNCH8, [], k ? { hc: [1, 2] } : { hl: [0, 1] }), cap: k ? "One variable across the top: lunch" : "One variable down the side: gender" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  twoway: (t) => { const k = Math.floor(t / 1.4) % 3; return { spec: TW8(["Hot meal", "Packed lunch"], LUNCH8, [], [{ hl: [1] }, { hc: [1] }, { hl: [2], hc: [3] }][k]), step: ["across", "down", "grand total"][k], cap: ["Girls: 14 + 16 = <b>30</b>", "Hot meals: 18 + 14 = <b>32</b>", "Both ways: <b>60</b>"][k] }; },
  record: (t) => { const k = Math.floor(t / 1.1) % 6, L = [[0, 0], [1, 1], [1, 0], [0, 1], [0, 1], [1, 0]].slice(0, k), c = [0, 1].map((g) => [0, 1].map((p) => L.filter((s) => s[0] === g && s[1] === p).length));
    return { spec: TW8(["Cat", "Dog"], [["Boys", c[0]], ["Girls", c[1]]]), step: `${k} recorded`, cap: k ? `Next: ${["boy, cat", "girl, dog", "girl, cat", "boy, dog", "boy, dog", "girl, cat"][k] || ""}` : "Each student goes in the cell that matches both" }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEED8(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o }), C = (opts, v, label) => ({ t: "choice", opts, v, label });
    const travel = () => { const t7 = 4 * int(15, 25), t8 = 4 * int(15, 25), a = (t) => { const w = int(8, t / 4 - 2) * 2, b = int(6, (t - w) / 2 - 2) * 2; return [w, b, t - w - b]; }; return { r: [["Year 7", a(t7)], ["Year 8", a(t8)]] }; };
    const TT = (r) => TW8(["Walk", "Bus", "Car"], r);
    const phones = () => { const t9 = pick([20, 40, 50]), t10 = pick([20, 40, 50, 60].filter((v) => v !== t9)), p9 = 5 * int(4, 16), p10 = 5 * int(4, 16); return { r: [["Year 9", [(p9 * t9) / 100, t9 - (p9 * t9) / 100]], ["Year 10", [(p10 * t10) / 100, t10 - (p10 * t10) / 100]]], p9, p10, t9, t10 }; };
    const PT = (r) => TW8(["Android", "iPhone"], r);
    const G = {
      "0-green-0": () => { const { r } = travel(), i = int(0, 1), j = int(0, 2); return { q: `Use the table. How many ${r[i][0]} students ${["walk", "take the bus", "come by car"][j]}?`, a: `${r[i][1][j]}`, parts: [N(r[i][1][j], "Students")], graph: TT(r) }; },
      "0-green-1": () => { const { r } = travel(), j = int(0, 2), v = r[0][1][j] + r[1][1][j]; return { q: `Use the table. How many students ${["walk", "take the bus", "come by car"][j]} altogether?`, a: `${v}`, parts: [N(v, "Students")], graph: TT(r) }; },
      "0-green-2": () => { const { r } = travel(), i = int(0, 1), v = r[i][1].reduce((a, b) => a + b, 0); return { q: `Use the table. How many ${r[i][0]} students are there?`, a: `${v}`, parts: [N(v, "Students")], graph: TT(r) }; },
      "0-yellow-0": () => { const a = int(5, 20), b = int(5, 20), m = int(5, 20), k = int(0, 2), vals = [a, b, m]; const show = vals.map((v, i) => (i === k ? "?" : v)); return { q: `A row in a two-way table reads ${show.join(", ").replace(/, ([^,]*)$/, " and $1")}, with a row total of ${a + b + m}. Find the missing value.`, a: `${vals[k]}`, parts: [N(vals[k], "Missing")] }; },
      "0-yellow-1": () => { const { r } = travel(), j = int(0, 2); if (r[0][1][j] === r[1][1][j]) return null; const more = r[0][1][j] > r[1][1][j] ? 0 : 1, v = Math.abs(r[0][1][j] - r[1][1][j]); return { q: `Use the table. How many more ${r[more][0]} than ${r[1 - more][0]} students ${["walk", "take the bus", "come by car"][j]}?`, a: `${v}`, parts: [N(v, "More")], graph: TT(r) }; },
      "0-yellow-2": () => { const { r } = travel(), j = int(0, 2), tot = r.reduce((a, x) => a + x[1].reduce((p, q2) => p + q2, 0), 0), v = tot - r[0][1][j] - r[1][1][j]; return { q: `Use the table. How many students do not ${["walk", "take the bus", "come by car"][j]}?`, a: `${v}`, parts: [N(v, "Students")] , graph: TT(r) }; },
      "0-red-0": () => { const r1 = int(30, 60), r2 = int(25, 55), c1 = int(10, 30), c3 = int(10, 30), c2 = r1 + r2 - c1 - c3; if (c2 < 5) return null; return { q: `A two-way table has row totals ${r1} and ${r2}. Its column totals are ${c1}, ? and ${c3}. Find the missing column total.`, a: `${c2}`, parts: [N(c2, "Missing total")] }; },
      "0-red-1": () => { const t = pick([40, 50, 80, 100]), p = 5 * int(2, 9), car = (p * t) / 100; if (car !== Math.round(car)) return null; const w = Math.floor((t - car) / 2), r = [["Year 7", [w, t - car - w, car]], ["Year 8", [int(15, 30), int(15, 30), int(8, 20)]]]; return { q: "Use the table. What percentage of Year 7 students come by car?", a: `${p}`, parts: [N(p, "Percentage")], graph: TT(r) }; },
      "0-red-2": () => { const t7 = pick([40, 50, 80]), t8 = pick([40, 50, 80]), p7 = 5 * int(3, 8), p8 = p7 + 5 * int(1, 4), b7 = (p7 * t7) / 100, b8 = (p8 * t8) / 100; if (b7 % 1 || b8 % 1) return null; const r = [["Year 7", [Math.floor((t7 - b7) / 2), b7, t7 - b7 - Math.floor((t7 - b7) / 2)]], ["Year 8", [Math.floor((t8 - b8) / 2), b8, t8 - b8 - Math.floor((t8 - b8) / 2)]]];
        return { q: "Use the table. What percentage of Year 8 students take the bus? How many percentage points more is that than for Year 7?", a: `${p8} and ${p8 - p7}`, parts: [N(p8, "Year 8 (%)"), N(p8 - p7, "Points more")], graph: TT(r) }; },
      "1-green-0": () => { const L = [...Array(8)].map(() => [pick(["Boy", "Girl"]), pick(["football", "netball"])]), g = pick(["Boy", "Girl"]), s = pick(["football", "netball"]), v = L.filter((x) => x[0] === g && x[1] === s).length; return { q: `Record these 8 students in a two-way table: ${L.map((x) => x.join(", ")).join("; ")}. How many ${g.toLowerCase()}s chose ${s}?`, a: `${v}`, parts: [N(v, "Students")] }; },
      "1-green-1": () => { const P = phones(), v = P.t9 + P.t10; return { q: "Use the table. How many students are there altogether?", a: `${v}`, parts: [N(v, "Students")], graph: PT(P.r) }; },
      "1-green-2": () => { const P = phones(), i = int(0, 1), j = int(0, 1); return { q: `Use the table. How many ${P.r[i][0]} students have ${j ? "an iPhone" : "an Android phone"}?`, a: `${P.r[i][1][j]}`, parts: [N(P.r[i][1][j], "Students")], graph: PT(P.r) }; },
      "1-yellow-0": () => { const n = int(30, 60), b = int(12, n - 12), bb = int(3, b - 2), gb = int(3, n - b - 2), v = n - b - gb; return { q: `${n} students: ${b} are boys. ${bb} of the boys and ${gb} of the girls have a bike. How many girls do not have a bike?`, a: `${v}`, parts: [N(v, "Girls")] }; },
      "1-yellow-1": () => { const P = phones(); return { q: "Use the table. What percentage of Year 9 students have an Android phone?", a: `${P.p9}`, parts: [N(P.p9, "Percentage")], graph: PT(P.r) }; },
      "1-yellow-2": () => { const P = phones(); return { q: "Use the table. What percentage of Year 10 students have an Android phone?", a: `${P.p10}`, parts: [N(P.p10, "Percentage")], graph: PT(P.r) }; },
      "1-red-0": () => { const P = phones(), i9 = P.r[0][1][1], i10 = P.r[1][1][1]; if (P.p9 === P.p10 || i9 === i10 || (i10 > i9) === (P.p10 < P.p9)) return null; const big = i10 > i9 ? 1 : 0, right = 100 - (big ? P.p10 : P.p9) > 100 - (big ? P.p9 : P.p10);
        const yes = "Yes: a greater percentage too", no = `No: ${100 - P.p9}% of Year 9 but ${100 - P.p10}% of Year 10`, o = R() < 0.5 ? [yes, no] : [no, yes];
        return { q: `Use the table. Mo says ${P.r[big][0]} students are more likely to have an iPhone, because ${Math.max(i9, i10)} is more than ${Math.min(i9, i10)}. Is he right?`, a: right ? yes : no, parts: [C(o, o.indexOf(right ? yes : no), "Right?")], graph: PT(P.r) }; },
      "1-red-1": () => { const n = 20 * int(5, 12), a = 4 * int(5, n / 4 - 5), fa = pick([[3, 4, "Three quarters"], [1, 4, "A quarter"], [1, 2, "Half"]]), fc = pick([[1, 2, "half"], [1, 4, "a quarter"], [3, 4, "three quarters"]]), c = n - a, wa = (a * fa[0]) / fa[1], wc = (c * fc[0]) / fc[1]; if (wa % 1 || wc % 1) return null;
        return { q: `${n} people: ${a} are adults. ${fa[2]} of the adults and ${fc[2]} of the children wear a watch. How many people wear a watch?`, a: `${wa + wc}`, parts: [N(wa + wc, "People")] }; },
      "1-red-2": () => { const g = 10 * int(6, 12), r1 = int(20, g - 20), c1 = int(10, 30), c2 = int(10, 30), c3 = g - c1 - c2; if (c3 < 5) return null; return { q: `A two-way table has a grand total of ${g}. Its row totals are ${r1} and ?. Its column totals are ${c1}, ${c2} and ?. Find both missing totals.`, a: `${g - r1} and ${c3}`, parts: [N(g - r1, "Row total"), N(c3, "Column total")] }; },
    };
    let out = null; for (let k = 0; k < 40 && !out; k++) out = (G[slot] || G["0-green-0"])();
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Find the row, find the column, read where they meet.", look: [/how many/i] }, "0-green-1": { how: 0, t: "Read the column total.", look: [/altogether/] },
    "0-green-2": { how: 0, t: "Read the row total.", look: [/how many/i] }, "0-yellow-0": { how: 1, t: "Total − the other values.", look: [/missing/] },
    "0-yellow-1": { how: 0, t: "Read both cells, then subtract.", look: [/more/] }, "0-yellow-2": { how: 1, t: "Grand total − that column's total.", look: [/not/] },
    "0-red-0": { how: 2, t: "The row totals and the column totals both add up to the grand total.", look: [/totals/] }, "0-red-1": { how: 2, t: "Part ÷ the Year 7 total × 100.", look: [/percentage/] },
    "0-red-2": { how: 2, t: "Work out both percentages, then subtract.", look: [/percentage/] }, "1-green-0": { how: 0, t: "Tally each student into the right cell.", look: [/record/i] },
    "1-green-1": { how: 0, t: "The grand total: bottom right.", look: [/altogether/] }, "1-green-2": { how: 0, t: "Row and column: where they meet.", look: [/how many/i] },
    "1-yellow-0": { how: 1, t: "Draw the table. Girls = total − boys.", look: [/girls/] }, "1-yellow-1": { how: 2, t: "Android ÷ Year 9 total × 100.", look: [/percentage/] },
    "1-yellow-2": { how: 2, t: "Android ÷ Year 10 total × 100.", look: [/percentage/] }, "1-red-0": { how: 2, t: "Compare percentages, not counts.", look: [/more likely/] },
    "1-red-1": { how: 1, t: "Adults and children separately, then add.", look: [/watch/] }, "1-red-2": { how: 1, t: "Each set of totals adds to the grand total.", look: [/grand total/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Two-way tables", intro: "A new table every time. Pick your level.",
  note: "Easy: one missing cell. Medium: work back from a description. Hard: compare two groups by percentage.",
  make(level) {
    const R = SEED8(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1));
    if (level === "easy") { const a = int(5, 30), b = int(5, 30), c = int(5, 30); return { q: `A row reads ${a}, ? and ${c}, with a total of ${a + b + c}. Find the missing value.`, ans: b, work: `${a + b + c} − ${a} − ${c} = ${b}.` }; }
    if (level === "medium") { const n = int(40, 90), b = int(15, n - 15), x = int(3, b - 3), y = int(3, n - b - 3); return { q: `${n} people: ${b} are adults. ${x} adults and ${y} children wear glasses. How many children don't wear glasses?`, ans: n - b - y, work: `${n} − ${b} = ${n - b} children. ${n - b} − ${y} = ${n - b - y}.` }; }
    const t1 = [20, 25, 40, 50][int(0, 3)], t2 = [20, 25, 40, 50][int(0, 3)], p1 = 20 * int(1, 4), p2 = 20 * int(1, 4) + (int(0, 1) ? 0 : 0), d = Math.abs(p1 - p2) || 20, p2b = p1 === p2 ? Math.min(100, p1 + 20) : p2;
    return { q: `Group A: ${(p1 * t1) / 100} of ${t1} say yes. Group B: ${(p2b * t2) / 100} of ${t2} say yes. How many percentage points higher is the bigger percentage?`, ans: Math.abs(p1 - p2b), work: `A: ${p1}%. B: ${p2b}%. Difference: ${Math.abs(p1 - p2b)}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 1 };
U10ACT(() => Object.fromEntries([["0-green-0", 0], ["0-green-1", 0], ["0-green-2", 0], ["0-yellow-1", 0], ["0-yellow-2", 0], ["0-red-1", 0], ["0-red-2", 0], ["1-green-1", 1], ["1-green-2", 1], ["1-yellow-1", 1], ["1-yellow-2", 1], ["1-red-0", 1]].map(([k, c]) => [k, L.cycles[c].activity.graph])));

const PRACTICE_VIS = { title: "practice table", sub: "Table 1: favourite subjects. Copy it and fill in the gaps first.", items: [
  { label: "Table 1", spec: TW8(["Maths", "Science", "English"], [["Boys", [14, 12, 8]], ["Girls", [11, 10, 15]]], [[0, 1], [1, 0], [1, 3], [2, 1], [2, 2]]) }] };

// ---------- Build it up: a missing value ----------
const BUILDUP = (() => {
  const mix = () => { const R = SEED8(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), v = [int(5, 25), int(5, 25), int(5, 25)], k = int(0, 2), i = int(0, 1), w = [int(5, 25), int(5, 25), int(5, 25)]; return { v, k, i, w, tot: v.reduce((a, b) => a + b, 0) }; };
  const s1 = (M) => ({ kind: "num", ans: M.tot, label: "The row total", why: () => `Read along the row: ${M.tot}`, hint: "the right-hand end of the row" });
  const s2 = (M) => ({ kind: "num", ans: M.tot - M.v[M.k], label: "The other values added", why: () => `${M.v.filter((_, j) => j !== M.k).join(" + ")} = ${M.tot - M.v[M.k]}`, hint: "add the cells you can see" });
  const s3 = (M) => ({ kind: "num", ans: M.v[M.k], label: "The missing value", why: () => `${M.tot} − ${M.tot - M.v[M.k]} = ${M.v[M.k]}`, hint: "total − the others" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(), rows = [["Year 7", M.i ? M.w : M.v], ["Year 8", M.i ? M.v : M.w]]; return { q: `Find the missing value in the ${M.i ? "Year 8" : "Year 7"} row.`, spec: TW8(["Walk", "Bus", "Car"], rows, [[M.i, M.k]]), steps: steps(M) }; } });
  return { 0: { title: "a missing value", intro: "One step at a time. Each card adds one more step to the ones before.", cards: [card("The total", "New: read the row total.", (M) => [s1(M)]), card("The others", "New: add the values you can see.", (M) => [s1(M), s2(M)]), card("The gap", "New: subtract.", (M) => [s1(M), s2(M), s3(M)])] } };
})();

const DRAWQ = false;
