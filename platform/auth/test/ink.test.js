// How writing travels and is drawn (public/ink.js; build step 5, part 4a), with made-up handwriting put through today's real pen
// (PEN in src/lesson.html). No live database here: live_ink.test.js has that.
import { test } from "node:test";
import assert from "node:assert/strict";
import { inkWriter, inkReader, readInk, packInk, player, LONGEST_PIECE, PIECES, NEAR, FAR } from "../public/ink.js";
import { PEN, randomiser, writing } from "../measure/writing.js";

const json = (x) => JSON.parse(JSON.stringify(x));
const same = (a, b, about) => assert.deepEqual(json(a), json(b), about);

// the live database, as far as one page of writing goes
function place() {
  let v = null, at = 1000;
  return {
    put(x) { at++; if (!x) return; if (x.n === undefined) v = { at, ...x }; else { assert.equal(x.id, v.id); assert.ok(!v.more?.[x.id]?.[x.n], "nothing is sent twice"); assert.ok(x.d.length <= LONGEST_PIECE); ((v.more ||= {})[x.id] ||= {})[x.n] = { at, d: x.d }; } },
    get: (where) => where.split("/").reduce((x, k) => x?.[k], v) ?? null, all: () => v,
  };
}
// one line drawn with today's pen, a move at a time. each(line): told as today's page is
function draw(page, pts, { t, gap = 16, each = () => {}, ink = true, colour = "#1D2C7A" }) {
  const cur = { c: colour, w: 3, p: [], ...(ink ? { q: [] } : {}) }, rec = PEN.recorder(cur, { steady: true });
  pts.forEach(([x, y], i) => { rec.add(x, y, t + i * gap, { pointerType: "pen", pressure: 0.4 + 0.1 * Math.sin(i) }); if (i) each(cur, t + i * gap); });
  rec.finish(); PEN.tidy(cur); page.s.push(cur);
  return t + pts.length * gap;
}
const wiggle = (r, n = 20) => { let x = 100 + r() * 500, y = 60 + r() * 700; return Array.from({ length: n }, () => [(x += (r() - 0.4) * 12), (y += (r() - 0.5) * 12)]); };

test("whatever happens on a page, everyone else has exactly the same page: 200 made-up lessons of drawing, rubbing out, undoing, typing and marking", () => {
  let pieces = 0, wholes = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const r = randomiser(seed), pick = (...x) => x[Math.floor(r() * x.length)], db = place(), reader = inkReader();
    let page = { s: [], t: "", h: 1000, mt: [], im: [], set: { pen: "#111111" } }, t = 0, changed = true, last = null;
    const w = inkWriter({ now: () => t }), undo = [], every = pick(NEAR, FAR);
    let sent = -every;
    const send = (force) => { if (!force && t - sent < every) return; sent = t; const x = w.next(() => ({ ...page }), { changed }); changed = false; if (x) (x.n === undefined ? wholes++ : pieces++); db.put(x); const got = reader.read(db.get); if (got) last = got; };
    for (let i = 0; i < 40; i++) {
      t += Math.round(r() * 400);
      const what = r();
      if (what < 0.55) { undo.push(JSON.stringify(page)); t = draw(page, wiggle(r, 2 + Math.floor(r() * 30)), { t, ink: r() < 0.8, colour: pick("#1D2C7A", "#7A2BB5"), each: (cur, at) => { t = at; w.pen(cur, at); send(); } }); if (r() < 0.7) w.pen(null, t); page.v = (page.v || 0) + 1; }
      else if (what < 0.65 && undo.length) page = JSON.parse(undo.pop());
      else if (what < 0.75 && page.s.length) { // the rubber: a line in two, and what went is kept
        const k = Math.floor(r() * page.s.length), x = page.s[k], cut = 2 * Math.floor(x.p.length / 4), part = (a, b) => ({ c: x.c, w: x.w, p: x.p.slice(a, b), ...(x.q ? { q: x.q.slice(a / 2, b && b / 2) } : {}) });
        page.s = [...page.s.slice(0, k), ...(cut > 2 ? [part(0, cut - 2)] : []), part(cut), ...page.s.slice(k + 1)]; (page.gone ||= []).push({ at: t, s: [x], t: undefined });
      }
      else if (what < 0.85) page.t = pick(page.t + "x = 4, so ", page.t.slice(0, -3), page.t.slice(0, 5) + "½ é 😀" + page.t.slice(5), "");
      else if (what < 0.9) page.mt.push({ x: 10, y: 20, tex: "\\frac{1}{2}" });
      else if (what < 0.93) { if (page.mt.length) page.mt[0].x += 5; }
      else if (what < 0.96) page.s.forEach((x) => { x.lk = 1; }); // marked: everything on it is locked
      else if (what < 0.98) delete page.gone; else page.im.push({ x: 1, y: 2, svg: `<svg>${"x".repeat(Math.floor(r() * 6000))}</svg>` });
      changed = true;
      send();
      if (r() < 0.02) w.again(); // it didn't arrive
    }
    w.pen(null, t); changed = true; send(true);
    same(last.page, page, `lesson ${seed}`);
    assert.equal(last.line, null);
    // somebody who opens it now, and the server, get the same
    same(readInk(db.all()).page, page);
    same(readInk({ id: "x", at: 1, data: packInk(page) }).page, page);
  }
  assert.ok(pieces > 3000 && wholes < pieces / 5, `${pieces} pieces, ${wholes} whole pages`);
});

test("a line that's being drawn is seen as far as it has got, and what's sent for it is never sent again when the pen lifts", () => {
  let t = 0; const page = { s: [] }, w = inkWriter({ now: () => t }), db = place(), reader = inkReader(), lengths = [];
  const send = (changed) => { const x = w.next(() => page, { changed }); db.put(x); if (x?.d) lengths.push(x.d.length); return reader.read(db.get); };
  send(true);
  const pts = Array.from({ length: 120 }, (_, i) => [100 + i * 3, 200 + 40 * Math.sin(i / 9)]);
  let raw, seen, sent = 0;
  draw(page, pts, { t, each: (cur, at) => { t = at; w.pen(cur, at); raw = json(cur); if (t - sent >= NEAR) { sent = t; seen = send(false); same(seen.line, cur, "as far as it's got"); assert.deepEqual([seen.changed, seen.page.s.length], [false, 0]); } } });
  w.pen(null, t);
  seen = send(true);
  same(seen.page, page, "the finished line is exactly the page's own");
  assert.ok(page.s[0].p.length < raw.p.length * 0.8, "today's pen has dropped points");
  assert.ok(lengths.at(-1) < 120, `the last piece finishes it: ${lengths.at(-1)} characters`);
  assert.equal(w.next(() => page), null, "nothing new: nothing sent");
});

test("a page of handwriting takes less than a third of the space today's does", () => {
  const strokes = writing(60, { seed: 3 }).map((s) => { const x = { c: s.c, w: s.w, p: [], q: [] }; for (let i = 0; i < s.pts.length; i += 4) { x.p.push(s.pts[i], s.pts[i + 1]); x.q.push(s.pts[i + 2]); } return PEN.tidy(x); });
  const page = { s: strokes }, ratio = JSON.stringify(page).length / packInk(page).length;
  assert.ok(ratio > 3, `${ratio.toFixed(1)} times smaller`);
});

test("strokes the page changes in place are noticed, and a page that fails part-way leaves nothing half sent", () => {
  const page = { s: [{ c: "#111111", w: 3, p: [1, 2, 3, 4], q: [20, 21] }, { c: "#111111", w: 3, p: [[1, 2]] }], t: "" }, w = inkWriter(), db = place(), reader = inkReader();
  const send = (more) => { db.put(w.next(() => page, more)); return reader.read(db.get); };
  same(send().page, page);
  for (let i = 0; i < page.s[0].p.length; i++) page.s[0].p[i] += 10; // moved
  same(send().page, page);
  page.s[0].q[1] = 30; page.s[1].p[0][0] = 9; page.s[0].c = "#222222";
  same(send().page, page);
  page.t = "more";
  for (const all of [false, true]) assert.throws(() => w.next(() => { throw new Error("the page's own mistake"); }, { all }));
  same(send().page, page);
  // the page's own list is never changed, and the page given out isn't changed by what comes later
  const before = json(page), got = reader.read(db.get).page; page.s.push({ c: "#111111", w: 3, p: [5, 5, 6, 6], q: [20, 20] }); send();
  same(got, before);
});

test("too much to send live is said once, and sent again when it fits; a long page is sent again whole now and then", () => {
  let text = "x".repeat(95_001), t = 0; const w = inkWriter({ now: () => t }), give = () => ({ s: [], t: text });
  const { id, ...more } = w.next(give);
  assert.deepEqual([more, typeof id, w.long], [{ long: true }, "string", true]);
  assert.equal(w.next(give), null);
  assert.deepEqual(inkReader().read((k) => ({ id, at: 5, long: true })[k] ?? null), { long: true, at: 5 });
  text = "short now";
  const now = w.next(give);
  assert.deepEqual([readInk({ at: 1, ...now }).page.t, w.long], ["short now", false]);
  text = "y".repeat(LONGEST_PIECE + 10);
  assert.ok(w.next(give).data, "too much for one piece: the whole page");
  // more than it can hold, a little at a time
  const small = inkWriter({ longest: 3000, now: () => t }), page = { s: [], t: "" };
  let whole = 0; for (let i = 0; i < 400; i++) { page.t = page.t.length > 900 ? "" : page.t + `${i} and ${i * 7}`; if (small.next(() => page)?.data) whole++; }
  assert.ok(whole > 3 && whole < 40, `${whole} whole pages`);
  const many = inkWriter({ now: () => t }), counts = { data: 0, d: 0 };
  for (let i = 0; i < PIECES + 5; i++) { page.t = String(i); counts[many.next(() => page).data ? "data" : "d"]++; }
  assert.deepEqual(counts, { data: 2, d: PIECES + 3 });
});

test("a page that has been tampered with is never shown, and nothing in it can do harm", () => {
  const page = { s: [{ c: "#111111", w: 3, p: [1, 2, 3, 4], q: [20, 21] }], t: "hello" }, data = packInk(page), r = randomiser(8);
  for (const bad of ["", "?", "~", "S", "A", data + "S", data.slice(0, -4), "AR" + "zzzzzzzzzz", "ASAAg", "ASAA________", data + "K99999999", 5, null, {}, "x".repeat(50_000)]) {
    const got = readInk({ id: "a", at: 1, data: bad });
    if (!got.long) assert.ok(Array.isArray(got.page.s), JSON.stringify(bad)?.slice(0, 30));
  }
  for (let i = 0; i < 3000; i++) { const k = Math.floor(r() * data.length); const got = readInk({ id: "a", at: 1, data: data.slice(0, k) + String.fromCharCode(40 + r() * 85) + data.slice(k + 1) }); assert.ok(got.long || Array.isArray(got.page.s)); }
  readInk({ id: "a", at: 1, data: "AR" + ((s) => "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef"[(s.length * 2) & 31 | 0] && s)("") }); // cut short
  const evil = inkWriter().next(() => JSON.parse('{"s":[],"__proto__":{"admin":true}}')).data;
  assert.equal(readInk({ id: "a", at: 1, data: evil }).page.admin, undefined);
  assert.equal({}.admin, undefined);
  assert.equal(readInk(null), null);
});

// ---------- drawing it ----------

// a minute of made-up handwriting, sent every so often over made-up wifi, and watched at 60 frames a second.
// -> for each point: when it was written, and when it was shown
function watch({ every = NEAR, seconds = 40, delay = () => 40, seed = 1, from = 0, wholeAt = [], start = 0 }) {
  const strokes = writing(seconds, { seed }).map((s) => ({ ...s, pts: s.pts.map((x, i) => (i % 4 === 3 ? x + start : x)) })), page = { s: [] }, db = place(), reader = inkReader(), show = player({ every });
  let t = 0; const w = inkWriter({ now: () => t }), mail = [], shown = [], written = [];
  for (const s of strokes) for (let i = 0; i < s.pts.length; i += 4) written.push(s.pts[i + 3]);
  let k = 0, i = 0, cur = null, changed = true, arrived = 0, joined = false, frames = 0, all = 0, drawn = 0;
  seconds += start / 1000;
  for (t = 0; t < seconds * 1000 + 3000; t++) {
    while (k < strokes.length && strokes[k].pts[4 * i + 3] <= t) { // the pen moves
      const s = strokes[k].pts;
      cur ||= { c: "#1D2C7A", w: 3, p: [], q: [] };
      cur.p.push(s[4 * i], s[4 * i + 1]); cur.q.push(s[4 * i + 2]); w.pen(cur, t);
      if (4 * ++i >= s.length) { page.s.push(cur); w.pen(null, t); cur = null; changed = true; k++; i = 0; }
    }
    if (t % every === 0) { const x = w.next(() => page, { changed, all: wholeAt.includes(t) }); changed = false; if (x) { arrived = Math.max(arrived, t + delay(t)); mail.push([arrived, x]); } }
    let came = false;
    while (mail.length && mail[0][0] <= t) { db.put(mail.shift()[1]); came = true; }
    if (t < from) continue;
    if (came || !joined) { const got = reader.read(db.get); if (got) { joined = true; if (got.news.all || got.news.ops.length) show.add("ada", got.news, t); } }
    if (t % 16 === 0) {
      const f = show.frame(t), me = f.people.get("ada");
      if (!me) continue;
      frames++; if (f.changed === "all") all++;
      if (f.changed === "ink") drawn += f.fresh.reduce((n, s) => n + s.p.length / 2, 0);
      const n = me.page.s.reduce((x, s) => x + s.p.length / 2, 0) + (me.line ? me.line.p.length / 2 : 0);
      while (shown.length < n) shown.push(t);
    }
  }
  return { written, shown, page, last: show.frame(1e9).people.get("ada"), all, drawn, points: written.length, strokes };
}
const lags = ({ written, shown }) => shown.map((t, i) => t - written[i]);
const spread = (list) => { const s = [...list].sort((a, b) => a - b); return { low: s[Math.floor(s.length * 0.05)], mid: s[s.length >> 1], high: s[Math.floor(s.length * 0.95)], most: s.at(-1) }; };

test("near real time: every point is drawn in order at the speed it was written, about a quarter of a second behind", () => {
  for (const seed of [1, 2, 3]) {
    const seen = watch({ seed }), lag = spread(lags(seen).slice(200));
    same(seen.last.page, seen.page, "and it all arrives");
    assert.ok(lag.mid > 200 && lag.mid < 290, `${lag.mid} ms behind`);
    assert.ok(lag.high - lag.low <= 34, `the same all the way through, to within two frames: ${JSON.stringify(lag)}`);
    assert.ok(seen.all <= 1, "the page is drawn once: after that, only what's new");
    assert.ok(seen.drawn < seen.points * 2.5, `${seen.drawn} points drawn for ${seen.points}`);
  }
});

test("every 1.5 seconds: just as smooth, about 1.6 seconds behind", () => {
  const seen = watch({ every: FAR }), lag = spread(lags(seen).slice(300));
  assert.ok(lag.mid > 1580 && lag.mid < 1680, `${lag.mid} ms behind`);
  assert.ok(lag.high - lag.low <= 34, JSON.stringify(lag));
  same(seen.last.page, seen.page);
});

test("uneven wifi: nothing is drawn early, out of order or in jumps within a line, and it catches up between strokes", () => {
  const r = randomiser(4), jitter = watch({ delay: () => 30 + r() * 120 });
  let k = 0;
  for (const s of jitter.strokes) { // inside one line, the time between points is as it was written
    const n = s.pts.length / 4, a = jitter.shown.slice(k, k + n), b = jitter.written.slice(k, k + n);
    if (k > 300) assert.ok(Math.abs(a.at(-1) - a[0] - (b.at(-1) - b[0])) <= 120, `a line took ${a.at(-1) - a[0]} ms to draw, and ${b.at(-1) - b[0]} to write`);
    k += n;
  }
  for (let i = 1; i < jitter.shown.length; i++) assert.ok(jitter.shown[i] >= jitter.shown[i - 1]);
  assert.ok(lags(jitter).every((x) => x > 0), "never before it was written");
  // a stop of three seconds in the wifi: then it's all there, and soon only a quarter of a second behind again
  const stop = watch({ delay: (t) => (t > 15_000 && t < 18_000 ? 18_000 - t + 40 : 40) }), behind = stop.written.map((t, i) => [t, stop.shown[i] - t]);
  same(stop.last.page, stop.page);
  assert.ok(Math.max(...behind.filter(([t]) => t > 19_500).map(([, x]) => x)) < 1500, "not left far behind");
  assert.ok(spread(behind.filter(([t]) => t > 24_000).map(([, x]) => x)).mid < 290, "and back to normal");
});

test("opened part-way through: the page as it is now, at once, and then as it's written", () => {
  const seen = watch({ from: 20_000 });
  const before = seen.shown.filter((t, i) => seen.written[i] < 19_800);
  assert.ok(before.length > 300 && before.every((t) => t < 20_050), "nothing from before is played back");
  assert.ok(spread(lags(seen).slice(before.length + 100)).mid < 290);
  same(seen.last.page, seen.page);
});

test("the whole page is sent again part-way through a stroke: nobody can tell", () => {
  const seen = watch({ wholeAt: [10_000, 17_000, 17_125, 26_500] }), lag = spread(lags(seen).slice(200));
  same(seen.last.page, seen.page);
  assert.ok(lag.mid < 290 && lag.most <= lag.mid + 160 && lag.low > 150, JSON.stringify(lag)); // at worst, one sending's worth of the line comes at once
  assert.ok(seen.all <= 5);
});

test("a hidden tab that draws nothing for ten minutes: it's all there when it's looked at", () => {
  const page = { s: [] }, db = place(), reader = inkReader(), show = player(); let t = 0; const w = inkWriter({ now: () => t, longest: Infinity });
  db.put(w.next(() => page)); show.add("ada", reader.read(db.get).news, 40);
  for (const s of writing(600, { seed: 5 })) {
    const cur = { c: "#1D2C7A", w: 3, p: [], q: [] };
    for (let i = 0; i < s.pts.length; i += 4) { t = s.pts[i + 3]; cur.p.push(s.pts[i], s.pts[i + 1]); cur.q.push(s.pts[i + 2]); w.pen(cur, t); }
    page.s.push(cur); w.pen(null, t);
    db.put(w.next(() => page)); const got = reader.read(db.get); show.add("ada", got.news, t + 40);
  }
  const f = show.frame(t + 5000);
  assert.equal(f.changed, "all");
  same(f.people.get("ada").page, page);
});

test("opened long before anything is written: the first stroke isn't held back", () => {
  const seen = watch({ start: 30_000, seconds: 15 }), lag = spread(lags(seen).slice(0, 200));
  assert.ok(lag.mid > 200 && lag.high < 290, JSON.stringify(lag));
});

test("something that moves on the page goes with where it was and when, each place once, and is drawn moving at the same speed", () => {
  let t = 0; const db = place(), reader = inkReader(), show = player({ every: FAR }), page = { s: [], y: 0, sec: "a", away: false }, w = inkWriter({ now: () => t }), send = (x) => { const d = w.next(() => ({ ...page }), x); db.put(d); const r = reader.read(db.get); if (d) show.add("", r.news, t); return [d, r]; };
  send();
  for (t = 1000; t <= 1500; t += 50) { page.y = t - 1000; w.moved({ y: page.y }, ["y"]); }
  page.sec = "b"; page.t = "typed"; w.moved({ sec: "b", y: 500 }, ["y"], (t = 2000));
  t = 2100; const [d, r] = send({ at: 1800 });
  assert.ok(d.d.length < 110, `${d.d.length} characters for 11 places`);
  same(r.page, page); same(r.news.ops.filter((x) => x.a === "N").map((x) => [x.t, x.v]), Array.from({ length: 10 }, (_, i) => [1050 + i * 50, 50 + i * 50]));
  assert.deepEqual(r.news.ops.filter((x) => x.a === "R").map((x) => [x.t, x.news[0][0]]), [[1800, "t"], [2000, "sec"]], "and when the rest happened");
  assert.equal(send()[0], null, "none of it goes twice");
  // 1.58 s behind: every frame is where it was then
  for (let now = 2100; now < 3300; now += 16) {
    const f = show.frame(now).people.get(""), at = now - 1580, y = f.moving.y ?? f.page.y;
    if (at < 1050) assert.ok(y >= 0 && y <= 50, `${now}: ${y}, still on the way to the first place`); // setting off, up to 120 ms before it was first seen to have moved
    else assert.ok(Math.abs(y - Math.min(500, at - 1000)) <= 1, `${now}: ${y}`);
  }
  assert.equal(show.frame(5000).more, false);
});

test("a student opened large part-way through a scroll is shown as they are now, and what moves can't harm the page", () => {
  let t = 0; const db = place(), reader = inkReader(), show = player({ every: FAR }), w = inkWriter({ now: () => t }); let y = 0;
  const send = (page) => { db.put(w.next(() => page ?? { s: [], y })); const r = reader.read(db.get); show.add("", r.news, t); return r; };
  send(); for (t = 100; t <= 1500; t += 50) w.moved({ y: (y = t) }, ["y"]);
  send(); assert.equal(show.frame(t).people.get("").page.y, 0); show.hurry("", t); assert.equal(show.frame(t).people.get("").page.y, 1500); assert.equal(show.frame(t).more, false);
  // places for the strokes, or for something every object has, change nothing else
  const bad = (d) => { const r = inkReader(), v = { id: "abcd", at: 1, data: db.get("data"), more: { abcd: { 0: { at: 1, d } } } }; return r.read((where) => where.split("/").reduce((x, k) => x?.[k], v) ?? null); };
  same(bad("AMCsCAAC").page?.s ?? [], []); const r = bad("AMS__proto__CAC"); assert.equal({}.y, undefined); assert.ok(r.long || Array.isArray(r.page.s));
  for (const d of ["AM", "AMC", "AMCy", "AMCy-", "AMCy//////////", "AT", "ATT"]) { const r = bad(d); assert.ok(r.long || r.page, d); }
});
