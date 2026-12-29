// Shared boards on a page (build step 5, part 4c): used by live.js, for the lesson and staff pages to copy with it. Nothing here draws
// anything. What a board is made of, its tools and its words are in board.js. Decisions: platform/DECISIONS.md, "How part 4c works".
//
// A student's page is told on("board", B) when a teacher puts them on one: open it over the lesson. on("board", null): it has ended, or
// they've been taken off, or they've left the class. They're on one at a time, the newest.
//   B.is             { id, mode, bg, title, up (they're called to the board), heading: { title, says }, status, say, lag, lagSay, shut }
//                    on("board-is", B.is) is told each time it changes
//   B.frame(now)     on each frame of the screen while it's open -> { layers: [{ name, s, line }] bottom to top, paper, objs, changed, fresh, more },
//                    their own writing with the rest. changed: "all" (draw it all again), "ink" (draw fresh on top) or null
//   B.strokes()      what they've written on the layer they're writing on now. B.write(strokes): all of it, each time it changes. The layer can
//                    change part-way through a stroke (they're called to the board), so when the pen lifts: B.write([...B.strokes(), stroke])
//   B.layer()        that layer's name. Undo puts a step back on the layer it was on: B.write(strokes, layer)
//   B.pen(line)      the stroke being drawn, each time the pen moves, and B.pen() when it lifts
//   B.shut(yes)      they've closed it, or opened it again. It goes on by itself meanwhile
// What's theirs on it goes in their own work, as strokes: on("board-book", copy) is told every 45 seconds if it has changed, when it ends or they
// leave it, and when the page goes. keepBoard() in savedBoards.js puts it with the rest: { id, at, title, slide, ink }, ink null if there's nothing
// of theirs. It's their own writing and what teachers wrote on their board. Never what a teacher wrote for everyone, or another student's writing.
//
// Staff: startBoard({ students: [{ cls, student }], mode, bg, title }, tell) -> B, or with no students (and cls or not, as with every
// control) for the whole class, late joiners too. If this page has one open already, that one ends: ask first (board.js, askTo.start).
//   openBoard(id, tell) -> B: one that's open already (board.js, boardsOf): their own, after a refresh, or somebody else's
//   myBoard()        the one this page started or went back to, or null
// tell(B.is) each time it changes. As well as B.frame, strokes, write, layer and pen:
//   B.is             { id, mode, bg, title, all, by, mine, may ("run", or "view": a leader, or somebody without all of its classes), who: [{ id, name, cls, clsName,
//                      up, closed, lag, lagSay }], up: [ids, in order], view, pen ("everyone" or "theirs"), heading, status, say, over,
//                      saved (it's saved for a class of theirs), canSave }
//   B.save()         saves it for its classes (savedBoards.js). Whatever's written after that is saved too, when it ends
//   B.tile(id)       one student's board as it is now, small -> { layers, paper, objs, doing: [which, the words] }. B.tiles(): whose have changed since it
//                    was last asked: redraw those, at most twice a second
//   B.view(id)       opens one student's board; none: back to their own. B.penOn("everyone" or "theirs"): where the pen writes while it's open
//   B.objects(), B.paper(): this teacher's own grids and tables, and the paper. With a value: change them
//   B.hide(yes)      it isn't on the screen, but stays open for the students
//   B.mode(m), add([{ cls, student }]), off(id), up(id, yes), wipe(id), end(): controls, as in live.js. Each arrives in a few seconds or fails
//   B.close()        stops looking at it. It stays open for the students
import { inkReader, inkWriter, packInk, player } from "./ink.js";
import { marker } from "./liveScreens.js";
import { cleanObjects, headingOf, layersOf, sharing, stillWriting, writingNow, LAG, MOST_CLASSES, STATUS } from "./board.js";

const LONGEST = 95_000; // characters of one person's writing on one board, as today. The rules hold it too
const SLOTS = ["a", "b", "c", "d"].slice(0, MOST_CLASSES);
const blankPage = () => ({ s: [] });

// x: what live.js gives: Firebase, its times, the page's own functions, and what it knows of the classes (see there)
export function makeBoards(x) {
  const { T, page, on, ofPage, quietly, no, hidden } = x, { ref, onValue, onDisconnect, get, set, update, serverTimestamp } = x.fire;
  const clock = () => performance.now(), all = new Map(); // the boards this page has
  let from = { cls: null, to: null }, looks = 0;
  const at = (B, where) => ref(x.db(), `${B.path}/${where}`);
  const homeOf = (path) => { const [a, school, day, , , lesson] = path.split("/"); return `${a}/${school}/${day}/boards/${lesson}`; };
  // one that isn't only for one student, and has a class this person teaches: the school admin and leaders can't save the others'
  const canSave = (B) => !!B.about && !B.about.one && B.classes.some((c) => !c.shown);
  const recent = (v) => Object.values(v || {}).some((y) => x.now() - y.at < T.watching);

  function make(id, home, role, classes, tell) {
    const B = { id, home, path: `${home}/${id}`, role, classes, tell, over: false, attached: false, stops: [], came: new Set(), about: null, who: {}, here: {}, on: {}, eyes: null, look: null,
      layers: new Map(), auto: false, booked: undefined, book: null, sheets: new Map(), marks: new Map(), dirty: new Set(), redraw: true, shown: "", view: null, theirs: true, hidden: false, shut: false, signed: null, beat: null, tick: null, said: "", gap: x.near(), lag: 0, retry: null, wiped: undefined, told: false };
    B.teacher = marker({ warn: T.warn, dead: T.dead });
    all.set(id, B);
    return B;
  }
  const writes = (B) => B.role !== "view" && !B.over;
  const whoOn = (B) => Object.entries(B.who).filter(([, w]) => w && w.off !== true);
  const isUp = (B, id = x.me()) => typeof B.who[id]?.up === "number";
  const mode = (B) => B.about?.mode ?? "copy";

  // ---------- how often ----------

  // how many students are writing where everyone sees it at the moment, this one included
  function writers(B) {
    const t = clock(), long = stillWriting(B.gap, x.far()), seen = mode(B) === "collab" ? "sc" : "c";
    let n = 0;
    for (const l of B.layers.values()) if (seen.includes(l.key[0]) && t - l.heard < long) n++;
    for (const s of B.sheets.values()) if (seen.includes(s.key[0]) && t - s.penAt < long) n++;
    return n;
  }
  const shared = (B) => (B.gap = sharing(Math.max(1, writers(B)), x.near()));
  // how often this page sends one of its own layers. null: when they stop, because nobody's looking
  function everyOf(B, s) {
    if (B.role !== "student") return x.near();
    if (s.kind === "c" || mode(B) === "collab") return shared(B);
    return recent(B.look) ? x.near() : recent(B.eyes) ? x.far() : null;
  }
  // and how often somebody else's comes
  const gapOf = (B, key) => (key[0] === "t" || key[0] === "p" ? x.near() : key[0] === "c" || mode(B) === "collab" ? shared(B) : key.slice(2) === B.view ? x.near() : x.far());

  // ---------- what others write ----------

  function layer(B, key) {
    let l = B.layers.get(key);
    if (!l) B.layers.set(key, (l = { key, reader: inkReader(), show: player({ every: () => gapOf(B, key) }), heard: -Infinity, has: false, now: null, page: blankPage(), any: false }));
    return l;
  }
  // whose boards look different now
  function touch(B, key) {
    if (B.role === "student") return;
    const [kind, id] = key.split(":");
    if (kind === "t" || kind === "c" || (kind === "s" && mode(B) === "collab")) for (const [who] of whoOn(B)) B.dirty.add(who); else B.dirty.add(id);
  }
  // kind: "t", "c", "s" or "p". one: whose p it is. v: everything there now
  function heard(B, kind, v, one = null) {
    const first = !B.came.has(one ?? kind), seen = new Set(), name = (id) => (one ? `${kind}:${one}:${id}` : `${kind}:${id}`);
    v.forEach((y) => {
      const key = name(y.key);
      seen.add(key);
      if (y.key === x.me()) return void own(B, sheet(B, key), y);
      const l = layer(B, key), r = l.reader.read((where) => y.child(where).val());
      if (!r?.page) return void (l.any && blank(B, l));
      if (!r.news.all && !r.news.ops.length) return;
      l.any = true; l.page = r.page; l.has = r.page.s.length > 0 || !!r.line;
      l.show.add(0, r.news, clock());
      if (first) return; // it may have been there for a while
      l.heard = clock();
      if (kind === "t" || kind === "p") B.teacher.heard(clock()); else mark(B, y.key).heard(clock());
    });
    for (const l of B.layers.values()) if (l.any && l.key.startsWith(name("")) && !seen.has(l.key)) { l.reader.read(() => null); blank(B, l); }
    B.came.add(one ?? kind);
    for (const s of B.sheets.values()) if (s.waiting) soon(B, s);
  }
  function blank(B, l) { l.any = l.has = false; l.page = blankPage(); l.show.set(0, blankPage()); }
  const mark = (B, id) => { if (!B.marks.has(id)) B.marks.set(id, marker({ warn: T.warn, dead: T.dead })); return B.marks.get(id); };

  // ---------- what this page writes ----------

  function sheet(B, key) {
    let s = B.sheets.get(key);
    if (!s) {
      const [kind, one] = key.split(":");
      const page = blankPage();
      s = { key, kind, where: kind === "t" ? `t/${x.me()}` : kind === "p" ? `p/${one}/${x.me()}` : `${kind}/${x.me()}`, page, had: page.s, w: inkWriter({ longest: LONGEST }), ids: new Set(), reader: inkReader(),
        line: null, penAt: -Infinity, changed: false, waiting: false, timer: null, sentAt: -Infinity, busy: false, after: false };
      B.sheets.set(key, s);
    }
    return s;
  }
  // The layer the pen writes on now
  const penLayer = (B) => (B.role === "student" ? `${isUp(B) ? "c" : "s"}:${x.me()}` : B.view && B.theirs && whoOn(B).length > 1 ? `p:${B.view}:${x.me()}` : `t:${x.me()}`);
  // This page's own place. If what's there isn't from this page, it's from before a refresh or from another page of theirs: carry on from
  // that, with whatever hasn't gone yet added to it
  function own(B, s, v) {
    const id = v.child("id").val();
    if (id === null || s.ids.has(id)) return;
    const r = s.reader.read((where) => v.child(where).val());
    if (!r?.page || (!r.news.all && !r.news.ops.length)) return;
    const extra = s.page.s.filter((y) => !s.had.includes(y)), { s: strokes, ...rest } = r.page, { s: _, ...mine } = s.page;
    s.page = { ...rest, ...(s.changed ? mine : {}), s: [...strokes, ...extra] };
    s.had = strokes;
    s.w.again();
    if (extra.length || s.changed) { s.changed = true; soon(B, s); }
    B.redraw = true; touch(B, s.key);
  }
  const ready = (B, s) => B.came.has(s.kind === "s" ? "mine" : s.kind); // until what's there already has come in, nothing's written over it
  function soon(B, s) {
    const every = everyOf(B, s);
    if (every) { s.timer ??= setTimeout(() => send(B, s), Math.max(0, s.sentAt + every - clock())); return; }
    clearTimeout(s.timer);
    s.timer = setTimeout(() => send(B, s), T.rest);
  }
  // somebody has started or stopped looking, or the mode has changed
  function speeds(B) {
    for (const s of B.sheets.values()) {
      if (s.line && everyOf(B, s)) { s.w.pen(s.line); if (!s.timer) soon(B, s); }
      if (s.timer) { clearTimeout(s.timer); s.timer = null; soon(B, s); }
    }
  }
  async function send(B, s) {
    clearTimeout(s.timer); s.timer = null;
    if (s.busy) { s.after = true; return; } // one at a time, so that what can't be sent is known before anything is built on it
    s.waiting = !x.connected() || !B.attached || !ready(B, s) || !writes(B) || (s.kind === "c" && !isUp(B));
    if (s.waiting) return;
    const had = s.page.s, out = ofPage(() => s.w.next(() => s.page, { changed: s.changed }));
    s.changed = false;
    if (!out || out.long) return say(B); // too much: it stays on their own screen until something's cleared
    const { id, n, d, data } = out, time = serverTimestamp(), where = `${s.where}${d ? `/more/${id}/${n}` : ""}`;
    s.ids.add(id); s.sentAt = clock(); s.busy = true;
    try { await set(at(B, where), d ? { at: time, d } : { id, at: time, data }); s.had = had; } catch {
      // A piece: another page of theirs has written here, or a teacher has cleared it. All of it: they aren't let in just now
      s.w.again(); s.changed = true;
      if (d) s.after = true; else { s.waiting = true; if (B.attached) s.timer ??= setTimeout(() => send(B, s), T.again); }
    } finally { s.busy = false; }
    if (s.after) { s.after = false; soon(B, s); }
    say(B);
  }
  const mayWrite = (B) => { if (B.role === "view") throw no("view-only"); return !B.over; }; // a stroke that's finished just after the board ended goes nowhere
  function write(B, strokes, name = penLayer(B), more = {}) {
    if (!mayWrite(B)) return;
    const s = sheet(B, name);
    s.page = { ...s.page, ...more, s: strokes }; s.changed = true; s.penAt = clock();
    B.redraw = true; touch(B, name);
    soon(B, s);
  }
  function pen(B, line = null, name = penLayer(B)) {
    if (!mayWrite(B)) return;
    const s = line ? sheet(B, name) : [...B.sheets.values()].find((y) => y.line); // the pen lifts from the layer it was on
    if (!s) return;
    s.line = line; s.penAt = clock();
    if (!everyOf(B, s) && !s.w.midway) return; // it goes when they stop
    s.w.pen(line);
    soon(B, s);
  }
  // a teacher has cleared this student's writing
  function wipe(B) {
    const s = sheet(B, `s:${x.me()}`);
    s.page = blankPage(); s.had = s.page.s; s.line = null; s.changed = false; s.waiting = false;
    clearTimeout(s.timer); s.timer = null;
    s.w.pen(null); s.w.again();
    if (s.busy) { s.after = true; s.changed = true; } // what was on its way may land after it was cleared
    B.redraw = true;
  }

  // ---------- "still here" ----------

  // What this page says about itself: a student's, that it has the board open; a teacher's, so that students can be told when it stops
  const sign = (B) => (B.role === "student" ? `here/${x.me()}` : B.role === "run" ? `on/${x.me()}` : null);
  function sayHere(B) {
    if (!sign(B) || !x.connected() || !B.attached) return;
    const spot = at(B, sign(B)), is = { ...(B.role === "student" && B.shut ? { shut: true } : {}), ...(hidden() ? { hidden: true } : {}) }, now = JSON.stringify(is);
    if (B.signed === now) quietly(set(at(B, `${sign(B)}/at`), serverTimestamp())); else quietly(set(spot, { ...is, at: serverTimestamp() }));
    if (B.signed === null) { const gone = onDisconnect(spot); quietly(B.role === "student" ? gone.update({ gone: serverTimestamp() }) : gone.remove()); } // after: "gone" can only be added to a page that's here
    B.signed = now; B.saidAt = clock();
  }
  function beat(B) {
    clearTimeout(B.beat);
    B.beat = setTimeout(() => {
      const last = Math.max(B.saidAt ?? -Infinity, ...[...B.sheets.values()].filter((s) => s.kind !== "p").map((s) => s.sentAt)); // what's written on one student's board says nothing to the rest
      if ((B.role !== "student" || recent(B.eyes)) && clock() - last > x.far() * 0.8) sayHere(B);
      beat(B);
    }, x.far());
  }
  // a teacher or leader has it on their screen, and which student's board they've opened
  function sayLooking(B, again = false) {
    if (B.role === "student" || !x.connected() || !B.attached || B.over) return;
    B.eye ??= `${page}-b${++looks}`;
    const want = B.hidden ? [] : [`eyes/${B.eye}`, ...(B.view ? [`look/${B.view}/${B.eye}`] : [])];
    for (const was of B.saying || []) if (!want.includes(was)) { quietly(onDisconnect(at(B, was)).cancel()); quietly(set(at(B, was), null)); }
    for (const w of want) if (again || !B.saying?.includes(w)) { quietly(onDisconnect(at(B, w)).remove()); quietly(set(at(B, w), { by: x.me(), at: serverTimestamp() })); }
    B.saying = want;
  }

  // ---------- listening ----------

  function attach(B) {
    if (B.attached || B.over || !x.db()) return;
    B.attached = true;
    clearTimeout(B.retry);
    const cut = () => { if (!B.attached) return; detach(B); say(B); B.retry = setTimeout(() => { if (x.connected()) up(B); }, T.again); };
    const listen = (where, heard, lost = cut) => { const off = onValue(at(B, where), (v) => { if (!B.over) heard(v); }, lost); B.stops.push(off); return off; };
    const kept = (k) => (v) => { B[k] = v.val() || {}; B.came.add(k); };
    listen("about", (v) => {
      const was = mode(B);
      B.about = v.val();
      if (!B.about || B.about.ended) { if (B.about || B.role !== "student") finish(B); return; }
      if (B.came.has("about") && mode(B) !== was) { B.redraw = true; for (const [id] of whoOn(B)) B.dirty.add(id); }
      B.came.add("about");
      if (B.role === "student") everyones(B, listen);
      speeds(B); say(B); autosave(B);
    });
    listen("on", (v) => { kept("on")(v); B.teacher.heard(clock()); });
    for (const kind of ["t", "c"]) listen(kind, (v) => { heard(B, kind, v); say(B); });
    if (B.role === "student") {
      const me = x.me();
      listen(`who/${me}`, (v) => {
        const w = v.val(), was = isUp(B);
        if (!w || w.off) return leaveIt(B);
        B.who = { [me]: w };
        if (B.came.has("who") && w.wiped && w.wiped !== B.wiped) wipe(B);
        B.wiped = w.wiped;
        B.came.add("who");
        if (isUp(B) !== was) { B.redraw = true; for (const s of B.sheets.values()) if (s.waiting) soon(B, s); }
        say(B);
      });
      listen(`p/${me}`, (v) => heard(B, "p", v, me));
      listen(`s/${me}`, (v) => { own(B, sheet(B, `s:${me}`), v); B.came.add("mine"); for (const s of B.sheets.values()) if (s.waiting) soon(B, s); say(B); });
      listen("eyes", (v) => { const was = recent(B.eyes); kept("eyes")(v); if (recent(B.eyes) !== was) { speeds(B); if (!was) sayHere(B); } });
      listen(`look/${me}`, (v) => { kept("look")(v); speeds(B); });
    } else {
      listen("who", (v) => {
        const were = JSON.stringify(B.who), first = !B.came.has("who");
        kept("who")(v);
        if (first && !B.about?.bg && whoOn(B).length === 1) B.view = whoOn(B)[0][0]; // a board with one student is theirs and the teacher's
        if (B.view && !whoOn(B).some(([id]) => id === B.view)) { B.view = null; B.redraw = true; }
        if (JSON.stringify(B.who) !== were) for (const [id] of whoOn(B)) B.dirty.add(id);
        if (whoOn(B).some(([id, w]) => !x.nameOf(w.cls, id))) x.names();
        sayLooking(B); say(B);
      });
      listen("here", (v) => { const was = B.here; kept("here")(v); for (const [id, h] of Object.entries(B.here)) if (h.at !== was[id]?.at && !h.gone) mark(B, id).heard(clock()); say(B); });
      listen("s", (v) => heard(B, "s", v));
      listen("p", (v) => { v.forEach((y) => heard(B, "p", y, y.key)); B.came.add("p"); for (const s of B.sheets.values()) if (s.waiting) soon(B, s); });
    }
    B.signed = null; B.saying = null;
    sayHere(B); sayLooking(B); beat(B);
    B.tick = setInterval(() => markers(B), Math.min(250, T.warn / 4));
  }
  // working together, a student sees what everyone writes. Otherwise nobody else's is even sent to them
  function everyones(B, listen) {
    if (mode(B) === "collab" && !B.others) B.others = listen("s", (v) => heard(B, "s", v), () => { B.others = null; });
    else if (mode(B) !== "collab" && B.others) { B.others(); B.others = null; }
    if (mode(B) !== "collab") { B.came.delete("s"); for (const k of [...B.layers.keys()]) if (k[0] === "s") B.layers.delete(k); }
  }
  function detach(B) {
    if (!B.attached) return;
    B.attached = false; B.others = null;
    for (const k of ["mine", "t", "c", "s", "p"]) B.came.delete(k); // before this page writes again it needs to know what's there now
    for (const off of B.stops.splice(0)) off();
    clearTimeout(B.beat); clearInterval(B.tick);
    for (const s of B.sheets.values()) if (s.changed || s.timer) { clearTimeout(s.timer); s.timer = null; s.waiting = true; }
  }
  function markers(B) {
    const t = clock(), ons = Object.values(B.on);
    if (B.role === "student") { const is = B.teacher.tick(t, !x.connected() || hidden() || (ons.length > 0 && ons.every((y) => y.hidden))); if (is !== B.lag) { B.lag = is; say(B); } return; }
    if (B.hidden || !x.connected()) return;
    let changed = false;
    for (const [id, m] of B.marks) { const was = m.level, h = B.here[id]; if (m.tick(t, hidden() || !!h?.hidden || !!h?.shut || !!h?.gone) !== was) changed = true; }
    if (changed) say(B);
  }
  // connected, with a pass
  function up(B) {
    if (B.over) return;
    if (B.role !== "student") {
      const now = B.classes.map((c) => x.classOf(c.id));
      if (now.some((c) => !c || homeOf(c.path) !== B.home)) return finish(B); // not theirs any more, or it's another day
      B.classes = now;
    }
    if (B.role === "student" && !B.joined) return;
    if (!B.attached) attach(B); else { B.signed = null; B.saying = null; sayHere(B); sayLooking(B); }
    for (const s of B.sheets.values()) if (s.waiting || s.changed) soon(B, s);
    say(B);
  }

  // ---------- what the page is told ----------

  const lost = (B) => !x.connected() || !B.attached;
  const statusOf = (B) => (B.over ? "ended" : lost(B) ? (B.came.has("about") ? "lost" : "connecting") : !B.came.has("about") ? "connecting" : B.sheets.get(penLayer(B))?.w.long ? "full" : "live");
  function isOf(B) {
    const about = B.about || {}, status = statusOf(B), base = { id: B.id, mode: mode(B), bg: about.bg ?? "", title: about.title ?? "", status };
    if (B.role === "student") return { ...base, up: isUp(B), heading: headingOf({ mode: base.mode, up: isUp(B), bg: base.bg, title: base.title }), say: STATUS[status]({}), lag: B.lag, lagSay: LAG.teacher[B.lag], shut: B.shut };
    const who = whoOn(B).map(([id, w]) => {
      const c = B.classes.find((y) => y.id === w.cls), closed = closedBy(B, id, w), lag = closed ? 0 : B.marks.get(id)?.level ?? 0;
      return { id, name: x.nameOf(w.cls, id) ?? "", cls: w.cls, clsName: c?.name ?? "", up: isUp(B, id), closed, lag, lagSay: LAG.student[lag] };
    }).sort((a, b) => a.name.localeCompare(b.name));
    return { ...base, all: about.all === true, by: about.by ?? null, mine: about.by === x.me(), may: B.role, who, up: who.filter((w) => w.up).sort((a, b) => B.who[a.id].up - B.who[b.id].up).map((w) => w.id), view: B.view, pen: B.view && B.theirs && who.length > 1 ? "theirs" : "everyone",
      heading: headingOf({ teacher: true, bg: base.bg, title: base.title, who: who.map((w) => ({ name: w.name, cls: w.clsName })) }), say: STATUS[status]({ teacher: true, who }), over: B.over, saved: x.isSaved(B.id), canSave: canSave(B) };
  }
  // they've been put on another board since, or that one has ended too
  const newest = (cls, to) => [to && !to.off ? to : null, cls && !(to?.off && to.id === cls.id) ? cls : null].filter(Boolean).sort((a, b) => b.at - a.at)[0] ?? null;
  const elsewhere = (B, c, id) => { if (!c?.value) return false; const v = x.latest(c); return newest(v.class?.board, v.to?.[id]?.board)?.id !== B.id; };
  const closedBy = (B, id, w) => !!B.here[id]?.shut || !!B.here[id]?.gone || elsewhere(B, B.classes.find((y) => y.id === w.cls), id);
  function say(B) {
    if (!all.has(B.id)) return;
    const is = isOf(B), text = JSON.stringify(is);
    if (B.role === "student" && !B.told) { if (!["about", "who", "t", "mine"].every((k) => B.came.has(k))) return; B.told = true; B.said = text; return void ofPage(() => on("board", B.handle)); }
    if (text === B.said) return;
    B.said = text;
    ofPage(() => (B.role === "student" ? on("board-is", is) : B.tell(is)));
  }

  // ---------- drawing it ----------

  const pageOf = (B, name) => B.sheets.get(name)?.page ?? B.layers.get(name)?.now?.page ?? blankPage();
  const names = (B, more) => layersOf([...B.sheets.keys(), ...B.layers.keys()], { teacher: B.role !== "student", mode: mode(B), who: whoOn(B).map(([id]) => id), me: x.me(), view: B.view, up: isUp(B), ...more });
  const drawn = (B, name) => ({ name, s: pageOf(B, name).s, line: B.sheets.has(name) ? null : B.layers.get(name)?.now?.line ?? null });
  // the paper that was chosen last, and every teacher's grids and tables
  function scene(B, page = (n) => pageOf(B, n)) {
    const ts = names(B).filter((n) => n[0] === "t").map((n) => [n, page(n)]), last = ts.reduce((a, [, p]) => (p.paper?.at > (a?.at ?? 0) ? p.paper : a), null);
    return { paper: last?.is ?? "squared", objs: ts.flatMap(([n, p]) => (B.sheets.has(n) ? p.objs ?? [] : cleaned(p.objs))) };
  }
  const clean = new WeakMap(), cleaned = (objs) => { if (!Array.isArray(objs)) return []; if (!clean.has(objs)) clean.set(objs, cleanObjects(objs)); return clean.get(objs); };
  function frame(B, t) {
    const changed = new Map();
    let more = false;
    for (const l of B.layers.values()) {
      const f = l.show.frame(t);
      l.now = f.people.get(0) ?? null; more ||= f.more;
      if (f.changed) { changed.set(l.key, f); touch(B, l.key); }
    }
    const those = names(B), is = those.join(), fs = those.map((n) => changed.get(n)).filter(Boolean), again = B.redraw || is !== B.shown || fs.some((f) => f.changed === "all");
    B.redraw = false; B.shown = is;
    return { layers: those.map((n) => drawn(B, n)), ...scene(B), changed: again ? "all" : fs.length ? "ink" : null, fresh: again ? [] : fs.flatMap((f) => f.fresh), more };
  }

  // ---------- keeping it ----------

  // a student: what's theirs on it, for their own work. All that has come, not only what has been drawn so far
  function toBook(B) {
    if (B.role !== "student" || !B.told) return;
    const me = x.me(), one = B.about?.one === true, page = (n) => B.sheets.get(n)?.page ?? B.layers.get(n)?.page ?? blankPage();
    const s = layersOf([...B.sheets.keys(), ...B.layers.keys()], { mode: "copy", me }).filter((n) => (n[0] === "t" ? one : n[0] === "c" ? n === `c:${me}` : true)).flatMap((n) => page(n).s), { paper, objs } = scene(B, page);
    const mine = s.length || (one && objs.length) ? { s, ...(objs.length ? { objs } : {}), paper: { is: paper, at: 1 } } : null, is = JSON.stringify(mine);
    if (is === (B.booked ?? "null")) return;
    B.booked = is;
    const ink = mine && packInk(mine);
    ofPage(() => on("board-book", { id: B.id, at: Math.round(x.now()), title: B.about?.title ?? "", slide: B.about?.bg ?? "", ink }));
  }
  // a teacher who saves all of theirs: once for each board, so that one they delete afterwards stays deleted
  function autosave(B) {
    if (!B.ours || B.auto || B.over || !x.always() || !canSave(B) || x.isSaved(B.id)) return;
    B.auto = true;
    x.save(B.id, true).catch((e) => { if (e.why !== "gone") setTimeout(() => { B.auto = false; autosave(B); }, T.again); });
  }

  // ---------- opening and closing ----------

  function drop(B) { toBook(B); detach(B); clearInterval(B.book); clearTimeout(B.retry); for (const s of B.sheets.values()) clearTimeout(s.timer); all.delete(B.id); }
  // A student isn't on it any more. If a teacher has started another in its place, word of that is a moment behind: their screen goes straight to it
  let closing = null;
  function leaveIt(B) {
    if (!all.has(B.id)) return;
    B.over = true; drop(B);
    if (B.told || B.instead) closing = setTimeout(() => { closing = null; ofPage(() => on("board", null)); }, 60);
  }
  // it has ended: a student's closes. A teacher's says so
  function finish(B) {
    if (B.over) return;
    if (B.role === "student") return leaveIt(B);
    stopLooking(B);
    B.over = true;
    detach(B); say(B); drop(B);
    for (const c of B.classes) x.release(c);
  }
  function stopLooking(B) {
    if (!x.connected() || !B.attached) return;
    for (const w of [...(B.saying || []), ...(B.role === "run" ? [sign(B)] : [])]) { quietly(onDisconnect(at(B, w)).cancel()); quietly(set(at(B, w), null)); }
    B.saying = [];
  }

  // Which board this student is on now, from the two places a teacher says so
  function pointed(cls = from.cls, to = from.to) {
    from = { cls, to };
    const is = newest(cls && offOf.has(cls.id) ? null : cls, to), has = [...all.values()][0];
    if (has && !is) return leaveIt(has);
    if (!is || has?.id === is.id || !x.db()) return;
    if (has) { has.over = true; drop(has); }
    const B = make(is.id, homeOf(x.classOf(null).path), "student", [x.classOf(null)], null);
    B.book = setInterval(() => toBook(B), T.book);
    B.instead = !!(has?.told || has?.instead || closing); // the new one takes its place on the screen
    clearTimeout(closing); closing = null;
    B.handle = {
      id: is.id, get is() { return isOf(B); }, frame: (t) => frame(B, t), layer: () => penLayer(B), strokes: () => sheet(B, penLayer(B)).page.s, pen: (line) => pen(B, line),
      write(strokes, name = penLayer(B)) { if (["s", "c"].some((k) => name === `${k}:${x.me()}`)) write(B, strokes, name); },
      shut(yes = true) { B.shut = !!yes; sayHere(B); say(B); },
    };
    if (is === cls) joinIn(B); else { B.joined = true; attach(B); }
  }
  const offOf = new Set(); // whole-class boards they've been taken off
  // a board for the whole class: they may have opened the lesson since it was started
  async function joinIn(B) {
    try {
      const me = x.me(), was = (await get(at(B, `who/${me}`))).val();
      if (!was) await set(at(B, `who/${me}`), { cls: x.classOf(null).path.split("/")[4], at: serverTimestamp() });
      if (!all.has(B.id)) return;
      if (was?.off) { offOf.add(B.id); return pointed(); }
      B.joined = true;
      attach(B);
    } catch { leaveIt(B); } // it has just ended, or they have no pass for the moment: up() tries again
  }

  // staff
  function openIt(id, classes, role, tell) {
    const B = make(id, homeOf(classes[0].path), role, classes, tell), name = (n) => n ?? penLayer(B), mine = () => sheet(B, `t:${x.me()}`).page;
    const may = () => { if (B.role !== "run") throw no("view-only"); if (B.over) throw no("ended"); };
    const control = (what, go) => x.press(() => what, async (p, ...given) => { may(); return x.sendTo(p, B.classes, await go(...given)); });
    const onIt = (who) => { const w = B.who[who]; if (!w || w.off) throw no("not-on-it"); return w; };
    B.handle = {
      id, get is() { return isOf(B); },
      frame: (t) => frame(B, t),
      tiles: () => { const those = [...B.dirty]; B.dirty.clear(); return those; },
      tile(who) {
        const wroteAt = Math.max(0, ...["s", "c"].map((k) => B.layers.get(`${k}:${who}`)?.heard ?? 0)), is = { closed: closedBy(B, who, B.who[who] ?? {}), wroteAt, has: pageOf(B, `s:${who}`).s.length > 0 };
        return { layers: names(B, { view: who }).map((n) => drawn(B, n)), ...scene(B), doing: writingNow(is, clock()) };
      },
      strokes: (n) => sheet(B, name(n)).page.s, layer: () => penLayer(B),
      write: (strokes, n) => write(B, strokes, name(n)), pen: (line, n) => pen(B, line, name(n)),
      objects(objs) { if (objs) write(B, mine().s, `t:${x.me()}`, { objs }); return mine().objs ?? []; },
      paper(kind) { if (kind) write(B, mine().s, `t:${x.me()}`, { paper: { is: kind, at: Math.round(x.now()) } }); return scene(B).paper; },
      view(who = null) {
        if (who) onIt(who);
        B.view = who; B.theirs = true; B.redraw = true;
        const l = B.layers.get(`s:${who}`); l?.show.hurry(0, clock()); // up to now, before it comes faster
        sayLooking(B); say(B);
      },
      penOn(where) { B.theirs = where === "theirs"; say(B); },
      hide(yes = true) { B.hidden = !!yes; if (!yes) B.marks.clear(); sayLooking(B); say(B); },
      mode: control("board-mode", (m) => ({ [`${B.path}/about/mode`]: m })),
      add: x.press(() => "board-add", async (p, list) => {
        may();
        const classes = [...B.classes];
        for (const c of x.reach([...new Set(list.map((s) => s.cls))])) if (!classes.some((y) => y.id === c.id)) classes.push(c);
        if (classes.length > MOST_CLASSES) throw no("too-many-classes");
        const those = await connected(list, classes);
        if (!those.length) throw no("not-here");
        const more = !!B.about.one && new Set([...Object.keys(B.who), ...those.map((s) => s.student)]).size > 1; // it was only for one student until now
        await x.sendTo(p, classes, { ...joining(B, classes, B.classes.length, more), ...puttingOn(B, classes, those), ...(more ? Object.fromEntries([`${B.path}/about/one`, ...B.classes.map((c) => `${c.path}/boards/${B.id}/one`)].map((k) => [k, null])) : {}) });
        B.classes = classes;
        for (const c of classes) x.signIn(c);
      }),
      off: control("board-off", (who) => { const c = B.classes.find((y) => y.id === onIt(who).cls); return { [`${B.path}/who/${who}/off`]: true, [`${B.path}/who/${who}/up`]: false, ...(elsewhere(B, c, who) ? {} : { [`${c.path}/to/${who}/board`]: { id: B.id, off: true, at: serverTimestamp() } }) }; }),
      up: control("board-up", (who, yes = true) => { onIt(who); return { [`${B.path}/who/${who}/up`]: yes ? serverTimestamp() : false }; }),
      wipe: control("board-wipe", (who) => { onIt(who); return { [`${B.path}/who/${who}/wiped`]: serverTimestamp(), [`${B.path}/s/${who}`]: null }; }),
      save: () => x.save(id),
      end: x.press(() => "board-end", async (p) => { may(); flush(B); await x.sendTo(p, B.classes, ending(B)); finish(B); }),
      close() { if (B.over) return; flush(B); stopLooking(B); B.over = true; drop(B); for (const c of B.classes) x.release(c); },
    };
    for (const c of classes) x.signIn(c);
    attach(B);
    return B.handle;
  }
  const flush = (B) => { for (const s of B.sheets.values()) { if (s.w.midway) s.w.pen(null); if (s.changed || s.timer) send(B, s); } };
  const about = ({ title, all: whole, one }) => ({ ...(title ? { title } : {}), ...(whole ? { all: true } : {}), ...(one ? { one: true } : {}) });
  // a class's staff find it here
  const joining = (B, classes, have = 0, more = false) => Object.fromEntries(classes.slice(have).flatMap((c, i) => [[`${B.path}/cls/${SLOTS[have + i]}`, c.id], [`${c.path}/boards/${B.id}`, { by: B.about?.by ?? x.me(), at: serverTimestamp(), ...about({ ...B.about, ...(more ? { one: false } : {}) }) }]]));
  const puttingOn = (B, classes, those) => Object.fromEntries(those.flatMap(({ cls, student }) => { const time = serverTimestamp(); return [[`${B.path}/who/${student}`, { cls, at: time }], [`${classes.find((c) => c.id === cls).path}/to/${student}/board`, { id: B.id, at: time }]]; }));
  // nobody's screen is left pointing at it
  function ending(B) {
    const time = serverTimestamp(), out = { [`${B.path}/about/ended`]: time };
    for (const c of B.classes) {
      const v = x.latest(c);
      out[`${c.path}/boards/${B.id}/ended`] = time;
      if (v.class?.board?.id === B.id) out[`${c.path}/class/board`] = null;
      for (const [id, to] of Object.entries(v.to || {})) if (to.board?.id === B.id) out[`${c.path}/to/${id}/board`] = null;
    }
    return out;
  }
  // of these, the ones with the lesson open now. A student who's "Live blocked" can't be put on a board
  async function connected(list, classes) {
    const here = Object.fromEntries(await Promise.all(classes.map(async (c) => [c.id, (await get(ref(x.db(), `${c.path}/here`))).val() || {}])));
    const is = (cls, id) => Object.values(here[cls]?.[id] || {}).some((p) => !p.gone);
    return list ? list.filter((s) => is(s.cls, s.student)) : classes.flatMap((c) => Object.keys(here[c.id]).filter((id) => is(c.id, id)).map((id) => ({ cls: c.id, student: id })));
  }
  const newId = () => `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const myBoard = () => [...all.values()].find((B) => B.role === "run" && !B.over && B.ours) ?? null;

  const staff = {
    startBoard: x.press(() => "board", async (p, { students = null, cls, mode: how = "copy", bg = "", title = "" } = {}, tell = () => {}) => {
      const classes = students ? x.reach([...new Set(students.map((s) => s.cls))]) : await x.aim(cls), was = myBoard();
      if (classes.length > MOST_CLASSES) throw no("too-many-classes");
      const those = await connected(students, classes);
      if (students && !those.length) throw no("not-here");
      const id = newId(), home = homeOf(classes[0].path), B = { id, path: `${home}/${id}`, about: { title: String(title).slice(0, 60), all: !students, one: !!students && those.length === 1 } }, time = serverTimestamp(), putOn = puttingOn(B, classes, those);
      if (!students) for (const k of Object.keys(putOn)) if (k.endsWith("/board")) delete putOn[k]; // the class's own place says it
      if (was) flush(was);
      await x.sendTo(p, [...new Set([...classes, ...(was?.classes ?? [])])], { ...(was ? ending(was) : {}), ...joining(B, classes), ...putOn,
        [`${B.path}/about`]: { by: x.me(), at: time, mode: how, ...(bg ? { bg: String(bg).slice(0, 40) } : {}), ...about(B.about) }, ...(students ? {} : Object.fromEntries(classes.map((c) => [`${c.path}/class/board`, { id, at: time }]))) });
      if (was) finish(was);
      const handle = openIt(id, classes, "run", tell);
      all.get(id).ours = true;
      autosave(all.get(id));
      return handle;
    }),
    async openBoard(id, tell = () => {}) {
      const has = all.get(id);
      if (has) { has.tell = tell; has.said = ""; say(has); return has.handle; }
      const c = x.withBoard(id);
      if (!c || !x.connected()) throw no(c ? "not-connected" : "ended");
      const ids = Object.values((await get(ref(x.db(), `${homeOf(c.path)}/${id}/cls`))).val() || {});
      const classes = c.may === "run" ? await x.also(ids) : null, runs = classes?.length === ids.length && classes.every((y) => y.may === "run"); // only with all of its classes
      const handle = openIt(id, runs ? classes : [c], runs ? "run" : "view", tell);
      all.get(id).ours = runs && x.latest(c).boards?.[id]?.by === x.me();
      autosave(all.get(id));
      return handle;
    },
    myBoard: () => myBoard()?.handle ?? null,
  };

  if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { for (const B of all.values()) { sayHere(B); if (hidden()) toBook(B); } });
  return {
    staff, pointed: (cls = null, to = null) => pointed(cls, to),
    uses: (cls) => [...all.values()].some((B) => B.role === "run" && !B.over && B.classes.some((c) => c.id === cls)),
    classes: () => [...new Set([...all.values()].filter((B) => B.role === "run" && !B.over).flatMap((B) => B.classes.map((c) => c.id)))],
    changed(c) { for (const B of all.values()) if (B.role !== "student" && B.classes.some((y) => y.id === c.id)) say(B); }, // where a student has been put, or who's in the class
    up() { if (x.student()) pointed(); for (const B of [...all.values()]) up(B); },
    down() { for (const B of all.values()) { B.signed = null; B.saying = null; if (B.classes.some((c) => c.shown)) detach(B); say(B); } },
    stop() { for (const B of all.values()) detach(B); },
    say() { for (const B of all.values()) sayLooking(B, true); }, // every minute
    autosave() { for (const B of all.values()) autosave(B); },
    savedNow() { for (const B of all.values()) if (B.role !== "student") say(B); }, // which are saved has changed
    // the page is going, or its student is leaving the class. What was written goes first
    async leave() {
      for (const B of all.values()) {
        if (writes(B)) flush(B);
        if (B.role !== "student") stopLooking(B);
        else if (x.connected() && B.attached) { quietly(onDisconnect(at(B, sign(B))).cancel()); await quietly(update(at(B, sign(B)), { at: serverTimestamp(), gone: serverTimestamp() })); }
      }
    },
    book() { for (const B of all.values()) toBook(B); }, // the page is going: even with no connection, what's theirs is kept
    stop() { for (const B of [...all.values()]) drop(B); },
    closeAll() { for (const B of [...all.values()]) finish(B); },
  };
}
