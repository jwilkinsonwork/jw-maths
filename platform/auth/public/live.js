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
//   cls       student: the class the lesson is for, if the page knows. It only matters to one in more than one class in the
//             lesson's subject, such as 8X2 and a maths group. Remember what they said in this browser tab's own storage, so a
//             refresh doesn't ask again
//   view      staff: false for the lesson's own buttons only. Nothing about the students is downloaded, and it doesn't count as
//             a live screen being open
//   kept      { read(name), write(name, value) }: a few things to remember after a refresh. Student: in their saved work, as
//             today (goSeen, npPull). Staff: in this browser tab's own storage (locked)
//   times     other timings, for the tests
//   hidden    a function: whether this page is on another tab. None: as the browser says
//   on        (what, details):
//     "open"    the server's reply to /live/open. Keep its classes: a student who joins one during the lesson is added there
//     "which-class"    student: [{ id, name }]: they're in more than one class that could be doing this lesson. Ask which, then
//               call inClass(id). Until then the lesson isn't live, but still opens, saves and hands in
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
//     "board", "board-is"   student: a teacher has put them on a shared board, or it has changed. See liveBoards.js
//     "board-book"     student: what's theirs on a shared board, to keep with their work. See liveBoards.js
//     "saved-boards"   the shared boards that are saved in this lesson, for the classes they're in or teach: { boards, always }, as savedBoards()
//               gives it. Told when the lesson opens, even if the page can't connect, and each time one is saved or deleted
//     "marking" student: a teacher has written on one of their notepads, or marked it: { place, label, fb }. fb: { s, w, at, final }, as
//               today's page keeps it in npFb, with the ✓ or ✗ on it. final 0: a teacher is writing on it now
//     "connected"      true or false: whether this page can reach the live database now
//     "cant-connect"   this page can't reach the live database. Staff get { students } from the server; told once
//     "not-sent"   staff: a control didn't go through: { what, why, say }. Show say, the words for it
//     "closed"  not in any more, and not let back in
//
// -> { page, leave(), now() }, and
//   everyone: savedBoards() -> { boards: [{ id, board, title, slide, mode, at, and for staff cls, clsName, empty }], always (staff) }, the oldest first. savedBoard(id) -> what
//             to draw, as B.frame() of a live board gives it. It fails with why "gone" once it has been deleted
//   students: changed(), answers(all of them), inClass(cls);
//             notepad(place, a function giving the page, its label): when one is opened, and each time anything on it has changed;
//             pen(place, line): the stroke being drawn, each time the pen moves, and pen(place) when it lifts. While a teacher has the
//             notepad open it goes near real time. Otherwise it goes when they stop, as today;
//             screen({ view, work, board }): once, when the lesson is drawn: what Live screens shows. Three functions giving where they are on the
//             page, their saved work and the whiteboard's strokes. Then moved() each time they scroll, resize, switch away and so on, worked()
//             each time their work or whiteboard changes, and drawing(line) for the line being drawn on the whiteboard, and drawing() when
//             it lifts. Nothing is sent unless a teacher has Live screens open;
//             writingOn(place) -> { frame, close }: what teachers write on that notepad, to draw as it's written;
//             fromLoad(the server's reply to /lesson/load): what's already been marked; and, for a student whose page can't
//             connect, fromSave(the server's reply to /lesson/save): shown answers and marking. Send marked() with each save, as marked
//   staff:    pick(classes), look({ cls, student, notepad }, tell) -> { frame, close }, notepads({ cls, student }),
//             screens(tell) -> { frame, marker, large, got, close }: Live screens. notepadsWall(tell) -> { frame, close }.
//             theirAnswers([{ cls, student }]): all the answers of a few students, once,
//             mark({ cls, student, notepad, label }, tell) -> { write, pen, verdict, finish, frame, close }: marking a notepad. It isn't a control:
//             what's written while the page can't connect goes when it's back. unsent(): what's still waiting to go. The
//             browser asks before closing the page while there's any
//   frame(performance.now()), on each frame of the screen while a notepad is open: what to draw now. Writing is played back at the speed
//   it was written, about a quarter of a second behind. changed: "all" (draw it all again), "ink" (draw fresh, a list of
//   strokes or parts of them, on top of what's there) or null (nothing). more: there's more to come. Don't change what it gives
//   staff with the controls. Each arrives within a few seconds or not at all. If it doesn't, "not-sent" is told and it fails,
//   with why: "not-connected", "nobody" or "view-only" (a leader). cls: one class or a list. None given: every class that's
//   picked. With none picked: the one class with 3 or more students in the lesson. If none has, or more than one, it fails with
//   why "pick" and classes [{ id, name }]: ask which, then call it again with cls
//             startBoard, openBoard, myBoard: shared boards, in liveBoards.js. A leader can open one and look
//   staff, for the classes they teach. The school admin can't, unless they teach the class. A failure has say, the words for it
//             saveBoard(id): a board that's open, or has ended today. boardsToday(): which those are: [{ id, at, title, ended, classes, saved }]
//             deleteSaved(id): one class's copy, from savedBoards(). alwaysSave(on): save every board they start from now on
//             lock(on, { cls, student }), bring({ sec, q, lab }, cls), show(question, on, cls), onMyWay(alert),
//             openTheirs({ cls, student, k })
import { cleanCheckIn, cantReach, inLesson, isLocked, locksOf, notSent, readCheckIn, shownOf, studentsOf, LIVE, LOCK, GO, PAD } from "./liveClass.js";
import { askAnyway, feedback, handedIn, markingReader, merge, read, standing, stampOf, EXIT, LONGEST, SAID } from "./marking.js";
import { inkReader, inkWriter, player, readInk, NEAR, FAR } from "./ink.js";
import { marker, screenReader, screenWriter, WARN, DEAD } from "./liveScreens.js";
import { makeBoards } from "./liveBoards.js";
import { boardsToday } from "./board.js";
import { savedScene, SAVING } from "./savedBoards.js";

const TIMES = {
  away: 60_000,      // back after this long (a lid opened, the wifi back): tell the server, which knows whether it's a new visit
  patience: 15_000,  // how long to try before saying the page can't connect
  heartbeat: 15_000, // a student's page says it's still there, as today
  rest: 1800,        // a notepad goes this long after the student stops writing, as today
  redraw: 250,       // staff are told of changes at most this often
  names: 30_000,     // staff: a student who has just joined the class is looked up at most this often
  again: 15_000,     // while staff have open something that can't be shown live, its saved copy is asked for this often
  keep: 60_000,      // a teacher's page keeps its locks going, as today
  sending: 8000,     // a control that hasn't arrived this long after it was pressed hasn't gone through. The rules refuse it after 6
  check: 10_000,     // a student's page looks whether a lock or a shown answer has run out, as today
  near: undefined,   // how often writing goes while somebody is watching it. None: as the server says (J sets it, in the company console)
  far: undefined,    // how often screens go, and notepads nobody has open, while a teacher has Live screens or the notepads wall open. The same
  sample: 50,        // where a student is on the page is noted at most this often, and played back from that
  watching: 150_000, // a notepad, or Live screens, counts as open on a teacher's page this long after the page last said so, which it does every minute
  warn: WARN,        // Live screens: this long without a word from a student's page is "Catching up"
  dead: DEAD,        // and this long "Not responding"
  saving: 2000,      // and the server is asked to save it this long after it has gone
  spread: 1500,      // a class asks for its new Do Now, or the boards that are saved, over this long, not all at once
  book: 45_000,      // a student's writing on a shared board goes into their own work this often, as today
};
const TOO_LONG = 95_000; // characters: a notepad or answers over this aren't sent live. Staff are shown the last saved copy
const MARKING = 110_000; // the same for a teacher's marking, which marking.js stops well before this
// what staff listen to. Never the answers and notepads, which are read one student at a time
const CONTROLS = ["class", "to", "boards"], PARTS = ["here", "doing", "blocked", "viewing", "screen", ...CONTROLS];

const enc = (k) => encodeURIComponent(k).replace(/\./g, "%2E"), dec = (k) => { try { return decodeURIComponent(k); } catch { return k; } }; // a question's id, as a place in the live database, and back
// a class's data with one thing in it changed. where: "class/lock". v: nothing to take it out
function put(value, where, v) {
  const [first, ...rest] = where.split("/"), out = { ...value };
  if (rest.length) out[first] = put(out[first], rest.join("/"), v); else if (v === undefined || v === null) delete out[first]; else out[first] = v;
  return out;
}
const parse = (s) => { try { return JSON.parse(s); } catch { return null; } };

const memory = () => { const m = new Map(); return { read: (k) => m.get(k), write: (k, v) => m.set(k, v) }; };

export async function joinLive({ fire, app, post, leaving, lesson, classes, cls, view = true, kept = memory(), checkIn, on = () => {}, times = {}, hidden = () => globalThis.document?.hidden === true }) {
  const { getDatabase, ref, onValue, onDisconnect, get, set, update, serverTimestamp } = fire;
  const T = { ...TIMES, ...times }, page = crypto.randomUUID(), ask = { lesson, page, ...(classes ? { classes } : {}), ...(cls ? { cls } : {}) };
  let stops = [], turn = 0, lostAt = null, told = false, asking = false, lastAsked = 0, slow = null, offset = 0, names = 0;
  let db = null, student = null, places = [], others = [], me = null, connected = false, days = {}, bringIn = async () => [], letIn = async () => {}, askNames = () => {}; // these three: open()'s own
  const looks = new Set(); // staff: the answers and notepads that are open on the screen
  const walls = new Set(); // staff: Live screens and the notepads wall, while they're open
  let opens = 0;
  // staff: the classes whose locks this page keeps going. others: those of them that aren't picked any more
  const held = new Set([].concat(kept.read("locked") || []));
  const stop = () => { turn++; connected = false; boards.stop(); for (const s of stops.splice(0)) s(); for (const c of [...places, ...others]) drop(c); clearTimeout(slow); };
  // stop listening to a class, until it's followed again
  const drop = (c) => { for (const s of c.stops?.splice(0) ?? []) s(); for (const l of looks) if (l.cls === c.id) l.detach(); for (const w of walls) w.detach(c); };
  const now = () => Date.now() + offset;
  const near = () => T.near ?? days.speeds?.near ?? NEAR, far = () => T.far ?? days.speeds?.far ?? FAR;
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

  function shut(why) { heed({ cls: null, to: null }); boards.closeAll(); on("closed", why); }

  async function open() {
    asking = true;
    const mine = ++turn;
    const r = await post("/api/live/open", ask).finally(() => { asking = false; });
    if (turn !== mine) return; // left, or picked other classes, while that was being answered
    on("open", r);
    if (r.savedBoards) listed(r);
    if (!r.live && (r.why === "no-class" || r.why === "which-class")) heed({ cls: null, to: null });
    if (!r.live && r.why === "which-class") return on("which-class", r.classes);
    if (!r.live) return r.ok ? undefined : shut(r);
    db = getDatabase(app, r.live.database); student = !r.classes; me = r.live.me; days = r.live;
    if (student && places[0]?.path !== r.live.path) heed({ cls: null, to: null }); // another class: nothing the old one was sent still holds
    places = student ? [{ id: null, path: r.live.path, may: "student" }] : r.classes;
    others = [];
    // a class that's still locked but isn't picked any more: its lock has to be kept going, and the page goes on saying so
    // and one with a shared board open here
    bringIn = async (ids) => {
      const left = [...new Set(ids)].filter((id) => ![...places, ...others].some((c) => c.id === id));
      if (student || !left.length) return [];
      const more = await post("/api/live/open", { lesson, page, classes: left }).catch(() => null), those = more?.live && turn === mine ? more.classes.map((c) => ({ ...c, other: true })) : [];
      if (more && !more.ok && turn === mine) for (const id of left) held.delete(id); // not theirs any more
      others.push(...those);
      return those;
    };
    await bringIn([...held]);
    if (turn === mine) await bringIn(boards.classes());
    if (turn !== mine) return;
    const cutOff = () => { if (turn === mine) again(); };
    const follows = (path, tell, lost = cutOff) => onValue(ref(db, path), (x) => { if (turn === mine) tell(x); }, lost);
    const listen = (path, tell, lost) => follows(path, (x) => tell(x.val()), lost);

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
        timer = null; c.value = latest(c);
        if (first) {
          // a page that opens while a class is locked keeps it going too, as today. Not one that's only viewing: their name
          // would have to stay up in that class. A lock that has run out stays ended, whatever this page remembers
          const locks = locksOf(c.value, now()), going = locks.on || locks.locked.length > 0;
          if (!going) hold(c, false); else if (c.may === "run" && !c.shown) hold(c, true);
        }
        first = false;
        if (held.has(c.id) && !anyLock(c)) hold(c, false); // somebody has unlocked it
        if (c.other) { stillLocked(); return boards.changed(c); }
        on("class", { cls: c.id, value: c.value });
        savedSince(c.id, c.value.class?.saved);
        if (["here", "blocked"].some((k) => Object.keys(value[k] || {}).some((id) => !c.students.some((s) => s.id === id)))) newNames();
        for (const l of looks) if (l.cls === c.id) l.attach(c);
        for (const w of walls) w.attach(c);
        boards.changed(c);
      };
      c.stops = [() => clearTimeout(timer)];
      c.fresh = value;
      c.tell = () => { if (!waiting) timer ??= setTimeout(tell); };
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
        boards.changed(c);
      }
    }
    askNames = newNames;
    const listening = new Set();
    stops.push(onValue(ref(db, ".info/serverTimeOffset"), (s) => { offset = s.val() || 0; }));
    stops.push(onValue(ref(db, ".info/connected"), async (s) => {
      if (turn !== mine) return;
      if (!s.val()) {
        if (connected) on("connected", false);
        connected = false; lostAt ??= Date.now(); said.signed = false; // the live database takes their screen away
        boards.down();
        for (const c of [...places, ...others]) if (c.shown && listening.delete(c.path)) drop(c); // their name went too: it has to be up again before they listen
        return;
      }
      clearTimeout(slow);
      const away = lostAt === null ? 0 : Date.now() - lostAt;
      lostAt = null;
      if (student && listening.size && away >= T.away) { stop(); return open(); }
      letIn = async (those) => {
        for (const c of those) {
          await here(c);
          if (turn !== mine) return;
          if (listening.has(c.path)) continue;
          listening.add(c.path);
          if (student) stops.push(listen(`${c.path}/class`, (v) => heed({ cls: v })), listen(`${c.path}/to/${me}`, (v) => heed({ to: v })), listen(`${c.path}/open/${me}`, (v) => opened({ open: v })), listen(`${c.path}/wall`, (v) => opened({ walls: v })), follows(`${c.path}/marking/${me}`, written));
          else follow(c);
        }
      };
      try { await letIn([...places, ...others]); } catch { return cutOff(); }
      if (turn !== mine) return;
      connected = true;
      on("connected", true);
      boards.up();
      if (student) sayAll(); else { keep(); for (const u of works.values()) sendMarking(u); }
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
    if (student && places[0]) savedSince(places[0].path, cls?.saved);
    if (student) boards.pointed(cls?.board, to?.board);
    // look again when the next lock or shown answer runs out, whatever the live database does
    clearTimeout(from.timer);
    const ends = [cls?.lock?.at + LOCK, to?.lock?.at + LOCK, ...Object.values(cls?.shown || {}).map((x) => x.until)].filter((x) => x > t);
    if (ends.length) from.timer = setTimeout(heed, Math.min(T.check, ...ends.map((x) => x - t + 5)));
  }

  // ---------- saved boards ----------

  const saves = { boards: [], always: undefined, at: 0, seen: {} }; // at: when this page was last told. seen: when each class's last changed, as the live database has it
  function listed(r) {
    if (!r.savedBoards) return;
    const { boards: those, always } = r.savedBoards; // always: staff only
    Object.assign(saves, { boards: those, always, at: now() });
    ofPage(() => on("saved-boards", savedOnes.savedBoards()));
    boards.savedNow(); boards.autosave();
  }
  const list = async () => { const r = await post("/api/board/saved", { lesson }).catch(() => null); if (r?.ok) listed({ savedBoards: r }); };
  // the server has saved or deleted one since. The first time this page hears, it may know already
  function savedSince(where, at) {
    if (!at || saves.seen[where] === at) return;
    const first = !(where in saves.seen);
    saves.seen[where] = at;
    if (first && at < saves.at - 60_000) return;
    clearTimeout(saves.timer);
    saves.timer = setTimeout(list, student ? Math.random() * T.spread : 0);
  }
  const askBoard = async (path, body) => {
    const r = await post(path, body).catch(() => ({ ok: false, error: "server" }));
    if (!r.ok) throw no(r.error, { say: SAVING.failed[r.error] ?? SAVING.failed.server });
    return r;
  };
  const isSaved = (id, cls) => saves.boards.some((b) => b.board === id && (cls === undefined || b.cls === cls));
  const saveBoard = async (id, auto = false) => { const { saved: those } = await askBoard("/api/board/save", { lesson, board: id, ...(auto ? { auto } : {}) }); await list(); return those; };
  const savedOnes = {
    savedBoards: () => ({ boards: saves.boards, ...(saves.always === undefined ? {} : { always: saves.always }) }),
    savedBoard: async (id) => savedScene(await askBoard("/api/board/open", { id })),
  };
  const saving = {
    saveBoard: (id) => saveBoard(id),
    boardsToday() {
      const out = new Map();
      for (const c of places.filter((x) => !x.shown)) for (const { id, at, title, ended } of boardsToday(latest(c), me)) {
        const b = out.get(id) ?? { id, at, title, ended, classes: [], saved: true };
        b.classes.push(c.id); b.saved &&= isSaved(id, c.id);
        out.set(id, b);
      }
      return [...out.values()].sort((a, b) => b.at - a.at);
    },
    async deleteSaved(id) { await askBoard("/api/board/delete", { id }); await list(); },
    async alwaysSave(yes) { await askBoard("/api/board/always", { on: yes }); saves.always = yes; await list(); },
  };

  // ---------- a student: what their teachers have written ----------

  // v: { <notepad>: { <staff id>: ... } }, from the live database or the server: whichever of each is newer counts. The page is told of
  // each notepad once, and again when something on it is finished, or when nobody has written on it for a while. news: what's new of it in
  // the live database, for drawing it as it's written
  const notes = { all: {}, told: {}, timer: null, readers: {}, shown: new Set() };
  function marked(v, news = {}) {
    for (const [k, x] of Object.entries(v || {})) {
      const place = dec(k);
      notes.all[place] = merge(notes.all[place], x);
      for (const d of notes.shown) if (d.place === place) d.took(notes.all[place], news[k]);
    }
    const t = now(), ends = [];
    for (const [place, x] of Object.entries(notes.all)) {
      const { ends: end, ...fb } = feedback(x, t) || {}, was = notes.told[place];
      if (end) ends.push(end - t);
      const of = [fb.final, ...Object.values(x).flatMap((y) => [y.ink?.data, y.mark?.at])];
      if (!fb.at || (of.length === was?.of.length && of.every((y, i) => y === was.of[i]))) continue; // only a line that's still being drawn has changed
      const text = JSON.stringify([fb.s, fb.w, fb.final]);
      if (text === was?.text) { was.of = of; continue; }
      const next = { of, text, at: Math.max(fb.at, was && was.final === fb.final ? was.at + 1 : 0), final: fb.final }; // today's page takes the same time for the same marking
      notes.told[place] = next;
      ofPage(() => on("marking", { place, label: Object.values(x).find((y) => y.label)?.label ?? "", fb: { ...fb, at: next.at } }));
    }
    clearTimeout(notes.timer);
    if (ends.length) notes.timer = setTimeout(marked, Math.min(...ends) + 5);
  }
  // the live database's copy of everything teachers have written for them
  function written(snap) {
    const v = {}, news = {};
    snap.forEach((x) => { const r = (notes.readers[x.key] ||= markingReader())(x); v[x.key] = r.all; news[x.key] = r.news; });
    marked(v, news);
  }
  // Draws everyone's marking on one notepad (but not except's) as it's written. took: what it is now, as merge() leaves it, and what's new
  function drawing(except) {
    const show = player({ every: near() }), had = new Map();
    let marking = {}, stamp;
    return {
      took(all, news = {}) {
        marking = all;
        for (const [by, { ink }] of Object.entries(all)) {
          if (by === except || !ink) continue;
          const was = had.get(by), n = news[by];
          if (n && (n.all || n.ops.length) && was?.live !== false) show.add(by, n, performance.now());
          else if (was && (was.data === ink.data || (was.live && was.at >= ink.at))) continue; // nothing new, or the saved copy of what's there already
          else show.set(by, read(ink.data), ink.line); // a saved copy, or the first live one since
          had.set(by, { data: ink.data, at: ink.at, live: !!ink.id });
        }
      },
      // -> { s, w, lines: what's being drawn, changed, fresh, more }
      frame(at) {
        const f = show.frame(at), v = standing(marking), of = [...f.people].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, x]) => x), changed = v?.v === stamp ? f.changed : "all";
        stamp = v?.v;
        return { s: of.flatMap((x) => x.page.s), w: [...of.flatMap((x) => read(x.page).w), ...stampOf(v)], lines: of.flatMap((x) => x.line ?? []), changed, fresh: changed === "all" ? [] : f.fresh, more: f.more };
      },
    };
  }

  // ---------- a student: saying what they're doing ----------

  // the last of everything, so that it can be said again in a new class
  const said = { path: null, check: null, at: 0, answers: undefined, pads: new Map(), screen: null, open: null, walls: null, watched: new Set(), large: false, wall: false, still: null, signed: false, soon: null };
  const spot = (where) => ref(db, `${places[0].path}/${where}`);
  // said again when they've moved class, or when it couldn't be sent at the time
  function sayAll() {
    const fresh = said.path !== places[0].path;
    said.path = places[0].path;
    sayCheckIn(true);
    if (fresh || said.answers?.waiting) sendAnswers();
    for (const pad of said.pads.values()) if (fresh || pad.waiting) sendPage(pad);
    if (said.screen?.every) { said.screen.w.again(); sendPage(said.screen); }
    if (fresh) quietly(tidy());
    heed(); // whether the request for help they still have has been seen
  }
  // check-ins from pages of theirs that have closed (a refresh leaves one each time)
  async function tidy() {
    const pages = (await get(spot(`here/${me}`))).val() || {};
    for (const [id, p] of Object.entries(pages)) if (id !== page && p.gone) quietly(set(spot(`doing/${me}/${id}`), null));
  }
  async function gone() {
    if (!student || !connected) return;
    hideScreen();
    await boards.leave();
    connected = false; // nothing more is said after this: a check-in now would look as if they'd come back
    const here = spot(`here/${me}/${page}`);
    await quietly(onDisconnect(here).cancel());
    await quietly(update(here, { gone: serverTimestamp() }));
  }
  function beat() {
    if (!connected) return;
    quietly(set(spot(`here/${me}/${page}/at`), serverTimestamp()));
    sayCheckIn();
    opened();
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
  // Notepads, and this page's own screen while a teacher has Live screens open. Each is { place (a notepad's), where: its place in the live
  // database, w: what's been sent of it, next: what to send now, every: how often it goes while somebody is watching (null: nobody is), ... }
  const pages = () => [...said.pads.values(), said.screen].filter(Boolean);
  // how often a notepad goes. Open on a teacher's page, or on the screen of a student who's opened large: near real time
  const often = (pad) => (said.watched.has(pad.place) || (said.large && said.screen?.w.np === pad.place) ? near() : said.wall ? far() : null);
  // which of them teachers have open, and whether they have Live screens or the notepads wall open.
  // open: { <staff id>: { <each time one was opened>: { k or screen, at } } }. walls: { <staff id>: { <each time>: { what, at } } }
  function opened(news = {}) {
    Object.assign(said, news);
    const t = now(), those = (v) => Object.values(v || {}).flatMap((x) => Object.values(x)).filter((x) => t - x.at < T.watching), open = those(said.open), wall = those(said.walls);
    said.watched = new Set(open.filter((x) => x.k !== undefined).map((x) => x.k));
    said.large = open.some((x) => x.screen);
    said.wall = wall.length > 0;
    const screen = said.screen, was = screen?.every ?? null;
    if (screen) {
      screen.every = said.large ? near() : wall.some((x) => x.what === "screens") ? far() : null;
      if (!screen.every && was) hideScreen(); else if (screen.every && !was) { screen.w.again(); whereNow(); screen.timer ??= setTimeout(() => sendPage(screen), Math.random() * Math.min(400, T.spread)); } // not all of a class at once
      else if (screen.every < was) sendPage(screen);
    }
    speeds();
  }
  function speeds() {
    for (const pad of said.pads.values()) {
      const was = pad.every;
      pad.every = often(pad);
      if (!pad.every || (was && was <= pad.every)) continue;
      if (pad.line) pad.w.pen(pad.line); // opened part-way through a stroke
      sendPage(pad); // whatever was waiting for them to stop
    }
  }
  function sendSoon(p) {
    if (p.every) { p.timer ??= setTimeout(() => sendPage(p), Math.max(0, p.sentAt + p.every - performance.now())); return; }
    if (p === said.screen) return;
    clearTimeout(p.timer);
    p.timer = setTimeout(() => sendPage(p), T.rest);
  }
  // Sends what's new of a page of writing. Whatever else is waiting to go as often as this goes in the same write: a student who's writing in a
  // notepad on Live screens is one write each time, not two
  async function sendPage(first) {
    const going = [], on = places[0].path, at = serverTimestamp(), t = performance.now();
    for (const p of [first, ...pages().filter((x) => first.every && x !== first && x.timer && x.every === first.every)]) {
      clearTimeout(p.timer); p.timer = null;
      p.waiting = !connected;
      if (!connected || p.busy) { p.more = p.busy; continue; } // one at a time, so that what can't be sent is known before anything is built on it
      if (p.on !== on) { p.on = on; p.w.again(); }
      const x = ofPage(p.next);
      p.changed = false;
      if (!x) continue;
      const { id, n, d, ...all } = x;
      if (p === said.screen && !d && !said.signed) { said.signed = true; quietly(onDisconnect(spot(p.where())).remove()); }
      going.push({ p, piece: !!d, to: d ? `${p.where()}/more/${id}/${n}` : p.where(), what: d ? { at, d } : { id, at, ...all, ...(p.label ? { label: p.label } : {}) } });
      p.sentAt = t; p.busy = true; // not the computer's clock, which may be put right part-way through
    }
    if (!going.length) return;
    still();
    try {
      if (going.length === 1) await set(spot(going[0].to), going[0].what);
      else await update(ref(db, on), Object.fromEntries(going.map((x) => [x.to, x.what])));
    } catch { // refused. A piece: another page of theirs has sent this notepad, so all of it goes. All of it: they aren't let in for the moment
      for (const { p, piece } of going) { p.w.again(); if (piece) p.more = true; else p.waiting = true; }
    } finally { for (const { p } of going) p.busy = false; }
    for (const { p } of going) if (p.more) { p.more = false; sendSoon(p); }
  }
  // While Live screens is open: "still here", when there has been nothing else to say. It's how the teacher's page knows that this one is
  function still() {
    clearTimeout(said.still);
    if (!said.screen?.every) return;
    said.still = setTimeout(() => {
      const next = pages().find((p) => p.timer && p.every);
      if (next) sendPage(next);
      else if (connected && !said.screen.busy) set(spot(`${said.screen.where()}/on`), serverTimestamp()).catch(() => { said.screen.w.again(); sendSoon(said.screen); }); // it isn't there any more
      still();
    }, far());
  }
  function hideScreen() {
    const p = said.screen;
    clearTimeout(said.still);
    if (!p) return;
    clearTimeout(p.timer); clearTimeout(p.look); p.timer = p.look = null; p.every = null;
    p.w.again();
    if (!said.signed || !connected) return;
    said.signed = false;
    quietly(onDisconnect(spot(p.where())).cancel()); quietly(set(spot(p.where()), null));
  }
  // where they are on the page now
  function whereNow() {
    const p = said.screen, was = p.w.np;
    clearTimeout(p.look); p.look = null; p.lookedAt = performance.now();
    const changed = ofPage(() => p.w.moved());
    if (p.w.np !== was) speeds(); // they've opened or closed a notepad
    return changed;
  }
  const students = {
    // This page can't connect, so the answers shown to its class come with each save. Once it's connected, the live lesson says
    fromSave(r) {
      if (!r?.live || connected || student === false) return;
      offset = r.live.now - Date.now(); // this computer's clock may be wrong
      if (r.live.shown) heed({ cls: { ...from.cls, shown: r.live.shown } });
      marked(r.live.marking);
    },
    // What teachers had written on their notepads by the time the lesson opened. A student who had left gets it now
    fromLoad(r) { marked(r?.marking); },
    // which marking this page has: { "<notepad> <staff id>": [when the writing is from, and the ✓ or ✗] }
    marked: () => Object.fromEntries(Object.entries(notes.all).flatMap(([place, all]) => Object.entries(all).map(([who, x]) => [`${place} ${who}`, [x.ink?.at ?? 0, x.mark?.at ?? 0]]))),
    // The class they're doing this lesson in. If it was open for another one, they've left that one's lesson
    async inClass(id) {
      if (places.length) { await gone(); await post("/api/live/close", { lesson, page }).catch(() => {}); }
      stop();
      ask.cls = id;
      return open();
    },
    changed() { clearTimeout(said.soon); said.soon = setTimeout(sayCheckIn, 300); },
    answers(all) {
      const text = JSON.stringify(all);
      if (text === said.answers?.text) return;
      said.answers = { text };
      sendAnswers();
    },
    notepad(place, give, label = "") {
      let pad = said.pads.get(place);
      if (!pad) {
        const w = inkWriter({ longest: TOO_LONG });
        pad = { place, where: () => `students/${me}/notepad/${enc(place)}`, w, next: () => w.next(pad.give, { changed: pad.changed }), line: null, every: null, timer: null, sentAt: 0, busy: false, more: false, on: null };
        said.pads.set(place, pad);
        pad.every = often(pad);
      }
      Object.assign(pad, { give, label: String(label).slice(0, 80), changed: true, waiting: true });
      sendSoon(pad);
    },
    pen(place, line = null) {
      const pad = said.pads.get(place);
      if (!pad) return;
      pad.line = line;
      if (!pad.every && !pad.w.midway) return; // nobody's watching: it goes whole, when they stop
      pad.w.pen(line);
      sendSoon(pad);
    },
    // This page's screen, for Live screens. view, work and board are functions, as screenWriter() in liveScreens.js takes them. Nothing is
    // sent unless a teacher has Live screens open
    screen({ view: where, work, board }) {
      const w = ofPage(() => screenWriter({ view: where, work, board, longest: TOO_LONG }));
      if (!w) return;
      const p = { where: () => `students/${me}/screen/${page}`, w, next: () => w.next({ changed: p.changed }), every: null, timer: null, look: null, lookedAt: 0, sentAt: 0, changed: true, busy: false, more: false, on: null };
      hideScreen();
      said.screen = p;
      if (places.length) opened();
    },
    moved() {
      const p = said.screen;
      if (!p?.every || p.look) return;
      const go = () => { if (p.every && whereNow()) sendSoon(p); };
      const wait = p.lookedAt + T.sample - performance.now();
      if (wait > 0) p.look = setTimeout(go, wait); else go();
    },
    worked() {
      const p = said.screen;
      if (!p) return;
      p.changed = true;
      ofPage(() => p.w.worked());
      sendSoon(p);
    },
    drawing(line = null) {
      const p = said.screen;
      if (!p) return;
      ofPage(() => p.w.drawing(line, !!p.every)); // nobody's watching: it's sent whole, once somebody is
      sendSoon(p);
    },
    writingOn(place) {
      const d = { place, ...drawing() };
      notes.shown.add(d);
      d.took(notes.all[place] || {});
      return { frame: d.frame, close: () => notes.shown.delete(d) };
    },
  };

  // ---------- staff: which classes, and one student's work ----------

  // "[name] is viewing", or "a live screen is open" (not for the lesson's own buttons, or for a class that's only still locked)
  const sign = (c) => (c.shown ? `${c.path}/viewing/${me}/${page}` : (view && !c.other) || boards.uses(c.id) ? `${c.path}/screen/${me}/${page}` : null); // an open board is a live screen
  async function takeDown(those = [...places, ...others]) {
    if (!db || !connected) return;
    for (const l of looks) if (those.some((c) => c.id === l.cls)) l.hide?.();
    for (const w of walls) w.hide(those);
    for (const c of those.filter(sign)) { await quietly(onDisconnect(ref(db, sign(c))).cancel()); await quietly(set(ref(db, sign(c)), null)); }
  }
  const saved = async (cls, who, notepad) => post("/api/live/saved", { lesson, cls, student: who, ...(notepad === undefined ? {} : { notepad }) });
  const classOf = (cls) => { const c = places.find((x) => x.id === cls); if (!c) throw new Error("That class isn't picked."); return c; };

  // ---------- staff: the controls ----------

  // what's in a class this moment. c.value is what the page was last told, which can be a quarter of a second behind: too old to
  // tell whether a lock pressed just now is on. Without anything that was pressed and didn't get there in time (send)
  const latest = (c) => Object.entries(c.undone || {}).reduce((value, [where, was]) => put(value, where, was), { ...c.fresh });
  const no = (why, more) => Object.assign(new Error(why), { why, ...more });
  // the classes a control goes to: only those picked where they have the controls, and only while this page is connected
  function reach(cls, also = []) {
    const those = cls === undefined ? places.filter((c) => c.may === "run") : [].concat(cls).map((id) => also.find((c) => c.id === id) || classOf(id));
    if (!those.length || those.some((c) => c.may !== "run")) throw no("view-only");
    if (!connected || those.some((c) => !c.value)) throw no("not-connected");
    return those;
  }
  // The same for a control that may be meant for only one of several classes. With none picked, it goes to a class without asking
  // only when that's the one class with 3 or more students in the lesson. Otherwise the page has to ask which: one student
  // revising at home mustn't get what's meant for a class that hasn't logged in yet. If nobody's in the lesson at all, there's
  // nothing to send. isOn: taking something back (unlock, hide), so only where it's on, and no question if that's one class
  async function aim(cls, also, isOn) {
    const all = reach(cls, also);
    if (cls !== undefined || ask.classes || all.length < 2) return all;
    const could = isOn ? all.filter(isOn) : all;
    if (isOn && could.length < 2) return could;
    const t = now(), counts = await Promise.all(could.map(async (c) => {
      const [here, blocked] = view ? [c.fresh.here, c.fresh.blocked] : await Promise.all(["here", "blocked"].map(async (x) => (await get(ref(db, `${c.path}/${x}`))).val()));
      return { c, here: inLesson({ here, blocked }, t), lately: inLesson({ here, blocked }, t, true) };
    }));
    // a class that dropped out a moment ago may be about to come back, so it still counts against another, but can't be chosen itself
    const live = counts.filter((x) => x.lately >= LIVE);
    if (live.length === 1 && live[0].here >= LIVE) return [live[0].c];
    if (!isOn && !counts.some((x) => x.lately)) throw no("nobody");
    throw no("pick", { classes: could.map(({ id, name }) => ({ id, name })) });
  }

  // A control arrives within a few seconds of being pressed or not at all, and the teacher is told if it didn't. what: which
  // control, for the words. go: given p (when it was pressed, and whether it's over) and what the control was called with
  const press = (what, go) => async (...given) => {
    const p = { at: now(), over: false, undo: null };
    let timer;
    const late = new Promise((_, fail) => { timer = setTimeout(() => fail(no("not-connected")), T.sending); });
    try { return await Promise.race([go(p, ...given), late]); } catch (e) {
      p.over = true;
      p.undo?.();
      const why = e.code ? "not-connected" : e.why; // code: the live database refused it
      if (why === "not-connected" || why === "nobody") { const x = what(...given); ofPage(() => on("not-sent", { what: x, why, say: notSent(x, why) })); }
      throw e.code ? no(why, { cause: e }) : e;
    } finally { clearTimeout(timer); }
  };
  // those: the classes. what(c): { where: value } in that class. All of it or none
  async function send(p, those, what) {
    if (p.over) throw no("not-connected");
    const each = those.map((c) => [c, what(c)]).filter(([, x]) => Object.keys(x).length);
    if (!each.length) return;
    const was = each.map(([c, x]) => [c, Object.fromEntries(Object.keys(x).map((where) => [where, where.split("/").reduce((v, k) => v?.[k], latest(c))]))]);
    const sent = update(ref(db), Object.fromEntries(each.flatMap(([c, x]) => [...Object.entries(x).map(([where, v]) => [`${c.path}/${where}`, v]), [`${c.path}/pressed/${me}`, p.at]])));
    // Firebase shows this page its own change at once, and keeps it until the live database has answered. If that takes too
    // long, the screen goes back to how it was until there's an answer
    p.undo = () => {
      for (const [c, x] of was) { c.undone = { ...c.undone, ...x }; c.tell?.(); }
      const answered = () => { for (const [c, x] of was) { for (const where of Object.keys(x)) delete c.undone[where]; c.tell?.(); } };
      sent.then(answered, answered);
    };
    try { await sent; } finally { p.undo = null; }
  }

  // Locks. While this page has a class locked it says so every minute. If the page goes, the class unlocks by itself, and it
  // stays unlocked if the page comes back later
  const anyLock = (c) => { const l = locksOf(latest(c), now()); return l.on || l.locked.length > 0; };
  function hold(c, yes) {
    if (yes === held.has(c.id)) return;
    if (yes) held.add(c.id); else held.delete(c.id);
    kept.write("locked", [...held]);
    if (yes || !others.includes(c) || boards.uses(c.id)) return;
    others = others.filter((x) => x !== c); // it isn't picked, and now it isn't locked either: nothing more to do with it
    drop(c);
    quietly(takeDown([c]));
    stillLocked();
  }
  function keep() {
    if (!connected) return;
    for (const l of looks) l.say?.();
    for (const w of walls) w.say();
    boards.say();
    for (const c of [...places, ...others]) {
      if (!held.has(c.id) || !c.value) continue;
      if (!anyLock(c)) { hold(c, false); continue; } // it ran out while this page was asleep or cut off
      const { on: all, locked, unlocked } = locksOf(latest(c), now()), at = serverTimestamp();
      quietly(send({ at: now() }, [c], () => ({ ...(all ? { "class/lock/at": at } : {}), ...Object.fromEntries([...locked, ...unlocked].map((id) => [`to/${id}/lock/at`, at])) }))); // refused if somebody has unlocked it just now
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
    lock: press((yes) => (yes ? "lock" : "unlock"), async (p, yes, { cls, student: who } = {}) => {
      const those = who ? reach(cls, others) : await aim(cls, others, yes ? undefined : anyLock), at = serverTimestamp();
      if (who && those.length !== 1) throw new Error("Which class is the student in?");
      const alone = who && (yes === locksOf(latest(those[0]), now()).on ? null : { on: yes, at });
      await send(p, those, (c) => (who ? { [`to/${who}/lock`]: alone } : {
        "class/lock": yes ? { since: at, at } : null,
        ...Object.fromEntries(Object.entries(latest(c).to || {}).filter(([, x]) => x.lock).map(([id]) => [`to/${id}/lock`, null])),
      }));
      if (yes && (!who || alone)) for (const c of those) hold(c, true);
    }),
    // takes every screen to a part of the lesson (sec) or a question (q). lab: its name, for the message they see
    bring: press(() => "bring", async (p, { sec = "", q = "", lab }, cls) => send(p, await aim(cls), () => ({ "class/go": { sec, q, lab, at: serverTimestamp() } }))),
    // Shows an answer to the class, or hides it again. As today, voting that's closed is "L" and the question, and a We do
    // answer is "W" and the question. It stays until it's hidden or school ends, or midnight once school has ended (or there's none)
    show: press((question, yes = true) => (question[0] === "L" ? (yes ? "lock-answers" : "unlock-answers") : yes ? "show" : "hide"), async (p, question, yes = true, cls) => {
      const where = `class/shown/${enc(question)}`, those = await aim(cls, undefined, yes ? undefined : (c) => question in shownOf(latest(c).class, now()));
      const go = () => send(p, those, () => ({ [where]: yes ? { at: serverTimestamp(), until: days.ends > now() ? days.ends : days.until } : null }));
      try { await go(); } catch (e) {
        if (!yes || p.over) throw e;
        const r = await post("/api/live/open", { lesson, page, classes: those.map((c) => c.id) }).catch(() => null); // school may have ended, or its hours changed, since this page asked
        if (!r?.live) throw e;
        days = r.live;
        await go();
      }
    }),
    // "On my way", or the ✕: the student is told they've been seen. alert: one of alertsOf()'s requests for help
    onMyWay: press(() => "on-my-way", async (p, { student: s, at }) => send(p, reach(s.cls ?? null), () => ({ [`to/${s.id}/seen`]: at }))),
    // opens one of a student's notepads on their own screen
    openTheirs: press(() => "notepad", async (p, { cls, student: who, k }) => send(p, reach(cls ?? null), () => ({ [`to/${who}/pad`]: { k, at: serverTimestamp() } }))),
  };

  // ---------- shared boards ----------

  const every = () => [...places, ...others];
  const boards = makeBoards({
    fire, T, page, on, ofPage, quietly, no, hidden, now, near, far, latest, reach: (cls) => reach(cls, others), aim, press,
    db: () => db, me: () => me, student: () => student === true, connected: () => connected,
    classOf: (id) => (id === null ? places[0] : every().find((c) => c.id === id)) ?? null,
    nameOf: (cls, id) => every().find((c) => c.id === cls)?.students.find((s) => s.id === id)?.name,
    names: () => askNames(), isSaved, always: () => saves.always === true, save: saveBoard,
    withBoard: (id) => places.find((c) => latest(c).boards?.[id] && !latest(c).boards[id].ended),
    // the whole of a control on a board, or none of it: { a place in the live database: value }, with when it was pressed in each of its classes
    async sendTo(p, those, what) {
      if (p.over || !connected) throw no("not-connected");
      await update(ref(db), { ...what, ...Object.fromEntries(those.map((c) => [`${c.path}/pressed/${me}`, p.at])) });
    },
    // the rest of a board's classes, if they aren't all picked. -> those this person can have
    async also(ids) { const more = await bringIn(ids); if (more.length) await letIn(more); return every().filter((c) => ids.includes(c.id)); },
    signIn(c) { if (!connected || !sign(c)) return; quietly(onDisconnect(ref(db, sign(c))).remove()); quietly(set(ref(db, sign(c)), { at: serverTimestamp() })); },
    release(c) {
      if (boards.uses(c.id)) return;
      if (connected && !c.shown && (!view || c.other)) { const at = ref(db, `${c.path}/screen/${me}/${page}`); quietly(onDisconnect(at).cancel()); quietly(set(at, null)); }
      if (c.other && !held.has(c.id)) { others = others.filter((y) => y !== c); drop(c); quietly(takeDown([c])); }
    },
  });

  // ---------- staff: marking ----------

  // What this page has written on each notepad, and what of it has still to go: the whole of their page and the last ✓ or ✗. It isn't
  // a control: whatever hasn't gone goes when the page can connect again, even the next day, and even if they've picked other
  // classes since. { key, cls, who, place, path, label, w: what's been sent, page: theirs as this page last knew it,
  // ink: { data, page, final } and mark: still to go, line: a stroke is being drawn, on: which class, lesson and day w has gone to }
  const works = new Map(), pens = new Set(), savings = new Map(); // pens: the notepads being marked on the screen
  const unsent = () => [...works.values()].filter((u) => u.ink || u.mark);
  const penAt = (cls, who, place) => [...pens].filter((x) => x.cls === cls && x.who === who && x.place === place);
  const sendingSoon = (u) => { u.timer ??= setTimeout(() => sendMarking(u), Math.max(0, u.sentAt + near() - performance.now())); };
  async function sendMarking(u) {
    clearTimeout(u.timer); u.timer = null;
    if (u.busy || !connected || !(u.ink || u.mark || u.line)) return;
    const { ink, mark, label, line } = u, path = [...places, ...others].find((c) => c.id === u.cls)?.path ?? u.path, [, school, day, , cls, lessonIs] = path.split("/");
    const where = `${u.who}/${enc(u.place)}/${me}`, at = serverTimestamp(), base = `${path}/marking/${where}`;
    if (u.on !== path) { u.on = path; u.w.again(); }
    const give = () => ink?.page ?? u.page;
    let x = ink || line ? u.w.next(give, { changed: !!ink, all: !!ink?.final }) : null; // Finished goes with the whole of it
    if (ink && !x) x = u.w.next(give, { all: true }); // put back as it was: it's still newer than what's there
    u.line = false; u.sentAt = performance.now(); u.busy = true;
    let refused = false;
    try {
      if (x || mark) await update(ref(db), { [`unsaved/${school}/${u.who}/${day}/${cls}/${lessonIs}/${enc(u.place)}/${me}`]: at, ...(label && !(x?.d && !mark) ? { [`${base}/label`]: label } : {}),
        ...(x?.d ? { [`${base}/ink/more/${x.id}/${x.n}`]: { at, d: x.d } } : x ? { [`${base}/ink`]: { id: x.id, at, data: x.data, final: !!ink?.final } } : {}), ...(mark ? { [`${base}/mark`]: mark } : {}) });
      if (u.ink === ink) u.ink = null;
      if (u.mark === mark) u.mark = null;
      if (ink || mark) saveSoon(u, mark || ink?.final ? 0 : T.saving);
    } catch { // the day has changed, they have no pass for the moment, or another page of theirs has sent this notepad
      u.w.again(); u.line ||= line;
      refused = true;
    } finally { u.busy = false; }
    if (u.ink || u.mark || u.line) { if (refused && !x?.d) u.timer ??= setTimeout(() => sendMarking(u), T.again); else sendingSoon(u); }
    const open = penAt(u.cls, u.who, u.place);
    if (!open.length && !u.ink && !u.mark) works.delete(u.key);
    for (const x of open) x.sent(!!(ink || mark));
  }
  // Asks the server to save what has gone. If it can't, the server finds it by itself within a minute or so
  function saveSoon({ cls, who }, ms) {
    const key = `${cls} ${who}`, s = savings.get(key);
    if (s && s.due <= Date.now() + ms) return;
    clearTimeout(s?.timer);
    savings.set(key, { cls, who, due: Date.now() + ms, timer: setTimeout(() => { savings.delete(key); quietly(post("/api/marking/save", { cls, lesson, student: who })); }, ms) });
  }
  const warn = (e) => { if (unsent().length) { e.preventDefault(); e.returnValue = true; } };

  const staff = {
    unsent: () => unsent().map(({ cls, who, place }) => ({ cls, student: who, notepad: place })),

    // Marking one of a student's notepads, for as long as it's open. label: the notepad's name, for the student's message.
    // tell is given { mine: { s, w }, verdict (mine: "right", "wrong" or null), others: [{ by, name, s, w, verdict }], counts: { v, by, name } or null (the ✓ or
    // ✗ that counts), status, say }, first when what's been marked before is in, then whenever anything changes.
    //   status: "sending", "live", "waiting" (it can't connect: it goes when it's back), "finished", or "full". say: the words for it
    //   { failed: true }: what's been marked before can't be read just now, so nothing can be written over it. It tries again
    // write({ s, w })     all of what this person has on the page now. -> false if it's too much: it isn't taken, so undo the last stroke
    // verdict(v, { anyway })   "right", "wrong", or null to rub it out, on a written exit ticket. If it hasn't been handed in it fails with
    //                     why "not-handed-in" and say, the question: ask it, then call this again with anyway: true
    // pen(line)           the stroke being drawn, each time the pen moves, and pen() when it lifts: the student sees it as it's drawn
    // frame(now)          what the others have written, to draw as it's written: { s, w, lines, changed, fresh, more }
    // finish()            Finished: the student is told it's marked, and their request for help about it is answered
    // close()             it isn't on the screen any more. Anything still waiting goes all the same
    // All but frame and close fail with why "view-only" for a leader, and "opening" until the first tell.
    mark({ cls, student: who, notepad: place, label = "" }, tell) {
      const c = classOf(cls), key = `${cls} ${who} ${place}`, name = c.students.find((s) => s.id === who)?.name ?? "";
      let all = null, names = {}, off = null, timer = null, status = null, open = true, pad, padIn, drawn = null;
      const others = drawing(me);
      const padCame = new Promise((ok) => { padIn = ok; });
      const u = () => works.get(key), own = () => all?.[me] || {};
      const mine = () => read(u()?.ink?.data ?? own().ink?.data), myMark = () => { const v = (u()?.mark ?? own().mark)?.v; return v && v !== "none" ? v : null; };
      const is = () => (u()?.ink || u()?.mark ? (connected ? "sending" : "waiting") : u()?.line && !connected ? "waiting" : own().ink?.final ? "finished" : "live");
      const x = {
        cls, who, place,
        tell(news = null) {
          if (!open || !all) return;
          status = news ?? is();
          const now = u()?.mark ? merge(all, { [me]: { mark: u().mark } }) : all, v = standing(now), called = (by) => names[by] ?? "";
          tell({ mine: mine(), verdict: myMark(), counts: v && { v: v.v, by: v.by, name: called(v.by) }, status, say: SAID[status],
            others: Object.entries(all).filter(([by]) => by !== me).map(([by, y]) => ({ by, name: called(by), ...read(y.ink?.data), verdict: y.mark && y.mark.v !== "none" ? y.mark.v : null })) });
        },
        sent(what) { if (what || status !== is()) x.tell(); }, // part of a stroke has gone: nothing to say about that
        detach() { off?.(); off = null; },
        // the class has come in (a leader is shown as viewing by then), or come back after a break
        attach(now) {
          if (off) return;
          const reader = markingReader();
          off = onValue(ref(db, `${now.path}/marking/${who}/${enc(place)}`), (s) => {
            const r = reader(s);
            x.live = r.all;
            others.took(merge(all, x.live), r.news);
            if (!all) return;
            all = merge(all, x.live);
            if (r.changed) x.tell(); else x.sent(false);
          }, () => {});
          clearTimeout(timer); start();
        },
        shut() { open = false; clearTimeout(timer); x.detach(); stopPad(); pens.delete(x); looks.delete(x); },
      };
      async function start() { // what's been marked before: until it's in, they could write over their own
        timer = null;
        const r = await post("/api/marking/saved", { cls, lesson, student: who, notepad: place }).catch(() => null);
        if (!open) return;
        if (!r?.ok) { if (!all) tell({ failed: true }); clearTimeout(timer); timer = setTimeout(start, T.again); return; }
        names = r.names; all = merge(merge(all, r.marking[place]), x.live);
        others.took(all);
        x.tell();
      }
      const may = () => { if (c.may !== "run") throw no("view-only"); if (!all) throw no("opening"); };
      const work = () => {
        if (!u()) works.set(key, { key, cls, who, place, path: c.path, label: String(label).slice(0, 80), w: inkWriter({ longest: MARKING }), page: mine(), ink: null, mark: null, line: false, on: null, timer: null, sentAt: 0, busy: false });
        return u();
      };
      const inkOf = (page, final, data = JSON.stringify(page)) => ({ data, page: JSON.parse(data), final }); // a copy: what the page goes on changing is its own
      const change = (news, soon) => {
        const w = Object.assign(work(), news);
        if (news.ink) w.page = news.ink.page;
        if (soon) { clearTimeout(w.timer); w.timer = null; sendMarking(w); } else sendingSoon(w);
        x.tell();
      };
      pens.add(x); looks.add(x);
      const stopPad = EXIT.test(place) ? staff.look({ cls, student: who, notepad: place, quiet: true }, (p) => { pad = p?.data; padIn(); }).close : () => {};
      if (c.value) x.attach(c); else timer = setTimeout(start, T.patience);
      return {
        write({ s, w }) {
          may();
          const ink = inkOf({ s, w }, false);
          if (ink.data.length > LONGEST) { x.tell("full"); return false; }
          change({ ink });
          return true;
        },
        pen(line = null) {
          may();
          const w = work();
          if (!w.w.midway && !w.ink) w.page = mine();
          if (line) drawn = line; else if (!drawn) return;
          w.w.pen(line);
          if (!line) drawn = null;
          w.line = true;
          sendingSoon(w);
          x.sent(false);
        },
        frame: others.frame,
        async verdict(v, { anyway = false } = {}) {
          may();
          if (!EXIT.test(place)) throw no("not-an-exit-ticket");
          if (!v && !myMark()) return; // nothing of theirs to rub out
          if (v && !anyway && !myMark()) {
            await Promise.race([padCame, new Promise((ok) => setTimeout(ok, T.sending / 4))]);
            if (!handedIn(pad)) throw no("not-handed-in", { say: askAnyway(name) });
          }
          if (v && v === myMark() && standing(all)?.by === me) return; // pressed again: it counts already
          const ink = v && (u()?.ink ?? own().ink) ? { ink: inkOf(mine(), true) } : {}; // as today, a ✓ or ✗ finishes the marking
          change({ ...ink, mark: { v: v || "none", at: Math.max(Math.round(now()), ((u()?.mark ?? own().mark)?.at ?? 0) + 1) } }, true);
        },
        finish() {
          may();
          change({ ink: inkOf(mine(), true) }, true);
          // their request for help about this question has been answered
          const c = places.find((x) => x.id === cls), asks = Object.values(c?.value?.doing?.[who] || {}).map((d) => readCheckIn(d).help).filter((h) => h && h.q === label && !(c.value.to?.[who]?.seen >= h.at));
          if (asks.length && connected) quietly(send({ at: now() }, [c], () => ({ [`to/${who}/seen`]: Math.max(...asks.map((h) => h.at)) })));
        },
        close() {
          x.shut();
          const w = u();
          if (w?.w.midway) { w.w.pen(null); w.line = true; } // closed part-way through a stroke
          if (w && !w.ink && !w.mark && !w.line && !w.busy) works.delete(key);
          if (w?.ink || w?.mark || w?.line) sendMarking(w); else if (savings.has(`${cls} ${who}`)) saveSoon({ cls, who }, 0);
        },
      };
    },

    // other classes instead. The ones left are no longer told that anyone is there
    async pick(ids) {
      await takeDown();
      stop();
      if (ids) ask.classes = ids; else delete ask.classes;
      return open();
    },
    // One student's answers (no notepad given) or one of their notepads, for as long as it's open. While a notepad is open, the
    // student's page sends it near real time. frame(now) -> { page, line: the stroke they're drawing, changed, fresh, more }, to draw it as
    // it's written. close(): it isn't on the screen any more. tell is given, once each stroke or answer is finished:
    //   null                      nothing yet
    //   { at, data, label }       their live copy
    //   { saved: true, savedAt, data } or, for answers, { saved: true, savedAt, work }: the last copy they saved, which may be a
    //     little behind: it's too long to send live, or their page can't connect. work is everything the page saved
    //   { failed: true }          the server couldn't give the saved copy
    look({ cls, student: who, notepad, quiet = false }, tell) { // quiet: this page only needs to know, and isn't showing it
      const place = notepad, show = player({ every: near() }), id = `${page}-${++opens}`;
      let at = null; // where it says that this notepad is open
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
        const none = !r.savedAt || r.notepad === null;
        if (place !== undefined) show.set(who, none ? null : r.notepad);
        tell(none ? null : { saved: true, savedAt: r.savedAt, ...(place === undefined ? { work: r.work } : { data: r.notepad }) });
      }
      const l = {
        cls,
        detach() { l.hide(); off?.(); off = null; clearTimeout(timer); timer = null; live = null; },
        // the student's page is told that this notepad is open, and again every minute
        say() {
          const c = off && connected && !quiet && place !== undefined && places.find((x) => x.id === cls);
          if (!c) return;
          at = ref(db, `${c.path}/open/${who}/${me}/${id}`);
          quietly(onDisconnect(at).remove());
          quietly(set(at, { k: place, at: serverTimestamp() }));
        },
        hide() {
          if (at && connected) { quietly(onDisconnect(at).cancel()); quietly(set(at, null)); }
          at = null;
        },
        // their live copy has changed, or may have: whether to show it, or go on asking for the saved one
        show(c) {
          if (last === undefined) return;
          const can = !last?.long && !cantReach(c.value, who);
          if (can) {
            if (live === false && place !== undefined) show.set(who, last?.page ?? null, last?.line); // it was the saved copy until now
            clearTimeout(timer); timer = null; live = true; had = NaN;
            return tell(last ? { at: last.at, data: place === undefined ? parse(last.data) : last.page, ...(last.label ? { label: last.label } : {}) } : null);
          }
          live = false;
          timer ??= setTimeout(askSaved, Math.max(0, asked + T.again - Date.now()));
        },
        // the class has changed: only matters here if this student has just lost the live database, or got in
        attach(c) {
          if (off) { if (live !== null && live !== (!last?.long && !cantReach(c.value, who))) l.show(c); return; }
          last = undefined;
          const reader = inkReader();
          off = onValue(ref(db, `${c.path}/students/${who}/${where}`), (x) => {
            if (place === undefined) { last = x.val(); return l.show(c); }
            const first = last === undefined, r = reader.read((k) => x.child(k).val());
            last = r && { ...r, label: x.child("label").val() };
            if (r?.page) show.add(who, r.news, performance.now()); else if (!r) show.set(who, null);
            if (first || !r?.page || r.changed) l.show(c); // part of a stroke: only frame() has anything new
          }, () => {});
          l.say();
        },
      };
      const c = classOf(cls);
      looks.add(l);
      if (c.value) l.attach(c);
      return {
        close() { l.detach(); looks.delete(l); },
        frame(t) {
          const { people, changed, fresh, more } = show.frame(t), x = people.get(who);
          return { page: x?.page ?? null, line: x?.line ?? null, changed, fresh, more };
        },
      };
    },
    // all of a student's notepads, once: { place: as look() gives them }
    async notepads({ cls, student: who }) {
      const c = classOf(cls), blocked = cantReach(c.value, who);
      const live = blocked ? {} : (await get(ref(db, `${c.path}/students/${who}/notepad`))).val() || {};
      const all = new Map(), long = [];
      for (const [k, v] of Object.entries(live)) {
        const is = readInk(v);
        if (is.long) long.push(dec(k)); else all.set(dec(k), { at: is.at, data: is.page, ...(v.label ? { label: v.label } : {}) });
      }
      const r = blocked || long.length ? await saved(cls, who) : null;
      if (r?.ok && r.savedAt) for (const [k, pad] of Object.entries(r.work.np || {})) if (blocked || long.includes(k)) all.set(k, { saved: true, savedAt: r.savedAt, data: { ...pad, set: r.work.npSet || null } });
      return Object.fromEntries(all);
    },
    // The answers of a few students, once: { <student id>: all of them }, as their pages gave them. For the wrong answers in the Grid
    async theirAnswers(those) {
      const all = await Promise.all(those.map(async ({ cls, student: who }) => { try { return [who, parse((await get(ref(db, `${classOf(cls).path}/students/${who}/answers/data`))).val()) ?? {}]; } catch { return [who, {}]; } }));
      return Object.fromEntries(all);
    },
    // Live screens, for as long as they're open: every student in the classes that are picked. Their pages send their screens every 1.5
    // seconds until close(), and one that's opened large goes near real time. tell({ cls, student }, what) is told "screen" (something has come),
    // "marker" (it has changed) or "saved" (their last saved work has come).
    //   frame({ cls, student }, now)   what to draw, as screenReader() in liveScreens.js gives it, or null
    //   marker({ cls, student })       0: nothing, 1: Catching up, 2: Not responding
    //   large({ cls, student })        opens one large; none: back to all of them. "Live blocked": shows their last saved work
    //   got()                          how many screens have come, or won't, for connecting()
    screens: (tell) => wall("screens", tell),
    // The notepads wall: each student's latest notepad, every 1.5 seconds. The same, but frame() gives a notepad, as look() does
    notepadsWall: (tell) => wall("notepads", tell),
  };

  // what: "screens" or "notepads"
  function wall(what, tell = () => {}) {
    if (!view) throw new Error("This page isn't a live screen.");
    const id = `${page}-${++opens}`, all = new Map(), signs = new Map(), key = (cls, who) => `${cls} ${who}`; // signs: where it says that this is open, by class
    const told = (x, news) => ofPage(() => tell({ cls: x.cls, student: x.who }, news)), clock = () => performance.now();
    let large = null, largeAt = null;
    const put = (at, value) => { quietly(onDisconnect(at).remove()); quietly(set(at, value)); }, take = (at) => { if (connected) { quietly(onDisconnect(at).cancel()); quietly(set(at, null)); } };
    const offs = (x) => { for (const off of x.offs.splice(0)) off(); x.on = null; };
    function sayLarge() {
      const c = large && signs.has(large.cls) && !large.blocked && places.find((y) => y.id === large.cls);
      if (!c || !connected) return;
      largeAt = ref(db, `${c.path}/open/${large.who}/${me}/${id}`);
      put(largeAt, { screen: true, at: serverTimestamp() });
    }
    const hideLarge = () => { if (largeAt) take(largeAt); largeAt = null; };
    // their last saved work, for as long as it's needed: they can't connect and are opened large, or something's too much to send live
    async function askSaved(x) {
      const needed = () => all.get(key(x.cls, x.who)) === x && walls.has(W) && (x.blocked ? x === large : x.r.long);
      if (x.asking || !needed()) return;
      x.asking = true;
      const r = await saved(x.cls, x.who).catch(() => null);
      if (r?.ok && needed() && r.savedAt !== x.savedAt) { x.savedAt = r.savedAt; x.r.saved(r); told(x, "saved"); }
      setTimeout(() => { x.asking = false; askSaved(x); }, T.again);
    }
    // follows one student: s, as studentsOf() has them now
    function follow(c, s) {
      const k = key(c.id, s.id);
      let x = all.get(k);
      if (!x) all.set(k, (x = { cls: c.id, who: s.id, r: screenReader({ every: () => (x === large ? near() : far()) }), m: marker({ warn: T.warn, dead: T.dead }), offs: [], on: null, asking: false, marked: 0 }));
      Object.assign(x, { blocked: s.blocked, hidden: s.vis === "hidden", place: s.npl?.k ?? null });
      if (x === large && x.blocked) askSaved(x);
      const on = s.blocked ? null : what === "screens" ? s.page : x.place;
      if (x.on === on) return;
      offs(x);
      x.on = on;
      if (!on) return;
      const base = `${c.path}/students/${s.id}`, hear = (path, heard) => x.offs.push(onValue(ref(db, `${base}/${path}`), (v) => { heard(v); if (x.r.long) askSaved(x); }, () => {}));
      const pad = (v) => ({ get: (where) => v.child(where).val(), label: v.child("label").val() });
      if (what === "notepads") return hear(`notepad/${enc(on)}`, (v) => { x.r.notepads(v.exists() ? { [on]: pad(v) } : {}, clock()); told(x, "screen"); });
      hear(`screen/${on}`, (v) => { if (!x.r.screen((where) => v.child(where).val(), clock())) return; x.live = true; x.m.heard(clock()); told(x, "screen"); });
      hear("notepad", (v) => { const pads = {}; v.forEach((y) => { pads[dec(y.key)] = pad(y); }); x.r.notepads(pads, clock()); if (x.live) x.m.heard(clock()); told(x, "screen"); });
    }
    const drop = (x) => { offs(x); all.delete(key(x.cls, x.who)); if (x === large) { hideLarge(); large = null; } };
    const W = {
      // a class has come in, or changed
      attach(c) {
        for (const x of [...all.values()]) if (!places.some((y) => y.id === x.cls)) drop(x); // it isn't picked any more
        if (!signs.has(c.id)) { signs.set(c.id, ref(db, `${c.path}/wall/${me}/${id}`)); if (connected) put(signs.get(c.id), { what, at: serverTimestamp() }); sayLarge(); }
        const list = studentsOf(c, c.value, now());
        for (const x of [...all.values()]) if (x.cls === c.id && !list.some((s) => s.id === x.who)) drop(x);
        for (const s of list) follow(c, s);
      },
      detach(c) { signs.delete(c.id); for (const x of all.values()) if (x.cls === c.id) offs(x); },
      say() { for (const at of signs.values()) put(at, { what, at: serverTimestamp() }); sayLarge(); },
      stop() { clearInterval(ticking); for (const x of all.values()) offs(x); },
      hide(those) { for (const c of those) if (signs.has(c.id)) take(signs.get(c.id)); if (large && those.some((c) => c.id === large.cls)) hideLarge(); },
    };
    walls.add(W);
    for (const c of places) if (c.value) W.attach(c);
    const ticking = what === "screens" ? setInterval(() => { for (const x of all.values()) { const is = x.m.tick(clock(), x.hidden); if (is === x.marked) continue; x.marked = is; told(x, "marker"); } }, Math.min(250, T.warn / 4)) : null;
    const find = ({ cls, student: who }) => all.get(key(cls, who));
    return {
      frame(who, t) { const x = find(who); return !x ? null : what === "screens" ? x.r.frame(t, x.blocked) : x.place && !x.blocked ? x.r.notepad(x.place, t) : null; },
      ...(what === "screens" ? {
        marker: (who) => find(who)?.m.level ?? 0,
        got: () => [...all.values()].filter((x) => x.r.got || x.blocked || !x.on).length,
        large(who = null) {
          const x = who ? find(who) : null;
          if (x === large) return;
          hideLarge();
          large = x ?? null;
          if (!large) return;
          large.r.hurry(clock());
          if (large.blocked) askSaved(large); else sayLarge();
        },
      } : {}),
      close() {
        if (!walls.delete(W)) return;
        W.hide(places);
        W.stop();
      },
    };
  }

  const bye = () => {
    for (const s of savings.values()) leaving("/api/marking/save", { cls: s.cls, lesson, student: s.who });
    return leaving("/api/live/close", { lesson, page });
  };
  if (leaving) { addEventListener("pagehide", bye); addEventListener("beforeunload", warn); }
  ofPage(() => on("shown", {})); // before anything else: an answer in their saved work was shown to them once, and may not be now
  await open();
  return {
    page, now, ...students, ...staff, ...controls, ...boards.staff, ...savedOnes, ...saving,
    async leave() {
      boards.book(); // first, and at once: a page that's closing may get no further
      if (student === false) { await boards.leave(); await takeDown(); }
      await gone();
      stop(); boards.stop();
      for (const x of pens) x.shut();
      for (const w of walls) w.stop();
      looks.clear(); walls.clear();
      clearTimeout(saves.timer); clearTimeout(said.soon); clearTimeout(said.still); clearTimeout(said.screen?.timer); clearTimeout(said.screen?.look); clearTimeout(from.timer); clearTimeout(notes.timer);
      for (const u of works.values()) clearTimeout(u.timer);
      for (const pad of said.pads.values()) clearTimeout(pad.timer);
      if (!leaving) return;
      removeEventListener("pagehide", bye); removeEventListener("beforeunload", warn);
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
