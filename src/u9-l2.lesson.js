// U9-L2 Data collection: lesson-specific interactive code
const SUM = (a) => a.reduce((x, y) => x + y, 0);
const groupsOf = (w, start, n) => Array.from({ length: n }, (_, i) => [start + i * w, start + i * w + w - 1]);
const gName = ([a, b]) => `${a}–${b}`;

// ---------- explorer: the tally builder ----------
function mountExplorer(host) {
  const v = { w: 10, data: [] };
  const fresh = () => { v.data = Array.from({ length: 30 }, () => Math.max(0, Math.min(49, Math.round(24 + (Math.random() + Math.random() + Math.random() - 1.5) * 22)))); };
  host.innerHTML = `<div class="u6x"><div class="u6x-top">${[1, 5, 10, 25].map((w) => `<button type="button" data-w="${w}" style="font-weight:800">Width ${w}</button>`).join("")}<button type="button" data-new>🎲 New data</button></div>
    <div class="u6x-why" data-raw style="font-size:16px"></div>
    <div class="u7x-side"><div class="u6x-pic" style="grid-template-columns:1fr;max-height:46vh;overflow:auto"><div data-g style="width:min(100%,520px);margin:auto"></div></div>
    <div class="u6x-read"><div class="u6pp"><b>Groups</b><span data-n></span></div><div class="u6pw"><b>Total</b><span data-t></span></div><div class="u6pp"><b>Biggest group</b><span data-b></span></div><div class="u6pw"><b>Readable?</b><span data-r></span></div></div></div>
    <div class="u6x-why" data-why></div></div>`;
  const q = (s) => host.querySelector(s);
  function draw() {
    host.querySelectorAll("[data-w]").forEach((b) => b.classList.toggle("primary", +b.dataset.w === v.w));
    const G = groupsOf(v.w, 0, Math.ceil(50 / v.w)), F = G.map(([a, b]) => v.data.filter((x) => x >= a && x <= b).length);
    const rows = G.map((g, i) => [v.w === 1 ? String(g[0]) : gName(g), F[i], F[i]]).filter((r, i) => v.w > 1 || F[i] > 0);
    q("[data-raw]").innerHTML = `<b>Scores:</b> ${v.data.join(", ")}`;
    q("[data-g]").innerHTML = graph(TAL([v.w === 1 ? "Score" : "Score group", "Tally", "Frequency"], rows), 520);
    const mx = Math.max(...F), bi = F.indexOf(mx);
    q("[data-n]").textContent = v.w === 1 ? `${rows.length} values` : G.length; q("[data-t]").textContent = SUM(F); q("[data-b]").textContent = v.w === 1 ? `${G[bi][0]}: ${mx}` : `${gName(G[bi])}: ${mx}`;
    q("[data-r]").textContent = v.w === 1 ? "too many rows" : v.w === 25 ? "too few groups" : "about right";
    q("[data-why]").innerHTML = v.w === 1 ? "Width 1 gives a row for every score: too long to see a pattern." : v.w === 25 ? "Only 2 groups: the pattern disappears." : `Width ${v.w}: equal groups, no gaps, no overlaps. The total is still <b>${SUM(F)}</b>, but you can't see the exact scores any more.`;
  }
  host.querySelectorAll("[data-w]").forEach((b) => (b.onclick = () => { v.w = +b.dataset.w; draw(); }));
  q("[data-new]").onclick = () => { fresh(); draw(); };
  fresh(); draw();
}

// ---------- key words: animated visualisations ----------
const KWVIZ = {
  "tally chart": (t) => { const n = 1 + (Math.floor(t / 0.8) % 12); return { spec: TAL(["Colour", "Tally", "Frequency"], [["Red", n, n]]), cap: `${Math.floor(n / 5)} gate${Math.floor(n / 5) === 1 ? "" : "s"} and ${n % 5}: <b>${n}</b>` }; },
  frequency: (t) => { const k = Math.floor(t / 1.4) % 3; return { spec: BC(["Red", "Blue", "Green"], [7, 12, 4], { yt: "Frequency", top: true }), cap: `${["Red", "Blue", "Green"][k]}: frequency <b>${[7, 12, 4][k]}</b>` }; },
  "grouped data": (t) => { const k = Math.floor(t / 2) % 2; return { spec: TAL(["Score", "Tally", "Frequency"], k ? [["0–9", 3, 3], ["10–19", 8, 8], ["20–29", 6, 6]] : [["12, 18, 15 …", "–", "–"]]), cap: k ? "Sorted into <b>groups</b>" : "Lots of different values" }; },
  "class interval": (t) => { const k = Math.floor(t / 1.2) % 3; return { spec: TBL(["Class interval"], [["0–9"], ["10–19"], ["20–29"]], { hl: [k] }), cap: `<b>${["0–9", "10–19", "20–29"][k]}</b>: no gaps, no overlaps` }; },
};

// ---------- objective title animations ----------
const SECVIZ = {
  tally: (t) => { const n = 1 + (Math.floor(t / 0.6) % 14); return { spec: TAL(["Colour", "Tally", "Frequency"], [["Blue", n, n]]), step: `${n}`, cap: `Every fifth mark makes a gate: <b>${n}</b>` }; },
  grouped: (t) => { const vals = [12, 25, 7, 18, 31, 22, 15, 9], k = 1 + (Math.floor(t / 0.8) % vals.length), seen = vals.slice(0, k), G = groupsOf(10, 0, 4), F = G.map(([a, b]) => seen.filter((x) => x >= a && x <= b).length); return { spec: TAL(["Score", "Tally", "Frequency"], G.map((g, i) => [gName(g), F[i], F[i]])), step: `${vals[k - 1]}`, cap: `${vals[k - 1]} goes in <b>${gName(G[Math.floor(vals[k - 1] / 10)])}</b>` }; },
};

// ---------- similar questions for the Part 1 and 2 activities ----------
const SIM = (() => {
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const SETS = [["Colour", ["Red", "Blue", "Green", "Yellow"]], ["Pet", ["Cat", "Dog", "Fish", "Rabbit"]], ["Sport", ["Football", "Tennis", "Swimming", "Netball"]], ["Fruit", ["Apple", "Banana", "Orange", "Grape"]]];
  function make(slot, seed) {
    const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[Math.floor(r() * a.length)];
    const G = {
      "0-green-0": () => { const g = int(1, 4), s = int(1, 4); return { q: `A tally has ${g} gate${g > 1 ? "s" : ""} and ${s} single mark${s > 1 ? "s" : ""}. What is the frequency?`, a: `${5 * g + s}`, parts: [{ t: "num", v: 5 * g + s, label: "Frequency" }] }; },
      "0-green-1": () => { const [, cats] = pick(SETS), c = pick(cats), n = int(6, 24); return { q: `${c} has a frequency of ${n}. How many gates and how many single marks are in its tally?`, a: `${Math.floor(n / 5)}; ${n % 5}`, parts: [{ t: "num", v: Math.floor(n / 5), label: "Gates" }, { t: "num", v: n % 5, label: "Single marks" }] }; },
      "0-green-2": () => { const [h, cats] = pick(SETS), F = cats.slice(0, 3).map(() => int(3, 15)); return { q: "Look at the tally chart. How many people were asked altogether?", a: `${SUM(F)}`, parts: [{ t: "num", v: SUM(F), label: "Total" }], graph: TAL([h, "Tally", "Frequency"], cats.slice(0, 3).map((c, i) => [c, F[i], F[i]])) }; },
      "0-yellow-0": () => { const [, cats] = pick(SETS); let F; do { F = cats.map(() => int(2, 16)); } while (new Set(F).size < 4); const mi = F.indexOf(Math.max(...F)); return { q: `A tally chart shows ${cats.map((c, i) => `${c.toLowerCase()} ${F[i]}`).join(", ")}. How many people were asked? Which is most common?`, a: `${SUM(F)}; ${cats[mi].toLowerCase()}`, parts: [{ t: "num", v: SUM(F), label: "Total" }, { t: "choice", opts: cats, v: mi, label: "Most common" }] }; },
      "0-yellow-1": () => { const T = pick([30, 40, 50, 60]); let F; do { F = [int(4, 18), int(4, 18), int(4, 18)]; } while (SUM(F) >= T - 1); return { q: `${T} people were asked. Three of the frequencies are ${F.join(", ")}. What is the fourth frequency?`, a: `${T - SUM(F)}`, parts: [{ t: "num", v: T - SUM(F), label: "Fourth" }] }; },
      "0-yellow-2": () => { const a = int(5, 12), d = int(2, 7), m = pick([2, 3]); return { q: `Red has a frequency of ${a}. Blue has ${d} more than red. Green has ${m === 2 ? "twice" : "three times"} as many as red. What is the total for red, blue and green?`, a: `${a + a + d + m * a}`, parts: [{ t: "num", v: a + a + d + m * a, label: "Total" }] }; },
      "0-red-0": () => { const T = pick([25, 50, 20]), k = 100 / T; let F; do { F = [int(2, T / 2), int(1, T / 3), int(1, T / 3)]; } while (SUM(F) >= T); const x = T - SUM(F); return { q: `${T} people were asked. Football ${F[0]}, rugby ${F[1]}, swimming ${F[2]}, and the rest chose tennis. What percentage chose tennis?`, a: `${x * k}%`, parts: [{ t: "num", v: x * k, label: "Tennis (%)" }] }; },
      "0-red-1": () => { const g = int(3, 6), s = int(1, 4), [who] = [pick(["Ella", "Sam", "Ali", "Zoe"])]; return { q: `${who}'s tally for blue has ${g} gates and ${s} single mark${s > 1 ? "s" : ""}. ${who} writes the frequency as ${g}${s}. What should ${who} write?`, a: `${5 * g + s}`, parts: [{ t: "num", v: 5 * g + s, label: "Frequency" }] }; },
      "0-red-2": () => { const T = pick([28, 30, 32]), b = int(3, 8), c = int(2, 6), rest = T - b - c, m = pick([2, 3]); if (rest % (m + 1)) return G["0-red-2"](); const car = rest / (m + 1); return { q: `In a class of ${T}, ${b} come by bus and ${c} cycle. ${m === 2 ? "Twice" : "Three times"} as many walk as come by car. How many walk?`, a: `${m * car}`, parts: [{ t: "num", v: m * car, label: "Walk" }] }; },
      "1-green-0": () => { const w = pick([5, 10]), G3 = groupsOf(w, 0, 3), x = int(w, 3 * w - 1); return { q: `Which group does ${x} go in: ${G3.map(gName).join(", ")}?`, a: gName(G3[Math.floor(x / w)]), parts: [{ t: "choice", opts: G3.map(gName), v: Math.floor(x / w), label: "Group" }] }; },
      "1-green-1": () => { const w = pick([5, 10]), top = w * int(4, 8) - 1; return { q: `The groups are 0–${w - 1}, ${w}–${2 * w - 1}, ${2 * w}–${3 * w - 1} and so on. How many groups do you need to go up to ${top}?`, a: `${(top + 1) / w}`, parts: [{ t: "num", v: (top + 1) / w, label: "Groups" }] }; },
      "1-green-2": () => { const G4 = groupsOf(10, 0, 4), F = G4.map(() => int(2, 12)), cut = pick([10, 20, 30]), more = r() < 0.5, k = cut / 10, ans = more ? SUM(F.slice(k)) : SUM(F.slice(0, k)); return { q: `Look at the grouped tally chart. How many people took ${more ? `${cut} minutes or more` : `less than ${cut} minutes`}?`, a: `${ans}`, parts: [{ t: "num", v: ans, label: "People" }], graph: TAL(["Time (minutes)", "Tally", "Frequency"], G4.map((g, i) => [gName(g), F[i], F[i]])) }; },
      "1-yellow-0": () => { const lo = pick([0, 10, 20]); let vals; do { vals = Array.from({ length: 8 }, () => int(0, 39)); } while (!vals.some((x) => x >= lo && x <= lo + 9)); const n = vals.filter((x) => x >= lo && x <= lo + 9).length; return { q: `Scores: ${vals.join(", ")}. How many go in the group ${lo}–${lo + 9}?`, a: `${n}`, parts: [{ t: "num", v: n, label: "Frequency" }] }; },
      "1-yellow-1": () => { const G4 = groupsOf(10, 0, 4), F = G4.map(() => int(2, 12)), cut = pick([20, 30]), k = cut / 10; return { q: `Times: ${G4.map((g, i) => `${gName(g)} minutes ${F[i]}`).join(", ")}. How many took less than ${cut} minutes?`, a: `${SUM(F.slice(0, k))}`, parts: [{ t: "num", v: SUM(F.slice(0, k)), label: "People" }] }; },
      "1-yellow-2": () => { const w = pick([5, 10]), lo = int(1, w - 1), n = int(4, 7), hi = n * w - int(1, w - 1); return { q: `Data goes from ${lo} to ${hi}. Groups of width ${w} start at 0. How many groups do you need?`, a: `${Math.floor(hi / w) + 1}`, parts: [{ t: "num", v: Math.floor(hi / w) + 1, label: "Groups" }] }; },
      "1-red-0": () => { let F; do { F = [int(2, 8), int(4, 12), int(2, 10), int(1, 6)]; } while ((SUM(F.slice(2)) * 100) % SUM(F)); return { q: `Times: 0–9 minutes ${F[0]}, 10–19 minutes ${F[1]}, 20–29 minutes ${F[2]}, 30–39 minutes ${F[3]}. What percentage took 20 minutes or more?`, a: `${(SUM(F.slice(2)) * 100) / SUM(F)}%`, parts: [{ t: "num", v: (SUM(F.slice(2)) * 100) / SUM(F), label: "Percentage" }] }; },
      "1-red-1": () => { const lo = pick([10, 20, 30]), f = int(5, 14), x = lo + int(1, 8); return { q: `In the group ${lo}–${lo + 9} the frequency is ${f}. Can you tell how many took exactly ${x} minutes? What is the most that could have?`, a: `No; ${f}`, parts: [{ t: "choice", opts: ["Yes", "No"], v: 1, label: "Can you tell?" }, { t: "num", v: f, label: "Most" }] }; },
      "1-red-2": () => { const w = 5, s = pick([130, 140, 150]), lo = s + int(1, 4), n = int(6, 9), hi = s + n * w - int(1, 4); return { q: `Heights go from ${lo} cm to ${hi} cm. Groups of width ${w} start at ${s}. How many groups do you need?`, a: `${Math.floor((hi - s) / w) + 1}`, parts: [{ t: "num", v: Math.floor((hi - s) / w) + 1, label: "Groups" }] }; },
    };
    return (G[slot] || G["0-green-0"])();
  }
  const HINT = {
    "0-green-0": { how: 0, t: "Each gate is 5.", look: [/gate/] },
    "0-green-1": { how: 0, t: "How many fives fit? The rest are single marks.", look: [/frequency of/] },
    "0-green-2": { how: 1, t: "Add all the frequencies.", look: [/tally chart/] },
    "0-yellow-0": { how: 1, t: "Add them all. The most common has the biggest frequency.", look: [/shows/] },
    "0-yellow-1": { how: 2, t: "Add the three you know, then subtract from the total.", look: [/were asked/] },
    "0-yellow-2": { how: 1, t: "Work out blue and green first.", look: [/Red has/] },
    "0-red-0": { how: 2, t: "Find tennis first, then out of the total as a percentage.", look: [/tennis/] },
    "0-red-1": { how: 0, t: "Gates are 5 each.", look: [/gates/] },
    "0-red-2": { how: 2, t: "Walk + car is what's left. Split it in the right ratio.", look: [/class of/] },
    "1-green-0": { how: 0, t: "Find the group whose ends are either side of it.", look: [/Which group/] },
    "1-green-1": { how: 2, t: "How many values fit in each group?", look: [/groups are/] },
    "1-green-2": { how: 1, t: "Add the frequencies of the groups that match.", look: [/grouped tally/] },
    "1-yellow-0": { how: 0, t: "Go through the list and tick each one in the group.", look: [/Scores/] },
    "1-yellow-1": { how: 1, t: "Which groups are below the cut-off?", look: [/Times/] },
    "1-yellow-2": { how: 2, t: "Which group does the largest value go in?", look: [/Data goes/] },
    "1-red-0": { how: 1, t: "Add the matching groups, then out of the total.", look: [/percentage/] },
    "1-red-1": { how: 1, t: "Grouped data hides the exact values.", look: [/exactly/] },
    "1-red-2": { how: 2, t: "List the groups from the start until the largest fits.", look: [/Heights/] },
  };
  return { make: (slot, ver) => make(slot, hash(slot) + ver * 7919), hint: (slot) => { const h = HINT[slot], cy = L.cycles[+slot.split("-")[0]], how = cy && cy.pairs[(h && h.how) || 0] && cy.pairs[(h && h.how) || 0].method; return h ? { hint: h.t, look: h.look, lookGraph: true, how } : { hint: "Look back at the How to steps from the lesson.", how }; } };
})();

// ---------- extension ----------
const EXT = u6Ext({
  title: "Tally chart generator", intro: "A new question every time. Pick your level. Each question asks for one number.",
  note: "Easy: read a tally. Medium: a missing frequency. Hard: grouped data.",
  make(level) {
    const R = U9.R, P = U9.pick;
    if (level === "easy") { const n = R(6, 23); return { q: `What is the frequency shown by this tally?`, ans: n, spec: TAL(["Colour", "Tally"], [["Blue", n]]), work: `${Math.floor(n / 5)} gates × 5 + ${n % 5} = ${n}.` }; }
    if (level === "medium") { const T = P([30, 40, 50]), F = [R(4, 12), R(4, 12), R(4, 12)]; return { q: `${T} people were asked. The frequencies are ${F.join(", ")} and one more. What is the missing frequency?`, ans: T - SUM(F), work: `${T} − ${SUM(F)} = ${T - SUM(F)}.` }; }
    const F = [R(2, 9), R(3, 12), R(2, 10), R(1, 6)], cut = P([10, 20, 30]); return { q: `Grouped data: 0–9: ${F[0]}, 10–19: ${F[1]}, 20–29: ${F[2]}, 30–39: ${F[3]}. How many values are ${cut} or more?`, ans: SUM(F.slice(cut / 10)), work: `Add the groups from ${cut} up: ${F.slice(cut / 10).join(" + ")} = ${SUM(F.slice(cut / 10))}.` };
  },
});

const GRAPHQ = { "0-green": 2, "1-green": 2 };
const PRACTICE_VIS = { title: "practice chart", sub: "Table 1 is for Bronze 1–4, Silver 1, 2 and 5, and Gold 1 and 4.", items: [{ label: "Table 1: minutes of exercise yesterday", spec: TAL(["Exercise (minutes)", "Tally", "Frequency"], [["0–14", 6, "?"], ["15–29", 9, "?"], ["30–44", 12, "?"], ["45–59", 3, "?"]]) }] };

// ---------- Build it up: a missing frequency ----------
const BUILDUP = (() => {
  const R = U9.R, P = U9.pick;
  const mix = () => { const T = P([30, 40, 50]), a = R(4, 14), b = R(4, 14); return { T, a, b, c: T - a - b, k: R(0, 2) }; };
  const pic = (M) => TAL(["Pet", "Tally", "Frequency"], [["Cat", M.a, "?"], ["Dog", M.b, "?"], ["Fish", "?", "?"]]);
  const q = (M) => `${M.T} people were asked about their pets. Find the frequency for fish.`;
  const s1 = (M) => ({ kind: "num", ans: M.a, label: "Frequency for cat", why: () => `${Math.floor(M.a / 5)} gates and ${M.a % 5}.`, hint: "count in fives" });
  const s2 = (M) => ({ kind: "num", ans: M.b, label: "Frequency for dog", why: () => `${Math.floor(M.b / 5)} gates and ${M.b % 5}.`, hint: "count in fives" });
  const s3 = (M) => ({ kind: "num", ans: M.c, label: "Frequency for fish", why: () => `${M.T} − ${M.a} − ${M.b} = ${M.c}.`, hint: "total minus the others" });
  const card = (title, sub, steps) => ({ title, sub, make() { const M = mix(); return { q: q(M), spec: pic(M), steps: steps(M) }; } });
  const cards = [
    card("Read one tally", "New: count the gates in fives.", (M) => [s1(M)]),
    card("Read the next", "New: another tally.", (M) => [s1(M), s2(M)]),
    card("The missing one", "New: subtract from the total.", (M) => [s1(M), s2(M), s3(M)]),
    { title: "On your own", sub: "Write your working in your own handwriting.", make() { const M = mix(); return { q: q(M), spec: pic(M), steps: [
      { kind: "page", label: "Write each step. Then press <b>Mark my working</b>.", lines: [
        { kind: "num", pre: "cat + dog =", ans: M.a + M.b, why: () => "Add.", hint: "read both" },
        { kind: "num", pre: "fish =", ans: M.c, why: () => "Subtract.", hint: "total minus" }] }] }; } },
  ];
  return { 0: { title: "reading tally charts", intro: "One step at a time. Each card adds one more step to the ones before. Finish a card to unlock the next, then slide on.", cards } };
})();

const DRAWQ = false;
