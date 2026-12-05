const fs = require("fs"), src = fs.readFileSync("/home/claude/web/home.js", "utf8");
const code = src.slice(src.indexOf("  const noCalc"), src.indexOf("  const groupCard"));
const t = fs.readFileSync("/home/claude/web/out_u5-test.html", "utf8"), bank = JSON.parse(t.slice(t.indexOf('id="bank">') + 10, t.lastIndexOf("</script>")));
const TEST_N = { easy: 5, medium: 6, hard: 4 }, rnd = (n) => Math.floor(Math.random() * n), shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const store = {}; const lsGet = (k, d) => (k in store ? store[k] : d), lsSet = (k, v) => (store[k] = v), tHist = (k) => "h" + k, tVer = (k) => "v" + k;
const F = new Function("TEST_N", "rnd", "shuffle", "lsGet", "tHist", "tVer", code + "; return { buildTest, markParts, diagGroup, testPools };")(TEST_N, rnd, shuffle, lsGet, tHist, tVer);
const ids8 = Object.keys(bank.lessons);
for (const [name, ids] of [["L1-3", ids8.slice(0, 3)], ["L1-5", ids8.slice(0, 5)], ["L1-8", ids8]]) {
  const bad = {}, tots = [], plains = [], steps = []; let flips = 0, comps = 0, prev = null;
  for (let i = 0; i < 100; i++) {
    const x = F.buildTest(bank, ids, false), lv = (l) => x.filter((p) => p.level === l), cnt = (a, f) => a.filter(f).length;
    const e = lv("easy"), m = lv("medium"), h = lv("hard"); tots.push(x.reduce((a, p) => a + p.m, 0));
    const chk = { "15 questions": x.length === 15, "5/6/4": e.length === 5 && m.length === 6 && h.length === 4, "easy unstepped": cnt(e, (p) => p.v === "s") === 0,
      "medium 2-3 stepped": cnt(m, (p) => p.v === "s") >= 2 && cnt(m, (p) => p.v === "s") <= 3, "medium 2+ worded": cnt(m, (p) => p.q.wd) >= 2, "medium reasoning": cnt(m, (p) => p.q.ao === "R") >= 1,
      "hard 1 cross-topic": cnt(h, (p) => p.q.xt) === 1, "hard 2 stepped": cnt(h, (p) => p.v === "s") === 2, "hard reasoning": cnt(h, (p) => p.q.ao === "R") >= 1, "all lessons": new Set(x.filter((p) => p.lid !== "X").map((p) => p.lid)).size === ids.length,
      "no type twice": new Set(x.map((p) => p.key)).size === 15, "max 1 cross-topic": cnt(x, (p) => p.q.xt) <= 1, "2+ plain to compare": cnt(x, (p) => p.v === "p") >= 2 };
    plains.push(cnt(x, (p) => p.v === "p")); steps.push(cnt(x, (p) => p.v === "s"));
    for (const k in chk) if (!chk[k]) bad[k] = (bad[k] || 0) + 1;
    // pretend they took it: versions remembered, so the next test flips them
    const ver = lsGet("vu5", {}); if (prev) x.forEach((p) => { if (p.q.sp && prev[p.key]) { comps++; if (prev[p.key] !== p.v) flips++; } });
    x.forEach((p) => { if (p.q.sp) ver[p.key] = p.v; }); lsSet("vu5", ver); prev = Object.assign({}, ver); lsSet("hu5", (lsGet("hu5", [])).concat([x.map((p) => p.key)]).slice(-4));
  }
  console.log(name, "| totals", Math.min(...tots), "-", Math.max(...tots), "| broken rules:", JSON.stringify(bad), "| stepped types seen again that flipped version:", flips + "/" + comps, "| per test stepped", Math.min(...steps) + "-" + Math.max(...steps), "plain", Math.min(...plains) + "-" + Math.max(...plains));
  Object.keys(store).forEach((k) => delete store[k]);
}
// marking
const q = bank.lessons["U5-L8"].medium.find((z) => z.s === "st-L8-rect"), it = (v) => ({ q, v, m: q.m }), sp = q.sp;
console.log("Q:", q.q, sp.map((p) => p.v));
const A = (a) => a.map(String);
console.log("stepped all right:", F.markParts(it("s"), A(sp.map((p) => p.v)))[0], "| only final right:", F.markParts(it("s"), ["", "", String(sp[2].v)])[0], "| one step wrong, final follows from it:", F.markParts(it("s"), A([sp[0].v + 10, sp[1].v, (sp[0].v + 10) * sp[1].v]))[0],
  "| steps right, final wrong:", F.markParts(it("s"), A([sp[0].v, sp[1].v, 7]))[0], "| plain right:", F.markParts(it("p"), [String(q.p[0].v)])[0], "| plain wrong:", F.markParts(it("p"), ["7"])[0]);
const ex = bank.lessons["U5-L6"].hard.find((z) => z.s === "ex-L6"), ei = { q: ex, v: "", m: ex.m }, R = ex.p[0].in[0][0] + 50;
console.log("give an example:", ex.q, "| in range, not 2 s.f.:", F.markParts(ei, [String(R - 40)])[0], "| rounds to it at 2 s.f. too:", F.markParts(ei, [String(R + 2)])[0], "| outside:", F.markParts(ei, [String(R + 60)])[0]);
// groups
const mk = (s, p) => [...Array(4).fill(0).map((_, i) => ["hard", "s", i < s ? 1 : 0, i < s ? "" : "bound of one item", "k" + i]), ...Array(4).fill(0).map((_, i) => ["hard", "p", i < p ? 1 : 0, "", "k" + i])];
for (const [lab, s, p] of [["steps 4/4, plain 0/4", 4, 0], ["4/4 and 4/4", 4, 4], ["1/4 and 0/4", 1, 0]]) console.log("group for", lab, "→", F.diagGroup([{ dg: mk(s, p).slice(0, 4) }, { dg: mk(s, p).slice(4) }]).g);
console.log("one test only →", F.diagGroup([{ dg: mk(4, 0) }]).g);
