const fs = require("fs");
global.document = { createElement: () => ({ set textContent(v) {} }), head: { appendChild() {} } };
global.COL = {}; global.esc = (s) => String(s); global.tex = (s) => String(s); global.graph = () => ""; global.state = {}; global.save = () => {};
const LID = process.argv[2] || "u6-l1"; const L = JSON.parse(fs.readFileSync(`/home/claude/web/${LID}.json`, "utf8")); global.L = L;
const code = fs.readFileSync(`/home/claude/web/${LID.split("-")[0]}.common.js`, "utf8") + "\n" + fs.readFileSync(`/home/claude/web/${LID}.lesson.js`, "utf8") + "\n;({ SIM, EXT, BUILDUP })";
const { SIM, EXT, BUILDUP } = eval(code);
const slots = []; for (const c of [0, 1]) for (const t of ["green", "yellow", "red"]) for (const i of [0, 1, 2]) slots.push(`${c}-${t}-${i}`);
let bad = 0;
for (const s of slots) { const seen = new Set();
  for (let v = 1; v <= 40; v++) { const q = SIM.make(s, v); seen.add(q.q);
    for (const p of q.parts) {
      if (p.t === "num" && !(isFinite(p.v) && (p.v > 0 || /^u7-l[3-8]|^u8|^u9|^u10|^u11|^u12/.test(LID)))) { bad++; console.log("BAD num", s, q.q, p); }
      if (p.t === "ratio" && !(p.v.every((x) => Number.isInteger(x) && x > 0))) { bad++; console.log("BAD ratio", s, q.q, p.v); }
      if (p.t === "yn" && typeof p.v !== "boolean") { bad++; console.log("BAD yn", s); } } }
  if (seen.size < 10) console.log("few distinct:", s, seen.size); }
const GC = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
for (const s of slots) for (let v = 1; v <= 40; v++) { const q = SIM.make(s, v); for (const p of q.parts) { if (p.t === "ratio" && p.form === "simplest" && p.v.reduce(GC) !== 1) { bad++; console.log("NOT SIMPLEST", s, q.q, p.v); } if (p.t === "choice" && !(p.v >= 0 && p.v < p.opts.length)) { bad++; console.log("BAD choice", s); } } }
if (LID === "u6-l1") {
// independent checks on a few: fraction of the whole, three-part
for (let v = 1; v <= 40; v++) { const q = SIM.make("1-green-1", v), m = q.q.match(/= (\d+) : (\d+)/); const [a, b] = [+m[1], +m[2]]; if (Math.abs(q.parts[0].v - b / (a + b)) > 1e-12) { bad++; console.log("wrong", q.q); } }
for (let v = 1; v <= 40; v++) { const q = SIM.make("0-red-1", v), m = q.q.match(/ratio (\d+) : (\d+)\. Could there be (\d+) counters in the bag\? (\d+)\? (\d+)\?/), w = +m[1] + +m[2]; const exp = [+m[3] % w === 0, +m[4] % w === 0, +m[5] % w === 0]; if (exp.some((e, i) => e !== q.parts[i].v)) { bad++; console.log("wrong", q.q); } }
}
for (const lv of ["easy", "medium", "hard"]) for (let i = 0; i < 60; i++) { const q = EXT.make(lv); if ((q.t === "ratio" && (!q.ans.every((x) => x > 0 && Number.isInteger(x)) || (q.form === "simplest" && q.ans.reduce(GC) !== 1))) || (q.t !== "ratio" && !(q.ans > 0 || (/^u7-l[3-8]|^u8|^u9|^u10|^u11|^u12/.test(LID) && isFinite(q.ans))))) { bad++; console.log("bad ext", q); } }
console.log("slots:", slots.length, "problems:", bad, "| build-up cards:", Object.values(BUILDUP)[0].cards.length, Object.values(BUILDUP)[0].cards.map((c) => c.make().steps.length).join(","));
