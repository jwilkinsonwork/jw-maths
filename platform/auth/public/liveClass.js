// What the Live class shows, worked out from the live database (build step 5, parts 3a and 3b): for the staff pages to copy, and used
// by the tests, which compare it with today's lesson page and Code.gs. Nothing here draws anything or talks to anything.
// Everything a student's page sends is text they could have changed: escape it before showing it.
//
//   cleanCheckIn   what a student's page may send, from what today's payload() gives
//   readCheckIn    the other way round, as today's records have it
//   studentsOf     the students to show, each with a status, as today's cards have them
//   cantReach      whether a student's page can't reach the live database
//   countsOf       how many are working, idle, elsewhere, gone, or live blocked
//   alertsOf       requests for help, and questions students are stuck on
//   viewersOf      who to show in "Ms Reed is viewing"
//   locksOf        whether a class's screens are locked, and which students are locked or left unlocked on their own
//   shownOf        which answers are shown to a class now
//   answeredOf     whose request for help has been seen ("On my way"), for alertsOf
//   isLocked       whether this student's own screen is locked now
//   inLesson       how many of a class's students are in the lesson, for "Which class?"
//   notSent        the words for a control that didn't go through
const QUIET = 40;              // seconds without hearing from a page before it's "Not connected"
export const QUIET_HIDDEN = 180; // the same for a page on another tab, as Live screens: the browser slows it to about one check-in a minute
export const IDLE = 90;        // seconds without touching the lesson
const FORGET = 3 * 3600e3;     // a student not heard from for this long isn't shown
export const STUCK = 3;        // wrong answers in a row on one question
export const LIVE = 3;         // this many students in the lesson, and a control can go to their class without asking which (as WITH_TEACHER in taught.js)

// ---------- check-ins ----------

const words = (v, longest) => { const s = String(v ?? "").slice(0, longest); return s.toWellFormed ? s.toWellFormed() : s; };
const digits = (v, not) => String(v ?? "").replace(not, "").slice(0, 200);
const count = (v) => Math.max(0, Number(v) || 0);
// as JSON, leaving out the last of them if they wouldn't fit
function fit(o, longest) {
  const all = Object.entries(o);
  let s = JSON.stringify(o);
  while (s.length > longest) { all.pop(); s = JSON.stringify(Object.fromEntries(all)); }
  return all.length ? s : null;
}

// which notepads there are (and their versions), multiple-choice picks and We do answers, as Code.gs keeps them. Used both ways:
// a student could send anything, and it must never stop a teacher's page
const given = (o) => (o && typeof o === "object" && !Array.isArray(o) ? Object.keys(o) : []);
const notepads = (o) => Object.fromEntries(given(o).slice(0, 80).map((k) => [words(k, 60), Number(o[k]) || 1]));
const picks = (o) => Object.fromEntries(given(o).slice(0, 40).filter((k) => Array.isArray(o[k]) && o[k][0] >= 0 && o[k][0] < 6).map((k) => [words(k, 8), [Math.floor(o[k][0]), Number(o[k][1]) || 0]]));
const weDo = (o) => Object.fromEntries(given(o).slice(0, 30).filter((k) => Array.isArray(o[k]) && String(o[k][0] || "").trim())
  .map((k) => [k.replace(/[^\w-]/g, "").slice(0, 16), [words(o[k][0], 60), Number(o[k][1]) || 0, (Array.isArray(o[k][2]) ? o[k][2] : []).slice(-5).map((h) => [words((h || [])[0] || "", 60), Number((h || [])[1]) || 0])]]));

// d: what payload() gives. Anything else in it (the name, class and answers) is left out. null: nothing to say
export function cleanCheckIn(d) {
  const some = (s) => s || null;
  return {
    hidden: d.vis === "hidden", focus: !!d.focus, idle: count(d.idle),
    sec: some(words(d.sec, 24)), bu: some(words(d.bu, 30)), vq: some(words(d.vq, 60)), vqt: some(words(d.vqt, 100)), ty: some(words(d.ty, 60)), npo: some(words(d.npo, 60)),
    r: some(digits(d.r, /[^012]/g)), w: some(digits(d.w, /[^0-9]/g)), rk: some(words(d.rk, 6000)), g: some(digits(d.g, /[^0-9]/g)), gw: some(digits(d.gw, /[^0-9]/g)),
    np: fit(notepads(d.np), 8000), mc: fit(picks(d.mc), 2000), wd: fit(weDo(d.wd), 20000),
    npl: d.npl?.k ? { k: words(d.npl.k, 60), at: count(d.npl.at) } : null,
    help: d.help?.at ? { q: words(d.help.q, 80), at: count(d.help.at), ...(d.help.k ? { k: words(d.help.k, 40) } : {}), ...(d.help.auto ? { auto: true } : {}) } : null,
  };
}
const read = (kind, s) => { try { return kind(JSON.parse(s)); } catch { return {}; } };
export const readCheckIn = (d) => ({
  vis: d.hidden ? "hidden" : "visible", focus: !!d.focus, idle: d.idle || 0, sec: d.sec || "", bu: d.bu || "", vq: d.vq || "", vqt: d.vqt || "", ty: d.ty || "", npo: d.npo || "",
  r: d.r || "", w: d.w || "", rk: d.rk || "", g: d.g || "", gw: d.gw || "", np: read(notepads, d.np || "{}"), mc: read(picks, d.mc || "{}"), wd: read(weDo, d.wd || "{}"), npl: d.npl || null, help: d.help || null,
});

// ---------- the class ----------

// s: { at (last heard from), left (when they closed it, or 0), vis, focus, idle, blocked }. -> [which count it's in, the words]
export function statusOf(s, now) {
  const age = Math.max(0, (now - s.at) / 1000), idle = (s.idle || 0) + age, min = (x) => (x < 120 ? `${Math.round(x / 60) || 1} min` : `${Math.round(x / 60)} mins`);
  if (s.left && s.left >= s.at) return ["gone", "Left the lesson"];
  if (s.blocked) return ["blocked", "Live blocked"];
  if (age > (s.vis === "hidden" ? QUIET_HIDDEN : QUIET)) return ["gone", "Not connected"];
  if (s.vis === "hidden") return ["away", "On another tab"];
  if (!s.focus) return ["away", "Not on the lesson"];
  if (idle >= IDLE) return ["idle", `Idle for ${min(idle)}`];
  return ["ok", "Working"];
}

// this student's page can't reach the live database, and no other page of theirs is in it
export const cantReach = (value, id) => !!value?.blocked?.[id] && !Object.values(value.here?.[id] || {}).some((p) => !p.gone);

// c: one of the classes /live/open gave. value: what joinLive says is in it. now: the live database's time (joinLive's now()).
// -> [{ id, name, cls, status, label, page (which of their open pages this is), ...the check-in, at, left, blocked, right, wrong, untried, stuck: [question numbers, from 0] }]
// Only students who have opened the lesson, by name. With it open on two devices, the one they used last counts.
export function studentsOf(c, value, now) {
  const list = [];
  for (const st of c.students) {
    const pages = Object.entries(value?.here?.[st.id] || {}).filter(([page]) => value.doing?.[st.id]?.[page])
      .map(([page, h]) => ({ page, h, d: value.doing[st.id][page] }))
      .sort((a, b) => !!a.h.gone - !!b.h.gone || b.d.at - a.d.at);
    const cant = cantReach(value, st.id) && value.blocked[st.id], p = pages[0];
    let s;
    if (cant) s = { ...readCheckIn({ focus: true }), at: cant.at, left: cant.gone || 0, blocked: true };
    else if (p) { const d = readCheckIn(p.d); s = { ...d, page: p.page, idle: d.idle + Math.max(0, p.h.at - p.d.at) / 1000, at: Math.max(p.h.at, p.d.at), left: p.h.gone || 0, blocked: false }; }
    if (!s || now - s.at > FORGET) continue;
    const [status, label] = statusOf(s, now), n = (k) => [...s.r].filter((x) => x === k).length;
    list.push({ id: st.id, name: st.name, cls: c.id, status, label, ...s, right: n("1"), wrong: n("2"), untried: n("0"),
      stuck: [...s.w].flatMap((w, i) => (Number(w) >= STUCK && s.r[i] !== "1" ? [i] : [])) });
  }
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

// How many of a class's students are in the lesson: those with a page connected now, and those who are "Live blocked". Counted as
// taught.js counts them for "3 or more". lately: also those whose page dropped out in the last 40 seconds, which may only be a
// moment without wifi. value: { here, blocked }
export function inLesson(value, now, lately = false) {
  const here = (p) => !p.gone || (lately && now - p.gone < QUIET * 1000);
  return new Set([
    ...Object.entries(value?.here || {}).filter(([, pages]) => Object.values(pages).some(here)).map(([id]) => id),
    ...Object.entries(value?.blocked || {}).filter(([, b]) => !b.gone && now - b.at < FORGET).map(([id]) => id),
  ]).size;
}

export function countsOf(students) {
  const n = { ok: 0, idle: 0, away: 0, gone: 0, blocked: 0, all: students.length };
  for (const s of students) n[s.status]++;
  return n;
}

// classes: as /live/open gave them. handled: { "<student>|<question number>": how many wrong answers there were when it was
// hidden }, kept on the teacher's own computer. answered: answeredOf(value). A leader's ✕ is added to it on their page only.
// -> requests for help, longest waiting first, then stuck, most students first. Each has an id: a new one is a new alert
//   { id, kind: "help", student, q, k, auto, at, sound, reply }
//   { id, kind: "stuck", question, students, sound }
// sound, reply: false for a leader watching. They see the alerts, but without a sound, and can't answer them
export function alertsOf(students, classes, { handled = {}, answered = {} } = {}) {
  const runs = (s) => classes.find((c) => c.id === s.cls)?.may === "run";
  const help = students.filter((s) => s.help && s.status !== "gone" && !(answered[s.id] >= s.help.at)).sort((a, b) => a.help.at - b.help.at)
    .map((s) => ({ id: `h|${s.id}|${s.help.at}`, kind: "help", student: s, q: s.help.q, k: s.help.k || "", auto: !!s.help.auto, at: s.help.at, sound: runs(s), reply: runs(s) }));
  const by = new Map();
  for (const s of students) for (const i of s.stuck) if (!(handled[`${s.id}|${i}`] >= Number(s.w[i]))) by.set(i, [...(by.get(i) || []), s]);
  const stuck = [...by].sort(([a, x], [b, y]) => y.length - x.length || a - b)
    .map(([i, list]) => ({ id: `s|${i}|${list.map((s) => s.id).sort().join(",")}`, kind: "stuck", question: i, students: list, sound: list.some(runs) }));
  return [...help, ...stuck];
}

// viewers: the names /live/open gave. -> [{ id, name }], for "Ms Reed is viewing"
export const viewersOf = (value, viewers) => viewers.filter((v) => value?.viewing?.[v.id]);

// ---------- the teacher's controls ----------

// How long each lasts, as today. The teacher's page keeps a lock going, so it ends by itself soon after that page closes
export const LOCK = 150_000;  // a lock, since it was last kept going
export const GO = 90_000;     // bring class: a page that opens this soon after is taken there too
export const PAD = 120_000;   // opening a student's notepad on their screen
const within = (at, long, now) => typeof at === "number" && Math.abs(now - at) < long;

// cls: what's in the class's own place. to: what's in this student's. A choice for the student alone beats the class's lock
export function isLocked(cls, to, now) {
  if (within(to?.lock?.at, LOCK, now)) return to.lock.on === true;
  return within(cls?.lock?.at, LOCK, now);
}

// value: what joinLive says is in the class. -> { on, since (null when it isn't), locked: [students locked on their own],
// unlocked: [students left unlocked while the class is locked] }
export function locksOf(value, now) {
  const lock = value?.class?.lock, on = within(lock?.at, LOCK, now);
  const own = Object.entries(value?.to || {}).filter(([, x]) => within(x.lock?.at, LOCK, now)), those = (yes) => own.filter(([, x]) => (x.lock.on === true) === yes).map(([id]) => id);
  return { on, since: on ? lock.since : null, locked: on ? [] : those(true), unlocked: on ? those(false) : [] };
}

const plain = (k) => { try { return decodeURIComponent(k); } catch { return k; } };
// cls: what's in the class's own place. -> { <question>: when it was shown }. Each has its own time to end
export const shownOf = (cls, now) => Object.fromEntries(Object.entries(cls?.shown || {}).filter(([, x]) => x.until > now).map(([q, x]) => [plain(q), x.at]));

// what: the control, as joinLive's "not-sent" gives it, or "do-now" for a Do Now switch the server couldn't be asked for.
// why: "nobody" when several classes could be meant, none is picked and none has the lesson open
const CONTROL = { lock: "The lock", unlock: "The unlock", bring: "Bring class", show: "Showing that answer", hide: "Hiding that answer", "lock-answers": "Locking the answers",
  "unlock-answers": "Unlocking the answers", "on-my-way": "“On my way”", notepad: "Opening that notepad", "do-now": "The Do Now switch",
  board: "Starting the board", "board-add": "Adding students to the board", "board-off": "Taking them off the board", "board-up": "Changing who's at the board", "board-mode": "Changing how the board works",
  "board-wipe": "Clearing their writing", "board-end": "Closing the board" };
export const notSent = (what, why) => `${CONTROL[what]} didn't go through. ${why === "nobody" ? "None of your classes has this lesson open. Pick a class first." : "Check the internet connection and try again."}`;

export const answeredOf = (value) => Object.fromEntries(Object.entries(value?.to || {}).filter(([, x]) => x.seen).map(([id, x]) => [id, x.seen]));
