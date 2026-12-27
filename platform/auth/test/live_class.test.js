// What the Live class shows, side by side with today's: the same made-up check-ins go through the real src/live/Code.gs (read,
// never changed; run here with pretend Google services) and through this platform's page code, and must come out the same. The
// statuses are compared with liveStatus() in the real src/lesson.html. The database's rules aren't needed here: live_page.test.js
// sends check-ins through them.
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { cleanCheckIn, readCheckIn, statusOf, studentsOf, countsOf, alertsOf, viewersOf, IDLE, STUCK, QUIET_HIDDEN } from "../public/liveClass.js";
import { dice } from "./today.js";

const MIN = 60_000, source = (name) => readFileSync(new URL(`../../../src/${name}`, import.meta.url), "utf8");
const plain = (x) => JSON.parse(JSON.stringify(x));
let clock = Date.parse("2027-01-12T10:00:00Z");

const lesson = source("lesson.html");
const number = (name) => Number(new RegExp(`const ${name} = (\\d+)`).exec(lesson)[1]);
const liveStatus = vm.runInNewContext(`const LIVE_IDLE = ${number("LIVE_IDLE")}; (${/^function liveStatus\(s, now\) \{[\s\S]*?^\}/m.exec(lesson)[0]})`);
// J's one change to the timings (26 Dec 2026): a page on another tab isn't "Not connected" until 3 minutes, as in Live screens
const expected = (s, now) => (!(s.left && s.left >= s.at) && s.vis === "hidden" && now - s.at <= number("HIDDEN_GRACE") ? ["away", "On another tab"] : Array.from(liveStatus(s, now)).slice(0, 2));

function codeGs() {
  const kept = new Map(), get = (k) => { const x = kept.get(k); return x && x.until > clock ? x.v : null; };
  class Clock extends Date { constructor(...a) { if (a.length) super(...a); else super(clock); } static now() { return clock; } }
  const cache = { get, put: (k, v, s = 600) => { kept.set(k, { v, until: clock + s * 1000 }); }, remove: (k) => { kept.delete(k); },
    getAll: (ks) => Object.fromEntries(ks.filter((k) => get(k) !== null).map((k) => [k, get(k)])), putAll: (o, s) => Object.entries(o).forEach(([k, v]) => cache.put(k, v, s)) };
  const ctx = { console, Date: Clock, CacheService: { getScriptCache: () => cache }, LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock: () => {}, releaseLock: () => {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => null, setProperty: () => {} }) } };
  vm.createContext(ctx);
  vm.runInContext(source("live/Code.gs"), ctx);
  ctx.sheetOf = () => ({ appendRow: () => {} });
  return { beat: (d) => assert.equal(ctx.beat({ t: "beat", lesson: "U5-L3", cls: "8X2", ...d }).ok, true), bye: (name) => ctx.beat({ t: "bye", lesson: "U5-L3", cls: "8X2", name }),
    students: () => plain(ctx.liveMap(cache, "U5-L3")) };
}

// a check-in as today's payload() makes it, with things in it that are too long, the wrong kind or missing
function someCheckIn(seed) {
  const roll = dice(seed), upTo = (n) => Math.floor(roll() * n), of = (...xs) => xs[upTo(xs.length)];
  const text = (n) => "abc 12 x".repeat(Math.ceil(n / 8)).slice(0, n), list = (n, f) => Object.fromEntries(Array.from({ length: upTo(n) }, (_, i) => f(i)));
  return {
    vis: of("hidden", "visible", "visible"), focus: roll() < 0.7, idle: of(0, 5, 88, 200, undefined, -3), sec: of("Practice", text(40), "", undefined), bu: of("", "3/6 0/4", text(50)),
    vq: of("tp-gold-1", "", text(90)), vqt: of("Work out 3 + 4", text(130), undefined), ty: of("", "12.5", text(80)), npo: of("", "exA0"),
    r: Array.from({ length: upTo(230) }, () => of("0", "1", "2", "x")).join(""), w: Array.from({ length: upTo(230) }, () => of("0", "3", "9", "-")).join(""),
    help: of(null, undefined, { q: "Practice · Q3", at: clock - 5000, k: "tp-gold-2" }, { q: text(95), at: clock - 9000 }),
    np: list(100, (i) => [`a0-green-${i}~${upTo(3)}`, upTo(9)]), npl: of(undefined, { k: "exA0", at: clock }),
    mc: list(60, (i) => [`mc${i}`, of([upTo(8), clock], [upTo(4)], "no", [2.7, clock])]),
    wd: list(40, (i) => [of(`0-${i}`, `wd 1/${i}`), of([text(70), clock, [[text(65), 1], ["2", 2], ["3", 3], ["4", 4], ["5", 5], ["6", 6]]], ["", 1], ["12", clock], 5)]),
  };
}

test("300 made-up check-ins: a teacher gets the same from each as Code.gs gives them", () => {
  for (let seed = 1; seed <= 300; seed++) {
    const d = someCheckIn(seed), old = codeGs();
    old.beat({ ...d, name: "Ada Quillby" });
    const [was] = Object.values(old.students());
    const { rk, g, gw, ...now } = readCheckIn(plain(Object.fromEntries(Object.entries(cleanCheckIn(d)).filter(([, v]) => v !== null))));
    const { name, cls, at, st, left, ack, fbi, wt, int, ...rest } = was;
    if (now.help) delete now.help.k; // the script leaves out which question it was; today's live database keeps it
    assert.deepEqual(plain(now), rest, `check-in ${seed}`);
  }
});

test("a check-in carries no name, class or sign-in code, and always fits the live database's limits", () => {
  const nasty = '"\\\u0001'.repeat(30);
  const d = { ...someCheckIn(3), name: "Ada Quillby", cls: "8X2", code: "acode001xx", ans: { a: 1 }, off: [1], lesson: "MA-Y8-U5-L3", t: "beat",
    wd: Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`0-${i}`, [nasty, 1, Array(5).fill([nasty, 1])]])), np: Object.fromEntries(Array.from({ length: 80 }, (_, i) => [nasty + i, 1])) };
  const sent = cleanCheckIn(d);
  assert.doesNotMatch(JSON.stringify(sent), /Quillby|8X2|acode/);
  assert.ok(sent.wd.length <= 20000 && sent.np.length <= 8000 && sent.mc.length <= 2000);
  assert.ok(Object.keys(readCheckIn(sent).wd).length > 5, "as many as fit, not none");
  // a page someone has changed can't break the teacher's
  for (const odd of ["{broken", "5", "null", '"x"', "[1,2]", '{"a":{"b":1}}', '{"a":[[],{},5]}', '{"a":["x",1,[null,5,{}]]}', '{"__proto__":["x",1,[]]}', '{"a":{"toString":1,"valueOf":1}}', '{"a":[{"toString":1,"valueOf":1},1]}', '{"a":["x",{"toString":1,"valueOf":1}]}']) {
    const r = readCheckIn({ np: odd, mc: odd, wd: odd });
    for (const v of Object.values(r.np)) assert.equal(typeof v, "number", odd);
    for (const v of Object.values(r.mc)) assert.ok(v[0] >= 0 && v[0] < 6, odd);
    for (const [text, at, before] of Object.values(r.wd)) assert.ok(typeof text === "string" && typeof at === "number" && before.every((h) => typeof h[0] === "string"), odd);
  }
  assert.deepEqual([IDLE, STUCK], [number("LIVE_IDLE"), number("STUCK")]);
});

test("every status, in the same words and at the same moments as today's Live class, but 3 minutes for a page on another tab", () => {
  const words = new Set();
  let changed = 0;
  for (let age = 0; age <= 200; age += 1) for (const vis of ["visible", "hidden"]) for (const focus of [true, false]) for (const idle of [0, 40, 60, 89, 90, 119, 121, 700]) for (const left of [0, clock - 1000 * age - 5, clock - 1000 * age, clock]) {
    const s = { at: clock - age * 1000, vis, focus, idle, left }, [status, label] = expected(s, clock);
    assert.deepEqual(statusOf(s, clock), [status, label], JSON.stringify(s));
    if (liveStatus(s, clock)[1] !== label) { changed++; assert.ok(vis === "hidden" && age > 40 && age <= 180, JSON.stringify(s)); }
    words.add(label.replace(/\d+ mins?/, "N"));
  }
  assert.deepEqual([...words].sort(), ["Idle for N", "Left the lesson", "Not connected", "Not on the lesson", "On another tab", "Working"]);
  assert.ok(changed > 0);
  assert.equal(QUIET_HIDDEN * 1000, number("HIDDEN_GRACE"), "the same wait as today's Live screens");
});

test("a lesson left on another tab: it checks in once a minute, and its card stays on 'On another tab' until 3 minutes of silence", () => {
  const c = { id: "c8", may: "run", students: [{ id: "ada", name: "Ada" }] }, t0 = clock;
  const see = (last, hidden, now) => studentsOf(c, { here: { ada: { p: { at: last } } }, doing: { ada: { p: { at: t0, hidden, focus: !hidden, idle: 0 } } } }, now)[0].label;
  for (let s = 0; s < 15 * 60; s++) assert.equal(see(t0 + Math.floor(s / 60) * MIN, true, t0 + s * 1000), "On another tab", `${s} seconds in`);
  assert.deepEqual([180, 181].map((s) => see(t0, true, t0 + s * 1000)), ["On another tab", "Not connected"]);
  assert.deepEqual([40, 41].map((s) => see(t0, false, t0 + s * 1000)), ["Working", "Not connected"], "a page that isn't on another tab still has 40 seconds, as today");
});

test("a class over a made-up hour: the same students, sections and questions as today's, minute by minute, and the same status but for the 3 minutes", () => {
  const names = ["Ada", "Bram", "Cy", "Dee", "Eli"], c = { id: "c8", may: "run", students: names.map((name, i) => ({ id: `s${i}`, name })) };
  let compared = 0;
  for (let seed = 1; seed <= 25; seed++) {
    const roll = dice(seed), upTo = (n) => Math.floor(roll() * n), old = codeGs(), value = { here: {}, doing: {} }, doing = {};
    clock = Date.parse("2027-01-12T10:00:00Z") + seed * 24 * 60 * MIN;
    for (let step = 0; step < 240; step++) { // every 15 seconds: a page that's open says it's still there
      clock += 15_000;
      names.forEach((name, i) => {
        const id = `s${i}`, on = value.here[id]?.page && !value.here[id].page.gone;
        if (!on && roll() < 0.05) doing[i] = someCheckIn(seed * 1000 + step * 10 + i); // opens it
        else if (on && roll() < 0.02) { old.bye(name); value.here[id].page.gone = clock; doing[i] = null; return; } // closes it
        else if (on && roll() < 0.1) doing[i] = someCheckIn(seed * 1000 + step * 10 + i); // does something
        else if (!on || !doing[i]) return;
        else if (roll() < 0.03) doing[i].asleep = 1 + upTo(20); // the lid is shut, or the wifi goes, for a while
        if (doing[i].asleep) { doing[i].asleep--; return; }
        old.beat({ ...doing[i], name });
        value.here[id] = { page: { at: clock } };
        value.doing[id] = { page: { ...Object.fromEntries(Object.entries(cleanCheckIn(doing[i])).filter(([, v]) => v !== null)), at: clock } };
      });
      const now = clock + upTo(14_000), today = Object.values(old.students()).sort((a, b) => a.name.localeCompare(b.name));
      const count = (s, k) => [...s.r].filter((x) => x === k).length;
      assert.deepEqual(studentsOf(c, value, now).map((s) => [s.name, s.status, s.label, s.sec, s.bu, s.right, s.wrong, s.untried, Object.keys(s.np).length]),
        today.map((s) => [s.name, ...expected(s, now), s.sec, s.bu, count(s, "1"), count(s, "2"), count(s, "0"), Object.keys(s.np).length]), `morning ${seed}, step ${step}`);
      compared += today.length;
    }
  }
  assert.ok(compared > 10_000, `${compared} compared`);
});

// ---------- what's new, and the alerts ----------

const now = clock, on = (more = {}, ago = 0) => ({ at: now - ago, ...more });
const cls = (id, may, ...names) => ({ id, may, students: names.map((n) => ({ id: n.toLowerCase(), name: n })) });
const working = (more) => ({ hidden: false, focus: true, idle: 0, ...more });

test("Live blocked: shown for a student whose page can't connect, until it connects or closes; someone who hasn't opened the lesson isn't listed", () => {
  const c = cls("c8", "run", "Ada", "Bram", "Cy", "Dee", "Eli");
  const value = { here: { ada: { p1: on() }, cy: { p1: on({ gone: now - 1000 }, 60_000) }, eli: { p1: on() } }, doing: { ada: { p1: on(working()) }, cy: { p1: on(working(), 60_000) } },
    blocked: { ada: { at: now - 5000 }, bram: { at: now - 20 * MIN }, cy: { at: now - 500 }, dee: { at: now - 30 * MIN, gone: now - MIN } } };
  const list = studentsOf(c, value, now);
  assert.deepEqual(list.map((s) => [s.name, s.status, s.label]), [["Ada", "ok", "Working"], ["Bram", "blocked", "Live blocked"], ["Cy", "blocked", "Live blocked"], ["Dee", "gone", "Left the lesson"]],
    "Ada got in after all. Cy left and came back, blocked. Eli's page has said nothing yet");
  assert.deepEqual(countsOf(list), { ok: 1, idle: 0, away: 0, gone: 1, blocked: 2, all: 4 });
  assert.deepEqual(studentsOf(c, null, now), []);
  assert.deepEqual(studentsOf(c, { blocked: { bram: { at: now - 181 * MIN } } }, now), [], "nothing heard for 3 hours");
});

test("a lesson open twice: the page they used last counts, and one that's closed never hides one that's open", () => {
  const c = cls("c8", "run", "Ada"), see = (here, doing) => studentsOf(c, { here: { ada: here }, doing: { ada: doing } }, now)[0];
  const a = on(working({ sec: "Practice" }), 30_000), b = on(working({ sec: "Exit ticket", hidden: true }), 5000);
  assert.deepEqual([see({ a: on(), b: on() }, { a, b }).sec, see({ a: on(), b: on({ gone: now }) }, { a, b }).sec, see({ a: on({ gone: now }), b: on({ gone: now }) }, { a, b }).label], ["Exit ticket", "Practice", "Left the lesson"]);
});

test("how long they've been idle counts on from their last check-in, while their page keeps saying it's there", () => {
  const c = cls("c8", "run", "Ada"), label = (idle, since) => studentsOf(c, { here: { ada: { p: on({}, 10_000) } }, doing: { ada: { p: on(working({ idle }), since) } } }, now)[0].label;
  assert.deepEqual([label(0, 89_000), label(0, 90_000), label(30, 60_000), label(0, 5 * MIN)], ["Working", "Idle for 2 min", "Idle for 2 min", "Idle for 5 mins"]);
});

test("alerts: help first and longest waiting, then questions students are stuck on, as today; a leader watching gets no sound and can't answer", () => {
  const mine = cls("c8", "run", "Ada", "Bram", "Cy"), theirs = cls("c9", "view", "Dee"), help = (q, ago) => ({ help: { q, at: now - ago, k: "k1" } });
  const put = (o) => ({ here: Object.fromEntries(Object.keys(o).map((k) => [k, { p: on() }])), doing: Object.fromEntries(Object.entries(o).map(([k, d]) => [k, { p: on(working(d)) }])) });
  const list = [...studentsOf(mine, put({ ada: { ...help("Q1", 5000), r: "20", w: "31" }, bram: { ...help("Q2", 9000), r: "22", w: "33" }, cy: { r: "12", w: "52" } }), now),
    ...studentsOf(theirs, put({ dee: { ...help("Q3", 1000), r: "02", w: "03" } }), now)];
  const see = (more) => alertsOf(list, [mine, theirs], more).map((a) => (a.kind === "help" ? [a.student.name, a.q, a.sound, a.reply] : [a.question, a.students.map((s) => s.name).join(), a.sound]));
  assert.deepEqual(see(), [["Bram", "Q2", true, true], ["Ada", "Q1", true, true], ["Dee", "Q3", false, false], [0, "Ada,Bram", true], [1, "Bram,Dee", true]], "three wrong in a row, and not right since (Cy got Q1)");
  assert.deepEqual(alertsOf(list, [{ ...mine, may: "view" }, theirs]).map((a) => a.sound), [false, false, false, false, false], "nothing but watching: silent");
  // hidden on this screen until they get another one wrong; "On my way" is for that request, not the next
  assert.deepEqual(see({ handled: { "ada|0": 3, "bram|0": 2 }, answered: { bram: now - 8000, ada: now - 6000 } }).map((a) => a.slice(0, 2)), [["Ada", "Q1"], ["Dee", "Q3"], [1, "Bram,Dee"], [0, "Bram"]]);
  assert.deepEqual(viewersOf({ viewing: { l1: { p: on() } } }, [{ id: "l1", name: "Ms Reed" }, { id: "l2", name: "Mr Holt" }]), [{ id: "l1", name: "Ms Reed" }]);
  assert.deepEqual(viewersOf(null, [{ id: "l1", name: "Ms Reed" }]), []);
});
