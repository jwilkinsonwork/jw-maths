// U5-L5 Significant figures: lesson-specific interactive code
// Numbers are handled as strings so small decimals never pick up floating-point errors.
const COLN = { 6: "millions", 5: "hundred thousands", 4: "ten thousands", 3: "thousands", 2: "hundreds", 1: "tens", 0: "ones", "-1": "tenths", "-2": "hundredths", "-3": "thousandths", "-4": "ten thousandths", "-5": "hundred thousandths", "-6": "millionths" };
const ORD = (i) => i + (["th", "st", "nd", "rd"][i % 100 > 10 && i % 100 < 14 ? 0 : i % 10] || "th");
const comma = (s) => { const [a, b] = String(s).split("."); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (b !== undefined ? "." + b : ""); };
// the significant figures of a number written as a string: [{ d, p }] (p = place value power), plus how many zeros come first
function SF(str) { const s = String(str).replace(/,/g, ""), [ip, dp = ""] = s.split("."), cells = [...ip.split("").map((d, i) => ({ d, p: ip.length - 1 - i })), ...dp.split("").map((d, i) => ({ d, p: -1 - i }))]; const k = cells.findIndex((c) => c.d !== "0"); return { sf: cells.slice(k), lead: k }; }
// the value of digit d in column p, as a string ("0.004", "70,000") and as a number
const valStr = (d, p) => (p >= 0 ? comma(d + "0".repeat(p)) : "0." + "0".repeat(-p - 1) + d);
const val = (d, p) => +valStr(d, p).replace(/,/g, "");
const PVS = (num, o = {}) => ({ pvc: Object.assign({ num }, o) });

// ---------- explorer: the significant figure finder ----------
function mountExplorer(host) {
  let D = "4862", e = 0, k = 1; // value = D × 10^e (D has no zeros in front)
  const str = () => (e >= 0 ? D + "0".repeat(e) : D.length > -e ? D.slice(0, e) + "." + D.slice(e) : "0." + "0".repeat(-e - D.length) + D);
  host.innerHTML = `<div class="u5x"><div class="u5x-top"><label class="small">Type a number <input type="text" inputmode="decimal" data-in aria-label="Number" style="width:120px;font:800 18px var(--body);padding:3px 8px;border:2px solid var(--ink);border-radius:8px"></label><button type="button" data-sh="-1">÷10</button><button type="button" data-sh="1">×10</button><span style="flex:1"></span><button type="button" data-rand>🎲 New number</button></div>
    <div class="u5x-line" data-chart></div>
    <div class="u5x-row"><b>Show me the</b><span data-ks></span><b>significant figure</b></div>
    <div class="u5x-read"><div><b>The number</b><span data-n></span></div><div><b>Significant figures</b><span data-c></span></div><div><b>1st s.f.</b><span data-f></span></div><div class="ans"><b data-kl></b><span data-kv></span></div></div>
    <div class="u5x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    const s = str(), I = SF(s), n = I.sf.length; if (k > n) k = n; const f = I.sf[0], c = I.sf[k - 1];
    q("[data-chart]").innerHTML = graph(PVS(s, { upto: n, focus: k, lead: true }), 520);
    q("[data-ks]").innerHTML = I.sf.map((x, i) => `<button type="button" data-k="${i + 1}" class="${i + 1 === k ? "on" : ""}">${ORD(i + 1)}</button>`).join("");
    q("[data-n]").textContent = comma(s); q("[data-c]").textContent = n; q("[data-f]").textContent = `${f.d} (${COLN[f.p]})`;
    q("[data-kl]").textContent = `The ${ORD(k)} s.f.`; q("[data-kv]").textContent = c.d === "0" ? `0, in the ${COLN[c.p]}` : `${c.d}, worth ${valStr(c.d, c.p)}`;
    q("[data-why]").innerHTML = (I.lead ? `The ${I.lead === 1 ? "zero" : I.lead + " zeros"} at the start only hold${I.lead === 1 ? "s" : ""} the place. ` : "") + `The 1st significant figure is <b>${f.d}</b>, in the <b>${COLN[f.p]}</b> column.` + (k > 1 ? ` Counting on from it, the ${ORD(k)} is <b>${c.d}</b> in the ${COLN[c.p]} column${c.d === "0" ? ": a zero, but it comes after the 1st s.f., so it counts" : ""}.` : "");
    host.querySelectorAll("[data-ks] [data-k]").forEach((b) => (b.onclick = () => { k = +b.dataset.k; draw(); }));
    q("[data-sh='1']").disabled = e >= 0; q("[data-sh='-1']").disabled = e <= -6;
  }
  host.querySelectorAll("[data-sh]").forEach((b) => (b.onclick = () => { const ne = e + +b.dataset.sh; if (ne <= 0 && ne >= -6) { e = ne; draw(); } }));
  q("[data-in]").addEventListener("change", (ev) => { const t = ev.target.value.replace(/[,\s]/g, ""); if (/^\d*\.?\d+$|^\d+\.?$/.test(t) && /[1-9]/.test(t)) { const [ip, dp = ""] = t.split("."); const all = (ip + dp).replace(/^0+/, ""); if (all.length <= 7 && dp.length <= 6 && ip.replace(/^0+/, "").length <= 7) { D = all; e = -dp.length; k = 1; draw(); } } ev.target.value = ""; });
  q("[data-rand]").onclick = () => { const R = U5.R; D = String(R(1, 9)) + Array.from({ length: R(2, 4) }, () => R(0, 9)).join(""); e = -R(0, 6); if (D.length - 1 + e > 5) e = 0; k = 1; draw(); };
  draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "significant figure": (t) => { const N = ["4862", "0.0367", "3.042", "60518"], s = N[Math.floor(t / 3) % N.length], n = SF(s).sf.length; return { spec: PVS(s, { upto: n, lead: true }), cap: `${comma(s)} has <b>${n}</b> significant figures` }; },
  digit: (t) => { const i = Math.floor(t * 1.2) % 4 + 1, c = SF("4862").sf[i - 1]; return { spec: PVS("4862", { focus: i }), cap: `The digit <b>${c.d}</b>` }; },
  value: (t) => { const i = Math.floor(t * 1.2) % 4 + 1, c = SF("4862").sf[i - 1]; return { spec: PVS("4862", { focus: i }), cap: `The ${c.d} in 4,862 is worth <b>${valStr(c.d, c.p)}</b>` }; },
  "place value": (t) => { const S = ["4862", "486.2", "48.62", "4.862", "0.4862", "0.04862"], s = S[Math.floor(t * 0.8) % S.length], f = SF(s).sf[0]; return { spec: PVS(s, { focus: 1, lead: true }), cap: `${comma(s)}: the 4 is in the <b>${COLN[f.p]}</b> column` }; },
  "leading zeros": (t) => { const N = ["0.0367", "0.705", "0.00482"], s = N[Math.floor(t / 3) % N.length], I = SF(s); return { spec: PVS(s, { focus: 1, lead: true }), cap: `${s}: <b>${I.lead}</b> leading zero${I.lead === 1 ? "" : "s"}, then the 1st s.f. ${I.sf[0].d}` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // 4,862 shrinks by ÷10: the 1st significant figure moves from column to column
  first: (t) => { const S = ["4862", "486.2", "48.62", "4.862", "0.4862", "0.04862", "0.004862"], s = S[Math.floor(t * 0.7) % S.length], f = SF(s).sf[0];
    return { spec: PVS(s, { focus: 1, lead: true }), step: `1st s.f. in the ${COLN[f.p]}`, cap: `<b>${comma(s)}</b>: the 4 is still the 1st significant figure` }; },
  // counting significant figures one at a time, zeros included
  count: (t) => { const N = ["0.0367", "3.042", "60518", "0.0705"], i = Math.floor(t / 4) % N.length, s = N[i], I = SF(s), k = Math.min(I.sf.length, 1 + (Math.floor(t * 1.2) % (I.sf.length + 1))), c = I.sf[k - 1];
    return { spec: PVS(s, { upto: k, lead: true }), step: `${ORD(k)} s.f.: ${c.d}`, cap: `<b>${comma(s)}</b>: count on from the 1st significant figure${c.d === "0" ? " (this zero counts)" : ""}` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)], who = pick(["Ben", "Mia", "Ava", "Leo", "Sam", "Isla"]);
    const nz = () => String(int(1, 9)), dg = () => String(int(0, 9)), digits = (n, zero = true) => nz() + Array.from({ length: n - 1 }, () => (zero ? dg() : nz())).join("");
    const whole = (n, zero = true) => digits(n, zero), small = (z, n, zero = true) => "0." + "0".repeat(z) + digits(n, zero); // z zeros after the point
    const colOpts = (p) => [p + 1, p, p - 1].map((x) => COLN[x]);
    const colPart = (p) => ({ t: "choice", opts: colOpts(p), v: 1, label: "Column" });
    const sf = (s) => SF(s).sf;
    const G = {
      "0-green-0": () => { const s = whole(int(4, 5)); return { q: `In ${comma(s)} the first digit isn't zero. What is the first significant figure?`, a: s[0], parts: [{ t: "num", v: +s[0], label: "1st s.f." }] }; },
      "0-green-1": () => { const s = small(int(1, 2), int(2, 3)), f = sf(s)[0]; return { q: `${s}: skip the zeros at the start. What is the first significant figure?`, a: f.d, parts: [{ t: "num", v: +f.d, label: "1st s.f." }], graph: PVS(s, { lead: true }) }; },
      "0-green-2": () => { const s = small(int(0, 2), int(2, 3)), f = sf(s)[0]; return { q: `The first significant figure of ${s} is ${f.d}. Which column is it in?`, a: COLN[f.p][0].toUpperCase() + COLN[f.p].slice(1), parts: [colPart(f.p)] }; },
      "0-yellow-0": () => { const s = whole(int(5, 6)), f = sf(s)[0]; return { q: `What is the first significant figure of ${comma(s)}, and which column is it in?`, a: `${f.d}, in the ${COLN[f.p]} column`, parts: [{ t: "num", v: +f.d, label: "1st s.f." }, colPart(f.p)] }; },
      "0-yellow-1": () => { const s = small(int(2, 4), int(2, 3)), f = sf(s)[0]; return { q: `What is the first significant figure of ${s}, and which column is it in?`, a: `${f.d}, in the ${COLN[f.p]} column`, parts: [{ t: "num", v: +f.d, label: "1st s.f." }, colPart(f.p)] }; },
      "0-yellow-2": () => { const s = small(int(1, 3), int(2, 3)), f = sf(s)[0]; return { q: `What is the value of the first significant figure of ${s}?`, a: `${f.d} ${COLN[f.p]}: ${valStr(f.d, f.p)}`, parts: [{ t: "num", v: val(f.d, f.p), label: "Value" }] }; },
      "0-red-0": () => { const tp = pick([-1, -2, -3]), ns = [0, -1, -2, -3].map((p) => (p === 0 ? nz() + "." + digits(1) : small(-p - 1, 2))), order = ns.map((_, i) => i).sort(() => r() - 0.5), shown = order.map((i) => ns[i]), idx = order.indexOf(-tp);
        return { q: `Which of these has its first significant figure in the ${COLN[tp]} column: ${shown.join(", ")}?`, a: shown[idx], parts: [{ t: "choice", opts: shown, v: idx, label: COLN[tp][0].toUpperCase() + COLN[tp].slice(1) }] }; },
      "0-red-1": () => { const s = small(int(0, 1), 3), f = sf(s)[0]; return { q: `${who} says 'The first significant figure of ${s} is ${f.d}, so its value is ${f.d}.' What is its value really?`, a: `The ${f.d} is in the ${COLN[f.p]} column: ${valStr(f.d, f.p)}`, parts: [{ t: "num", v: val(f.d, f.p), label: "Its value" }] }; },
      "0-red-2": () => { const z = int(0, 2), a = nz(), b = nz(), s = "0." + "0".repeat(z) + a + "0" + b, right = r() < 0.4, lead = `${z + 1} zero${z ? "s" : ""} at the start (${s.slice(0, z + 2)}) hold${z ? "" : "s"} the place`;
        return { q: right ? `${who} says the ${z ? "zeros" : "zero"} at the start of ${s} ${z ? "are placeholders" : "is a placeholder"}, but the 0 between the ${a} and the ${b} is significant. Is ${who} right? Justify, and say how many of its zeros are placeholders.` : `${who} says the 0 between the ${a} and the ${b} in ${s} is a placeholder, just like the ${z ? "zeros" : "zero"} at the start. Is ${who} right? Justify, and say how many of its zeros are placeholders.`,
          a: `${right ? "Yes" : "No"}. Only the ${lead}. The 0 between the ${a} and the ${b} comes after the first significant figure, so it is significant.`, parts: [{ t: "yn", v: right, label: `Is ${who} right?` }, { t: "num", v: z + 1, label: "Placeholder zeros" }] }; },
      "1-green-0": () => { const s = whole(5, false), I = sf(s); return { q: `The 1st significant figure of ${comma(s)} is ${I[0].d}. What is the 2nd? What is the 3rd?`, a: `${I[1].d} and ${I[2].d}`, parts: [{ t: "num", v: +I[1].d, label: "2nd s.f." }, { t: "num", v: +I[2].d, label: "3rd s.f." }], graph: PVS(s, { upto: 1 }) }; },
      "1-green-1": () => { const s = small(int(1, 2), 3, false), I = sf(s); return { q: `The 1st significant figure of ${s} is ${I[0].d}. What are the 2nd and 3rd?`, a: `${I[1].d} and ${I[2].d}`, parts: [{ t: "num", v: +I[1].d, label: "2nd s.f." }, { t: "num", v: +I[2].d, label: "3rd s.f." }] }; },
      "1-green-2": () => { const s = nz() + ".0" + nz(); return { q: `In ${s} the 1st significant figure is ${s[0]}. Zeros after it count. What is the 2nd significant figure?`, a: "0", parts: [{ t: "num", v: 0, label: "2nd s.f." }] }; },
      "1-yellow-0": () => { const s = whole(5, false), I = sf(s); return { q: `Find the 2nd and 3rd significant figures of ${comma(s)}.`, a: `${I[1].d} and ${I[2].d}`, parts: [{ t: "num", v: +I[1].d, label: "2nd s.f." }, { t: "num", v: +I[2].d, label: "3rd s.f." }] }; },
      "1-yellow-1": () => { const s = small(int(2, 3), 3, false), I = sf(s); return { q: `Find the 2nd and 3rd significant figures of ${s}.`, a: `${I[1].d} and ${I[2].d}`, parts: [{ t: "num", v: +I[1].d, label: "2nd s.f." }, { t: "num", v: +I[2].d, label: "3rd s.f." }] }; },
      "1-yellow-2": () => { const s = pick([() => nz() + ".00" + nz() + nz(), () => nz() + "0" + nz() + nz() + nz(), () => "0.0" + nz() + "0" + nz() + nz()])(), I = sf(s);
        return { q: `Find the 2nd and 3rd significant figures of ${comma(s)}.`, a: `${I[1].d} and ${I[2].d}`, parts: [{ t: "num", v: +I[1].d, label: "2nd s.f." }, { t: "num", v: +I[2].d, label: "3rd s.f." }] }; },
      "1-red-0": () => { const s = "0." + "0".repeat(int(1, 2)) + nz() + "0" + nz() + (r() < 0.5 ? "0" : ""), I = sf(s); return { q: `How many significant figures does ${s} have?`, a: `${I.length}: ${I.map((c) => c.d).join(", ")}`, parts: [{ t: "num", v: I.length, label: "Significant figures" }] }; },
      "1-red-1": () => { const s = small(1, 4, false), c = sf(s)[2]; return { q: `What is the value of the 3rd significant figure of ${s}?`, a: `${sf(s).slice(0, 3).map((x) => x.d).join(", ")}: the ${c.d} is in the ${COLN[c.p]} column, so ${valStr(c.d, c.p)}`, parts: [{ t: "num", v: val(c.d, c.p), label: "Value" }] }; },
      "1-red-2": () => { const right = r() < 0.4, s = right ? "0.00" + nz() + "0" + nz() + nz() : pick([() => nz() + ".00" + nz() + nz(), () => "0." + nz() + "00" + nz() + nz()])(), I = sf(s), claim = right ? I[2].d : I[3].d;
        return { q: `${who} says the 3rd significant figure of ${s} is ${claim}. Is ${who} right? Justify.`, a: right ? `Yes: the zeros at the start don't count, so the significant figures are ${I.map((c) => c.d).join(", ")} and the 3rd is ${I[2].d}.` : `No: the significant figures are ${I.map((c) => c.d).join(", ")}, so the 3rd is 0. Zeros after the 1st significant figure count.`, parts: [{ t: "yn", v: right, label: `Is ${who} right?` }, { t: "num", v: +I[2].d, label: "3rd s.f." }] }; },
    };
    return (G[slot] || G["1-yellow-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "The first significant figure is the first digit that isn't zero.", look: [/first digit isn't zero/] },
    "0-green-1": { how: 1, t: "Zeros at the start only hold the place. Which digit comes after them?", look: [/skip the zeros at the start/] },
    "0-green-2": { how: 1, t: "Count the places after the decimal point: tenths, hundredths, thousandths…", look: [/0\.\d+/] },
    "0-yellow-0": { how: 0, t: "Name the columns from the right: ones, tens, hundreds…", look: [/[\d,]{5,}/] },
    "0-yellow-1": { how: 1, t: "Skip the zeros at the start, then count the decimal places to the first digit that isn't zero.", look: [/0\.0+/] },
    "0-yellow-2": { how: 2, t: "Find its column, then write the digit in that column with zeros before it.", look: [/value/] },
    "0-red-0": { how: 1, t: "For each number, find the column of its first digit that isn't zero.", look: [/column/] },
    "0-red-1": { how: 2, t: "A digit's value depends on its column.", look: [/its value is \d/] },
    "0-red-2": { how: 1, t: "Zeros before the first significant figure hold the place. What about zeros after it?", look: [/zeros at the start/] },
    "1-green-0": { how: 0, t: "Count on from the 1st significant figure, one digit at a time.", look: [/1st significant figure of [\d,]+ is \d/] },
    "1-green-1": { how: 0, t: "Count on from the 1st significant figure.", look: [/is \d\./] },
    "1-green-2": { how: 1, t: "Every digit after the 1st significant figure counts, including zeros.", look: [/Zeros after it count/] },
    "1-yellow-0": { how: 0, t: "Find the 1st significant figure, then count on.", look: [/[\d,]+\./] },
    "1-yellow-1": { how: 0, t: "Skip the zeros at the start, then count on.", look: [/0\.0+/] },
    "1-yellow-2": { how: 1, t: "Zeros after the 1st significant figure count.", look: [/0/] },
    "1-red-0": { how: 1, t: "Don't count the zeros at the start. Count every digit after the first significant figure.", look: [/0\.0+/] },
    "1-red-1": { how: 2, t: "Find the 3rd significant figure, then its column.", look: [/3rd significant figure/] },
    "1-red-2": { how: 1, t: "Write the significant figures in order: zeros at the start don't count, zeros after the 1st one do.", look: [/significant figure/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension: a significant figures drill ----------
const EXT = u5Ext({
  title: "Significant figures drill", visLabel: "Show the place value chart", intro: "A new number every time. Find the significant figure, its value or how many there are, then check. Pick your level.",
  note: "Easy: the 1st significant figure. Medium: the 2nd and 3rd, with zeros. Hard: the value of a significant figure, and counting them.",
  make(level) {
    const R = U5.R, P = U5.pick, nz = () => String(R(1, 9)), dg = () => String(R(0, 9)), digits = (n) => nz() + Array.from({ length: n - 1 }, () => dg()).join("");
    const num = () => P([() => digits(R(4, 6)), () => "0." + "0".repeat(R(0, 3)) + digits(R(2, 4)), () => nz() + "." + digits(R(2, 3))])();
    const s = num(), I = SF(s).sf;
    const spec = PVS(s, { lead: true });
    if (level === "easy") return { q: `What is the 1st significant figure of ${comma(s)}?`, ans: +I[0].d, spec, work: `${SF(s).lead ? "Skip the zeros at the start. " : ""}The first digit that isn't zero is ${I[0].d}, in the ${COLN[I[0].p]} column.` };
    if (level === "medium") { const k = Math.min(I.length, P([2, 3])), c = I[k - 1]; return { q: `What is the ${ORD(k)} significant figure of ${comma(s)}?`, ans: +c.d, spec, work: `Counting from the 1st significant figure: ${I.slice(0, k).map((x) => x.d).join(", ")}. The ${ORD(k)} is ${c.d}${c.d === "0" ? " (zeros after the 1st s.f. count)" : ""}.` }; }
    if (Math.random() < 0.5) return { q: `How many significant figures does ${comma(s)} have?`, ans: I.length, spec, work: `${SF(s).lead ? "Don't count the zeros at the start. " : ""}Count every digit from the first one that isn't zero: ${I.map((x) => x.d).join(", ")}. That's ${I.length}.` };
    const k = R(1, Math.min(3, I.length)), c = I[k - 1]; return { q: `What is the value of the ${ORD(k)} significant figure of ${comma(s)}?`, ans: val(c.d, c.p), spec, work: `The ${ORD(k)} significant figure is ${c.d}, in the ${COLN[c.p]} column, so its value is ${valStr(c.d, c.p)}.` };
  },
});

const GRAPHQ = { "0-green": 1, "1-green": 0 };
const PRACTICE_VIS = { title: "place value chart", sub: "Chart 1 is for Bronze questions 2 and 3.", items: [{ label: "Chart 1", spec: PVS("0.025", { lead: true }) }] };

// ---------- Build it up: finding significant figures, one step at a time ----------
const BUILDUP = (() => {
  const R = U5.R, P = U5.pick, nz = () => String(R(1, 9));
  const mk = (kind) => { const s = kind === "int" ? nz() + nz() + nz() + nz() + nz() : kind === "mid" ? P(["0.0" + nz() + "0" + nz() + nz(), nz() + ".0" + nz() + nz(), nz() + "0" + nz() + nz() + nz()]) : "0." + "0".repeat(R(1, 3)) + nz() + nz() + nz() + nz(); const I = SF(s); return { s, I: I.sf, lead: I.lead }; };
  const q = (p) => ({ q: `Find the 1st, 2nd and 3rd significant figures of ${comma(p.s)}.`, spec: PVS(p.s) });
  const lz = (p) => ({ kind: "num", ans: p.lead, label: "How many zeros are at the start (before the first digit that isn't zero)?", why: () => "Count the zeros from the left, including the one before the decimal point.", hint: "Stop at the first digit that isn't zero." });
  const s1 = (p) => ({ kind: "num", ans: +p.I[0].d, label: "The <b>1st</b> significant figure:", why: (x) => (x === 0 ? "Zeros at the start don't count." : "The first digit that isn't zero."), hint: "Skip the zeros at the start." });
  const col = (p) => { const c = p.I[0].p; return { kind: "pick", ans: COLN[c], options: [c + 1, c, c - 1].map((x) => ({ v: COLN[x], t: COLN[x] })), label: `Which column is the ${p.I[0].d} in?`, why: () => "Name the columns from the decimal point: tenths, hundredths… or ones, tens…", hint: "Count the places from the decimal point." }; };
  const sk = (p, k) => ({ kind: "num", ans: +p.I[k - 1].d, label: `The <b>${ORD(k)}</b> significant figure:`, why: (x) => (p.I[k - 1].d === "0" ? "Zeros after the 1st s.f. count." : "Count on one digit at a time from the 1st s.f."), hint: "Count on, zeros included." });
  const card = (title, sub, kind, steps) => ({ title, sub, make() { const p = mk(kind); return Object.assign(q(p), { steps: steps(p) }); } });
  const cards = [
    card("Zeros at the start", "New: count the zeros that only hold the place.", "dec", (p) => [lz(p)]),
    card("The 1st s.f.", "New: the first digit that isn't zero.", "dec", (p) => [lz(p), s1(p)]),
    card("Its column", "New: name the column of the 1st s.f.", "dec", (p) => [s1(p), col(p)]),
    card("Count on", "New: the 2nd significant figure.", "dec", (p) => [s1(p), sk(p, 2)]),
    card("The 3rd", "New: count on again.", "int", (p) => [s1(p), sk(p, 2), sk(p, 3)]),
    card("Zeros in the middle", "Zeros after the 1st s.f. count.", "mid", (p) => [s1(p), sk(p, 2), sk(p, 3)]),
    card("Fewer prompts", "New: you decide the in-between steps.", "dec", (p) => [sk(p, 3)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const p = mk(P(["dec", "mid", "int"])); return Object.assign(q(p), { steps: [
      { kind: "page", label: "Write the 1st, 2nd and 3rd significant figures. Then press <b>Mark my working</b>.", lines: [1, 2, 3].map((k) => ({ kind: "num", pre: `${ORD(k)} s.f.`, ans: +p.I[k - 1].d, why: () => "Skip the zeros at the start, then count every digit.", hint: "Zeros after the 1st s.f. count." })) }] }); } },
  ];
  return { 0: { title: "finding significant figures", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false; // no Draw graphs tab in this unit
