// Joining a live lesson from a page (build step 5, parts 1 and 3): for the lesson pages to copy, and used by the test page and
// the tests. Staff: for a live screen (Live class, Live screens, live answers, a shared board), or with view: false for the
// buttons on the lesson itself (lock, bring class, show answers), which isn't a live screen. No words for the screen here: on() is told what happened, and the page decides what to show. What a
// class's live data means (statuses, alerts) is in liveClass.js.
//
//   fire      Firebase's own functions: { getDatabase, ref, onValue, onDisconnect, get, set, update, serverTimestamp }
//   app       the page's Firebase app, signed in
//   post      (path, body) -> the server's reply, sent with the person's sign-in
//   leaving   (path, body): the same, but must still arrive as the page closes (fetch with keepalive; sendBeacon can't carry
//             the sign-in)
//   checkIn   student: a function giving what today's payload() gives. It's asked every 15 seconds, and after changed()
//   classes   staff: the classes picked (none: their own)
//   view      staff: false for the lesson's own buttons only. Nothing about the students is downloaded, and it doesn't count as
//             a live screen being open
//   kept      { read(name), write(name, value) }: a few things to remember after a refresh. Student: in their saved work, as
//             today (goSeen, npPull). Staff: in this browser tab's own storage (locked)
//   times     other timings, for the tests
//   on        (what, details):
//     "open"    the server's reply to /live/open. Keep its classes: a student who joins one during the lesson is added there
//     "class"   staff: a class's live data changed: { cls, value: { here, doing, blocked, viewing, screen, class, to } }, for
//               the functions in liveClass.js, at most 4 times a second
//     "still-locked"   staff: classes that aren't picked any more and are still locked: [{ id, name, since, locked }]
//     "lock"    student: true or false: whether their screen is locked
//     "shown"   student: { <question>: when }: every answer shown to their class now. Always told first with none, so that
//               nothing from their saved work is shown
//     "go"      student: bring class: { sec, q, lab }
//     "seen"    student: the teacher is on the way: their request for help has been seen
//     "notepad" student: the teacher has opened this notepad of theirs, so open it here: { k }
//     "do-now"  student: the class's Do Now was switched: when it was made. Ask for it again if it isn't the one that's showing
//     "connected"      true or false: whether this page can reach the live database now
//     "cant-connect"   this page can't reach the live database. Staff get { students } from the server; told once
//     "closed"  not in any more, and not let back in
//
// -> { page, leave(), now() }, and
//   students: changed(), answers(all of them), notepad(place, a function giving the page, its label)
//   staff:    pick(classes), look({ cls, student, notepad }, tell) -> stop(), notepads({ cls, student })
//   staff with the controls. Each fails if it couldn't be sent, and then nothing has changed. cls: one class or a list; none
//   given: every class that's picked
//             lock(on, { cls, student }), bring({ sec, q, lab }, cls), show(question, on, cls), onMyWay(alert),
//             openTheirs({ cls, student, k })
import { cleanCheckIn, cantReach, isLocked, locksOf, shownOf, LOCK, GO, PAD } from "./liveClass.js";

const TIMES = {
  away: 60_000,      // back after this long (a lid opened, the wifi back): tell the server, which knows whether it's a new visit
  patience: 15_000,  // how long to try before saying the page can't connect
  heartbeat: 15_000, // a student's page says it's still there, as today
  rest: 1800,        // a notepad goes this long after the student stops writing, as today
  redraw: 250,       // staff are told of changes at most this often
  names: 30_000,     // staff: a student who has just joined the class is looked up at most this often
  again: 15_000,     // while staff have open something that can't be shown live, its saved copy is asked for this often
  keep: 60_000,      // a teacher's page keeps its locks going, as today
  check: 10_000,     // a student's page looks whether a lock or a shown answer has run out, as today
  spread: 1500,      // a class asks for its new Do Now over this long, not all at once
};
const TOO_LONG = 95_000; // characters: a notepad or answers over this aren't sent live. Staff are shown the last saved copy
// what staff listen to. Never the answers and notepads, which are read one student at a time
const CONTROLS = ["class", "to"], PARTS = ["here", "doing", "blocked", "viewing", "screen", ...CONTROLS];

const enc = (k) => encodeURIComponent(k).replace(/\./g, "%2E"), dec = (k) => { try { return decodeURIComponent(k); } catch { return k; } }; // a question's id, as a place in the live database, and back
const parse = (s) => { try { return JSON.parse(s); } catch { return null; } };

const memory = () => { const m = new Map(); return { read: (k) => m.get(k), write: (k, v) => m.set(k, v) }; };

export async function joinLive({ fire, app, post, leaving, lesson, classes, view = true, kept = memory(), checkIn, on = () => {}, times = {} }) {
  const { getDatabase, ref, onValue, onDisconnect, get, set, update, serverTimestamp } = fire;
  const T = { ...TIMES, ...times }, page = crypto.randomUUID(), ask = { lesson, page, ...(classes ? { classes } : {}) };
  let stops = [], turn = 0, lostAt = null, told = false, asking = false, lastAsked = 0, slow = null, offset = 0, names = 0;
  let db = null, student = null, places = [], others = [], me = null, connected = false, days = {};
  const looks = new Set(); // staff: the answers and notepads that are open on the screen
  // staff: the classes whose locks this page keeps going. others: those of them that aren't picked any more
  const held = new Set([].concat(kept.read("locked") || []));
  const stop = () => { turn++; connected = false; for (const s of stops.splice(0)) s(); for (const c of [...places, ...others]) drop(c); clearTimeout(slow); };
  // stop listening to a class, until it's followed again
  const drop = (c) => { for (const s of c.stops?.splice(0) ?? []) s(); for (const l of looks) if (l.cls === c.id) l.detach(); };
  const now = () => Date.now() + offset;
  const quietly = (p) => p.catch(() => {}); // refused: the pass has gone, and whoever is listening is told
  const ofPage = (fn) => { try { return fn(); } catch (e) { console.error("live:", e); } }; // a mistake in the page's own code never stops the rest

  // cut off: ask once whether they're still allowed in (a student who has moved class is, to the new one)
  async function again() {
    if (asking) return;
    stop();
    if (Date.now() - lastAsked < 60_000) return shut(null);
    lastAsked = Date.now();
    await open();
  }

  function shut(why) { heed({ cls: null, to: null }); on("closed", why); }

  async function open() {
    asking = true;
    const mine = ++turn;
    const r = await post("/api/live/open", ask).finally(() => { asking = false; });
    if (turn !== mine) return; // left, or picked other classes, while that was being answered
    on("open", r);
    if (!r.live && r.why === "no-class") heed({ cls: null, to: null });
    if (!r.live) return r.ok ? undefined : shut(r);
    db = getDatabase(app, r.live.database); student = !r.classes; me = r.live.me; days = r.live;
    if (student && places[0]?.path !== r.live.path) heed({ cls: null, to: null }); // another class: nothing the old one was sent still holds
    places = student ? [{ id: null, path: r.live.path, may: "student" }] : r.classes;
    others = [];
    // a class that's still locked but isn't picked any more: its lock has to be kept going, and the page goes on saying so
    const left = [...held].filter((id) => !student && !places.some((c) => c.id === id));
    if (left.length) {
      const more = await post("/api/live/open", { lesson, page, classes: left }).catch(() => null);
      if (turn !== mine) return;
      if (more?.live) others = more.classes.map((c) => ({ ...c, other: true }));
      else if (more && !more.ok) for (const id of left) held.delete(id); // not theirs any more
    }
    const cutOff = () => { if (turn === mine) again(); };
    const listen = (path, tell, lost = cutOff) => onValue(ref(db, path), (x) => { if (turn === mine) tell(x.val()); }, lost);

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
        if (!sign(c)) return;
        await onDisconnect(ref(db, sign(c))).remove();
        await set(ref(db, sign(c)), at);
      }
    }
    // a class, for staff: told once everything is in, then as it changes
    function follow(c) {
      const value = {}, parts = view && !c.other ? PARTS : CONTROLS;
      let waiting = parts.length, timer = null, first = true;
      const tell = () => {
        timer = null; c.value = { ...value };
        if (first) {
          // a page that opens while a class is locked keeps it going too, as today. Not one that's only viewing: their name
          // would have to stay up in that class. A lock that has run out stays ended, whatever this page remembers
          const locks = locksOf(c.value, now()), going = locks.on || locks.locked.length > 0;
          if (!going) hold(c, false); else if (c.may === "run" && !c.shown) hold(c, true);
        }
        first = false;
        if (held.has(c.id) && !anyLock(c)) hold(c, false); // somebody has unlocked it
        if (c.other) return stillLocked();
        on("class", { cls: c.id, value: c.value });
        if (["here", "blocked"].some((k) => Object.keys(value[k] || {}).some((id) => !c.students.some((s) => s.id === id)))) newNames();
        for (const l of looks) if (l.cls === c.id) l.attach(c);
      };
      c.stops = [() => clearTimeout(timer)];
      for (const part of parts) {
        let came = false;
        c.stops.push(listen(`${c.path}/${part}`, (v) => {
          value[part] = v;
          if (!came) { came = true; waiting--; }
          if (!waiting) timer ??= setTimeout(tell, first ? 0 : T.redraw);
        }, c.other ? () => { if (turn === mine) hold(c, false); } : cutOff));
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
        for (const c of [...places, ...others]) if (c.shown && listening.delete(c.path)) drop(c); // their name went too: it has to be up again before they listen
        return;
      }
      clearTimeout(slow);
      const away = lostAt === null ? 0 : Date.now() - lostAt;
      lostAt = null;
      if (student && listening.size && away >= T.away) { stop(); return open(); }
      try {
        for (const c of [...places, ...others]) {
          await here(c);
          if (turn !== mine) return;
          if (listening.has(c.path)) continue;
          listening.add(c.path);
          if (student) stops.push(listen(`${c.path}/class`, (v) => heed({ cls: v })), listen(`${c.path}/to/${me}`, (v) => heed({ to: v })));
          else follow(c);
        }
      } catch { return cutOff(); }
      connected = true;
      on("connected", true);
      if (student) sayAll(); else keep();
    }));
    const t = student ? setInterval(beat, T.heartbeat) : setInterval(keep, T.keep);
    stops.push(() => clearInterval(t));
    if (!student) stillLocked();
    slow = setTimeout(async () => {
      if (told || listening.size) return;
      told = true; // once: it doesn't keep asking. It goes on trying the live database by itself, and clears this if it gets in
      on("cant-connect", await post("/api/live/cant-connect", ask));
    }, T.patience);
  }

  // ---------- a student: what their teacher has set ----------

  // set: what's in the class's own place, and in this student's. told: what the page was last told
  const from = { cls: null, to: null, lock: false, shown: "{}", seen: null, doNow: undefined, timer: null };
  function heed(news = {}) {
    Object.assign(from, news);
    const { cls, to } = from, t = now(), tell = (what, x) => ofPage(() => on(what, x));
    const once = (name, at, longest) => typeof at === "number" && Math.abs(t - at) < longest && kept.read(name) !== at && (kept.write(name, at), true); // even after a refresh
    const lock = isLocked(cls, to, t), shown = shownOf(cls, t);
    if (lock !== from.lock) { from.lock = lock; tell("lock", lock); }
    if (JSON.stringify(shown) !== from.shown) { from.shown = JSON.stringify(shown); tell("shown", shown); }
    if (cls?.go && once("goSeen", cls.go.at, GO)) tell("go", { sec: cls.go.sec || "", q: cls.go.q || "", lab: cls.go.lab });
    if (to?.pad && once("npPull", to.pad.at, PAD)) tell("notepad", { k: to.pad.k });
    const asked = said.check?.help?.at;
    if (asked && to?.seen >= asked && from.seen !== asked) { from.seen = asked; tell("seen"); }
    if (cls?.doNow && cls.doNow !== from.doNow) setTimeout(() => tell("do-now", cls.doNow), Math.random() * T.spread);
    from.doNow = cls?.doNow;
    // look again when the next lock or shown answer runs out, whatever the live database does
    clearTimeout(from.timer);
    const ends = [cls?.lock?.at + LOCK, to?.lock?.at + LOCK, ...Object.values(cls?.shown || {}).map((x) => x.until)].filter((x) => x > t);
    if (ends.length) from.timer = setTimeout(heed, Math.min(T.check, ...ends.map((x) => x - t + 5)));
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
    heed(); // whether the request for help they still have has been seen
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

  // "[name] is viewing", or "a live screen is open" (not for the lesson's own buttons, or for a class that's only still locked)
  const sign = (c) => (c.shown ? `${c.path}/viewing/${me}/${page}` : view && !c.other ? `${c.path}/screen/${me}/${page}` : null);
  async function takeDown(those = [...places, ...others]) {
    if (!db || !connected) return;
    for (const c of those.filter(sign)) { await quietly(onDisconnect(ref(db, sign(c))).cancel()); await quietly(set(ref(db, sign(c)), null)); }
  }
  const saved = async (cls, who, notepad) => post("/api/live/saved", { lesson, cls, student: who, ...(notepad === undefined ? {} : { notepad }) });
  const classOf = (cls) => { const c = places.find((x) => x.id === cls); if (!c) throw new Error("That class isn't picked."); return c; };

  // ---------- staff: the controls ----------

  // the classes a control goes to: only those picked where they have the controls, and only while this page is connected, so
  // that nothing is sent later than the teacher pressed it
  function reach(cls, also = []) {
    const those = cls === undefined ? places.filter((c) => c.may === "run") : [].concat(cls).map((id) => also.find((c) => c.id === id) || classOf(id));
    if (!those.length || those.some((c) => c.may !== "run")) throw new Error("view-only");
    if (!connected || those.some((c) => !c.value)) throw new Error("not-connected");
    return those;
  }
  const send = (updates) => update(ref(db), updates); // all of it or none

  // Locks. While this page has a class locked it says so every minute. If the page goes, the class unlocks by itself
  const anyLock = (c) => !!c.value?.class?.lock || Object.values(c.value?.to || {}).some((x) => x.lock);
  function hold(c, yes) {
    if (yes === held.has(c.id)) return;
    if (yes) held.add(c.id); else held.delete(c.id);
    kept.write("locked", [...held]);
    if (yes || !others.includes(c)) return;
    others = others.filter((x) => x !== c); // it isn't picked, and now it isn't locked either: nothing more to do with it
    drop(c);
    quietly(takeDown([c]));
    stillLocked();
  }
  function keep() {
    if (!connected) return;
    for (const c of [...places, ...others]) {
      if (!held.has(c.id) || !c.value) continue;
      const at = serverTimestamp(), going = {};
      if (c.value.class?.lock) going[`${c.path}/class/lock/at`] = at;
      for (const [id, x] of Object.entries(c.value.to || {})) if (x.lock) going[`${c.path}/to/${id}/lock/at`] = at;
      if (Object.keys(going).length) quietly(send(going)); // refused if somebody has unlocked it just now
    }
  }
  let toldLocked = "[]";
  function stillLocked() {
    const list = others.filter((c) => c.value && anyLock(c)).map((c) => ({ id: c.id, name: c.name, since: c.value.class?.lock?.since ?? null, locked: locksOf(c.value, now()).locked }));
    if (JSON.stringify(list) === toldLocked) return;
    toldLocked = JSON.stringify(list);
    on("still-locked", list);
  }

  const controls = {
    // Every screen in the class, or one student's: locked on their own, or left unlocked while the class is locked. Locking or
    // unlocking the class starts afresh, so single students go back with everyone. Works for a class that's still locked too
    async lock(yes, { cls, student: who } = {}) {
      const those = reach(cls, others), updates = {}, at = serverTimestamp();
      if (who && those.length !== 1) throw new Error("Which class is the student in?");
      for (const c of those) {
        if (who) updates[`${c.path}/to/${who}/lock`] = yes === locksOf(c.value, now()).on ? null : { on: yes, at };
        else {
          updates[`${c.path}/class/lock`] = yes ? { since: at, at } : null;
          for (const [id, x] of Object.entries(c.value.to || {})) if (x.lock) updates[`${c.path}/to/${id}/lock`] = null;
        }
      }
      await send(updates);
      if (yes && Object.values(updates).some(Boolean)) for (const c of those) hold(c, true);
    },
    // takes every screen to a part of the lesson (sec) or a question (q). lab: its name, for the message they see
    async bring({ sec = "", q = "", lab }, cls) {
      await send(Object.fromEntries(reach(cls).map((c) => [`${c.path}/class/go`, { sec, q, lab, at: serverTimestamp() }])));
    },
    // Shows an answer to the class, or hides it again. As today, voting that's closed is "L" and the question, and a We do
    // answer is "W" and the question. It stays until it's hidden or school ends, or midnight once school has ended (or there's none)
    async show(question, yes = true, cls) {
      // it must reach only the class it's meant for, so with several classes and none picked the page has to ask which
      if (cls === undefined && !ask.classes && places.length > 1) throw new Error("pick");
      const those = reach(cls), go = () => send(Object.fromEntries(those.map((c) => [`${c.path}/class/shown/${enc(question)}`,
        yes ? { at: serverTimestamp(), until: days.ends > now() ? days.ends : days.until } : null])));
      try { await go(); } catch (e) {
        if (!yes) throw e;
        const r = await post("/api/live/open", { lesson, page, classes: those.map((c) => c.id) }); // school may have ended, or its hours changed, since this page asked
        if (!r.live) throw e;
        days = r.live;
        await go();
      }
    },
    // "On my way", or the ✕: the student is told they've been seen. alert: one of alertsOf()'s requests for help
    async onMyWay({ student: s, at }) { await send({ [`${reach(s.cls)[0].path}/to/${s.id}/seen`]: at }); },
    // opens one of a student's notepads on their own screen
    async openTheirs({ cls, student: who, k }) { await send({ [`${reach(cls)[0].path}/to/${who}/pad`]: { k, at: serverTimestamp() } }); },
  };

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
  ofPage(() => on("shown", {})); // before anything else: an answer in their saved work was shown to them once, and may not be now
  await open();
  return {
    page, now, ...students, ...staff, ...controls,
    async leave() {
      if (student === false) await takeDown();
      if (student && connected) {
        await quietly(onDisconnect(spot(`here/${me}/${page}`)).cancel());
        await quietly(update(spot(`here/${me}/${page}`), { gone: serverTimestamp() }));
      }
      stop();
      looks.clear();
      clearTimeout(said.soon); clearTimeout(from.timer);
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
