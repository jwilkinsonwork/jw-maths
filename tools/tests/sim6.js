const fs = require("fs"), src = fs.readFileSync("/home/claude/web/home.js", "utf8");
const code = src.slice(src.indexOf("  const noCalc"), src.indexOf("  const groupCard"));
const t = fs.readFileSync("/home/claude/web/out_u6-test.html", "utf8"), bank = JSON.parse(t.slice(t.indexOf('id="bank">') + 10, t.lastIndexOf("</script>")));
const TEST_N = { easy: 5, medium: 6, hard: 4 }, rnd = (n) => Math.floor(Math.random() * n), shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const store = {}; const lsGet = (k, d) => (k in store ? store[k] : d), lsSet = (k, v) => (store[k] = v), tHist = (k) => "h" + k, tVer = (k) => "v" + k;
const F = new Function("TEST_N", "rnd", "shuffle", "lsGet", "tHist", "tVer", code + "; return { buildTest, markParts, diagGroup, testPools };")(TEST_N, rnd, shuffle, lsGet, tHist, tVer);
const ids8 = Object.keys(bank.lessons);
for (const [name, ids] of [["L1", ids8.slice(0, 1)], ["L1-2", ids8.slice(0, 2)], ["L1-4", ids8]]) {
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
const L = bank.lessons["U6-L1"], all = [...L.easy, ...L.medium, ...L.hard];
const rq = all.find((z) => z.p.some((p) => p.t === "ratio")), rp = rq.p.findIndex((p) => p.t === "ratio"), v = rq.p[rp].v;
const one = (ans) => { const a = rq.p.map((p) => (p.t === "num" ? String(p.v) : p.v)); a[rp] = ans; return F.markParts({ q: rq, v: "p", m: rq.m }, a)[0]; };
console.log("ratio Q:", rq.q, v, "| right:", one(v.join(" : ")), "| doubled:", one(v.map((x) => 2 * x).join(":")), "| reversed:", one([...v].reverse().join(" : ")), "| junk:", one("5"));
const x = F.buildTest(bank, ids8, false); x.forEach((p) => console.log(p.level, p.v, p.m, p.key, "|", p.q.q.slice(0, 90)));
