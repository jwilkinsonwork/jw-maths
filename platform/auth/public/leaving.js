// Noticing when a student leaves the lesson (build step 5, part 3c): for the lesson pages to copy, and used by the test page and
// the tests. As today's page does it (lesson.html, OFF):
//   "tab"   another tab or app, or the browser minimised
//   "win"   another window for a minute or more, with the lesson still on screen (split screen)
//   "lid"   the page stopped completely while hidden: the lid closed, or asleep. Kept apart, and not counted
// Only while the school has it switched on, in school hours, and once the student has started. The server puts the times right.
//
//   student   whose lesson it is: what's still to be sent is kept on this computer for them only
//   started   () -> whether they've started the lesson
//   where     () -> { sec, q }: the section they're on, and the question in view
//   post      (path, body) -> the server's reply
//   store     { read(name), write(name, value) }: this browser's own storage (localStorage)
//   on        (recording): true or false. While it's true, show NOTICE on the lesson
//   cls       () -> the class the lesson is for, if the page knows
//   win       the window. times: other timings, for the tests
//
// -> { heed(reply), stop(), send() }. Give heed every reply to /lesson/load and /lesson/save: it says whether it's on, and when
export const NOTICE = "Your school records when you leave this lesson.";
const TIMES = { tick: 1000, soon: 1500, least: 1000, split: 60_000, asleep: 5000, settle: 300, again: 60_000 };
const MOST = 60; // kept to be sent, as today

export function watchLeaving({ student, lesson, started, where = () => ({}), post, store, on = () => {}, cls = () => undefined, win = window, times = {} }) {
  const T = { ...TIMES, ...times }, doc = win.document, name = `left:${student}:${lesson}`;
  let hours = null, recording = false, cur = null, ticks = [], ticking = null, change = null, soon = null, sending = false, stopped = false;
  const kept = () => { try { const v = JSON.parse(store.read(name) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
  const keep = (list) => { try { store.write(name, JSON.stringify(list.slice(-MOST))); } catch { /* full */ } };
  const narrow = () => { const w = win.outerWidth, all = win.screen?.availWidth; return all > 0 && w > 0 && w < all * 0.8; };

  // whether it's on at this moment, and when to look again. hours: { from, to } by this computer's clock
  function look() {
    clearTimeout(change);
    const t = Date.now(), now = !!hours && hours.from <= t && t < hours.to, next = !hours ? null : t < hours.from ? hours.from : t < hours.to ? hours.to : null;
    if (next !== null) change = setTimeout(look, Math.min(next - t + 5, 2 ** 31 - 1));
    if (now === recording) return;
    recording = now;
    if (!now && cur) { clearInterval(ticking); cur = null; } // school has ended, or it's been switched off, while they were away: as today, that one isn't kept
    on(now);
  }
  function begin(k) {
    if (!recording || cur || !started()) return;
    let at = {};
    try { at = where() || {}; } catch { /* none */ }
    cur = { id: crypto.randomUUID(), k, t0: Date.now(), sec: String(at.sec || "").slice(0, 30), q: String(at.q || "").slice(0, 60), nw: narrow() };
    ticks = [cur.t0];
    clearInterval(ticking);
    if (k === "tab") ticking = setInterval(() => ticks.push(Date.now()), T.tick);
  }
  function end() {
    if (!cur) return;
    clearInterval(ticking);
    const e = cur;
    cur = null;
    e.t1 = Date.now();
    const long = e.t1 - e.t0;
    if (e.k === "tab") { // a hidden page keeps ticking, at least once a minute. One that's asleep doesn't tick at all
      ticks.push(e.t1);
      const gap = Math.max(...ticks.slice(1).map((t, i) => t - ticks[i]));
      if (long >= T.asleep && gap >= long * 0.8) e.k = "lid";
    }
    if (long < T.least || (e.k === "win" && long < T.split)) return;
    e.nw ||= narrow();
    keep([...kept(), e]);
    if (doc.visibilityState === "visible") later(T.soon);
  }
  const later = (ms) => { clearTimeout(soon); if (!stopped) soon = setTimeout(send, ms); };
  // the ones the server has are forgotten. If the reply is lost they go again, and it knows them by their ids
  async function send() {
    const away = kept();
    if (!away.length || sending) return;
    sending = true;
    const r = await post("/api/lesson/left", { lesson, cls: cls(), clock: Date.now(), away }).catch(() => null);
    sending = false;
    if (Array.isArray(r?.done)) { const done = new Set(r.done); keep(kept().filter((e) => !done.has(e.id))); }
    if (kept().length) later(T.again);
  }

  const heard = [
    [doc, "visibilitychange", () => { if (doc.hidden) { if (cur?.k === "win") end(); begin("tab"); } else end(); }],
    [win, "blur", () => setTimeout(() => { if (doc.hidden || doc.hasFocus() || doc.activeElement?.tagName === "IFRAME") return; begin("win"); }, T.settle)], // focus moving into one of the lesson's own frames isn't leaving
    [win, "focus", () => { if (cur?.k === "win") end(); }],
    [win, "pagehide", end],
  ];
  for (const [x, what, fn] of heard) x.addEventListener(what, fn);
  later(T.soon); // anything left from last time
  return {
    heed(reply) {
      if (!reply || !("leaving" in reply)) return;
      const l = reply.leaving, ahead = l ? Date.now() - l.now : 0;
      hours = l && { from: l.from + ahead, to: l.to + ahead };
      look();
    },
    send,
    stop() { stopped = true; clearTimeout(change); clearTimeout(soon); clearInterval(ticking); for (const [x, what, fn] of heard) x.removeEventListener(what, fn); },
  };
}
