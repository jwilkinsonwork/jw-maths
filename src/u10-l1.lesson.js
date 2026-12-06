// U10-L1 Univariate and bivariate data: lesson-specific interactive code
const SUMA = (a) => a.reduce((x, y) => x + y, 0);
const RD2 = (x) => +x.toFixed(2);
const SRTA = (a) => [...a].sort((x, y) => x - y);
const NICE = (lo, hi) => { const r = hi - lo, s = r <= 8 ? 1 : r <= 16 ? 2 : r <= 40 ? 5 : r <= 80 ? 10 : 20; return { min: Math.floor(lo / s) * s, max: Math.ceil(hi / s) * s, step: s }; };
const fmtK = (v) => (v >= 10000 ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, " ") : String(v));

// ---------- explorer: the class data detective ----------
const CLASS10 = [
  ["Ava", 152, 150, 5, 9, "blue"], ["Ben", 160, 163, 7, 8, "red"], ["Cal", 147, 145, 4, 10, "green"], ["Dee", 158, 157, 6, 8, "blue"],
  ["Eve", 165, 166, 8, 9, "purple"], ["Fin", 143, 141, 3, 9, "red"], ["Gus", 170, 172, 9, 10, "green"], ["Hana", 155, 153, 5, 7, "yellow"]];
const COLS10 = [{ h: "Height (cm)", ax: "Height (cm)" }, { h: "Arm span (cm)", ax: "Arm span (cm)" }, { h: "Shoe size", ax: "Shoe size" }, { h: "Sleep (hours)", ax: "Sleep (hours)" }, { h: "Favourite colour", q: true }];
function mountExplorer(host) {
  host.addEventListener("click", (e) => e.stopPropagation()); // clicks here are for the explorer, not for changing slides
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><span class="muted" style="font-weight:700">Tap two headings: the first goes across, the second up. Tap one again to remove it.</span><button type="button" data-sw>⇄ Swap axes</button><button type="button" data-brk>🔀 Break the pairs</button><button type="button" data-rs>Reset</button></div>
    <div class="u7x-side" style="grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);align-items:start;gap:14px"><div data-t style="overflow-x:auto"></div><div style="min-width:0"><div data-g></div><div class="u6x-why" data-why style="margin-top:4px;font-size:15px"></div></div></div></div>`;
  const q = (s) => host.querySelector(s);
  let sel = [0, 1], broken = false, perm = CLASS10.map((_, i) => i);
  const val = (r, c) => CLASS10[r][c + 1];
  const shuffle = () => { let p; do { p = [...perm].sort(() => Math.random() - 0.5); } while (p.every((x, i) => x === i)); perm = p; };
  function table() {
    const on = (c) => sel.includes(c), tag = (c) => (sel.length < 2 ? "" : sel[0] === c ? "across (x)" : sel[1] === c ? "up (y)" : "");
    const th = (c) => `<th style="padding:0;border:2px solid #23264A;background:${on(c) ? "#2E7D5B" : "#E8ECFB"}"><button type="button" data-c="${c}" aria-pressed="${on(c)}" style="all:unset;box-sizing:border-box;display:block;width:100%;cursor:pointer;padding:5px 4px;text-align:center;font:800 15px Nunito,sans-serif;color:${on(c) ? "#fff" : "#23264A"}">${COLS10[c].h}<span style="display:block;font-size:12px;font-weight:700;min-height:15px;opacity:.9">${tag(c)}</span></button></th>`;
    const cell = (r, c) => { const rr = broken && c === sel[1] ? perm[r] : r; return `<td style="padding:2px 5px;border:1.5px solid #23264A;text-align:center;font-size:16px;background:${on(c) ? (broken && c === sel[1] ? "#FFE3E3" : "#DDF3EA") : "#fff"}">${val(rr, c)}</td>`; };
    q("[data-t]").innerHTML = `<table style="border-collapse:collapse;width:100%;font-family:Nunito,sans-serif"><tr><th style="padding:8px 6px;border:2px solid #23264A;background:#E8ECFB;font-size:15px">Student</th>${COLS10.map((_, c) => th(c)).join("")}</tr>${CLASS10.map((row, r) => `<tr><td style="padding:2px 5px;border:1.5px solid #23264A;font-weight:800;text-align:center">${row[0]}</td>${COLS10.map((_, c) => cell(r, c)).join("")}</tr>`).join("")}</table>`;
    host.querySelectorAll("button[data-c]").forEach((t) => (t.onclick = () => { const c = +t.dataset.c; sel = sel.includes(c) ? sel.filter((x) => x !== c) : sel.length < 2 ? [...sel, c] : [sel[1], c]; broken = false; draw(); })); // tap a chosen heading again to deselect it; a third choice replaces the older one
  }
  function draw() {
    table();
    const g = q("[data-g]"), why = q("[data-why]");
    q("[data-brk]").textContent = broken ? "🔗 Fix the pairs" : "🔀 Break the pairs";
    q("[data-brk]").disabled = q("[data-sw]").disabled = sel.length < 2;
    if (!sel.length) { g.innerHTML = `<div style="font-size:17px;padding:30px 0;text-align:center" class="muted"><b>No columns chosen.</b><br>Tap a heading.</div>`; why.innerHTML = "One column on its own is univariate data. Two columns plotted together are bivariate data."; return; }
    if (sel.length === 1) { const c = sel[0], vals = CLASS10.map((_, r) => val(r, c));
      g.innerHTML = `<div style="font-size:17px;margin-bottom:6px"><b>${COLS10[c].h}</b> on its own: univariate data, one value for each student</div>` + (COLS10[c].q ? `<div style="display:flex;flex-wrap:wrap;gap:8px">${vals.map((v) => `<span class="pill" style="font-size:17px;padding:6px 12px">${v}</span>`).join("")}</div>` : graph(CARDS(SRTA(vals), { label: COLS10[c].h + ", in order" }), 480));
      why.innerHTML = "Tap a second heading to plot the two together as bivariate data."; return; }
    const [a, b] = sel, rows = CLASS10.map((_, r) => [val(r, a), val(broken ? perm[r] : r, b)]);
    const qual = COLS10[a].q || COLS10[b].q;
    let pic = "";
    if (!qual) {
      const xs = rows.map((p) => p[0]), ys = rows.map((p) => p[1]), pad = (v) => (Math.max(...v) - Math.min(...v)) * 0.15 + 0.5, X = NICE(Math.min(...xs) - pad(xs), Math.max(...xs) + 1), Y = NICE(Math.min(...ys) - pad(ys), Math.max(...ys) + 1);
      pic = graph(SC(rows, { xt: COLS10[a].ax, yt: COLS10[b].ax, xmin: X.min, xmax: X.max, xstep: X.step, ymin: Y.min, ymax: Y.max, ystep: Y.step, color: broken ? "#C0392B" : "#23264A", aspect: 1.5 }), 330);
    } else pic = `<div style="display:flex;flex-wrap:wrap;gap:8px">${rows.map((p) => `<span class="pill" style="font-size:17px;padding:6px 10px">(${p[0]}, ${p[1]})</span>`).join("")}</div>`;
    g.innerHTML = `<div style="font-size:17px;margin-bottom:4px"><b>${COLS10[a].h}</b> across, <b>${COLS10[b].h}</b> up: ${broken ? "the pairs are broken, so values are with the wrong students" : "bivariate data, two connected values for each student"}</div>${pic}`;
    const link = { "0,1": "Taller students tend to have longer arm spans.", "0,2": "Taller students tend to have bigger feet.", "1,2": "Longer arm spans tend to go with bigger feet." }[[a, b].sort().join(",")];
    why.innerHTML = qual ? "Favourite colour isn't a number, so it can't go on a graph's axis. You can still pair the values up, as above." : broken ? "The values are the same, but they're with the wrong students. The pattern has gone: bivariate data only works when each pair stays together." : `${link ? link + " " : "These two don't seem to be connected: no clear pattern. "}Each cross is one student.`;
  }
  q("[data-sw]").onclick = () => { sel = [sel[1], sel[0]]; broken = false; draw(); };
  q("[data-brk]").onclick = () => { if (!broken) shuffle(); broken = !broken; draw(); };
  q("[data-rs]").onclick = () => { sel = [0, 1]; broken = false; draw(); };
  draw();
}

// ---------- key words: animated visualisations ----------
const KROWS = [["Ava", 152, 150], ["Ben", 160, 163], ["Cal", 147, 145], ["Dee", 158, 157]];
const KWVIZ = {
  variable: (t) => { const k = Math.floor(t / 1.1) % 4; return { spec: TBL(["Student", "Height (cm)"], KROWS.map((r) => [r[0], r[1]]), { hl: [k], hc: [1] }), cap: `${KROWS[k][0]} is <b>${KROWS[k][1]} cm</b>: height changes from person to person` }; },
  "univariate data": (t) => ({ spec: TBL(["Student", "Height (cm)"], KROWS.map((r) => [r[0], r[1]]), { hc: [1] }), cap: "<b>One</b> value for each student" }),
  "bivariate data": (t) => { const k = Math.floor(t / 1.1) % 4; return { spec: TBL(["Student", "Height (cm)", "Arm span (cm)"], KROWS, { hl: [k] }), cap: `${KROWS[k][0]}: <b>${KROWS[k][1]} cm</b> and <b>${KROWS[k][2]} cm</b>, a connected pair` }; },
  trend: (t) => { const k = Math.floor(t / 0.9) % 7; return { spec: TBL(["Age (years)", "2", "4", "6", "8", "10"], [["Sleep (hours)", 13, 12, 11, 10, 9]], { hc: k ? [k] : [] }), cap: "As age goes up, sleep tends to go <b>down</b>" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  unibi: (t) => { const k = Math.floor(t / 1.8) % 2; return k ? { spec: TBL(["Student", "Height (cm)", "Arm span (cm)"], KROWS, { hc: [1, 2] }), step: "bivariate", cap: "Two connected values each: <b>bivariate</b>" } : { spec: TBL(["Student", "Height (cm)"], KROWS.map((r) => [r[0], r[1]]), { hc: [1] }), step: "univariate", cap: "One value each: <b>univariate</b>" }; },
  rowread: (t) => { const R = [["Ava", 1, 34], ["Ben", 2, 45], ["Cal", 3, 52], ["Dan", 4, 61], ["Eli", 5, 72]], k = Math.floor(t / 1.1) % 5; return { spec: TBL(["Student", "Hours revising", "Test score"], R, { hl: [k] }), step: `row ${k + 1}`, cap: `${R[k][1]} hour${R[k][1] > 1 ? "s" : ""} → <b>${R[k][2]}</b>` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const ONE = [["A gardener records the height of each tree in a park", "trees"], ["Sam records the shoe size of every student in 8T", "students"], ["A shop records the price of each item it sells", "items"], ["A coach records each runner's time for 100 m", "runners"], ["A nurse records the pulse rate of each patient", "patients"]];
  const TWO = [["Mo records each student's shoe size and height", "shoe size and height"], ["A vet records the age and the mass of each dog", "age and mass"], ["A farmer records each cow's age and milk yield", "age and milk yield"], ["A teacher records each student's maths mark and science mark", "maths mark and science mark"], ["A garage records each car's age and price", "age and price"]];
  const LISTS = [["the heights of the boys and the heights of the girls in 8T", "heights"], ["the marks of 8T and the marks of 8U in the same test", "marks"], ["the temperatures in London and the temperatures in Paris last July", "temperatures"]];
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const N = (v, label, o = {}) => ({ t: "num", v, label, ...o });
    const C = (opts, v, label) => ({ t: "choice", opts, v, label });
    const shuf = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const rise = (n, a, lo, hi) => { const y = [a]; for (let i = 1; i < n; i++) y.push(y[i - 1] + int(lo, hi)); return y; };
    const G = {
      "0-green-0": () => { const k = int(2, 3), H = shuf([["Height (cm)", () => int(140, 172)], ["Shoe size", () => int(3, 9)], ["Age", () => int(11, 13)], ["Sleep (hours)", () => int(7, 10)]]).slice(0, k), nm = shuf(["Ava", "Ben", "Cal", "Dee", "Eve", "Fin"]).slice(0, int(3, 5));
        return { q: "Look at the table. How many values are recorded for each student?", a: `${k}`, parts: [N(k, "Values for each student")], graph: TBL(["Student", ...H.map((h) => h[0])], nm.map((n) => [n, ...H.map((h) => h[1]())])) }; },
      "0-green-1": () => { const [d] = pick(ONE); return { q: `${d}. Is that univariate or bivariate data? Hint: how many values for each one?`, a: "Univariate", parts: [C(["Univariate", "Bivariate"], 0, "Type of data")] }; },
      "0-green-2": () => { const [d] = pick(TWO); return { q: `${d}. How many variables is that? Is it univariate or bivariate?`, a: "2; bivariate", parts: [N(2, "Variables"), C(["Univariate", "Bivariate"], 1, "Type of data")] }; },
      "0-yellow-0": () => { const V = shuf(["age", "height", "mass", "pulse", "blood pressure", "shoe size"]), m = int(3, 5), n = int(8, 30); return { q: `A doctor records the ${V.slice(0, m - 1).join(", ")} and ${V[m - 1]} of ${n} patients. How many variables are recorded?`, a: `${m}`, parts: [N(m, "Variables")] }; },
      "0-yellow-1": () => { const [l] = pick(LISTS), [b] = pick(TWO), [u] = pick(ONE), o = shuf([[l, 0], [b.replace(/^.*? records /, ""), 1], [u.replace(/^.*? records /, ""), 0]]), L3 = ["A", "B", "C"];
        return { q: `Which is bivariate data? ${o.map((x, i) => `${L3[i]}: ${x[0]}.`).join(" ")}`, a: L3[o.findIndex((x) => x[1])], parts: [C(L3, o.findIndex((x) => x[1]), "Bivariate")] }; },
      "0-yellow-2": () => { const n = int(8, 40); return { q: `A bivariate data set has ${n} entries. How many values are recorded altogether?`, a: `${2 * n}`, parts: [N(2 * n, "Values")] }; },
      "0-red-0": () => { const m = int(3, 6); return { q: `A table records ${m} variables for each person. How many different pairs of variables could you study as bivariate data?`, a: `${(m * (m - 1)) / 2}`, parts: [N((m * (m - 1)) / 2, "Pairs")] }; },
      "0-red-1": () => { if (r() < 0.5) { const [l, w] = pick(LISTS); return { q: `Jo says: '${l[0].toUpperCase() + l.slice(1)} are bivariate data, because there are two sets of data.' Is Jo right?`, a: "No: the values aren't connected pairs", parts: [C(["Yes: there are two sets of data", "No: the values aren't connected pairs", `Yes: both sets are ${w}`], 1, "Is Jo right?")] }; }
        const [b, w] = pick(TWO); return { q: `Jo says: '${b}. That is bivariate data, because each one gives two connected values.' Is Jo right?`, a: "Yes: each one gives a connected pair", parts: [C(["Yes: each one gives a connected pair", "No: they are two separate lists", `No: ${w} are univariate`], 0, "Is Jo right?")] }; },
      "0-red-2": () => { let a, s; do { a = int(20, 40); s = rise(5, a, 6, 14); } while ((s[4] - s[0]) % 2); return { q: `Hours revising: 1, 2, 3, 4, 5. Scores: ${s.join(", ")}. From 1 hour to 5 hours, how many marks does each extra hour add on average?`, a: `${(s[4] - s[0]) / 4}`, parts: [N((s[4] - s[0]) / 4, "Marks per hour")] }; },
      "1-green-0": () => { const m = [10, 20, 30, 40, 50, 60], k = rise(6, int(4, 10), 5, 10), i = int(1, 5);
        return { q: `Look at the table. How many keepy-uppies did the player who practised for ${m[i]} minutes do?`, a: `${k[i]}`, parts: [N(k[i], "Keepy-uppies")], graph: TBL(["Player", "Practice (minutes)", "Keepy-uppies"], m.map((x, j) => ["ABCDEF"[j], x, k[j]])) }; },
      "1-green-1": () => { const P = shuf(["Ana", "Ben", "Cy", "Di"]).slice(0, 3), d = shuf([2, 3, 4, 5]).slice(0, 3), t = d.map((x) => x * int(12, 15)), i = d.indexOf(Math.max(...d));
        return { q: `${P.map((p, j) => `${p} walked ${d[j]} km in ${t[j]} minutes.`).join(" ")} How long did the person who walked furthest take, in minutes?`, a: `${t[i]}`, parts: [N(t[i], "Minutes")] }; },
      "1-green-2": () => { const up = r() < 0.5, a = [1, 3, 5, 7], p = rise(4, int(4, 8), 3, 5); if (!up) p.reverse();
        return { q: up ? `Ages (years): ${a.join(", ")}. Heights of a tree (m): ${p.join(", ")}. As age goes up, does the height tend to go up or go down?` : `Ages (years): ${a.join(", ")}. Prices (£1000s): ${p.join(", ")}. As age goes up, does the price tend to go up or go down?`, a: up ? "Up" : "Down", parts: [C(["Up", "Down"], up ? 0 : 1, "Trend")] }; },
      "1-yellow-0": () => { let x, y, k, c, n; do { x = rise(6, int(1, 3), 1, 3); y = rise(6, int(10, 20), 3, 12); const j = int(2, 4); y[j] = y[j - 1] - int(2, 6); k = x[int(1, 2)]; c = y[int(2, 3)] - 1; n = x.filter((v, i) => v > k && y[i] > c).length; } while (n < 1 || n === x.filter((v) => v > k).length);
        return { q: `Hours of sunlight: ${x.join(", ")}. Ice creams sold: ${y.join(", ")}. On how many days were there more than ${k} hours of sunlight and more than ${c} ice creams sold?`, a: `${n}`, parts: [N(n, "Days")] }; },
      "1-yellow-1": () => { const a = rise(5, int(1, 2), 1, 3), p = rise(5, int(3, 7), 2, 4).map((v) => v * 500).reverse(); return { q: `Car ages (years): ${a.join(", ")}. Prices (£): ${p.map(fmtK).join(", ")}. What is the difference in price between the newest and the oldest car?`, a: `£${fmtK(p[0] - p[4])}`, parts: [N(p[0] - p[4], "Difference (£)")] }; },
      "1-yellow-2": () => { const up = r() < 0.5, x = [10, 14, 18, 22, 26]; let y = rise(5, int(8, 14), 6, 10); if (!up) y.reverse(); const i = int(2, 3); y[i] = up ? y[0] - int(1, 4) : y[0] + int(1, 4);
        return { q: `Temperature (°C): ${x.join(", ")}. ${up ? "Cold drinks" : "Hot chocolates"} sold: ${y.join(", ")}. Which temperature doesn't fit the trend?`, a: `${x[i]} °C`, parts: [N(x[i], "Temperature (°C)")] }; },
      "1-red-0": () => { let s, k, M; do { s = rise(6, int(30, 40), 3, 9); k = int(2, 4); const t = s.slice(k); M = SUMA(t) / t.length; } while (M % 1); return { q: `Hours revising: 1, 2, 3, 4, 5, 6. Scores: ${s.join(", ")}. What is the mean score of the students who revised for more than ${k} hours?`, a: `${M}`, parts: [N(M, "Mean score")] }; },
      "1-red-1": () => { const s = rise(5, int(25, 35), 8, 15), i = int(2, 3); s[i] = s[i - 1] - int(2, 6); return { q: `Hours revising: 1, 2, 3, 4, 5. Scores: ${s.join(", ")}. Ben says: 'More revision always means a higher score.' Which number of hours shows Ben is wrong?`, a: `${i + 1}`, parts: [N(i + 1, "Hours", { alt: [i] })] }; },
      "1-red-2": () => { const d = int(1, 3), a = int(2, 5), m = [2, 4, 6, 8, 10].map((x, j) => a + d * j); return { q: `A puppy's age (months): 2, 4, 6, 8, 10. Its mass (kg): ${m.join(", ")}. If the trend carries on, what will its mass be at 12 months?`, a: `${a + 5 * d}`, parts: [N(a + 5 * d, "Mass (kg)")] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 1, t: "Count the columns of values (not the names).", look: [/table/] },
    "0-green-1": { how: 0, t: "One value for each one: univariate.", look: [/records/] },
    "0-green-2": { how: 0, t: "Count what is recorded for each student.", look: [/records/] },
    "0-yellow-0": { how: 1, t: "Count the things measured, not the people.", look: [/records/] },
    "0-yellow-1": { how: 2, t: "Which one gives two values from the same person or object?", look: [/bivariate/] },
    "0-yellow-2": { how: 0, t: "Each entry gives two values.", look: [/entries/] },
    "0-red-0": { how: 1, t: "List the pairs: 1 with 2, 1 with 3, …", look: [/variables/] },
    "0-red-1": { how: 2, t: "Are the values joined in pairs from the same people?", look: [/says/] },
    "0-red-2": { how: 0, t: "Find the total increase from 1 hour to 5 hours, then share it between 4 extra hours.", look: [/Scores/] },
    "1-green-0": { how: 0, t: "Find the minutes, then read across.", look: [/minutes/] },
    "1-green-1": { how: 0, t: "Who walked the most km? Read their time.", look: [/furthest/] },
    "1-green-2": { how: 2, t: "Read the second list from left to right.", look: [/tend/] },
    "1-yellow-0": { how: 1, t: "First condition, then check the second only on those days.", look: [/more than/] },
    "1-yellow-1": { how: 0, t: "Newest = youngest age. Oldest = largest age.", look: [/newest/] },
    "1-yellow-2": { how: 2, t: "Which value goes the wrong way?", look: [/fit/] },
    "1-red-0": { how: 1, t: "Pick the scores for more than the hours given, then find their mean.", look: [/more than/] },
    "1-red-1": { how: 2, t: "Find a score lower than the one before it.", look: [/always/] },
    "1-red-2": { how: 2, t: "How much does the mass go up every 2 months?", look: [/trend/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Table reader", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: read a value. Medium: two conditions. Hard: a mean from part of the table.",
  make(level) {
    const R = U10.R, x = [1, 2, 3, 4, 5, 6], y = [R(20, 30)]; for (let i = 1; i < 6; i++) y.push(y[i - 1] + R(3, 12));
    const head = `Hours revising: ${x.join(", ")}. Scores: ${y.join(", ")}.`;
    if (level === "easy") { const i = R(0, 5); return { q: `${head} What score did the student who revised for ${x[i]} hours get?`, ans: y[i], work: `${x[i]} hours pairs with ${y[i]}.` }; }
    if (level === "medium") { const j = R(2, 4); y[j] = y[j - 1] - R(2, 6); const k = R(1, 3), c = y[R(2, 4)] - 1, n = x.filter((v, i) => v > k && y[i] > c).length; return { q: `Hours revising: ${x.join(", ")}. Scores: ${y.join(", ")}. How many students revised for more than ${k} hours and scored more than ${c}?`, ans: n, work: `More than ${k} hours: scores ${y.slice(k).join(", ")}. Of those, more than ${c}: ${n}.` }; }
    let k, t; do { const yy = [R(20, 30)]; for (let i = 1; i < 6; i++) yy.push(yy[i - 1] + R(3, 12)); y.splice(0, 6, ...yy); k = R(2, 4); t = y.slice(k); } while (SUMA(t) % t.length);
    return { q: `Hours revising: ${x.join(", ")}. Scores: ${y.join(", ")}. What is the mean score of the students who revised for more than ${k} hours?`, ans: SUMA(t) / t.length, work: `(${t.join(" + ")}) ÷ ${t.length} = ${SUMA(t) / t.length}.` };
  },
});

const GRAPHQ = { "0-green": 0, "1-green": 0 };
const PRACTICE_VIS = { title: "practice tables", sub: "Table 1: eight students' phone use and sleep. Table 2: a town's weather and umbrella sales over six days.", items: [
  { label: "Table 1", spec: TBL(["Student", "Phone use (hours a day)", "Sleep (hours)"], [["Ali", 1, 10], ["Bo", 2, 9], ["Cat", 2, 11], ["Dev", 3, 8], ["Ed", 4, 8], ["Flo", 5, 7], ["Gia", 6, 9], ["Hal", 7, 6]]) },
  { label: "Table 2", spec: TBL(["Day", "Temp (°C)", "Rain (mm)", "Umbrellas sold"], [["Mon", 12, 8, 25], ["Tue", 15, 2, 9], ["Wed", 9, 14, 40], ["Thu", 18, 0, 3], ["Fri", 11, 10, 31], ["Sat", 14, 5, 16]]) }] };

// ---------- Build it up: reading a bivariate table ----------
const BUILDUP = (() => {
  const R = U10.R;
  const mix = () => { const nm = ["Ava", "Ben", "Cal", "Dan", "Eli", "Fay"], h = [], s = []; const hs = new Set(); while (hs.size < 6) hs.add(R(1, 9)); [...hs].forEach((v) => h.push(v)); h.forEach((v) => s.push(20 + v * R(6, 8) + R(-4, 4))); return { nm, h, s }; };
  const q = () => "What is the difference between the scores of the students who revised the most and the least?";
  const pic = (M) => TBL(["Student", "Hours revising", "Test score"], M.nm.map((n, i) => [n, M.h[i], M.s[i]]));
  const iMax = (M) => M.h.indexOf(Math.max(...M.h)), iMin = (M) => M.h.indexOf(Math.min(...M.h));
  const s1 = (M) => ({ kind: "num", ans: Math.max(...M.h), label: "Most hours revised", why: () => `${M.nm[iMax(M)]}: ${Math.max(...M.h)} hours`, hint: "look down the hours column" });
  const s2 = (M) => ({ kind: "num", ans: M.s[iMax(M)], label: "Their score", why: () => `Read across from ${Math.max(...M.h)} hours`, hint: "read across the row" });
  const s3 = (M) => ({ kind: "num", ans: M.s[iMin(M)], label: "Score of the student who revised least", why: () => `${M.nm[iMin(M)]}: ${Math.min(...M.h)} hours, score ${M.s[iMin(M)]}`, hint: "fewest hours, then across" });
  const s4 = (M) => ({ kind: "num", ans: M.s[iMax(M)] - M.s[iMin(M)], label: "Difference", why: () => `${M.s[iMax(M)]} − ${M.s[iMin(M)]}`, hint: "subtract" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Find the row", "New: who revised the most?", (M) => [s1(M)]),
    card("Read across", "New: read their score.", (M) => [s1(M), s2(M)]),
    card("The other row", "New: the student who revised least.", (M) => [s1(M), s2(M), s3(M)]),
    card("The difference", "New: subtract.", (M) => [s1(M), s2(M), s3(M), s4(M)]),
  ];
  return { 1: { title: "reading a bivariate table", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
