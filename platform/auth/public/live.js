// Joining a live lesson from a page (build step 5, parts 1 and 3a): for the lesson pages to copy, and used by the test page and
// the tests. Staff: only for a live screen (Live class, Live screens, live answers, a shared board), never for a teacher just
// reading the lesson. No words for the screen here: on() is told what happened, and the page decides what to show. What a
// class's live data means (statuses, alerts) is in liveClass.js.
//
//   fire      Firebase's own functions: { getDatabase, ref, onValue, onDisconnect, get, set, update, serverTimestamp }
//   app       the page's Firebase app, signed in
//   post      (path, body) -> the server's reply, sent with the person's sign-in
//   leaving   (path, body): the same, but must still arrive as the page closes (fetch with keepalive; sendBeacon can't carry
//             the sign-in)
//   checkIn   student: a function giving what today's payload() gives. It's asked every 15 seconds, and after changed()
//   classes   staff: the classes picked (none: their own)
//   times     other timings, for the tests
//   on        (what, details):
//     "open"    the server's reply to /live/open. Keep its classes: a student who joins one during the lesson is added there
//     "class"   a class's live data changed: { cls (null for a student's own), value }. Staff: { here, doing, blocked, viewing,
//               screen }, for studentsOf() in liveClass.js, at most 4 times a second
//     "connected"      true or false: whether this page can reach the live database now
//     "cant-connect"   this page can't reach the live database. Staff get { students } from the server; told once
//     "closed"  not in any more, and not let back in
//
// -> { page, leave(), now() }, and
//   students: changed(), answers(all of them), notepad(place, a function giving the page, its label)
//   staff:    pick(classes), look({ cls, student, notepad }, tell) -> stop(), notepads({ cls, student })
import { cleanCheckIn, cantReach } from "./liveClass.js";

const TIMES = {
  away: 60_000,      // back after this long (a lid opened, the wifi back): tell the server, which knows whether it's a new visit
  patience: 15_000,  // how long to try before saying the page can't connect
  heartbeat: 15_000, // a student's page says it's still there, as today
  rest: 1800,        // a notepad goes this long after the student stops writing, as today
  redraw: 250,       // staff are told of changes at most this often
  names: 30_000,     // staff: a student who has just joined the class is looked up at most this often
  again: 15_000,     // while staff have open something that can't be shown live, its saved copy is asked for this often
};
const TOO_LONG = 95_000; // characters: a notepad or answers over this aren't sent live. Staff are shown the last saved copy
const PARTS = ["here", "doing", "blocked", "viewing", "screen"]; // what staff listen to. Never the answers and notepads, which are read one student at a time

const enc = (k) => encodeURIComponent(k).replace(/\./g, "%2E"), dec = (k) => { try { return decodeURIComponent(k); } catch { return k; } }; // a question's id, as a place in the live database, and back
const parse = (s) => { try { return JSON.parse(s); } catch { return null; } };

export async function joinLive({ fire, app, post, leaving, lesson, classes, checkIn, on = () => {}, times = {} }) {
  const { getDatabase, ref, onValue, onDisconnect, get, set, update, serverTimestamp } = fire;
  const T = { ...TIMES, ...times }, page = crypto.randomUUID(), ask = { lesson, page, ...(classes ? { classes } : {}) };
  let stops = [], turn = 0, lostAt = null, told = false, asking = false, lastAsked = 0, slow = null, offset = 0, names = 0;
  let db = null, student = null, places = [], me = null, connected = false;
  const looks = new Set(); // staff: the answers and notepads that are open on the screen
  const stop = () => { turn++; connected = false; for (const s of stops.splice(0)) s(); for (const c of places) drop(c); clearTimeout(slow); };
  // stop listening to a class, until it's followed again
  const drop = (c) => { for (const s of c.stops?.splice(0) ?? []) s(); for (const l of looks) if (l.cls === c.id) l.detach(); };
  const now = () => Date.now() + offset;
  const quietly = (p) => p.catch(() => {}); // refused: the pass has gone, and whoever is listening is told
  const ofPage = (fn) => { try { return fn(); } catch (e) { console.error("live:", e); } }; // a mistake in the page's own code never stops the rest

  // cut off: ask once whether they're still allowed in (a student who has moved class is, to the new one)
  async function again() {
    if (asking) return;
    stop();
    if (Date.now() - lastAsked < 60_000) return on("closed", null);
    lastAsked = Date.now();
    await open();
  }

  async function open() {
    asking = true;
    const mine = ++turn;
    const r = await post("/api/live/open", ask).finally(() => { asking = false; });
    if (turn !== mine) return; // left, or picked other classes, while that was being answered
    on("open", r);
    if (!r.live) return r.ok ? undefined : on("closed", r);
    db = getDatabase(app, r.live.database); student = !r.classes; me = r.live.me;
    places = student ? [{ id: null, path: r.live.path, may: "student" }] : r.classes;
    const cutOff = () => { if (turn === mine) again(); };
    const listen = (path, tell) => onValue(ref(db, path), (x) => { if (turn === mine) tell(x.val()); }, cutOff);

    async function here(c) { // connected: say so (the database itself notes when it goes), then listen
      const at = { at: serverTimestamp() };
      if (student) {
        const spot = ref(db, `${c.path}/here/${me}/${page}`);
        await set(spot, at); // first: "gone" can only be added to a page that's here
        await onDisconnect(spot).update({ gone: serverTimestamp() });
        await set(ref(db, `${c.path}/blocked/${me}`), null);
      } else {
        // not their class (a leader or the school admin): only let in while the teacher can see they're there. Their own: a
        // live screen is open, so 3 students in the lesson are enough for it to count as taught
        await onDisconnect(ref(db, sign(c))).remove();
        await set(ref(db, sign(c)), at);
      }
    }
    // a class, for staff: told once everything is in, then as it changes
    function follow(c) {
      const value = {};
      let waiting = PARTS.length, timer = null, first = true;
      const tell = () => {
        timer = null; first = false; c.value = { ...value };
        on("class", { cls: c.id, value: c.value });
        if (["here", "blocked"].some((k) => Object.keys(value[k] || {}).some((id) => !c.students.some((s) => s.id === id)))) newNames();
        for (const l of looks) if (l.cls === c.id) l.attach(c);
      };
      c.stops = [() => clearTimeout(timer)];
      for (const part of PARTS) {
        let came = false;
        c.stops.push(listen(`${c.path}/${part}`, (v) => {
          value[part] = v;
          if (!came) { came = true; waiting--; }
          if (!waiting) timer ??= setTimeout(tell, first ? 0 : T.redraw);
        }));
      }
    }
    // someone has joined a class since it was opened: the live database holds no names, so ask the server for them
    async function newNames() {
      if (Date.now() - names < T.names) return; // asked just now. Any change in the class tries again
      names = Date.now();
      const r = await post("/api/live/open", ask).catch(() => null);
      if (turn !== mine || !r?.live) return;
      for (const c of places) {
        c.students = r.classes.find((x) => x.id === c.id)?.students ?? c.students;
        if (c.value) on("class", { cls: c.id, value: c.value });
      }
    }
    const listening = new Set();
    stops.push(onValue(ref(db, ".info/serverTimeOffset"), (s) => { offset = s.val() || 0; }));
    stops.push(onValue(ref(db, ".info/connected"), async (s) => {
      if (turn !== mine) return;
      if (!s.val()) {
        if (connected) on("connected", false);
        connected = false; lostAt ??= Date.now();
        for (const c of places) if (c.shown && listening.delete(c.path)) drop(c); // their name went too: it has to be up again before they listen
        return;
      }
      clearTimeout(slow);
      const away = lostAt === null ? 0 : Date.now() - lostAt;
      lostAt = null;
      if (student && listening.size && away >= T.away) { stop(); return open(); }
      try {
        for (const c of places) {
          await here(c);
          if (turn !== mine) return;
          if (listening.has(c.path)) continue;
          listening.add(c.path);
          if (student) stops.push(listen(`${c.path}/class`, (v) => on("class", { cls: null, value: v }))); else follow(c);
        }
      } catch { return cutOff(); }
      connected = true;
      on("connected", true);
      if (student) sayAll();
    }));
    if (student) { const t = setInterval(beat, T.heartbeat); stops.push(() => clearInterval(t)); }
    slow = setTimeout(async () => {
      if (told || listening.size) return;
      told = true; // once: it doesn't keep asking. It goes on trying the live database by itself, and clears this if it gets in
      on("cant-connect", await post("/api/live/cant-connect", ask));
    }, T.patience);
  }

  // ---------- a student: saying what they're doing ----------

  // the last of everything, so that it can be said again in a new class
  const said = { path: null, check: null, at: 0, answers: undefined, pads: new Map(), soon: null };
  const spot = (where) => ref(db, `${places[0].path}/${where}`);
  // said again when they've moved class, or when it couldn't be sent at the time
  function sayAll() {
    const fresh = said.path !== places[0].path;
    said.path = places[0].path;
    sayCheckIn(true);
    if (fresh || said.answers?.waiting) sendAnswers();
    for (const [place, pad] of said.pads) if (fresh || pad.waiting) sendPad(place);
    if (fresh) quietly(tidy());
  }
  // check-ins from pages of theirs that have closed (a refresh leaves one each time)
  async function tidy() {
    const pages = (await get(spot(`here/${me}`))).val() || {};
    for (const [id, p] of Object.entries(pages)) if (id !== page && p.gone) quietly(set(spot(`doing/${me}/${id}`), null));
  }
  function beat() {
    if (!connected) return;
    quietly(set(spot(`here/${me}/${page}/at`), serverTimestamp()));
    sayCheckIn();
  }
  // only what has changed. How long they've been idle is counted on from the last check-in, so it's sent only when that's wrong
  function sayCheckIn(all = false) {
    const given = connected && checkIn && ofPage(checkIn);
    if (!given) return;
    const next = cleanCheckIn(given), was = all || !said.check ? null : said.check;
    // when they asked, by the live database's clock: only to 10 seconds, so that a refresh says the same time and isn't a new request
    if (next.help) next.help.at = Math.max(0, next.help.at + Math.round(offset / 1e4) * 1e4);
    const same = (k) => JSON.stringify(was[k]) === JSON.stringify(next[k]);
    const changes = was ? Object.fromEntries(Object.keys(next).filter((k) => k !== "idle" && !same(k)).map((k) => [k, next[k]])) : next;
    if (was && !Object.keys(changes).length && Math.abs(was.idle + (Date.now() - said.at) / 1000 - next.idle) < 5) return;
    said.check = next; said.at = Date.now();
    const at = spot(`doing/${me}/${page}`), send = { ...changes, idle: next.idle, at: serverTimestamp() };
    quietly(was ? update(at, send) : set(at, send));
  }
  const whole = (text) => ({ at: serverTimestamp(), ...(text.length > TOO_LONG ? { long: true } : { data: text }) });
  function sendAnswers() {
    if (!said.answers) return;
    said.answers.waiting = !connected;
    if (connected) quietly(set(spot(`students/${me}/answers`), whole(said.answers.text)));
  }
  function sendPad(place) {
    const pad = said.pads.get(place);
    clearTimeout(pad.timer);
    pad.waiting = !connected;
    const text = connected && ofPage(() => JSON.stringify(pad.give()));
    if (text) quietly(set(spot(`students/${me}/notepad/${enc(place)}`), { ...whole(text), ...(pad.label ? { label: pad.label } : {}) }));
  }
  const students = {
    changed() { clearTimeout(said.soon); said.soon = setTimeout(sayCheckIn, 300); },
    answers(all) {
      const text = JSON.stringify(all);
      if (text === said.answers?.text) return;
      said.answers = { text };
      sendAnswers();
    },
    notepad(place, give, label = "") {
      const pad = said.pads.get(place) || {};
      clearTimeout(pad.timer);
      said.pads.set(place, { give, label: String(label).slice(0, 80), waiting: true, timer: setTimeout(() => sendPad(place), T.rest) });
    },
  };

  // ---------- staff: which classes, and one student's work ----------

  const sign = (c) => `${c.path}/${c.shown ? "viewing" : "screen"}/${me}/${page}`; // "a live screen is open", or "[name] is viewing"
  async function takeDown() {
    if (!db || !connected) return;
    for (const c of places) { await quietly(onDisconnect(ref(db, sign(c))).cancel()); await quietly(set(ref(db, sign(c)), null)); }
  }
  const saved = async (cls, who, notepad) => post("/api/live/saved", { lesson, cls, student: who, ...(notepad === undefined ? {} : { notepad }) });
  const classOf = (cls) => { const c = places.find((x) => x.id === cls); if (!c) throw new Error("That class isn't picked."); return c; };

  const staff = {
    // other classes instead. The ones left are no longer told that anyone is there
    async pick(ids) {
      await takeDown();
      stop();
      if (ids) ask.classes = ids; else delete ask.classes;
      return open();
    },
    // One student's answers (no notepad given) or one of their notepads, for as long as it's open. tell is given:
    //   null                      nothing yet
    //   { at, data, label }       their live copy
    //   { saved: true, savedAt, data } or, for answers, { saved: true, savedAt, work }: the last copy they saved, which may be a
    //     little behind: it's too long to send live, or their page can't connect. work is everything the page saved
    //   { failed: true }          the server couldn't give the saved copy
    look({ cls, student: who, notepad }, tell) {
      const where = notepad === undefined ? "answers" : `notepad/${enc(notepad)}`;
      let off = null, last, live = null, asked = 0, timer = null, had;
      async function askSaved() {
        timer = null; asked = Date.now();
        const r = await saved(cls, who, notepad).catch(() => ({}));
        if (live !== false || !looks.has(l)) return; // their live copy came, or it was closed, while that was being answered
        timer ??= setTimeout(askSaved, T.again);
        if (r.savedAt === had) return; // the same as last time (or failed again)
        had = r.savedAt;
        if (!r.ok) return tell({ failed: true });
        tell(!r.savedAt || r.notepad === null ? null : { saved: true, savedAt: r.savedAt, ...(notepad === undefined ? { work: r.work } : { data: r.notepad }) });
      }
      const l = {
        cls,
        detach() { off?.(); off = null; clearTimeout(timer); timer = null; live = null; },
        // their live copy has changed, or may have: whether to show it, or go on asking for the saved one
        show(c) {
          if (last === undefined) return;
          const can = !last?.long && !cantReach(c.value, who);
          if (can) { clearTimeout(timer); timer = null; live = true; had = NaN; return tell(last ? { at: last.at, data: parse(last.data), ...(last.label ? { label: last.label } : {}) } : null); }
          live = false;
          timer ??= setTimeout(askSaved, Math.max(0, asked + T.again - Date.now()));
        },
        // the class has changed: only matters here if this student has just lost the live database, or got in
        attach(c) {
          if (off) { if (live !== null && live !== (!last?.long && !cantReach(c.value, who))) l.show(c); return; }
          last = undefined;
          off = onValue(ref(db, `${c.path}/students/${who}/${where}`), (x) => { last = x.val(); l.show(c); }, () => {});
        },
      };
      const c = classOf(cls);
      looks.add(l);
      if (c.value) l.attach(c);
      return () => { l.detach(); looks.delete(l); };
    },
    // all of a student's notepads, once: { place: as look() gives them }
    async notepads({ cls, student: who }) {
      const c = classOf(cls), blocked = cantReach(c.value, who);
      const live = blocked ? {} : (await get(ref(db, `${c.path}/students/${who}/notepad`))).val() || {};
      const all = new Map(), long = [];
      for (const [k, v] of Object.entries(live)) if (v.long) long.push(dec(k)); else all.set(dec(k), { at: v.at, data: parse(v.data), ...(v.label ? { label: v.label } : {}) });
      const r = blocked || long.length ? await saved(cls, who) : null;
      if (r?.ok && r.savedAt) for (const [k, pad] of Object.entries(r.work.np || {})) if (blocked || long.includes(k)) all.set(k, { saved: true, savedAt: r.savedAt, data: { ...pad, set: r.work.npSet || null } });
      return Object.fromEntries(all);
    },
  };

  const bye = () => leaving("/api/live/close", { lesson, page });
  if (leaving) addEventListener("pagehide", bye);
  await open();
  return {
    page, now, ...students, ...staff,
    async leave() {
      if (student === false) await takeDown();
      if (student && connected) {
        await quietly(onDisconnect(spot(`here/${me}/${page}`)).cancel());
        await quietly(update(spot(`here/${me}/${page}`), { gone: serverTimestamp() }));
      }
      stop();
      looks.clear();
      clearTimeout(said.soon);
      for (const pad of said.pads.values()) clearTimeout(pad.timer);
      if (!leaving) return;
      removeEventListener("pagehide", bye);
      return bye();
    },
  };
}

// Checking a school's connection, when the school is set up: from a computer in the school, signed in as its admin.
// -> { database, last }. Reaching the live database needs no pass, so this opens nothing.
export async function checkConnection({ fire, app, post, patience = TIMES.patience }) {
  const { getDatabase, ref, onValue } = fire;
  const { database } = await post("/api/live/connection", {});
  const db = getDatabase(app, database);
  const worked = await new Promise((done) => {
    const off = onValue(ref(db, ".info/connected"), (s) => { if (s.val()) { setTimeout(() => off()); clearTimeout(t); done(true); } });
    const t = setTimeout(() => { off(); done(false); }, patience);
  });
  return post("/api/live/connection", { worked });
}
