const fs = require("fs"), src = fs.readFileSync("/home/claude/web/home.js", "utf8");
const code = src.slice(src.indexOf("  const noCalc"), src.indexOf("  const showAns"));
const t = fs.readFileSync("/home/claude/web/out_u5-test.html", "utf8"), bank = JSON.parse(t.slice(t.indexOf('id="bank">') + 10, t.lastIndexOf("</script>")));
const TEST_N = { easy: 5, medium: 5, hard: 5 }, rnd = (n) => Math.floor(Math.random() * n), shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lsGet = () => [], tHist = () => "";
const F = new Function("TEST_N", "rnd", "shuffle", "lsGet", "tHist", code + "; return { buildTest, markQ };")(TEST_N, rnd, shuffle, lsGet, tHist);
for (const [name, ids, calc] of [["L1-3", ["U5-L1", "U5-L2", "U5-L3"], false], ["L1-5", ["U5-L1", "U5-L2", "U5-L3", "U5-L4", "U5-L5"], false], ["L1-8", Object.keys(bank.lessons), false], ["L1-8 calc", Object.keys(bank.lessons), true]]) {
  const tots = [], js = [], lv = { easy: [], medium: [], hard: [] };
  for (let i = 0; i < 150; i++) { const x = F.buildTest(bank, ids, calc); tots.push(x.reduce((a, y) => a + y.m, 0)); js.push(x.filter((y) => y.q.mk === "dep").length); x.forEach((y) => lv[y.level].push(y.m)); }
  const avg = (a) => (a.reduce((p, q) => p + q, 0) / a.length).toFixed(2);
  console.log(name, "total min", Math.min(...tots), "max", Math.max(...tots), "| justify per test", Math.min(...js), "-", Math.max(...js), "| avg marks easy/med/hard", avg(lv.easy), avg(lv.medium), avg(lv.hard));
}
// marking checks
const B = bank.lessons["U5-L2"], dep = B.medium.find((q) => q.mk === "dep"), each = B.medium.find((q) => q.mk === "each"), one = bank.lessons["U5-L3"].medium.find((q) => q.p[0].k);
const it = (q) => ({ q, m: q.m }), yes = dep.p[0].v, val = dep.p[1].v;
console.log("justify:", dep.q);
console.log("  right Y/N + right number:", F.markQ(it(dep), [yes, String(val)]), "| wrong Y/N + right number:", F.markQ(it(dep), [!yes, String(val)]), "| right Y/N + wrong number:", F.markQ(it(dep), [yes, "1"]), "| blank:", F.markQ(it(dep), []));
console.log("each:", each.q, each.p.map((p) => p.v), "| both:", F.markQ(it(each), each.p.map((p) => String(p.v))), "| one:", F.markQ(it(each), [String(each.p[0].v), "1"]));
console.log("set form:", one.q, "k=" + one.p[0].k, "| as written:", F.markQ(it(one), [one.p[0].k]), "| same value other form:", F.markQ(it(one), [String(Number(one.p[0].k))]));
