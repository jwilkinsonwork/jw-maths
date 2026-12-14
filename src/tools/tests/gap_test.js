// Mind the Gap server rules (real Code.gs behind mastsrv.js on 8788)
const call = (f, a) => fetch("http://127.0.0.1:8788", { method: "POST", body: JSON.stringify({ f, a }) }).then((r) => r.json());
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL:", m); } };
const C = "8T", N = "Maya Ross", O = "U5-L8#1";
const tiers = (g, y, r) => [{ green: g, yellow: y, red: r }, {}];
const sec = (n, first, tried) => ({ n, first, tried, later: 0, not: tried - first });
const row = async (o = O) => ((await call("gapGet", { cls: C, name: N })).rows || []).find((x) => x.o === o);
(async () => {
  await call("__reset"); await call("__classes", { rows: [[C, N, "x"]] });
  // Expected target (default), Silver-ish category default 1 (Bronze: green only given)
  await call("__gaphandin", { cls: C, name: N, lesson: "U5-L8", stats: { tiers: tiers(sec(6, 3, 6), sec(6, 0, 0), sec(3, 0, 0)) } });
  let r = await row(); ok(r && r.in === 1 && r.lv === 0 && r.why.lesson === "U5-L8", "weak green adds at Emerging " + JSON.stringify(r));
  // same lesson handed in again: green weak, yellow strong -> removed
  await call("__level", { cls: C, name: N, level: 2 }); // Silver: green, yellow, red given
  await call("__gaphandin", { cls: C, name: N, lesson: "U5-L8", stats: { tiers: tiers(sec(6, 3, 6), sec(6, 5, 6), sec(3, 0, 3)) } });
  r = await row(); ok(r && r.in === 0, "good yellow after weak green removes (red above Expected target ignored) " + JSON.stringify(r && r.why));
  // yellow weak, red strong: stays (target Exceeding so red counts)
  await call("gapSetTarget", { key: "k", cls: C, name: N, target: 2 });
  await call("__gaphandin", { cls: C, name: N, lesson: "U5-L8", stats: { tiers: tiers(sec(6, 6, 6), sec(6, 2, 6), sec(3, 3, 3)) } });
  r = await row(); ok(r && r.in === 1 && r.lv === 1 && r.got === 1, "weak yellow stays despite good red; starts Expected " + JSON.stringify(r));
  // red weak only with Exceeding target -> lv 2 on another subtopic
  await call("__gaphandin", { cls: C, name: N, lesson: "U5-L7", stats: { tiers: [{}, { green: sec(3, 3, 3), yellow: sec(3, 3, 3), red: sec(3, 1, 3) }] } });
  r = await row("U5-L7#2"); ok(r && r.in === 1 && r.lv === 2 && r.got === 2, "weak red with Exceeding target starts at Exceeding " + JSON.stringify(r));
  // Expected target: weak red adds nothing
  await call("gapSetTarget", { key: "k", cls: C, name: N, target: 1 });
  await call("__gaphandin", { cls: C, name: N, lesson: "U5-L6", stats: { tiers: [{ green: sec(3, 3, 3), yellow: sec(3, 3, 3), red: sec(3, 0, 3) }, {}] } });
  r = await row("U5-L6#1"); ok(!r || !r.in, "weak red with Expected target adds nothing");
  // answered under 70%: adds
  await call("__gaphandin", { cls: C, name: N, lesson: "U5-L5", stats: { tiers: [{ green: sec(6, 4, 4), yellow: sec(6, 5, 5), red: sec(3, 0, 0) }, {}] } });
  r = await row("U5-L5#1"); ok(!r || !r.in, "green answered 4/6 (<70%) is weak, but yellow 5/6 right first time clears it");
  await call("__gaphandin", { cls: C, name: N, lesson: "U5-L5", stats: { tiers: [{ green: sec(6, 4, 4), yellow: sec(6, 0, 0), red: sec(3, 0, 0) }, {}] } });
  r = await row("U5-L5#1"); ok(r && r.in && r.lv === 0, "green answered 4/6 (<70%) adds at Emerging " + JSON.stringify(r));
  // exit A wrong -> Expected provisional; two failed tries -> Emerging
  await call("__gaphandin", { cls: C, name: N, lesson: "U5-L4", stats: { exit: [{ lo: 1, res: 3, gt: 2 }, { lo: 2, res: 1 }] } });
  r = await row("U5-L4#1"); ok(r && r.in && r.lv === 1 && r.prov === 1 && r.up.includes("t:2"), "exit A wrong: Expected, provisional, type up " + JSON.stringify(r));
  r = await row("U5-L4#2"); ok(!r || !r.in, "exit A right adds nothing");
  for (const okv of [true, true, false, true, false]) await call("gapAnswer", { cls: C, name: N, o: "U5-L4#1", ok: okv, k: "q" + Math.random() });
  r = await row("U5-L4#1"); ok(r.lv === 0 && r.got === 0 && r.prov === 0, "two failed tries at Expected drop to Emerging " + JSON.stringify(r));
  // 5 in a row -> Emerging reached, up to Expected
  for (let i = 0; i < 5; i++) await call("gapAnswer", { cls: C, name: N, o: "U5-L4#1", ok: true, k: "z" + i });
  r = await row("U5-L4#1"); ok(r.got === 1 && r.lv === 1 && r.run === 0, "5 in a row reaches Emerging, now Expected " + JSON.stringify(r));
  // wrong at Expected now (not provisional) never drops
  for (const okv of [false, false, false]) await call("gapAnswer", { cls: C, name: N, o: "U5-L4#1", ok: okv, k: "w" });
  r = await row("U5-L4#1"); ok(r.lv === 1 && r.got === 1, "never drops once earned " + JSON.stringify(r));
  // remove: target Expected (1) needs got >= 2
  let rm = await call("gapRemove", { cls: C, name: N, o: "U5-L4#1" }); ok(!rm.ok, "can't remove before target");
  for (let i = 0; i < 5; i++) await call("gapAnswer", { cls: C, name: N, o: "U5-L4#1", ok: true, k: "y" + i });
  rm = await call("gapRemove", { cls: C, name: N, o: "U5-L4#1" }); r = await row("U5-L4#1"); ok(rm.ok && !r.in && r.rm > 0, "remove at target " + JSON.stringify(rm));
  // exit B right removes an exit reason, not a lesson reason
  await call("__gaphandin", { cls: C, name: N, lesson: "U5-L3", stats: { tiers: [{ green: sec(6, 2, 6) }, {}], exit: [{ lo: 1, res: 3 }] } });
  await call("__gaphandin", { cls: C, name: N, lesson: "U5-L3", stats: { tiers: [{ green: sec(6, 2, 6) }, {}], exit: [{ lo: 1, res: 3 }], exitB: [{ lo: 1, res: 1 }] } });
  r = await row("U5-L3#1"); ok(r && r.in && !r.why.exit && r.why.lesson, "exit B right drops the exit reason, keeps the lesson reason " + JSON.stringify(r.why));
  await call("__gaphandin", { cls: C, name: N, lesson: "U5-L2", stats: { exit: [{ lo: 2, res: 3 }] } });
  await call("__gaphandin", { cls: C, name: N, lesson: "U5-L2", stats: { exit: [{ lo: 2, res: 3 }], exitB: [{ lo: 2, res: 1 }] } });
  r = await row("U5-L2#2"); ok(r && !r.in, "exit-only topic removed by exit B right");
  // Do Now wrong first time (own question with o) and from another lesson (src)
  await call("__gaphandin", { cls: C, name: N, lesson: "U5-L8", stats: { dn: [{ res: 2, o: "U5-L7#1", gt: 1 }, { res: 3, src: "U5-L1|a1-yellow-2" }, { res: 1, o: "U5-L6#2" }, { res: 3, o: "U4-L4#0" }] } });
  r = await row("U5-L7#1"); ok(r && r.in && r.lv === 1 && r.prov && r.up.includes("t:1"), "Do Now wrong adds at Expected " + JSON.stringify(r));
  r = await row("U5-L1#2"); ok(r && r.in && r.up.includes("s:1-yellow-2"), "server Do Now from another lesson " + JSON.stringify(r));
  r = await row("U5-L6#2"); ok(!r || !r.in, "Do Now right adds nothing");
  // unit test: wrong at its level; a later lower failure drops the level
  await call("__gaptest", { cls: C, name: N, items: [{ l: "U5-L5", s: "1-red-0", lv: "hard", m: 2, got: 0 }, { l: "U5-L5", s: "1-green-1", lv: "easy", m: 1, got: 1 }] });
  r = await row("U5-L5#2"); ok(r && r.in && r.lv === 2, "unit test hard wrong starts at Exceeding " + JSON.stringify(r));
  await call("__gaptest", { cls: C, name: N, items: [{ l: "U5-L5", s: "1-green-1", lv: "easy", m: 1, got: 0 }] });
  r = await row("U5-L5#2"); ok(r.lv === 0 && r.got === 0, "later lower failure drops it to Emerging " + JSON.stringify(r));
  // outside the trial units: nothing
  await call("__gaptest", { cls: C, name: N, items: [{ l: "U6-L1", s: "0-green-0", lv: "easy", m: 1, got: 0 }] });
  r = await row("U6-L1#1"); ok(!r, "units outside the trial add nothing");
  // a lesson's own answers count for the types of a topic on the list; Fix my mistakes later too
  const gq = { "a0-green-1": [1, 1, 0], "a0-green-0": [1, 0, 0] };
  await call("__gaphandin", { cls: C, name: N, lesson: "U5-L6", stats: { tiers: [{ green: sec(3, 1, 3) }, {}], gq, qs: [{ k: "a0-green-1", r: 3 }, { k: "a0-green-0", r: 1 }] } });
  r = await row("U5-L6#1"); ok(r && r.in && r.typ["0:1"][1] === 2 && r.typ["0:0"][0] === 1, "lesson answers set the types " + JSON.stringify(r && r.typ));
  for (let i = 0; i < 3; i++) await call("__gaptype", { cls: C, name: N, lesson: "U5-L6", k: "a0-green-1~f" + i, ok: true });
  r = await row("U5-L6#1"); ok(r.typ["0:1"][0] === 3 && r.typ["0:1"][1] === 0.5, "Fix my mistakes right 3 times: that type comes up half as often " + JSON.stringify(r.typ));
  // teacher tab
  await call("gapSetThr", { key: "k", cls: C, f: 80, d: 60 });
  const cl = await call("gapClass", { key: "k", cls: C }); ok(cl.ok && cl.thr.f === 80 && cl.thr.d === 60 && cl.students[0].on >= 4 && cl.students[0].rm === 1, "class view " + JSON.stringify(cl));
  console.log(`gap server: ${pass} passed, ${fail} failed`);
})();
