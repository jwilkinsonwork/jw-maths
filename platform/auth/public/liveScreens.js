// Live screens, its Grid and the notepads wall (build step 5, part 4b): for the lesson and staff pages to copy, and used by live.js and
// the tests, which compare it with today's lesson page. Nothing here draws anything or talks to anything.
// Decisions: platform/DECISIONS.md, "Decided for part 4" and "How part 4b works".
//
//   screenWriter    the student's page: where they are in the lesson and what's on it, as one page of writing (ink.js)
//   screenReader    the teacher's page: one student's screen, played back as it happened, a moment behind
//   placer          where to put the copy of a student's page, so that it lines up with theirs
//   marker          "Catching up" and "Not responding"
//   connecting      the bar while the screens are coming in
//   awayOf          the words over a student who's opened large but isn't on the lesson
//   gridOf          the Grid: a row for each student, a column for each question
//   questionOf      one question in the Grid: how many got it, and who's still wrong
//   wrongAnswers    the wrong answers to it, grouped
//   wallOf          the notepads wall: each student's latest notepad
//
// Everything a student's page sends could have been changed by them. Numbers are kept within reason here; escape the words.
import { inkReader, inkWriter, player, FAR } from "./ink.js";

// ---------- what's sent ----------
//
// The student's screen is a page of writing. s: the strokes on their whiteboard tab. Where they are (below). And everything in
// their saved work that the lesson is drawn from, each under ":" and its name; marking on their notepads under "~", what it is, and the notepad.
// Their notepads aren't in it: they go in their own places, as in part 4a, and once.
const MOVING = ["y", "npy"]; // these are played back along the way they went
// never sent: who they are (the live database holds no names or codes), and what no part of the lesson is drawn from
const LEFT_OUT = new Set(["code", "name", "cls", "owner", "np", "npFb", "boards", "wbLog", "savedAt", "npLast"]);

const between = (v, least, most, or = least) => (Number.isFinite(v) ? Math.min(most, Math.max(least, v)) : or);
const words = (v, longest) => (typeof v === "string" ? v.slice(0, longest) : "");
// Where they are: the size of their window (w, h), how far they've scrolled (y), the part of the lesson (sec), the notepad they have open
// (np) and how far they've scrolled in it (npy), whether they're elsewhere (away), the size of their whiteboard (wbw, wbh), and what's at
// the top of their screen: a = { p: the way to it from the lesson's sections, r: how far down the window it was, y: when they'd scrolled this far }
export function viewOf(v, moving = {}) {
  v = { a: v.a, w: v.w, h: v.h, y: v.y, sec: v.sec, np: v.np, npy: v.npy, away: v.away, wbw: v.wbw, wbh: v.wbh, ...moving };
  const y = between(v.y, 0, 1e5), a = v.a && Array.isArray(v.a.p) ? { p: v.a.p.slice(0, 4).map((i) => Math.round(between(i, 0, 5000))), r: between(v.a.r, -1e5, 1e5, 0), y: between(v.a.y ?? v.y, 0, 1e5) } : null;
  return { w: between(v.w, 200, 8000, 1366), h: between(v.h, 200, 8000, 768), y, sec: words(v.sec, 24), np: words(v.np, 60), npy: between(v.npy, 0, 1e5), away: v.away === true, wbw: between(v.wbw, 0, 4000), wbh: between(v.wbh, 0, 4000), a };
}
function flat(state) {
  const out = {};
  for (const [k, v] of Object.entries(state || {})) if (!LEFT_OUT.has(k) && v !== undefined) out[`:${k}`] = v;
  for (const [place, fb] of Object.entries(state?.npFb || {})) for (const [k, v] of Object.entries(fb || {})) if (v !== undefined) out[`~${k} ${place}`] = v;
  return out;
}
const isWork = (k) => k[0] === ":" || k[0] === "~";
const own = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: true, configurable: true, writable: true });
// and back again: today's saved work, without what's left out
function unflat(page) {
  const state = {}, npFb = {};
  for (const [k, v] of Object.entries(page)) {
    if (k[0] === ":") own(state, k.slice(1), v);
    else if (k[0] === "~") { const i = k.indexOf(" "), place = k.slice(i + 1); if (!Object.hasOwn(npFb, place)) own(npFb, place, {}); own(npFb[place], k.slice(1, i), v); }
  }
  return Object.keys(npFb).length ? { ...state, npFb } : state;
}

// view, work and board: functions giving today's MIRRORSEND.view() with anchor() as a and the whiteboard's size, the saved work (state), and
// the whiteboard's strokes (WB)
const AGAIN = 15_000; // too much to send live: tried again this often
export function screenWriter({ view, work, board = () => [], longest, now = () => performance.now() }) {
  const w = inkWriter({ longest, now }), made = new WeakMap();
  let is = viewOf(view()), at = now(), line = null, workedAt = at, short = false, triedAt = -Infinity;
  const half = (x) => Math.round(2 * x) / 2;
  const stroke = (s) => { // today's whiteboard has its points in pairs, to a tenth
    let x = made.get(s);
    if (!x || x.p.length > 2 * s.pts.length) made.set(s, (x = { tool: s.tool, col: s.col, size: s.size, p: [] }));
    for (let i = x.p.length / 2; i < s.pts.length; i++) x.p.push(half(s.pts[i][0]), half(s.pts[i][1]));
    return x;
  };
  const give = () => ({ s: (board() || []).filter((s) => s !== line && s.pts?.length).map(stroke), ...is, ...(short ? { long: true } : flat(work())) });
  return {
    get np() { return is.np; }, // the notepad they have open
    get long() { return short; },
    // where they are has changed. -> whether it really has
    moved() {
      const next = viewOf(view()), { a, ...rest } = next, changed = JSON.stringify(next) !== JSON.stringify(is);
      is = next; at = now();
      w.moved(rest, MOVING, at);
      return changed;
    },
    worked() { workedAt = now(); },
    // on the whiteboard: each time the pen moves, and with nothing when it lifts. watched: whether it's being sent
    drawing(s = null, watched = true) { line = s; if (watched || w.midway) w.pen(s ? stroke(s) : null); },
    // what to send now, as inkWriter gives it. changed: whether their work or whiteboard has, since the last time
    next({ changed = true } = {}) {
      if (short && changed && now() - triedAt > AGAIN) short = false;
      w.moved({ a: is.a }, [], at);
      const x = w.next(give, { changed, at: workedAt });
      if (!x?.long) return x;
      short = true; triedAt = now(); // the teacher's page shows their saved copy, in the right place
      return w.next(give, { all: true });
    },
    again() { w.again(); if (line) w.pen(stroke(line)); },
  };
}

// ---------- one student's screen, on the teacher's page ----------

// every: a function giving how often it's sent, in milliseconds
export function screenReader({ every = () => FAR } = {}) {
  const reader = inkReader(), show = player({ every, still: () => true }), all = new Map(); // all: their notepads
  let got = false, long = false, copy = null; // copy: what they last saved
  let shown = null, version = null, work = null, isSaved = null, pads = null;

  function read(place, x, now) {
    let p = all.get(place);
    if (!p) all.set(place, (p = { reader: inkReader(), show: player({ every }), is: null, label: "", was: null }));
    const r = p.reader.read(x.get), had = p.is;
    if (r?.page) p.show.add("", r.news, now); else if (!r) p.show.set("", null);
    if (!r || !had || r.changed || !r.page !== !had.page) pads = null;
    p.is = r; p.label = x.label || "";
  }
  const savedPad = (place) => { const page = copy?.work.np?.[place]; return page ? { ...page, set: page.set ?? copy.work.npSet ?? null } : null; };
  function notepad(place, now) {
    const p = all.get(place);
    if (!p?.is) return null;
    if (p.is.long) { const changed = p.was === copy ? null : "all"; p.was = copy; return { place, label: p.label, page: savedPad(place), line: null, changed, fresh: [], more: false, saved: copy?.savedAt ?? null }; }
    const f = p.show.frame(now), x = f.people.get("");
    return { place, label: p.label, page: x?.page ?? null, line: x?.line ?? null, changed: f.changed, fresh: f.fresh, more: f.more };
  }
  const padsNow = () => {
    const out = {};
    if (isSaved) for (const place of Object.keys(copy?.work.np || {})) own(out, place, savedPad(place));
    for (const [place, { is }] of all) if (is?.page) own(out, place, is.page); else if (is?.long && savedPad(place)) own(out, place, savedPad(place));
    return out;
  };
  return {
    get got() { return got; },
    get long() { return long || [...all.values()].some((p) => p.is?.long); }, // something's too much to send live: their saved copy is needed
    // each time something of theirs has changed in the live database. get(where): what's there now, or null. -> whether there's anything
    screen(get, now) {
      const r = reader.read(get);
      if (!r?.page) return false; // gone: what was there stays on the screen
      got = true; long = r.page.long === true;
      show.add("", r.news, now);
      return true;
    },
    // the notepads that are being followed, all of them: { <notepad>: { get, label } }
    notepads(those, now) {
      for (const place of [...all.keys()]) if (!Object.hasOwn(those, place)) { all.delete(place); pads = null; }
      for (const [place, x] of Object.entries(those)) read(place, x, now);
    },
    // the last work they saved, from the server: { savedAt, work }
    saved(x) { copy = x.savedAt ? x : null; pads = null; if (isSaved) work = null; },
    // shows at once everything that has come: they've just been opened large
    hurry(now) { show.hurry("", now); for (const p of all.values()) p.show.hurry("", now); },
    // a notepad, to draw now: { place, label, page, line, changed, fresh, more }, as look() gives it. null: there isn't one
    notepad,
    // What to draw now, or null: nothing has come yet.
    //   view: where they are, as viewOf() has it. null: only their saved copy can be shown
    //   work: today's state, without who they are and without np. The same object until something in it changes
    //   pads: np: each of their notepads as it is now. The same object until something on one is finished
    //   board: their whiteboard: { s, line, changed, fresh }. pad: the notepad they have open, as notepad() gives it, or null
    //   saved: when the work was saved, if it's the saved copy. more: there's more to come
    // blocked: their page can't reach the live database, so whatever came before is old
    frame(now, blocked = false) {
      const f = show.frame(now), x = blocked ? undefined : f.people.get("");
      if (!x && !copy) return null;
      const last = shown, fromCopy = !x || x.page.long === true;
      shown = x?.page ?? null;
      if (isSaved !== fromCopy) { isSaved = fromCopy; work = pads = null; }
      if (x && x.version !== version) {
        version = x.version;
        if (!isSaved && (!last || Object.keys({ ...last, ...shown }).some((k) => isWork(k) && shown[k] !== last[k]))) work = null;
      }
      if (!work) { const { np, code, ...rest } = isSaved ? copy?.work ?? {} : unflat(shown); work = rest; }
      pads ||= padsNow();
      const view = x ? viewOf(shown, x.moving) : null, pad = view?.np ? notepad(view.np, now) : null;
      return { view, work, pads, board: { s: shown?.s ?? [], line: x?.line ?? null, changed: f.changed, fresh: f.fresh }, pad, saved: isSaved ? copy?.savedAt ?? null : null, more: f.more || !!pad?.more };
    },
  };
}

// Where to put the copy of a student's page. Things can be a little taller or shorter on the teacher's computer, so it's lined up by what
// was at the top of the student's screen, and any difference is taken up gradually.
//   topOf(p): how far down the copy that part of it is (p: the way to it from the lesson's sections), or null if it isn't there
//   again: the copy has just been drawn again. -> how far down to move it (up is negative)
const EASE = 250;
export function placer() {
  let was = null, from = 0, to = 0, since = -Infinity;
  return (view, topOf, now, again = false) => {
    const { a, y } = view, key = JSON.stringify(a), part = Math.min(1, (now - since) / EASE), at = from + (to - from) * part;
    if (again || key !== was) {
      const first = again || was === null, top = a ? topOf(a.p) : null, right = typeof top === "number" ? a.r + a.y - top : first ? 0 : to;
      was = key;
      if (first) { from = to = right; return right - y; }
      if (right !== to) { from = at; to = right; since = now; }
    }
    return at - y;
  };
}

// ---------- the markers ----------

// How long without a word from a student's page before it's marked, and how many good updates clear it (J, 28 Dec 2026)
export const WARN = 4000, DEAD = 8000, GOOD = 3;
// -> 0: nothing. 1: Catching up. 2: Not responding
export function marker({ warn = WARN, dead = DEAD, good = GOOD } = {}) {
  let level = 0, n = 0, last = null;
  return {
    get level() { return level; },
    heard(now) { if (level) { n = now - last < warn ? n + 1 : 1; if (n >= good) level = 0; } last = now; },
    // paused: their lesson is on a hidden tab, where the browser holds back what a page can send
    tick(now, paused = false) {
      if (last === null) return level;
      if (paused) { last = now; level = 0; return 0; }
      const age = now - last, is = age > dead ? 2 : age > warn ? 1 : 0;
      if (is > level) { level = is; n = 0; }
      return level;
    },
  };
}

// ---------- the screens round the edges ----------

// students: those shown (studentsOf). got: how many screens have come. since: when Live screens was opened, and now. listed: whether
// who's in the class has come in. -> { part: 0 to 100, say, done }
export function connecting({ listed, students = [], got = 0, since, now }) {
  if (!listed && now - since < 6000) return { part: Math.min(35, (35 * (now - since)) / 3000), say: "Finding who's in the lesson…", done: false };
  const of = students.length;
  if (!of) return { part: 100, say: "Connected: no students have joined yet", done: true };
  if (got >= of) return { part: 100, say: `Connected: ${of} screen${of === 1 ? "" : "s"}`, done: true };
  if (now - since > 25_000) return { part: 100, say: "Connected", done: true };
  return { part: 35 + (65 * got) / of, say: `Loading students' screens: ${got} of ${of}`, done: false };
}

// s: one of studentsOf()'s. f: what frame() gave. -> the words, or "" if they're on the lesson
export const awayOf = (s, f) => (s.status === "blocked" ? `${s.name}'s page can't connect live. This is their last saved work, so it may be a little behind.`
  : s.status === "gone" ? `${s.name} isn't connected to the lesson right now.`
    : s.status === "away" || f?.view?.away ? `${s.name} isn't on the lesson right now: they've switched to another tab or window.` : "");

// ---------- the Grid ----------

const byName = (a, b) => a.name.localeCompare(b.name);
// their questions: { <question>: [how it went, wrong tries] }. How it went: 1 right first time, 2 right after a wrong try, 3 tried and still
// wrong, 4 waiting for marking, 5 answered (no right or wrong), 0 not tried yet
export function cellsOf(s) {
  const out = new Map();
  if (s.rk) s.rk.split(",").forEach((k, i) => { if (k) out.set(k, [Number(s.g[i]) || 0, Number(s.gw[i]) || 0]); });
  return out;
}
const NONE = [0, 0];

// students: from studentsOf(). sort: "name", "red" (most still wrong first) or "far" (fewest tried first)
// -> { questions: [their ids, in the lesson's order],
//      rows: [{ student, cells: [[how it went, wrong tries, the number to show]], now: which question they're on (its place, or -1), old: their page
//        doesn't say how each question went, so ask them to refresh }],
//      foot: [{ tried, right: % of those who tried, or null, reteach: 3 or more have tried and 40% or more are still wrong }] }
export function gridOf(students, { sort = "name" } = {}) {
  const rows = students.map((student) => ({ student, cells: cellsOf(student), old: !student.rk && !student.blocked })), questions = [];
  for (const r of rows) {
    let at = -1;
    for (const k of (r.student.rk || "").split(",").filter(Boolean)) { const i = questions.indexOf(k); if (i > -1) at = i; else questions.splice(++at, 0, k); }
  }
  const n = (r, test) => [...r.cells.values()].filter(([x]) => test(x)).length;
  const key = { red: (r) => -n(r, (x) => x === 3), far: (r) => n(r, (x) => x) }[sort] || (() => 0);
  rows.sort((a, b) => key(a) - key(b) || byName(a.student, b.student));
  return {
    questions,
    rows: rows.map((r) => ({ student: r.student, old: r.old, now: questions.indexOf(r.student.vq.split("~")[0]),
      cells: questions.map((k) => { const [x, wrong] = r.cells.get(k) || NONE; return [x, wrong, x !== 4 && x !== 1 && wrong ? wrong : 0]; }) })),
    foot: questions.map((k) => {
      const tried = rows.map((r) => (r.cells.get(k) || NONE)[0]).filter((x) => x >= 1 && x <= 3), wrong = tried.filter((x) => x === 3).length;
      return { tried: tried.length, right: tried.length ? Math.round((100 * (tried.length - wrong)) / tried.length) : null, reteach: tried.length >= 3 && wrong / tried.length >= 0.4 };
    }),
  };
}

const BARS = [["Right first time", 1], ["Right later", 2], ["Still wrong", 3], ["Waiting for marking", 4], ["Answered", 5], ["Not tried", 0]];
// -> { bars: [{ say, code, n }], those worth showing; wrong: [the students still wrong, by name] }
export function questionOf(k, students) {
  const all = students.map((s) => [s, (cellsOf(s).get(k) || NONE)[0]]), n = (x) => all.filter(([, y]) => y === x).length;
  return { bars: BARS.map(([say, code]) => ({ say, code, n: n(code) })).filter((b, i) => b.n || i < 3 || i === 5), wrong: all.filter(([, x]) => x === 3).map(([s]) => s).sort(byName) };
}
// students: those still wrong. answers: { <student id>: all of that student's answers }, as joinLive's theirAnswers() gives them.
// -> [{ answer, students }], the most common first. Capitals and spaces make no difference
export function wrongAnswers(k, students, answers) {
  const by = new Map();
  for (const s of students) {
    const all = answers[s.id] || {}, a = all[k] || all[k.split("~")[0]], is = a?.a ? String(a.a).trim() : "";
    if (!is) continue;
    const key = is.toLowerCase().replace(/\s+/g, "");
    by.set(key, by.get(key) || { answer: is, students: [] }).get(key).students.push(s);
  }
  return [...by.values()].sort((a, b) => b.students.length - a.students.length);
}

// ---------- the notepads wall ----------

const NEW = 20_000, MOST = 60;
// students: from studentsOf(). -> [{ student, place: the notepad they wrote on last, at, fresh: in the last 20 seconds }], by name. For a
// student who's "Live blocked", place is null: open their last saved work
export const wallOf = (students, now) => students.filter((s) => s.npl?.k || s.blocked).sort(byName).slice(0, MOST)
  .map((student) => (student.blocked ? { student, place: null, at: null, fresh: false } : { student, place: student.npl.k, at: student.npl.at || null, fresh: !!student.npl.at && now - student.npl.at < NEW }));
// writing they've rubbed out, undone or cleared on it: { times, typed: whether any was typing }. page: the notepad
export const removedOf = (page) => { const g = Array.isArray(page?.gone) ? page.gone : []; return { times: g.length, typed: g.some((x) => x?.t) }; };
