// Leaving the lesson, on the page (public/leaving.js; build step 5, part 3c): what counts as leaving, side by side with today's
// lesson page, and the notice to students (platform/DECISIONS.md, "Part 3c"). No server: a pretend browser and clock.
import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { dice, noticingToday } from "./today.js";
import { watchLeaving, NOTICE } from "../public/leaving.js";

const TUE = Date.parse("2027-01-12T10:00:00Z"), MIN = 60_000, HOUR = 60 * MIN;

// a pretend browser: two pages' worth of listeners on one screen, and a clock that the test moves
function browser() {
  const heard = {}, kept = new Map(), hear = (what, fn) => (heard[what] ||= []).push(fn), fire = (what) => { for (const fn of heard[what] || []) fn(); };
  const document = { hidden: false, visibilityState: "visible", focused: true, hasFocus() { return this.focused; }, activeElement: { tagName: "BODY" }, addEventListener: hear, removeEventListener() {}, querySelector: () => ({ textContent: " Practice " }) };
  const screen = { availWidth: 1000 }, window = { document, screen, outerWidth: 1000, addEventListener: hear, removeEventListener() {} };
  const store = { read: (k) => kept.get(k) ?? null, write: (k, v) => kept.set(k, v) };
  return {
    document, window, screen, kept, store, hear, localStorage: { getItem: store.read, setItem: store.write },
    hide: () => { document.hidden = true; document.visibilityState = "hidden"; document.focused = false; fire("visibilitychange"); },
    show: () => { document.hidden = false; document.visibilityState = "visible"; document.focused = true; fire("visibilitychange"); fire("focus"); },
    blur: (frame) => { document.focused = false; document.activeElement = { tagName: frame ? "IFRAME" : "BODY" }; fire("blur"); },
    focus: () => { document.focused = true; document.activeElement = { tagName: "BODY" }; fire("focus"); }, close: () => fire("pagehide"),
  };
}
// time passing with the computer awake: a second at a time, so that each timer sees the right time
const pass = (ms) => { for (let left = ms; left > 0; left -= 1000) mock.timers.tick(Math.min(left, 1000)); };
const flush = async () => { for (let i = 0; i < 10; i++) await Promise.resolve(); };

test("side by side with today's page: the same trips are noticed, as the same kind, through 300 random mornings", () => {
  mock.timers.enable({ apis: ["Date", "setTimeout", "setInterval"], now: TUE });
  try {
    const rnd = dice(11), pick = (x) => x[Math.floor(rnd() * x.length)], kinds = {};
    for (let i = 0; i < 300; i++) {
      const b = browser(), started = rnd() < 0.95;
      const old = noticingToday({ ...b, screen: b.screen, addEventListener: b.hear, Date, setTimeout, setInterval, clearInterval, inView: () => ({ vq: "", vqt: "Practice · Q2" }), window: Object.assign(b.window, { __live: { started: () => started, beatSoon() {} } }) });
      const w = watchLeaving({ student: "satest001", lesson: "MA-Y8-U1-L1", started: () => started, where: () => ({ sec: "Practice", q: "Practice · Q2" }), post: async () => null, store: b.store, win: b.window });
      old.set(true); w.heed({ leaving: { from: Date.now() - 1, to: Date.now() + 1e9, now: Date.now() } });
      for (let j = 0; j < 12; j++) {
        const long = pick([200, 400, 900, 1100, 4000, 20_000, 59_000, 61_000, 5 * MIN]);
        pick([b.hide, b.hide, b.show, b.show, b.blur, () => b.blur(true), b.focus, b.close, () => { b.window.outerWidth = pick([400, 1000]); }])();
        if (rnd() < 0.3) mock.timers.setTime(Date.now() + long); else pass(long); // asleep, or not
      }
      b.show();
      const tidy = (e) => [e.k, e.t0, e.t1, e.sec, e.q, e.nw];
      const mine = JSON.parse(b.kept.get("left:satest001:MA-Y8-U1-L1") || "[]"), theirs = old.pending();
      assert.deepEqual(mine.map(tidy), JSON.parse(JSON.stringify(theirs)).map(tidy), `morning ${i}`);
      for (const e of mine) kinds[e.k] = (kinds[e.k] || 0) + 1;
      w.stop();
    }
    assert.ok(kinds.tab > 50 && kinds.lid > 20 && kinds.win > 10, JSON.stringify(kinds));
  } finally { mock.timers.reset(); }
});

test("the page: the notice shows only while it's being recorded; trips are sent on coming back, and kept until the server has them", async () => {
  assert.equal(NOTICE, "Your school records when you leave this lesson.");
  mock.timers.enable({ apis: ["Date", "setTimeout", "setInterval"], now: TUE });
  try {
    const b = browser(), notice = [], sent = [], ahead = 20 * MIN; // this computer's clock is 20 minutes fast
    let reply = async () => null;
    const start = (student = "satest001") => watchLeaving({ student, lesson: "MA-Y8-U1-L1", started: () => true, where: () => { throw new Error("the page's own mistake"); }, cls: () => "class-1", post: (path, body) => { sent.push([path, structuredClone(body)]); return reply(body); }, store: b.store, on: (yes) => notice.push(yes), win: b.window });
    const w = start(), hours = { from: TUE - ahead + MIN, to: TUE - ahead + 31 * MIN, now: TUE - ahead };
    const go = async (long) => { pass(long); await flush(); }, away = async (long) => { b.hide(); await go(long); b.show(); };
    await away(5000);
    w.heed({ ok: true }); // a reply that says nothing about it
    assert.deepEqual([notice, b.kept.size], [[], 0], "until the server says it's on, nothing is noticed");
    w.heed({ leaving: { ...hours, now: hours.now + 5000 } });
    await away(5000);
    assert.deepEqual([notice, b.kept.size], [[], 0], "school starts in a minute");
    await go(MIN);
    assert.deepEqual(notice, [true]);
    await away(45_000);
    await go(1400);
    assert.equal(sent.length, 0);
    await go(200);
    assert.deepEqual([sent[0][0], sent[0][1].cls, sent[0][1].clock, sent[0][1].away.length, sent[0][1].away[0].k], ["/api/lesson/left", "class-1", Date.now(), 1, "tab"]);
    reply = async (body) => ({ done: body.away.map((e) => e.id) });
    await go(MIN); // the reply was lost: it goes again, with the same id
    assert.equal(sent[1][1].away[0].id, sent[0][1].away[0].id);
    await go(5 * MIN);
    assert.equal(sent.length, 2, "and then it's forgotten");
    // school ends while they're away: as today, that one isn't kept
    await go(10 * MIN);
    await away(30 * MIN);
    assert.deepEqual([notice, JSON.parse(b.kept.get("left:satest001:MA-Y8-U1-L1"))], [[true, false], []]);
    await away(10_000);
    assert.equal(JSON.parse(b.kept.get("left:satest001:MA-Y8-U1-L1")).length, 0, "after school");
    // switched off by the school: the notice goes with the next reply
    w.heed({ leaving: { from: Date.now() - 1, to: Date.now() + HOUR, now: Date.now() } });
    b.hide(); w.heed({ leaving: null }); await go(5000); b.show();
    assert.deepEqual([notice, JSON.parse(b.kept.get("left:satest001:MA-Y8-U1-L1"))], [[true, false, true, false], []]);
    // one that couldn't be sent before the page closed goes the next time that student opens the lesson, and not for anyone else
    w.heed({ leaving: { from: Date.now() - 1, to: Date.now() + HOUR, now: Date.now() } });
    b.hide(); await go(3000); b.close(); w.stop();
    sent.length = 0;
    const other = start("satest002"); await go(5000); other.stop();
    assert.equal(sent.length, 0);
    const again = start(); await go(2000); again.stop();
    assert.equal(sent[0][1].away.length, 1);
  } finally { mock.timers.reset(); }
});
