// U9-L1 Types of data: lesson-specific interactive code
const TY3 = ["Qualitative", "Discrete", "Continuous"], PROB = ["Leading", "Ambiguous", "Restrictive"];
// [data, type 0 qualitative / 1 discrete / 2 continuous]
const DATA = [["Favourite colour", 0], ["Eye colour", 0], ["Type of pet", 0], ["Favourite subject", 0], ["Month of birth", 0], ["Car make", 0], ["Favourite food", 0], ["Hair colour", 0],
  ["Number of pets", 1], ["Goals scored", 1], ["Number of siblings", 1], ["Shoe size", 1], ["Cars in a car park", 1], ["Pages in a book", 1], ["Money in a purse", 1], ["Number of texts sent", 1],
  ["Height", 2], ["Mass of an apple", 2], ["Time to run 100 metres", 2], ["Temperature", 2], ["Length of a leaf", 2], ["Time on homework", 2], ["Arm span", 2], ["Volume of a drink", 2]];

// ---------- explorer: the data sorter ----------
function mountExplorer(host) {
  let set = [], picks = {};
  host.innerHTML = `<div class="u6x"><div class="u6x-top"><button type="button" data-new>🎲 New cards</button><button type="button" data-chk class="primary">Check my sorting</button><span data-score style="font:800 20px var(--body)"></span></div>
    <div data-cards style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px"></div><div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function deal() { const pool = DATA.slice().sort(() => Math.random() - 0.5); set = pool.slice(0, 8); picks = {}; draw(); q("[data-score]").textContent = ""; q("[data-why]").textContent = "Pick a type for each card, then press Check."; }
  function draw(chk) {
    q("[data-cards]").innerHTML = set.map(([d, t], i) => `<div style="display:flex;align-items:center;gap:8px;background:#fff;border:2px solid ${chk ? (picks[i] === t ? "var(--teal)" : "var(--coral)") : "var(--line,#E1E6F0)"};border-radius:12px;padding:8px 10px"><b style="flex:1;font-size:19px">${esc(d)}</b>${TY3.map((n, k) => `<button type="button" data-p="${i}:${k}" class="${picks[i] === k ? "primary" : ""}" style="padding:4px 8px;font-size:15px">${n}</button>`).join("")}</div>`).join("");
    host.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { const [i, k] = b.dataset.p.split(":").map(Number); picks[i] = k; draw(); }));
  }
  q("[data-new]").onclick = deal;
  q("[data-chk]").onclick = () => { const right = set.filter(([, t], i) => picks[i] === t).length; draw(true); q("[data-score]").textContent = `${right} / ${set.length} correct`;
    const wrong = set.find(([, t], i) => picks[i] !== t); q("[data-why]").innerHTML = wrong ? `Look again at <b>${esc(wrong[0])}</b>: is it words, counted or measured?` : "All correct! Words: qualitative. Counted: discrete. Measured: continuous."; };
  deal();
}

// ---------- key words: animated visualisations ----------
const pickBy = (t, k) => DATA.filter((d) => d[1] === k)[Math.floor(t / 1.3) % 8][0];
const KWVIZ = {
  qualitative: (t) => ({ spec: TBL(["Data", "Some answers"], [[pickBy(t, 0), "words"]]), cap: "Words: <b>qualitative</b>" }),
  quantitative: (t) => ({ spec: TBL(["Data", "Some answers"], [[pickBy(t, 1 + (Math.floor(t / 1.3) % 2)), "numbers"]]), cap: "Numbers: <b>quantitative</b>" }),
  discrete: (t) => ({ spec: TBL(["Data", "How?"], [[pickBy(t, 1), "counted"]]), cap: "Counted: <b>discrete</b>" }),
  continuous: (t) => ({ spec: TBL(["Data", "How?"], [[pickBy(t, 2), "measured"]]), cap: "Measured: <b>continuous</b>" }),
  "leading question": (t) => { const L = ["Don't you agree pizza is the best?", "Isn't homework pointless?", "Wouldn't a longer break be better?"][Math.floor(t / 1.6) % 3]; return { spec: TBL(["Leading question"], [[L]]), cap: "It pushes you to say <b>yes</b>" }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  types: (t) => { const k = Math.floor(t / 1.4) % 3; return { spec: TBL(["Data", "Type"], [[pickBy(t, k), TY3[k]]]), step: ["words", "counted", "measured"][k], cap: ["Words: <b>qualitative</b>", "Counted: <b>discrete</b>", "Measured: <b>continuous</b>"][k] }; },
  questions: (t) => { const k = Math.floor(t / 1.6) % 3; return { spec: TBL(["Problem", "Example"], [[PROB[k], ["Don't you agree sport is fun?", "Do you exercise a lot?", "Boxes 1–2, 3–4: where is 0?"][k]]], { widths: [4, 10] }), step: PROB[k].toLowerCase(), cap: ["<b>Leading</b>: pushes to one answer", "<b>Ambiguous</b>: unclear words", "<b>Restrictive</b>: answers missing"][k] }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const QS = [["What is your favourite fruit?", 0], ["Which country were you born in?", 0], ["What colour is your bag?", 0], ["How many brothers do you have?", 1], ["How many books did you read last month?", 1], ["How many people live in your home?", 1], ["How long is your journey to school?", 2], ["How tall are you?", 2], ["How heavy is your school bag?", 2], ["How long did you sleep last night?", 2]];
  const LEAD = ["Don't you think football is the best sport?", "Don't you agree that school starts too early?", "Isn't chocolate the tastiest snack?", "Wouldn't a longer lunch be better?"], AMB = ["Do you read a lot?", "Do you go out often?", "Is your journey long?", "Do you eat healthily?"];
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const of = (k) => pick(DATA.filter((d) => d[1] === k));
    const G = {
      "0-green-0": () => { const [d, t] = pick(DATA); return { q: `Is '${d.toLowerCase()}' qualitative or quantitative?`, a: t ? "Quantitative" : "Qualitative", parts: [{ t: "choice", opts: ["Qualitative", "Quantitative"], v: t ? 1 : 0, label: "Type" }] }; },
      "0-green-1": () => { const [d, t] = of(pick([1, 2])); return { q: `Is '${d.toLowerCase()}' discrete or continuous?`, a: TY3[t], parts: [{ t: "choice", opts: ["Discrete", "Continuous"], v: t - 1, label: "Type" }] }; },
      "0-green-2": () => { let items, n; do { items = DATA.slice().sort(() => r() - 0.5).slice(0, 5); n = items.filter((d) => d[1] === 2).length; } while (n < 1 || n > 3); return { q: "Look at the table. How many of the five types of data are continuous?", a: `${n}`, parts: [{ t: "num", v: n, label: "Continuous" }], graph: TBL(["Data", "Type"], items.map(([d]) => [d, "?"])) }; },
      "0-yellow-0": () => { const [d, t] = of(2); return { q: `Is '${d.toLowerCase()}' qualitative, discrete or continuous?`, a: TY3[t], parts: [{ t: "choice", opts: TY3, v: t, label: "Type" }] }; },
      "0-yellow-1": () => { const [d, t] = pick([["Shoe size", 1], ["Money in a purse", 1], ["Hat size", 1], ["Number of texts sent", 1], ["Month of birth", 0]]); return { q: `Is '${d.toLowerCase()}' qualitative, discrete or continuous?`, a: TY3[t], parts: [{ t: "choice", opts: TY3, v: t, label: "Type" }] }; },
      "0-yellow-2": () => { const [who, items] = pick([["A vet records each pet's", [["type", 0], ["number of legs", 1], ["mass", 2]]], ["A coach records each player's", [["name", 0], ["goals scored", 1], ["sprint time", 2]]], ["A shop records each customer's", [["postcode area", 0], ["number of items", 1], ["time in the shop", 2]]]]); const sh = items.slice().sort(() => r() - 0.5); return { q: `${who} ${sh[0][0]}, ${sh[1][0]} and ${sh[2][0]}. How many of these are quantitative? Which one is continuous?`, a: `2; ${items[2][0]}`, parts: [{ t: "num", v: 2, label: "Quantitative" }, { t: "choice", opts: sh.map((x) => x[0]), v: sh.findIndex((x) => x[1] === 2), label: "Continuous" }] }; },
      "0-red-0": () => { const a = int(1, 4), b = a + 1; return { q: `Is 'money in your pocket' discrete or continuous? How many different amounts are there from £${a} to £${b}, counting both?`, a: "Discrete; 101", parts: [{ t: "choice", opts: ["Discrete", "Continuous"], v: 0, label: "Type" }, { t: "num", v: 101, label: "Amounts" }] }; },
      "0-red-1": () => { const [d, u] = pick([["Temperature", "the nearest degree: 18 °C, 19 °C"], ["Height", "the nearest cm: 152 cm, 153 cm"], ["Time", "the nearest second: 14 s, 15 s"], ["Mass", "the nearest kg: 41 kg, 42 kg"]]); return { q: `${d} is recorded to ${u}. Is ${d.toLowerCase()} discrete or continuous?`, a: "Continuous", parts: [{ t: "choice", opts: ["Discrete", "Continuous"], v: 1, label: "Type" }] }; },
      "0-red-2": () => { const [a, b, c] = pick([["favourite sport", "number of goals scored", "team name"], ["eye colour", "number of siblings", "favourite subject"], ["type of pet", "number of pets", "pet's name"]]); const o = [a, b, c].sort(() => r() - 0.5); return { q: `A class records ${o[0]}, ${o[1]} and ${o[2]}. Which one could you find the mean of?`, a: b, parts: [{ t: "choice", opts: o, v: o.indexOf(b), label: "Mean of" }] }; },
      "1-green-0": () => { const [q, t] = pick(QS.filter((x) => x[1] === 0)); return { q: `What type of data does '${q}' give: qualitative, discrete or continuous?`, a: TY3[t], parts: [{ t: "choice", opts: TY3, v: t, label: "Type" }] }; },
      "1-green-1": () => { const q = pick(LEAD); return { q: `Is '${q}' leading, ambiguous or restrictive?`, a: "Leading", parts: [{ t: "choice", opts: PROB, v: 0, label: "Problem" }] }; },
      "1-green-2": () => { const w = pick([2, 3, 5]), b = [0, w, 2 * w, 3 * w]; return { q: "Look at the answer boxes. Which number is the smallest value in two boxes?", a: `${w}`, parts: [{ t: "num", v: w, label: "Value" }], graph: TBL(["Answer boxes"], [[`${b[0]}–${b[1]}`], [`${b[1]}–${b[2]}`], [`${b[2]}–${b[3]}`]]) }; },
      "1-yellow-0": () => { const [q, t] = pick(QS.filter((x) => x[1] > 0)); return { q: `What type of data does '${q}' give: qualitative, discrete or continuous?`, a: TY3[t], parts: [{ t: "choice", opts: TY3, v: t, label: "Type" }] }; },
      "1-yellow-1": () => { const q = pick(AMB); return { q: `Is '${q}' leading, ambiguous or restrictive?`, a: "Ambiguous", parts: [{ t: "choice", opts: PROB, v: 1, label: "Problem" }] }; },
      "1-yellow-2": () => { const s = int(1, 2), w = 3; return { q: `The answer boxes for 'How many pets do you have?' are ${s}–${s + w - 1}, ${s + w}–${s + 2 * w - 1} and ${s + 2 * w}–${s + 3 * w - 1}. What is the smallest number of pets with no box?`, a: "0", parts: [{ t: "num", v: 0, label: "Pets" }] }; },
      "1-red-0": () => { const s = int(5, 7); return { q: `The answer boxes for 'How many hours do you sleep?' are ${s}–${s + 1}, ${s + 1}–${s + 2} and ${s + 2}–${s + 3}. How many boxes does ${s + 1} hours fit in? Are the boxes restrictive too?`, a: "2; Yes", parts: [{ t: "num", v: 2, label: "Boxes" }, { t: "choice", opts: ["Yes", "No"], v: 0, label: "Restrictive" }] }; },
      "1-red-1": () => { const [a, b] = pick([["red", "blue"], ["cats", "dogs"], ["pizza", "pasta"], ["maths", "English"]]), n = 30, k = int(16, 22); return { q: `Sam asks 'Which is your favourite: ${a} or ${b}?' Is the question leading, ambiguous or restrictive? ${k} out of ${n} choose ${a}. Does this show ${a} is the most popular of all?`, a: "Restrictive; No", parts: [{ t: "choice", opts: PROB, v: 2, label: "Problem" }, { t: "choice", opts: ["Yes", "No"], v: 1, label: "Most popular?" }] }; },
      "1-red-2": () => { const want = pick([0, 1, 2]), qs = [pick(QS.filter((x) => x[1] === 0)), pick(QS.filter((x) => x[1] === 1)), pick(QS.filter((x) => x[1] === 2)), ["What is your shoe size?", 1]].sort(() => r() - 0.5); const i = qs.findIndex((x) => x[1] === want); return { q: `Which question gives ${TY3[want].toLowerCase()} data?`, a: qs[i][0], parts: [{ t: "choice", opts: qs.map((x) => x[0]), v: i, label: "Question" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Imagine the answers: words or numbers?", look: [/Is '/] },
    "0-green-1": { how: 1, t: "Counted or measured?", look: [/Is '/] },
    "0-green-2": { how: 1, t: "Which ones are measured?", look: [/table/] },
    "0-yellow-0": { how: 1, t: "Words, counted or measured?", look: [/Is '/] },
    "0-yellow-1": { how: 2, t: "Can it take any value, or only certain values?", look: [/Is '/] },
    "0-yellow-2": { how: 1, t: "Numbers are quantitative. Measured is continuous.", look: [/records/] },
    "0-red-0": { how: 2, t: "Count the pence from one pound to the next.", look: [/money/] },
    "0-red-1": { how: 1, t: "Rounding doesn't change how it is found: measured.", look: [/recorded/] },
    "0-red-2": { how: 0, t: "You can only find a mean of numbers.", look: [/mean/] },
    "1-green-0": { how: 0, t: "Imagine the answers.", look: [/What type/] },
    "1-green-1": { how: 1, t: "Does it push you towards an answer?", look: [/Is '/] },
    "1-green-2": { how: 2, t: "Check the number where two boxes meet.", look: [/boxes/] },
    "1-yellow-0": { how: 0, t: "Counted or measured?", look: [/What type/] },
    "1-yellow-1": { how: 1, t: "Is any word unclear?", look: [/Is '/] },
    "1-yellow-2": { how: 2, t: "What is the smallest possible answer?", look: [/boxes/] },
    "1-red-0": { how: 2, t: "Check both ends of each box.", look: [/boxes/] },
    "1-red-1": { how: 1, t: "What if your favourite is green?", look: [/Sam asks/] },
    "1-red-2": { how: 0, t: "Imagine each answer.", look: [/Which question/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Data type generator", intro: "A new question every time. Pick your level. Type 1, 2 or 3.",
  note: "Type 1 for qualitative, 2 for discrete, 3 for continuous.",
  make(level) {
    const P = U9.pick, pool = level === "easy" ? DATA.filter((d) => ["Favourite colour", "Number of pets", "Height", "Eye colour", "Goals scored", "Temperature"].includes(d[0])) : level === "medium" ? DATA : DATA.filter((d) => ["Shoe size", "Money in a purse", "Temperature", "Time on homework", "Month of birth", "Number of texts sent"].includes(d[0]));
    const [d, t] = P(pool); return { q: `What type of data is '${d.toLowerCase()}'? Type 1 for qualitative, 2 for discrete, 3 for continuous.`, ans: t + 1, work: `${d}: ${["words, so qualitative", "counted (only certain values), so discrete", "measured, so continuous"][t]}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice table", sub: "Table 1 is for every Bronze question, Silver 1, 2 and 4, and Gold 2, 3 and 4.", items: [{ label: "Table 1: survey questions", spec: TBL(["", "Survey question"], [["A", "What is your favourite pet?"], ["B", "How many pets do you have?"], ["C", "How heavy is your pet?"], ["D", "Don't you agree cats are the best pets?"], ["E", "How old is your pet? 0–2, 2–4, 4–6 years"]], { widths: [1, 12] }) }] };

// ---------- Build it up: classify a piece of data ----------
const BUILDUP = (() => {
  const P = U9.pick;
  const mix = () => { const [d, t] = P(DATA); return { d, t }; };
  const pic = (M) => TBL(["Data", "Words or numbers?", "Counted or measured?", "Type"], [[M.d, "?", "?", "?"]]);
  const q = (M) => `What type of data is '${M.d.toLowerCase()}'?`;
  const s1 = (M) => ({ kind: "pick", ans: M.t ? "num" : "words", options: [{ v: "words", t: "Words" }, { v: "num", t: "Numbers" }], label: "Are the answers words or numbers?", why: () => (M.t ? "Numbers: quantitative." : "Words: qualitative."), hint: "imagine some answers" });
  const s2 = (M) => ({ kind: "pick", ans: M.t === 0 ? "na" : M.t === 1 ? "count" : "measure", options: [{ v: "count", t: "Counted" }, { v: "measure", t: "Measured" }, { v: "na", t: "Neither: words" }], label: "Counted or measured?", why: () => ["Words aren't counted or measured.", "Counted, or only certain values.", "Measured."][M.t], hint: "how do you get the value?" });
  const s3 = (M) => ({ kind: "pick", ans: String(M.t), options: TY3.map((n, k) => ({ v: String(k), t: n })), label: "So the type is…", why: () => TY3[M.t], hint: "words, counted, measured" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Words or numbers?", "New: imagine the answers.", (M) => [s1(M)]),
    card("Counted or measured?", "New: how is it found?", (M) => [s1(M), s2(M)]),
    card("The type", "New: name it.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Decide in one go.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [s3(M)] }; } },
  ];
  return { 0: { title: "classifying data", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
