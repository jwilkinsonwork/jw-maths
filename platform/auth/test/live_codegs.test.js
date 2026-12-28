// "Opened lesson" and "Closed lesson", side by side with today's: made-up students open lessons, close their lids, come back,
// refresh and use two Chromebooks, in the real src/live/Code.gs (read, never changed; run here with pretend Google
// services) and on this server. The two records must match, row by row: what, which lesson, when and how many minutes.
// Today's page checks in every few seconds. The new one doesn't: it opens, closes, and stays connected to the live database.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { start, auth, invoke, liveDb } from "./harness.js";
import { peopleOf } from "./live_people.js";
import { buildApp } from "../src/app.js";
import { dayOf } from "../src/london.js";
import { dice, toToday, fromToday } from "./today.js";

const MIN = 60_000;
let clock = Date.now(); // both servers', in made-up time from now on
let t, app, c8, ids;
before(async () => {
  t = await start();
  app = buildApp({ db: t.db, auth, live: t.live, now: () => clock });
  c8 = t.data.a.classes.c8.id;
  const is = peopleOf(t);
  ids = [await is.student("acode001xx"), await is.student("acode002xx"), await is.student("acode003xx")];
  await t.admin.query("delete from sign_ins where what <> 'Signed in'");
  await t.admin.query("delete from lesson_visits");
});
after(async () => t && t.stop());

function codeGs() {
  const rows = [], kept = new Map();
  class Clock extends Date { constructor(...a) { if (a.length) super(...a); else super(clock); } static now() { return clock; } }
  const get = (k) => { const x = kept.get(k); return x && x.until > clock ? x.v : null; };
  const cache = { get, put: (k, v, s = 600) => { kept.set(k, { v, until: clock + s * 1000 }); }, remove: (k) => { kept.delete(k); },
    getAll: (ks) => Object.fromEntries(ks.filter((k) => get(k) !== null).map((k) => [k, get(k)])), putAll: (o, s) => Object.entries(o).forEach(([k, v]) => cache.put(k, v, s)), removeAll: (ks) => ks.forEach(cache.remove) };
  const ctx = { console, Date: Clock,
    CacheService: { getScriptCache: () => cache },
    LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock: () => {}, releaseLock: () => {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => null, setProperty: () => {} }) } };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL("../../../src/live/Code.gs", import.meta.url), "utf8"), ctx);
  ctx.sheetOf = (name) => { assert.equal(name, "Sign-ins"); return { appendRow: (r) => rows.push(r) }; };
  return { rows, beat: (name, lesson, kind) => { const r = ctx.beat({ t: kind, lesson: toToday(lesson), cls: "8X2", name }); assert.equal(r.ok, true); } };
}

test("60 made-up mornings of opening, closing, lids shut, refreshing and second Chromebooks: the same record as Code.gs", async () => {
  const old = codeGs();
  let n = 0, closed = 0, twoPages = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const roll = dice(seed), upTo = (k) => Math.floor(roll() * k);
    const who = ids[seed % ids.length], name = t.data.a.students.find((s) => s.id === who.id).name, lesson = `MA-Y8-U${1 + seed}-L1`; // a fresh lesson each time
    // a real clock's midnight mustn't fall in the middle: start at 9am tomorrow or later, by whole days
    clock = Date.parse(`${dayOf(Date.now() + 24 * 60 * MIN)}T09:00:00Z`) + seed * 1000;
    const pages = new Map(); // page id -> asleep since, or null
    const at = () => `schools/testa/${dayOf(clock)}/live/${c8}/${lesson}/here/${who.id}`;
    const ask = async (path, page) => { const r = await invoke(app.api, { path, token: who.token, body: { lesson, page } }); assert.equal(r.json.ok, true, JSON.stringify(r.json)); };
    // what a page does as it opens, or comes back after a minute or more: tells the server, then says it's connected
    const opens = async (page) => { await ask("/live/open", page); await liveDb.ref(`${at()}/${page}`).set({ at: clock }); pages.set(page, null); old.beat(name, lesson, "beat"); };
    const awake = () => [...pages].filter(([, since]) => since === null).map(([p]) => p);
    for (let step = 0; step < 14; step++) {
      // time goes by: today's awake pages check in each minute (nobody's record changes)
      for (let m = 1 + upTo(roll() < 0.3 ? 50 : 12); m > 0; m--) { clock += MIN; if (awake().length) old.beat(name, lesson, "beat"); }
      const what = upTo(6), page = [...pages.keys()][upTo(pages.size || 1)];
      if (!pages.size || (what === 0 && pages.size < 2)) { await opens(`page-${seed}-${step}-x`); if (pages.size > 1) twoPages++; }
      else if (what === 1 || what === 2) { // closed, or refreshed: the page says so, and the live database sees it go
        if (pages.get(page) !== null) continue; // asleep: it can't
        pages.delete(page);
        await liveDb.ref(`${at()}/${page}/gone`).set(clock);
        await ask("/live/close", page);
        old.beat(name, lesson, "bye"); closed++;
        if (awake().length) old.beat(name, lesson, "beat"); // another page of theirs checks in straight after
        if (what === 2) await opens(`page-${seed}-${step}-y`);
      } else if (what === 3 && pages.get(page) === null) { // the lid is shut
        pages.set(page, clock);
        await liveDb.ref(`${at()}/${page}/gone`).set(clock);
      } else if (pages.get(page)) { // and opened again
        await opens(page);
      }
    }
    const today = old.rows.splice(0).map((r) => [r[3], fromToday(r[4]), r[5] === "" ? null : r[5], r[0].getTime()]);
    const ours = (await t.admin.query("select what, lesson_id, minutes, at from sign_ins where student_id = $1 and lesson_id = $2 order by at, what desc", [who.id, lesson])).rows.map((r) => [r.what, r.lesson_id, r.minutes, r.at.getTime()]);
    const inOrder = (rows) => [...rows].sort((a, b) => a[3] - b[3] || (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0));
    assert.deepEqual(inOrder(ours), inOrder(today), `morning ${seed}`);
    n += today.length;
  }
  assert.ok(n > 150 && closed > 60 && twoPages > 15, `enough happened: ${n} rows, ${closed} closed, ${twoPages} with two pages`);
});
