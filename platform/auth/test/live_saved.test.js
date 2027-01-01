// Saved boards, and a student's own copy of a board (build step 5, part 4d): the pages' own code against the real rules, requests and live
// database, with today's real pen. J's decisions of 27 and 28 Dec 2026 (platform/DECISIONS.md, "Decided for part 4", 5 and 6). What's drawn
// from them is in saved_page.test.js. The database's own rule on who can open one is in platform/db/test/saved_boards.test.js.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import * as firebase from "firebase/database";
import { gapSchool } from "./gap_school.js";
import { liveDb } from "./harness.js";
import { peopleOf, pagesOf, closeBrowsers, until, rest, may, NOW } from "./live_people.js";
import { joinLive } from "../public/live.js";
import { added, gridFrom, START_GRID } from "../public/board.js";
import { ownScene, SAVING } from "../public/savedBoards.js";
import { packInk, readInk, unpackInk } from "../public/ink.js";
import { finishSaved, clearOld, keepUntil } from "../src/boards.js";
import { clearLive } from "../src/live.js";
import { dayOf, nextMidnight } from "../src/london.js";
import { PEN } from "../measure/writing.js";

let s, t, p, pages, L, n = 0;
const open = [], real = Date.now.bind(Date), json = (x) => JSON.parse(JSON.stringify(x)), clock = () => performance.now();
const NUMBER = { ada: 1, ben: 2, cy: 3, gia: 7, kit: 8 };
before(async () => {
  s = await gapSchool(); t = s.t;
  Object.defineProperty(s.clock, "now", { get: () => real() });
  const staff = async (name, role, ...classes) => {
    const row = (await t.admin.query("insert into staff (school_id, name, role) values ('testa', $1, $2) returning *", [name, role])).rows[0];
    for (const c of classes) await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c, row.id]);
    return row;
  };
  const is = peopleOf(t);
  p = { ada: await is.student("acode001xx"), ben: await is.student("acode002xx"), cy: await is.student("acode003xx"), gia: await is.student("acode007xx"), kit: await is.student("acode008xx"), // Gia and Kit are in 7Y1
    mo: await is.staff(await staff("Mo Boards", "teacher", s.c8, s.c7)), co: await is.staff(await staff("Co Boards", "teacher", s.c8)),
    leader: await is.staff(await staff("Lee Leader", "leader")), head: await is.staff(await staff("Hana Head", "admin")) };
  p.other = await is.staff(await staff("Otto Other", "teacher", s.c7)); // teaches 7Y1 only
  pages = pagesOf({ p, open, joinLive, firebase });
  await t.admin.query("delete from saved_boards"); // the made-up ones that come with the test data
  await s.ok("admin", "/live/settings/change", { values: { leaderWalk: true } });
  const lessons = Array.from({ length: 40 }, (_, i) => `MA-Y8-U9-L${i + 1}`);
  for (const l of lessons) await s.lesson(l);
  await s.bank("MA-Y8-U9", lessons);
  for (const i of Object.values(NUMBER)) await s.levels(i, 2, 2);
});
afterEach(async () => { for (const l of open.splice(0)) await l.leave(); await liveDb.ref().set(null); await t.admin.query("delete from live_passes"); await t.admin.query("delete from saved_boards"); await t.admin.query("update staff set save_boards = false"); });
after(async () => { await closeBrowsers(); if (s) await s.t.stop(); });

const lesson = () => (L = `MA-Y8-U9-L${++n}`), day = () => `schools/testa/${dayOf(real())}`;
const value = async (path) => (await liveDb.ref(path).get()).val();
const at = (what = "", cls = s.c8) => `${day()}/live/${cls}/${L}/${what}`, on = (id, what = "") => `${day()}/boards/${L}/${id}${what ? `/${what}` : ""}`;
const same = (a, b, about) => assert.deepEqual(json(a), json(b), about);
const doingNow = () => ({ vis: "visible", focus: true, idle: 0, sec: "Practice", r: "", w: "", np: {}, help: null });

// a page of theirs. sent: what it has written on boards, [[the place on the board, value, when]]. board(): the one on their screen
async function page(who, { times = {}, ...x } = {}) {
  const student = who in NUMBER, sent = [], now = { hidden: false };
  if (student) await s.open(NUMBER[who], L);
  const put = (fn) => (r, v) => { const [, where] = decodeURIComponent(String(r)).split(new RegExp(`/boards/${L}/[a-z0-9]+/`)); if (where) sent.push([where, v, clock()]); return fn(r, v); };
  const l = await pages(who, { lesson: L, ...(student ? { doing: doingNow() } : { classes: [s.c8] }), hidden: () => now.hidden, more: { set: put(firebase.set) }, times, ...x });
  await until(() => l.last("connected") && (student || l.opened().classes.every((c) => l.last("class", c.id))), `${who} is in`);
  return { ...l, id: p[who].id, sent, now, board: () => l.last("board"), ink: (kind = "[stcp]") => sent.filter(([where]) => new RegExp(`^${kind}/`).test(where)), told: () => l.said.filter(([w]) => w === "board").map(([, B]) => B && B.id) };
}
const everyone = async (l, students, more = {}) => { const B = await l.startBoard({ students: students.map((a) => ({ cls: s.c8, student: a.id })), ...more }); await until(() => B.is.who.length === students.length, "it's on the teacher's screen"); return B; };
const opens = (a, B) => until(() => a.board()?.id === B.id && a.board(), "the board opens on their screen");
// what's on a screen now, once everything that has come has been drawn: { <layer>: strokes }
const seen = (B) => Object.fromEntries(B.frame(1e12).layers.filter((l) => l.s.length || l.line).map((l) => [l.name, l.line ? [...l.s, l.line] : l.s]));
const shows = (B, want, what = "the same on this screen") => until(() => JSON.stringify(seen(B)) === JSON.stringify(json(want)), what).catch(() => same(seen(B), want, what));
// one line drawn on a board with today's pen, at its own speed. halfway: called there
async function draw(B, { from = [100, 200], points = 20, gap = 10, halfway = () => {} } = {}) {
  const cur = { c: "#1D2C7A", w: 4, p: [], q: [] }, rec = PEN.recorder(cur, { steady: true });
  for (let i = 0; i < points; i++) { rec.add(from[0] + i * 9, from[1] + 30 * Math.sin(i / 3), real(), { pointerType: "pen", pressure: 0.5 }); if (i) B.pen(cur); if (i === points >> 1) await halfway(cur); await rest(gap); }
  rec.finish(); PEN.tidy(cur);
  B.pen(); B.write([...B.strokes(), cur]);
  return cur;
}
const layer = (kind, ...who) => `${kind}:${who.map((x) => x.id).join(":")}`;


const finish = (now = () => real() + 11_000) => finishSaved({ db: t.db, live: t.live, now });
const list = async (who) => { const r = await p[who].api("/board/saved", { lesson: L }); return r.status === 200 ? r.json : r.json.error; };
const opened = async (who, id) => { const r = await p[who].api("/board/open", { id }); return r.status === 200 ? r.json : [r.status, r.json.error]; };
const strokes = (r) => r.layers.map((ink) => unpackInk(ink).s); // of a server reply
const drawn = (x) => x.layers.map((l) => l.s); // of what a page is given to draw
const classes = (...l) => ({ classes: l });
// this much has reached the live database
const inkOf = (v) => (v ? readInk(v)?.page : null);
const there = (B, kind, who, strokes) => until(async () => inkOf(await value(on(B.id, `${kind}/${who.id}`)))?.s.length === strokes, `${kind}: ${strokes} strokes`);
const books = (l) => l.said.filter(([w]) => w === "board-book").map(([, x]) => x);

test("saved while it's open: what's written later is there too, a minute after it ends. Only the class sees it, here or absent, with nobody's name", async () => {
  lesson();
  const [ada, ben, mo] = await Promise.all(["ada", "ben", "mo"].map((x) => page(x))), B = await everyone(mo, [ada, ben], { title: "L.O.1 · Shares", bg: "wedo1" });
  const a = await opens(ada, B), one = await draw(B), grid = gridFrom(START_GRID).grid;
  B.objects(added([], "grid", grid, "o1")); await draw(a);
  assert.deepEqual([B.is.canSave, B.is.saved], [true, false]);
  await until(async () => inkOf(await value(on(B.id, `t/${mo.id}`)))?.objs?.length === 1, "the grid is there");
  same(await B.save(), [s.c8]);
  assert.equal(B.is.saved, true, "and the teacher's page says so");
  const [b] = (await until(async () => ada.last("saved-boards")?.boards.length && ada.last("saved-boards"), "her page has it, without a refresh")).boards;
  same([b.board, b.title, b.slide, b.mode, Object.keys(b).sort()], [B.id, "L.O.1 · Shares", "wedo1", "copy", ["at", "board", "id", "mode", "slide", "title"]]);
  same(drawn(await ada.savedBoard(b.id)), [[one]], "what the teacher wrote, as strokes, and none of Ada's");
  const two = await draw(B, { from: [100, 800] });
  assert.equal(await finish(), 0, "nothing more is saved while it's open"); same(strokes(await opened("ada", b.id)), [[one]]);
  await B.end(); await until(() => !a.is || ada.last("board") === null, "it has closed");
  assert.equal(await finish(() => real() - 60_000), 0, "it waits a moment, for the last of the writing");
  assert.equal(await finish(), 1);
  const r = await opened("ada", b.id);
  same([strokes(r), unpackInk(r.layers[0]).objs.length, Object.keys(r.board).sort()], [[[one, two]], 1, ["at", "id", "lesson", "mode", "slide", "title"]]);
  for (const who of ["ada", "ben", "mo", "co"]) assert.ok(!JSON.stringify(r).includes(p[who].id), who);
  same(await value("tosave"), null, "it isn't on the list any more"); assert.equal(await finish(), 0);
  // Cy was absent. A colleague teaches the class
  for (const who of ["cy", "co"]) { const l = await list(who); same(l.boards.map((x) => x.id), [b.id], who); same(strokes(await opened(who, b.id)), [[one, two]], who); }
  // nobody else: another class's student and teacher, a leader and a school admin who don't teach it, a parent, another school
  for (const who of ["gia", "other", "leader", "head"]) { same((await list(who)).boards, [], who); same(await opened(who, b.id), [404, "gone"], who); }
  await s.no("parent", "/board/saved", { lesson: L }, 403, "not-allowed"); await s.no("parent", "/board/open", { id: b.id }, 403, "not-allowed");
  await s.no("bAdmin", "/board/open", { id: b.id }, 404, "gone"); assert.equal((await s.post("bAdmin", "/board/saved", { lesson: L })).json.boards?.length ?? 0, 0);
  // and it's on the page of anyone in the class who opens the lesson later, live or not
  await mo.leave(); const cy = await page("cy"); same(cy.savedBoards().boards.map((x) => x.id), [b.id]); assert.equal(cy.savedBoards().always, undefined);
  const far = await pages("cy", { lesson: L, broken: true, doing: doingNow() }); await until(() => far.last("saved-boards")?.boards.length === 1, "a student who's Live blocked has it too"); same(drawn(await far.savedBoard(b.id)), [[one, two]]);
});

test("only a teacher of the class can save or delete one. Not a student, a leader, or a school admin who doesn't teach it, even while they're viewing", async () => {
  lesson();
  const [ada, ben, mo, head, leader] = await Promise.all(["ada", "ben", "mo", "head", "leader"].map((x) => page(x))), B = await everyone(mo, [ada, ben]);
  await opens(ada, B); await draw(B); await there(B, "t", mo, 1);
  const H = await head.openBoard(B.id); await until(() => H.is.who.length === 2, "the school admin has it open"); assert.deepEqual([H.is.canSave, H.is.saved], [false, false]);
  await assert.rejects(H.save(), (e) => e.why === "gone" && e.say === SAVING.failed.gone); await assert.rejects(leader.saveBoard(B.id), (e) => e.why === "gone");
  same([head.boardsToday(), leader.boardsToday()], [[], []]);
  for (const path of ["/board/save", "/board/delete", "/board/always"]) assert.deepEqual([(await p.ada.api(path, { lesson: L, board: B.id, id: crypto.randomUUID(), on: true })).status], [403], path);
  assert.equal((await p.ada.api("/board/save", { lesson: L, board: B.id })).json.error, "staff-only");
  assert.equal((await p.other.api("/board/save", { lesson: L, board: B.id })).json.error, "gone", "a teacher of another class");
  same(await s.rows("select id from saved_boards"), []); same(await value("tosave"), null);
  same((await page("co")).boardsToday().map((x) => [x.id, x.saved]), [[B.id, false]]);
  await open.at(-1).saveBoard(B.id); // a colleague who teaches the class
  const [b] = (await list("mo")).boards;
  for (const who of ["ada", "other", "head", "leader"]) assert.ok([403, 404].includes((await p[who].api("/board/delete", { id: b.id })).status), who);
  await until(() => mo.savedBoards().boards.length === 1 && B.is.saved, "the teacher's page has it"); await mo.deleteSaved(b.id);
  same([mo.savedBoards().boards, B.is.saved, await s.rows("select id from saved_board_ink")], [[], false, []], "deleting takes everything");
  await until(() => ada.last("saved-boards")?.boards.length === 0, "and it goes from her page"); assert.deepEqual(await ada.savedBoard(b.id).catch((e) => [e.why, e.say]), ["gone", SAVING.failed.gone]);
  await B.end(); await finish(); same(await s.rows("select id from saved_boards"), [], "and it isn't saved again when the board ends");
});

test("two classes together: each has its own copy, and deleting one leaves the other", async () => {
  lesson();
  const mo = await page("mo", classes(s.c8, s.c7)), [ada, gia] = await Promise.all(["ada", "gia"].map((x) => page(x)));
  const B = await mo.startBoard({ students: [{ cls: s.c8, student: ada.id }, { cls: s.c7, student: gia.id }] }), a = await opens(ada, B);
  const one = await draw(B); await there(B, "t", mo, 1);
  same((await B.save()).sort(), [s.c7, s.c8].sort());
  const mine = (await list("mo")).boards; same(mine.map((b) => b.clsName), ["7Y1", "8X2"]);
  const [c7] = (await list("gia")).boards, [c8] = (await list("ada")).boards; assert.notEqual(c7.id, c8.id);
  same([await opened("gia", c8.id), await opened("ada", c7.id), await opened("co", c7.id)], [[404, "gone"], [404, "gone"], [404, "gone"]], "neither class can open the other's");
  await mo.deleteSaved(c7.id); await B.end(); await finish();
  same([(await list("gia")).boards, strokes(await opened("ada", c8.id))], [[], [[one]]]); assert.ok(a);
  // a colleague of one of them saves it for theirs only
  const C = await mo.startBoard({ students: [{ cls: s.c8, student: ada.id }, { cls: s.c7, student: gia.id }] }); await opens(ada, C); await draw(C); await there(C, "t", mo, 1);
  same((await p.co.api("/board/save", { lesson: L, board: C.id })).json.saved, [s.c8]);
  await C.end(); await finish(); same([(await list("gia")).boards.length, (await list("ada")).boards.length], [0, 2]);
});

test("Work together: everyone's writing is on it, as it was on the teacher's screen, without names. I do, you do: what a student was called up to write", async () => {
  lesson();
  const [ada, ben, cy, mo] = await Promise.all(["ada", "ben", "cy", "mo"].map((x) => page(x))), B = await everyone(mo, [ada, ben, cy], { mode: "collab" });
  const [a, b, c] = await Promise.all([ada, ben, cy].map((x) => opens(x, B)));
  const hers = await draw(a), his = await draw(b, { from: [100, 500] }); await draw(c, { from: [100, 800] });
  await Promise.all([there(B, "s", ada, 1), there(B, "s", ben, 1), there(B, "s", cy, 1)]);
  B.view(ada.id); await draw(B, { from: [400, 400] }); await there(B, `p/${ada.id}`, mo, 1); // on Ada's board only: nobody else saw it
  await B.off(cy.id); await B.end(); await mo.saveBoard(B.id);
  const [x] = (await list("cy")).boards, r = await opened("cy", x.id);
  same(strokes(r), [[hers], [his]]); for (const l of [ada, ben, cy, mo]) assert.ok(!JSON.stringify(r).includes(l.id));
  const C = await everyone(mo, [ada, ben]), a2 = await opens(ada, C); await draw(a2); await C.up(ada.id); await until(() => a2.is.up, "up"); const up = await draw(a2, { from: [600, 600] }); await there(C, "c", ada, 1);
  await C.save(); same(strokes(await opened("ben", (await list("ben")).boards[1].id)), [[up]]);
});

test("a board for one student is never saved for the class, but goes in that student's own work. Adding another student changes that", async () => {
  lesson();
  const [ada, ben, mo] = await Promise.all([page("ada", { times: { book: 100 } }), page("ben"), page("mo")]), B = await everyone(mo, [ada]), a = await opens(ada, B);
  const one = await draw(B), hers = await draw(a); await there(B, "t", mo, 1);
  assert.equal(B.is.canSave, false); same(mo.boardsToday(), []);
  assert.deepEqual(await B.save().catch((e) => [e.why, e.say]), ["one-student", SAVING.failed["one-student"]]);
  await until(() => books(ada).at(-1)?.ink && ownScene(books(ada).at(-1)).layers[0].s.length === 2, "both are in her book"); same(ownScene(books(ada).at(-1)).layers[0].s, [one, hers]);
  await B.add([{ cls: s.c8, student: ben.id }]); await opens(ben, B); await until(() => B.is.canSave, "two students now");
  assert.equal(await value(on(B.id, "about/one")), null); assert.equal(await value(at(`boards/${B.id}/one`)), null);
  await until(() => ownScene(books(ada).at(-1)).layers[0].s.length === 1, "now it's the class's board, and only her own is"); same(ownScene(books(ada).at(-1)).layers[0].s, [hers]);
  await B.save(); same(strokes(await opened("ada", (await list("ada")).boards[0].id)), [[one]]);
});

test("Save all my boards: each one they start is saved, one that's deleted stays deleted, and turning it off stops it", async () => {
  lesson();
  const [ada, ben, mo, co] = await Promise.all(["ada", "ben", "mo", "co"].map((x) => page(x))); assert.equal(mo.savedBoards().always, false);
  const B = await everyone(mo, [ada, ben]); await opens(ada, B); await draw(B); await there(B, "t", mo, 1);
  await mo.alwaysSave(true); await until(() => B.is.saved, "the one that's open as well"); assert.equal(co.savedBoards().always, false, "only for themselves");
  const C = await everyone(mo, [ada, ben]); await until(() => C.is.saved, "and the next, from the start");
  same((await list("ada")).boards.map((b) => b.board), [B.id], "a student isn't shown one with nothing on it yet"); same((await list("mo")).boards.map((b) => [b.board, b.empty]), [[B.id, false], [C.id, true]]);
  const line = await draw(C); await there(C, "t", mo, 1); await C.end(); await finish();
  const got = (await list("ada")).boards; same(got.map((b) => b.board), [B.id, C.id]); same(strokes(await opened("ada", got[1].id)), [[line]]);
  // deleted while it's open: not again, not when it ends, and not by the page after a refresh
  const D = await everyone(mo, [ada, ben]); await until(() => D.is.saved, "saved"); await draw(D); await there(D, "t", mo, 1); await mo.deleteSaved((await list("mo")).boards.find((b) => b.board === D.id).id);
  await mo.leave(); const again = await page("mo"), E = await again.openBoard(D.id); await until(() => E.is.who.length === 2, "open again"); await rest(300); assert.equal(E.is.saved, false);
  await E.end(); await finish(); same((await list("ada")).boards.map((b) => b.board), [B.id, C.id]);
  // one that's only for one student isn't, and an unused one leaves nothing behind
  const F = await everyone(again, [ada]); await rest(200); assert.equal(F.is.saved, false); await F.end();
  const G = await everyone(again, [ada, ben]); await until(() => G.is.saved, "saved"); await G.end(); await finish(); same((await list("mo")).boards.map((b) => b.board), [B.id, C.id]);
  await again.alwaysSave(false); const H = await everyone(again, [ada, ben]); await rest(200); assert.equal(H.is.saved, false);
});

test("one that has ended can be saved until midnight, but not with nothing on it. One saved and never closed is saved after midnight, all of it", async () => {
  lesson();
  const [ada, ben, mo] = await Promise.all(["ada", "ben", "mo"].map((x) => page(x))), B = await everyone(mo, [ada, ben], { title: "First" }); await opens(ada, B); const one = await draw(B); await there(B, "t", mo, 1); await B.end();
  const C = await everyone(mo, [ada, ben], { title: "Second" }); await opens(ada, C);
  same(mo.boardsToday().map((b) => [b.title, !!b.ended, b.saved, b.classes]), [["Second", false, false, [s.c8]], ["First", true, false, [s.c8]]]);
  await mo.saveBoard(B.id); await until(() => mo.boardsToday()[1].saved, "saved"); same(strokes(await opened("ben", (await list("ben")).boards[0].id)), [[one]]); same(await value("tosave"), null);
  const X = await everyone(mo, [ada, ben]); await X.end(); assert.deepEqual(await mo.saveBoard(X.id).catch((e) => [e.why, e.say]), ["empty", SAVING.failed.empty]);
  const D = await everyone(mo, [ada, ben], { title: "Third" }); await opens(ada, D); const two = await draw(D); await there(D, "t", mo, 1); await D.save(); const three = await draw(D, { from: [100, 700] }); await there(D, "t", mo, 2);
  assert.equal(await finish(), 0, "a teacher still has it open");
  for (const l of open.splice(0)) await l.leave(); // the laptop is shut, and nobody has closed the board
  const copy = async () => strokes(await opened("ben", (await s.rows("select id from saved_boards where title = 'Third'"))[0].id));
  same(await copy(), [[two]]); assert.equal(await finish(), 1, "all of it, that evening"); same(await copy(), [[two, three]]); assert.equal(await finish(), 0, "once, not every minute");
  const back = await page("mo"), E = await back.openBoard(D.id); await until(() => E.strokes().length === 2, "their own writing"); const four = await draw(E, { from: [700, 200] }); await there(D, "t", mo, 3); assert.equal(await finish(), 0, "they're back");
  for (const l of open.splice(0)) await l.leave(); assert.equal(await finish(), 1, "and gone again"); same(await copy(), [[two, three, four]]);
  const midnight = nextMidnight(real()), today = dayOf(real());
  await clearLive({ live: t.live, now: () => midnight + 1000 }); assert.equal(await value(`schools/testa/${today}`), null);
  assert.deepEqual(Object.keys(await value("keptboards/testa")), [today]); assert.equal(await p.mo.read(`keptboards/testa/${today}`), false);
  assert.equal(await finish(() => midnight + 60_000), 1);
  same([await value("keptboards"), await value("tosave")], [null, null]);
  const third = (await s.rows("select id from saved_boards where title = 'Third' and finished"))[0]; same(strokes(await opened("ben", third.id)), [[two, three, four]]);
});

test("in a student's own work: what they wrote and what the teacher wrote on theirs, never the class's or anybody else's. It's kept up to date and goes when it's rubbed out", async () => {
  lesson();
  const [ada, ben, mo] = await Promise.all(["ada", "ben", "mo"].map((x) => page(x))), B = await everyone(mo, [ada, ben], { mode: "copy", title: "Shares" }), a = await opens(ada, B), b = await opens(ben, B);
  B.paper("dots"); await draw(B); const hers = await draw(a); await draw(b); await there(B, "s", ada, 1);
  B.view(ada.id); const marked = await draw(B, { from: [500, 500] }); B.penOn("everyone"); await there(B, `p/${ada.id}`, mo, 1); await until(() => a.frame(1e12).layers.some((l) => l.name.startsWith("p:")), "his marking is on her board");
  assert.deepEqual(books(ada), [], "not at once: every 45 seconds");
  await B.off(ada.id); const x = await until(() => books(ada).at(-1), "when she's taken off");
  same([x.id, x.title, Object.keys(x)], [B.id, "Shares", ["id", "at", "title", "slide", "ink"]]); const sc = ownScene(x); same([sc.paper, sc.layers.map((l) => l.s)], ["dots", [[marked, hers]]]);
  await ben.leave(); assert.equal(ownScene(books(ben).at(-1)).layers[0].s.length, 1, "and when the page goes");
  const cy = await page("cy", { times: { book: 80 } }), C = await everyone(mo, [cy, ada], { mode: "collab" }), c = await opens(cy, C); const a2 = await opens(ada, C); await draw(a2); await draw(c);
  await until(() => ownScene(books(cy).at(-1) ?? {})?.layers[0].s.length === 1, "only Cy's own, though everyone's writing showed"); const many = books(cy).length; await rest(300); assert.equal(books(cy).length, many, "not again while nothing changes");
  await C.wipe(cy.id); await until(() => books(cy).at(-1).ink === null, "cleared by the teacher: nothing of theirs is left");
  // the wifi drops, she writes on, and the page goes before it's back
  const had = books(ada).length; ada.b.leave(); const later = await draw(a2, { from: [300, 300] }); assert.equal(books(ada).length, had); await ada.leave(); assert.ok(ownScene(books(ada).at(-1)).layers[0].s.some((x) => JSON.stringify(x) === JSON.stringify(json(later))), "it's in her work all the same");
});

test("until 31 August. A student who moves class sees the new class's boards and not the old one's, and one who's deleted leaves nothing on any", async () => {
  lesson();
  assert.deepEqual(["2026-09-01", "2026-12-31", "2027-01-01", "2027-08-31"].map(keepUntil), Array(4).fill("2027-08-31")); assert.equal(keepUntil("2027-09-01"), "2028-08-31");
  const [ada, ben, mo] = await Promise.all(["ada", "ben", "mo"].map((x) => page(x))), B = await everyone(mo, [ada, ben], { mode: "collab" }), a = await opens(ada, B), b = await opens(ben, B);
  await draw(a); const his = await draw(b); await Promise.all([there(B, "s", ada, 1), there(B, "s", ben, 1)]); await B.save(); const [x] = (await list("ada")).boards;
  assert.equal((await s.rows("select keep_until::text as d from saved_boards"))[0].d, keepUntil(dayOf(real())));
  const move = (cls) => t.admin.query("with gone as (update enrolments set until_at = now() where student_id = $1 and until_at is null) insert into enrolments (school_id, student_id, class_id, from_at) values ('testa', $1, $2, clock_timestamp())", [ada.id, cls]);
  await move(s.c7);
  try { same([(await list("ada")).boards, await opened("ada", x.id), (await list("ben")).boards.length], [[], [404, "gone"], 1]); } finally { await move(s.c8); }
  // deleted: from the saved copy, and from one that's kept aside after midnight
  await t.live.clearBefore("2999-01-01"); assert.ok(JSON.stringify(await value("keptboards")).includes(ada.id)); await t.live.deleteStudentLive("testa", ada.id); assert.ok(!JSON.stringify(await value("keptboards")).includes(ada.id));
  // her page says it has gone only after the clearing, so there's a board there again with nothing else on it: the one kept aside is still the one that's saved
  await liveDb.ref(on(B.id, `here/${ada.id}`)).set({ gone: real() });
  assert.equal(await finish(() => real() + 864e5), 1); same(strokes(await opened("ben", x.id)), [[his]]);
  // the last day, and the day after
  await t.admin.query("update saved_boards set keep_until = $1", [dayOf(real())]); assert.equal(await clearOld({ db: t.db }), 0); assert.equal((await list("ben")).boards.length, 1);
  await t.admin.query("update saved_boards set keep_until = $1", [dayOf(real() - 864e5)]); same([(await list("ben")).boards, await opened("ben", x.id)], [[], [404, "gone"]], "even before the job has run");
  assert.equal(await clearOld({ db: t.db }), 1); same(await s.rows("select id from saved_board_ink"), []);
});

test("what a changed page sends can't break a saved board, and nobody can touch the lists it's kept on", async () => {
  lesson();
  const [ada, ben, mo] = await Promise.all(["ada", "ben", "mo"].map((x) => page(x))), B = await everyone(mo, [ada, ben], { mode: "collab" }), a = await opens(ada, B); const hers = await draw(a); await there(B, "s", ada, 1);
  for (const data of ["not writing", packInk({ s: [{ c: "red;x", w: 1e9, p: [1, 2, 3, 4] }, { c: "#111111", w: 3, p: ["<img>", 2] }], objs: [{ id: "x", k: "grid" }] })]) assert.equal(await p.ben.write(on(B.id, `s/${ben.id}`), { id: "bbbb11", at: NOW, data }), true);
  await B.save(); const r = await opened("ada", (await list("ada")).boards[0].id);
  same(strokes(r), [[hers], [{ c: "#111111", w: 40, p: [1, 2, 3, 4] }]]); assert.equal(unpackInk(r.layers[1]).objs, undefined);
  for (const who of ["ada", "mo", "leader"]) for (const path of ["tosave", `tosave/testa/${dayOf(real())}/${L}/${B.id}/${s.c8}`, "keptboards", `keptboards/testa/${dayOf(real())}/${L}/${B.id}`, at("class/saved")]) {
    assert.equal(await p[who].write(path, 5), false, `${who} ${path}`); if (!path.endsWith("saved")) assert.equal(await p[who].read(path), false, `${who} ${path}`);
  }
  for (const [path, body, error] of [["/board/save", { lesson: L, board: "../x" }, "board"], ["/board/save", { lesson: L }, "board"], ["/board/always", { on: "yes" }, "on"], ["/board/open", { id: "x" }, "gone"], ["/board/open", {}, "gone"], ["/board/delete", { id: 5 }, "gone"], ["/board/save", { lesson: L, board: "a".repeat(12) }, "gone"]]) assert.equal((await p.mo.api(path, body)).json.error, error, path);
  assert.equal(await may(null, "GET", "keptboards"), false);
});
