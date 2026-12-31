// Y7-U1-L4 Multiplying and dividing by 10 and 100: lesson-specific interactive code (why the digits move; related calculations)
const SEEDY4 = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NY4 = (v, label = "Answer") => ({ t: "num", v, label });
const NUMY4 = (m, e) => { if (e >= 0) return (m * 10 ** e).toLocaleString("en-GB"); const s = String(m).padStart(-e + 1, "0"), i = s.slice(0, s.length + e), d = s.slice(s.length + e).replace(/0+$/, ""); return (+i).toLocaleString("en-GB") + (d ? "." + d : ""); }; // m × 10^e, exactly
const VALY4 = (m, e) => +`${m}e${e}`;
const MONY4 = (v) => `£${Number.isInteger(v) ? v.toLocaleString("en-GB") : v.toFixed(2)}`;

// ---------- explorer: the digit mover ----------
function mountExplorer(host) {
  ["click", "keydown", "pointerdown", "touchstart", "wheel", "input"].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  const steps = [
    { start: "3.4", t: "× 10", how: "Press × 10. Watch where each digit goes. What is 3.4 × 10?", target: "34", yes: "3.4 × 10 = 34. Every digit moved one column left: 3 ones became 3 tens, and 4 tenths became 4 ones." },
    { start: "52", t: "÷ 100", how: "Divide 52 by 100. Where does each digit go? Is a placeholder needed?", target: "0.52", yes: "52 ÷ 100 = 0.52. Every digit moved two columns right, and a 0 holds the ones." },
    { start: "0.7", t: "Placeholder zeros", how: "Multiply 0.7 by 100. Which column does the 7 end up in? What fills the gap?", target: "70", yes: "0.7 × 100 = 70. The 7 moved from the tenths to the tens, and a placeholder 0 holds the ones." },
    { start: "4500", t: "Back to 4.5", how: "Get from 4,500 to 4.5. Which buttons do you need?", target: "4.5", yes: "÷ 100 then ÷ 10 (or the other way round): three columns right. 4,500 ÷ 1,000 = 4.5." },
  ];
  const NM = { 3: "thousands", 2: "hundreds", 1: "tens", 0: "ones", "-1": "tenths", "-2": "hundredths", "-3": "thousandths" }, P = [3, 2, 1, 0, -1, -2, -3], L = (p) => `${((3 - p) / 7) * 100 + 0.9}%`;
  let step = 0, free = false, done = false, fb = "", M = [], last = "", startS = "", zt = 0; // zt: only the latest set of placeholder zeros is drawn
  host.innerHTML = `<div class="u6x" style="display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:16px;align-items:start">
    <div><div style="background:#fff;border-radius:14px;padding:8px 8px 4px"><div style="display:grid;grid-template-columns:repeat(7,1fr);font-size:12px;font-weight:800;color:#6B7390;text-align:center">${P.map((p) => `<div>${NM[p]}</div>`).join("")}</div>
      <div data-c style="position:relative;height:74px;margin-top:4px"><div style="position:absolute;left:${(4 / 7) * 100}%;top:-2px;bottom:-2px;border-left:2px dashed #23264A55"></div><div data-pt style="position:absolute;left:calc(${(4 / 7) * 100}% - 5px);top:52px;width:10px;height:10px;border-radius:50%;background:#23264A"></div></div></div>
      <div data-btn style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button type="button" data-o="1">× 10</button><button type="button" data-o="2">× 100</button><button type="button" data-o="-1">÷ 10</button><button type="button" data-o="-2">÷ 100</button><button type="button" data-o="r">Reset</button></div>
      <div data-read style="margin-top:8px;font-size:20px;font-weight:800;min-height:1.6em"></div><div data-g style="margin-top:6px;max-width:420px"></div></div>
    <div><div data-dots style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px"></div><div data-head style="font-size:18px;font-weight:900;margin-bottom:4px"></div>
      <div data-how style="font-size:15px;line-height:1.45;margin-bottom:8px"></div><div data-own style="display:none;gap:6px;margin-bottom:8px"><input data-in type="text" inputmode="decimal" placeholder="e.g. 2.05" style="width:7em;font-size:16px;padding:4px 6px"><button type="button" data-b="set">Use it</button></div>
      <div data-fb class="u6x-why" style="font-size:15px;min-height:3em"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" data-b="next">Next step</button><button type="button" data-b="free">Skip to free play</button><button type="button" data-b="guide">Guided steps</button></div></div></div>`;
  const q = (s) => host.querySelector(s), C = q("[data-c]");
  const tile = (d, grey) => { const e = document.createElement("div"); Object.assign(e.style, { position: "absolute", top: "4px", width: `calc(${100 / 7}% - 8px)`, height: "60px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "34px", fontWeight: 900, background: "#fff", border: `2px ${grey ? "dashed #A3A9BA" : "solid #C9D1E3"}`, color: grey ? "#A3A9BA" : "#23264A", transition: "left .55s ease, opacity .35s" }); e.textContent = d; return e; };
  function load(s) { C.querySelectorAll("[data-t],[data-z]").forEach((e) => e.remove()); M = SHIFTD(s).map(([d, p]) => { const el = tile(d); el.dataset.t = 1; el.style.left = L(p); C.appendChild(el); return { d, p, el }; }); startS = SHIFTS(M.map(({ d, p }) => [d, p])); last = ""; zeros(true); }
  function zeros(now) { C.querySelectorAll("[data-z]").forEach((e) => e.remove()); const Z = SHIFTZ(M.map(({ d, p }) => [d, p])), my = ++zt; const add = () => my === zt && Z.forEach(([d, p]) => { const el = tile(d, true); el.dataset.z = 1; el.style.left = L(p); el.style.opacity = 0; C.appendChild(el); requestAnimationFrame(() => (el.style.opacity = 1)); }); now ? add() : setTimeout(add, 450);
    q("[data-pt]").style.display = [...M.map(({ p }) => p), ...Z.map(([, p]) => p)].some((p) => p < 0) ? "" : "none"; }
  const cur = () => SHIFTS(M.map(({ d, p }) => [d, p]));
  function render() {
    const hi = Math.max(...M.map(({ p }) => p)), lo = Math.min(...M.map(({ p }) => p));
    host.querySelectorAll("[data-o]").forEach((b) => { const o = b.dataset.o; b.disabled = o !== "r" && (hi + +o > 3 || lo + +o < -3); });
    q("[data-read]").innerHTML = last || `<span style="color:#6B7390;font-weight:700">Start:</span> ${SHIFTF(cur())}`;
    const inG = M.every(({ p }) => p <= 1 && p >= -2); q("[data-g]").innerHTML = inG ? EXTRA_GRAPHS.b10({ n: { th: 0, h: 0, t: 0, o: 0, ...Object.fromEntries(M.map(({ d, p }) => [["o", "t", "h", "th"][p + 2], d])) }, cols: ["th", "h", "t", "o"], dec: true, digits: false }, 420) : `<div style="font-size:14px;color:#6B7390">Too big or too small for the blocks: use the chart.</div>`;
    q("[data-dots]").innerHTML = steps.map((x, i) => `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${!free && i === step ? "background:#23264A;color:#fff" : i < step || free ? "background:#D7F2E5;color:#1E7A4F" : "background:#EEF1F6;color:#6B7280"}">${i + 1}</span>`).join("") + `<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;${free ? "background:#23264A;color:#fff" : "background:#EEF1F6;color:#6B7280"}">Free play</span>`;
    q("[data-head]").textContent = free ? "Free play" : `Step ${step + 1} of ${steps.length}: ${steps[step].t}`;
    q("[data-how]").innerHTML = free ? "Type a number (up to 4 digits, from thousands to thousandths), press Use it, then move the digits. Can you make 0.005 from 5? Or 3,000 from 0.3?" : steps[step].how;
    q("[data-own]").style.display = free ? "flex" : "none"; q("[data-fb]").innerHTML = fb;
    q('[data-b="next"]').style.display = free ? "none" : ""; q('[data-b="next"]').disabled = !done; q('[data-b="free"]').style.display = free ? "none" : ""; q('[data-b="guide"]').style.display = free ? "" : "none";
  }
  function check() { if (free || done) return; const s = cur(); if (s === steps[step].target) { done = true; fb = "✓ " + steps[step].yes; } else fb = s === SHIFTS(SHIFTD(steps[step].start)) ? "" : `That's ${SHIFTF(s)}, not ${SHIFTF(steps[step].target)} yet. Keep going, or press Reset.`; }
  host.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const o = b.dataset.o, x = b.dataset.b;
    if (o === "r") { load(free ? startS : steps[step].start); fb = ""; done = false; }
    else if (o) { const before = cur(); M.forEach((m) => { m.p += +o; m.el.style.left = L(m.p); }); zeros(false); last = `${SHIFTF(before)} ${+o > 0 ? "×" : "÷"} ${10 ** Math.abs(+o)} = <b>${SHIFTF(cur())}</b>`; check(); }
    if (x === "next" && done) { step++; done = false; fb = ""; if (step >= steps.length) { free = true; step = steps.length - 1; } else load(steps[step].start); }
    if (x === "free") { free = true; fb = ""; }
    if (x === "guide") { free = false; step = 0; done = false; fb = ""; load(steps[0].start); }
    if (x === "set") { const v = q("[data-in]").value.trim().replace(/,/g, ""), D = /^\d+(\.\d+)?$/.test(v) ? SHIFTD(v) : [];
      if (!D.length || D.length > 4 || D[0][1] > 3 || D[D.length - 1][1] < -3) fb = "Type a number from 0.001 to 9,999 with up to 4 digits (not counting zeros at either end)."; else { load(v); fb = ""; } }
    render();
  });
  load(steps[0].start); render();
  return { get: () => cur() };
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  multiply: (t) => { const f = Math.floor(t / 2.4) % 2; return { spec: B10(f ? { th: 3, h: 4 } : { h: 3, t: 4 }, { dec: true, cols: ["th", "h", "t", "o"], add: f ? { th: 3, h: 4 } : undefined }), cap: f ? "× 10: every block is 10 times bigger. 3 tens and 4 ones: <b>34</b>." : "3 ones and 4 tenths: <b>3.4</b>." }; },
  divide: (t) => { const k = Math.floor(t / 2.4) % 2; return { spec: SHIFT(k ? "5.2" : "52", -1), cap: k ? "5.2 ÷ 10 = <b>0.52</b>: one more column right, and a 0 holds the ones." : "52 ÷ 10 = <b>5.2</b>: every digit moves one column right." }; },
  product: (t) => ({ spec: REL(["23", "×", "4", "=", "92"], ["230", "×", "4", "=", "920"], [[0, "× 10"], [4, "× 10"]]), cap: "The <b>product</b> is the answer to a multiplication. Make one number 10 times bigger and the product is 10 times bigger." }),
  quotient: (t) => ({ spec: REL(["84", "÷", "7", "=", "12"], ["8.4", "÷", "7", "=", "1.2"], [[0, "÷ 10"], [4, "÷ 10"]]), cap: "The <b>quotient</b> is the answer to a division. Divide 84 by 10 first and the quotient is 10 times smaller." }),
  placeholder: (t) => { const k = Math.floor(t / 2.6) % 2; return { spec: k ? SHIFT("5", -2) : SHIFT("0.7", 2), cap: k ? "5 ÷ 100 = <b>0.05</b>: placeholder zeros hold the ones and the tenths." : "0.7 × 100 = <b>70</b>: the grey 0 is a placeholder. It holds the empty ones column." }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  // 3.4 in blocks, then every block 10 times bigger
  times10: (t) => { const f = Math.floor((t % 9) / 3), S = [[{ h: 3, t: 4 }, {}, "3.4: 3 ones, 4 tenths"], [{ h: 3, t: 4 }, { cross: { h: 3, t: 4 } }, "× 10: every block grows"], [{ th: 3, h: 4 }, { add: { th: 3, h: 4 } }, "34: 3 tens, 4 ones"]][f];
    return { spec: B10(S[0], { dec: true, cols: ["th", "h", "t", "o"], ...S[1] }), step: S[2], cap: f < 2 ? "Every part of 3.4 becomes 10 times bigger …" : "<b>3.4 × 10 = 34.</b> Ones became tens and tenths became ones: every digit moved one column left." }; },
  // one fact, three related calculations
  related: (t) => { const k = Math.floor((t % 9) / 3), R = [[["230", "×", "4", "=", "920"], [[0, "× 10"], [4, "× 10"]]], [["2.3", "×", "4", "=", "9.2"], [[0, "÷ 10"], [4, "÷ 10"]]], [["230", "×", "40", "=", "9,200"], [[0, "× 10"], [2, "× 10"], [4, "× 100"]]]][k];
    return { spec: REL(["23", "×", "4", "=", "92"], R[0], R[1]), step: R[0].join(" "), cap: "Change a number by × 10 or ÷ 10, and the answer changes the same way." }; },
};

// ---------- similar questions ----------
const SIM = (() => {
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  function make(slot, seed) {
    const R = SEEDY4(seed), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], nz = (a, b) => { let v; do v = int(a, b); while (v % 10 === 0); return v; };
    const sh = (m, e, by, op) => ({ q: `Work out ${NUMY4(m, e)} ${by > 0 ? "×" : "÷"} ${10 ** Math.abs(by)}.`, a: NUMY4(m, e + by), parts: [NY4(VALY4(m, e + by))] });
    const fact = () => { const a = nz(12, 49), b = int(3, 9); return [a, b, a * b]; }, small = () => { const a = int(2, 9), b = int(2, 9); return [a, b, a * b]; };
    const G = {
      // part 1: multiplying and dividing by 10 and 100
      "0-green-0": () => { const by = pick([1, 2]); return sh(by === 1 ? int(11, 999) : int(11, 99), 0, by); },
      "0-green-1": () => sh(nz(11, 99), -1, 1),
      "0-green-2": () => sh(nz(11, 99), 0, -1),
      "0-green-3": () => sh(nz(11, 99), -1, 2),
      "0-green-4": () => sh(int(11, 99), 1, -1),
      "0-yellow-0": () => sh(nz(11, 99), -2, 2),
      "0-yellow-1": () => sh(int(1, 9) * 100 + int(1, 9), -2, 1),
      "0-yellow-2": () => sh(int(1, 9), 0, -2),
      "0-yellow-3": () => sh(int(1, 9), -1, -1),
      "0-yellow-4": () => sh(nz(101, 999), -1, -2),
      "0-red-0": () => { const m = nz(11, 99), e = pick([0, -1]), [op, k] = pick([["×", 100], ["×", 10], ["÷", 10], ["÷", 100]]), s = op === "×" ? -Math.log10(k) : Math.log10(k);
        return { q: `Find the missing number: □ ${op} ${k} = ${NUMY4(m, e)}.`, a: `${NUMY4(m, e + s)}: ${NUMY4(m, e)} ${op === "×" ? "÷" : "×"} ${k}`, parts: [NY4(VALY4(m, e + s), "□")] }; },
      "0-red-1": () => { const m = nz(11, 99), e = pick([-1, 0, 1]), by = pick([1, 2, -1, -2]), op = by > 0 ? "×" : "÷", k = 10 ** Math.abs(by);
        return { q: `Find the missing number: ${NUMY4(m, e)} ${op} □ = ${NUMY4(m, e + by)}.`, a: `${k}: the digits moved ${Math.abs(by)} column${Math.abs(by) > 1 ? "s" : ""} ${by > 0 ? "left" : "right"}`, parts: [NY4(k, "□")] }; },
      "0-red-2": () => { const m = nz(11, 99), nm = pick(["Ana", "Leo", "Mia", "Sam"]), X = NUMY4(m, -1); return { q: `${nm} says ${X} × 10 = ${X}0. Is ${nm} right? What is ${X} × 10?`, a: `No: ${X}0 is still ${X}. ${X} × 10 = ${m}`, parts: [{ t: "yn", v: false, label: "Right?" }, NY4(m)] }; },
      "0-red-3": () => { const N = pick([10, 100]), p = N === 100 ? int(12, 99) : nz(12, 99), it = pick(["pencils", "stickers", "balloons", "pens"]); return { q: `A pack of ${N} ${it} costs £${p}. How much is one?`, a: `${MONY4(VALY4(p, -Math.log10(N)))}: ${p} ÷ ${N}`, parts: [NY4(VALY4(p, -Math.log10(N)), "£")] }; },
      "0-red-4": () => { const m = int(1, 9), e = pick([-2, -1]), ops = pick([[1, 2], [2, -1], [-1, 2], [1, 1]]), net = ops[0] + ops[1], T = (b) => `${b > 0 ? "×" : "÷"} ${10 ** Math.abs(b)}`; if (e + net < -3) return null;
        return { q: `Work out ${NUMY4(m, e)} ${T(ops[0])} ${T(ops[1])}.`, a: `${NUMY4(m, e + net)}: ${T(net)} altogether`, parts: [NY4(VALY4(m, e + net))] }; },
      // part 2: related calculations
      "1-green-0": () => { const [a, b, c] = fact(); return { q: `${a} × ${b} = ${c}. What is ${a * 10} × ${b}?`, a: NUMY4(c, 1), parts: [NY4(c * 10)] }; },
      "1-green-1": () => { const [a, b, c] = fact(); return { q: `${a} × ${b} = ${c}. What is ${NUMY4(a, -1)} × ${b}?`, a: NUMY4(c, -1), parts: [NY4(VALY4(c, -1))] }; },
      "1-green-2": () => { const [a, b, c] = fact(); return { q: `Use ${a} × ${b} = ${c} to work out ${a} × ${b * 10}. ${b * 10} is ${b} × 10, so the answer is 10 times bigger.`, a: NUMY4(c, 1), parts: [NY4(c * 10)] }; },
      "1-green-3": () => { const [a, b, c] = small(); return { q: `${c} ÷ ${b} = ${a}. What is ${NUMY4(c, 1)} ÷ ${b}?`, a: NUMY4(a, 1), parts: [NY4(a * 10)] }; },
      "1-green-4": () => { const [a, b, c] = small(); return { q: `${a} × ${b} = ${c}. What is ${NUMY4(a, -1)} × ${b}?`, a: NUMY4(c, -1), parts: [NY4(VALY4(c, -1))] }; },
      "1-yellow-0": () => { const [a, b, c] = fact(); return { q: `${a} × ${b} = ${c}. What is ${NUMY4(a, -1)} × ${b * 10}?`, a: `${c}: ÷ 10 and × 10 cancel out`, parts: [NY4(c)] }; },
      "1-yellow-1": () => { const [a, b, c] = fact(); return { q: `${a} × ${b} = ${c}. What is ${NUMY4(a, -1)} × ${NUMY4(b, -1)}?`, a: `${NUMY4(c, -2)}: ÷ 100 altogether`, parts: [NY4(VALY4(c, -2))] }; },
      "1-yellow-2": () => { const [a, b, c] = small(); return { q: `${c} ÷ ${b} = ${a}. What is ${NUMY4(c, -1)} ÷ ${b}?`, a: NUMY4(a, -1), parts: [NY4(VALY4(a, -1))] }; },
      "1-yellow-3": () => { const [a, b, c] = fact(); return { q: `${a} × ${b} = ${c}. What is ${NUMY4(a, -1)} × ${b * 100}?`, a: `${NUMY4(c, 1)}: ÷ 10 then × 100 is × 10`, parts: [NY4(c * 10)] }; },
      "1-yellow-4": () => { const [a, b, c] = small(); return { q: `${c} ÷ ${b} = ${a}. What is ${NUMY4(c, 2)} ÷ ${b}?`, a: NUMY4(a, 2), parts: [NY4(a * 100)] }; },
      "1-red-0": () => { const [a, b, c] = fact(), k = pick([-1, 0, 1]); return { q: `${a} × ${b} = ${c}. Find the missing number: ${NUMY4(a, -1)} × □ = ${NUMY4(c, k - 1)}.`, a: NUMY4(b, k), parts: [NY4(VALY4(b, k), "□")] }; },
      "1-red-1": () => { const [a, b, c] = fact(), nm = pick(["Sam", "Ava", "Kai", "Ben"]); return { q: `${nm} says ${NUMY4(a, -1)} × ${NUMY4(b, -1)} = ${NUMY4(c, -1)} because ${a} × ${b} = ${c}. Is ${nm} right? What is ${NUMY4(a, -1)} × ${NUMY4(b, -1)}?`, a: `No: both numbers are ÷ 10, so the answer is ÷ 100. ${NUMY4(c, -2)}`, parts: [{ t: "yn", v: false, label: "Right?" }, NY4(VALY4(c, -2))] }; },
      "1-red-2": () => { const p = nz(101, 499), N = pick([10, 100]), it = pick(["pens", "rulers", "notebooks", "badges"]), v = VALY4(p * N, -2); return { q: `One of the ${it} costs £${NUMY4(p, -2).padEnd(4, "0")}. How much do ${N} cost?`, a: MONY4(v), parts: [NY4(v, "£")] }; },
      "1-red-3": () => { const a = nz(12, 49), b = nz(12, 49), c = a * b; return { q: `${a} × ${b} = ${c.toLocaleString("en-GB")}. What is ${NUMY4(a, -1)} × ${NUMY4(b, -1)}?`, a: `${NUMY4(c, -2)}: ÷ 100 altogether`, parts: [NY4(VALY4(c, -2))] }; },
      "1-red-4": () => { const [a, b, c] = small(); return { q: `${c} ÷ ${b} = ${a}. What is ${c} ÷ ${NUMY4(b, -1)}?`, a: `${NUMY4(a, 1)}: dividing by a number 10 times smaller gives an answer 10 times bigger`, parts: [NY4(a * 10)] }; },
    };
    let out = null; for (let k = 0; k < 300 && !out; k++) out = (G[slot] || G["0-green-0"])() || null;
    return out;
  }
  const HINT = {
    "0-green-0": { how: 0, t: "× 10: every digit moves one column left. × 100: two columns.", look: [/Work out/] }, "0-green-1": { how: 0, t: "Ones become tens and tenths become ones.", look: [/Work out/] },
    "0-green-2": { how: 1, t: "÷ 10: every digit moves one column right. The point stays still.", look: [/Work out/] }, "0-green-3": { how: 0, t: "× 100: two columns left.", look: [/Work out/] },
    "0-green-4": { how: 1, t: "÷ 10: one column right. The 0 in the ones isn't needed any more.", look: [/Work out/] },
    "0-yellow-0": { how: 0, t: "Hundredths become ones: two columns left.", look: [/Work out/] }, "0-yellow-1": { how: 0, t: "Move every digit, the 0 too.", look: [/Work out/] },
    "0-yellow-2": { how: 2, t: "Two columns right, then fill the ones and tenths with 0.", look: [/Work out/] }, "0-yellow-3": { how: 2, t: "Tenths become hundredths. Fill the gaps with 0.", look: [/Work out/] },
    "0-yellow-4": { how: 1, t: "Two columns right: tens become tenths.", look: [/Work out/] },
    "0-red-0": { how: 1, t: "Undo it: × becomes ÷, and ÷ becomes ×.", look: [/missing/] }, "0-red-1": { how: 0, t: "How many columns did the digits move, and which way?", look: [/missing/] },
    "0-red-2": { how: 0, t: "Does adding a 0 to a decimal change it?", look: [/says/] }, "0-red-3": { how: 1, t: "One of them is the price ÷ how many.", look: [/pack/] },
    "0-red-4": { how: 0, t: "Do one step at a time, or combine the moves first.", look: [/Work out/] },
    "1-green-0": { how: 0, t: "One number is 10 times bigger, so the answer is too.", look: [/What is/] }, "1-green-1": { how: 0, t: "One number is 10 times smaller, so the answer is too.", look: [/What is/] },
    "1-green-2": { how: 0, t: "Do the same to the answer: × 10.", look: [/Use/] }, "1-green-3": { how: 2, t: "The number you divide is 10 times bigger, so the answer is too.", look: [/What is/] },
    "1-green-4": { how: 0, t: "0.something is 10 times smaller.", look: [/What is/] },
    "1-yellow-0": { how: 1, t: "One number ÷ 10, the other × 10: what happens to the answer?", look: [/What is/] }, "1-yellow-1": { how: 1, t: "Both numbers ÷ 10: the answer ÷ 100.", look: [/What is/] },
    "1-yellow-2": { how: 2, t: "The number you divide is 10 times smaller, so the answer is too.", look: [/What is/] }, "1-yellow-3": { how: 1, t: "÷ 10 and × 100: combine them.", look: [/What is/] },
    "1-yellow-4": { how: 2, t: "The number you divide is 100 times bigger.", look: [/What is/] },
    "1-red-0": { how: 1, t: "Compare the answer with the fact: how has it changed? The first number changed too.", look: [/missing/] }, "1-red-1": { how: 1, t: "Count the changes: two numbers were ÷ 10.", look: [/says/] },
    "1-red-2": { how: 0, t: "× 10 or × 100: move the digits.", look: [/cost/] }, "1-red-3": { how: 1, t: "Both numbers ÷ 10, so the answer ÷ 100.", look: [/What is/] },
    "1-red-4": { how: 2, t: "Dividing by a smaller number gives a bigger answer.", look: [/What is/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "× and ÷ by 10 and 100", intro: "A new question every time. Pick your level.", visLabel: "Show a diagram",
  note: "Easy: × or ÷ by 10 or 100. Medium: answers that need placeholder zeros. Hard: related calculations where both numbers change.",
  make(level) {
    const R = SEEDY4(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)], nz = (a, b) => { let v; do v = int(a, b); while (v % 10 === 0); return v; };
    const one = (m, e, by) => { const ans = VALY4(m, e + by), S = NUMY4(m, e); return { q: `Work out ${S} ${by > 0 ? "×" : "÷"} ${10 ** Math.abs(by)}.`, ans, work: `Every digit moves ${Math.abs(by)} column${Math.abs(by) > 1 ? "s" : ""} ${by > 0 ? "left" : "right"}: ${NUMY4(m, e + by)}.`, spec: SHIFT(S.replace(/,/g, ""), by) }; };
    if (level === "easy") return one(nz(11, 999), pick([0, -1]), pick([1, 2, -1, -2]));
    if (level === "medium") return pick([() => one(int(1, 9), pick([-1, -2]), 2), () => one(int(1, 9), 0, -2), () => one(int(1, 9), -1, -1), () => one(nz(11, 99), -2, 1)])();
    const a = nz(12, 49), b = int(3, 9), c = a * b, [ka, kb] = pick([[-1, -1], [-1, 1], [-1, 2], [1, 1], [2, -1]]), net = ka + kb, A = NUMY4(a, ka), B = NUMY4(b, kb), T = (k) => `${k > 0 ? "×" : "÷"} ${10 ** Math.abs(k)}`;
    return { q: `${a} × ${b} = ${c}. What is ${A} × ${B}?`, ans: VALY4(c, net), work: `${A} is ${a} ${T(ka)} and ${B} is ${b} ${T(kb)}, so the answer is ${net ? `${c} ${T(net)}` : `${c}: the changes cancel`} = ${NUMY4(c, net)}.`, spec: REL([String(a), "×", String(b), "=", String(c)], [A, "×", B, "=", "?"], [[0, T(ka)], [2, T(kb)]].concat(net ? [[4, T(net)]] : [])) };
  },
});

const GRAPHQ = { "0-green": 1, "1-green": 2 };
const PRACTICE_VIS = { title: "practice diagrams", sub: "Bronze 3 uses Chart 1 and Silver 4 uses Diagram 2.", items: [{ label: "Chart 1", spec: L.tiered.bronze[2][3].graph }, { label: "Diagram 2", spec: L.tiered.silver[3][3].graph }] };

// ---------- Build it up (Part 1): which way → how far → the answer ----------
const BUILDUP = (() => {
  const mix = (hard) => { const R = SEEDY4(Math.floor(Math.random() * 1e9)), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (a) => a[Math.floor(R() * a.length)]; let m; do m = hard ? int(1, 9) : int(11, 99); while (m % 10 === 0);
    const by = pick([1, 2, -1, -2]), e = hard ? (by > 0 ? pick([-1, -2]) : pick([0, -1])) : pick([0, -1]); return { m, e, by, S: NUMY4(m, e) }; };
  const s1 = (M) => ({ kind: "pick", label: "Which way do the digits move?", options: [{ t: "left", v: "L" }, { t: "right", v: "R" }], ans: M.by > 0 ? "L" : "R", why: () => (M.by > 0 ? "× makes it bigger: the digits move left" : "÷ makes it smaller: the digits move right"), hint: "bigger or smaller?" });
  const s2 = (M) => ({ kind: "pick", label: "How many columns?", options: [{ t: "1", v: "1" }, { t: "2", v: "2" }], ans: String(Math.abs(M.by)), why: () => `${10 ** Math.abs(M.by)} moves them ${Math.abs(M.by)} column${Math.abs(M.by) > 1 ? "s" : ""}`, hint: "10: one column; 100: two" });
  const s3 = (M) => ({ kind: "num", ans: VALY4(M.m, M.e + M.by), label: "Answer", why: () => `${M.S} ${M.by > 0 ? "×" : "÷"} ${10 ** Math.abs(M.by)} = ${NUMY4(M.m, M.e + M.by)}`, hint: "move every digit, then fill gaps up to the point with 0" });
  const card = (title, sub, steps, hard) => ({ title, sub, make() { const M = mix(hard); return { q: `Work out ${M.S} ${M.by > 0 ? "×" : "÷"} ${10 ** Math.abs(M.by)}.`, spec: { pvc: { num: M.S.replace(/,/g, "") } }, steps: steps(M) }; } });
  return { 0: { title: "multiply or divide by 10 or 100", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.",
    cards: [card("Which way", "New: left or right?", (M) => [s1(M)]), card("How far", "New: how many columns.", (M) => [s1(M), s2(M)]), card("The answer", "New: move the digits.", (M) => [s1(M), s2(M), s3(M)]), card("Placeholder zeros", "Now with gaps to fill.", (M) => [s1(M), s2(M), s3(M)], true)] } };
})();

const DRAWQ = false; // no Draw graphs tab in this unit
