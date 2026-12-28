// Shared boards (build step 5, part 4c): the pages' own code against the real rules and the real live database, with today's real pen.
// J's decisions of 27 and 28 Dec 2026 (platform/DECISIONS.md, "Decided for part 4"). Tools, layers and words are in board.test.js.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import * as firebase from "firebase/database";
import { gapSchool } from "./gap_school.js";
import { liveDb } from "./harness.js";
import { peopleOf, pagesOf, closeBrowsers, until, rest } from "./live_people.js";
import { joinLive } from "../public/live.js";
import { added, boardsOf, tableFrom, viewLine } from "../public/board.js";
import { readInk } from "../public/ink.js";
import { dayOf } from "../src/london.js";
import { PEN } from "../measure/writing.js";

let s, t, p, pages, L, n = 0;
const open = [], real = Date.now.bind(Date), json = (x) => JSON.parse(JSON.stringify(x)), clock = () => performance.now();
const NUMBER = { ada: 1, ben: 2, cy: 3, gia: 7 };
before(async () => {
  s = await gapSchool(); t = s.t;
  Object.defineProperty(s.clock, "now", { get: () => real() });
  const staff = async (name, role, ...classes) => {
    const row = (await t.admin.query("insert into staff (school_id, name, role) values ('testa', $1, $2) returning *", [name, role])).rows[0];
    for (const c of classes) await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c, row.id]);
    return row;
  };
  const is = peopleOf(t);
  p = { ada: await is.student("acode001xx"), ben: await is.student("acode002xx"), cy: await is.student("acode003xx"), gia: await is.student("acode007xx"), // Gia is in 7Y1
    mo: await is.staff(await staff("Mo Boards", "teacher", s.c8, s.c7)), co: await is.staff(await staff("Co Boards", "teacher", s.c8)), leader: await is.staff(await staff("Lee Leader", "leader")) };
  pages = pagesOf({ p, open, joinLive, firebase });
  await s.ok("admin", "/live/settings/change", { values: { leaderWalk: true } });
  const lessons = Array.from({ length: 40 }, (_, i) => `MA-Y8-U9-L${i + 1}`);
  for (const l of lessons) await s.lesson(l);
  await s.bank("MA-Y8-U9", lessons);
  for (const i of Object.values(NUMBER)) await s.levels(i, 2, 2);
});
afterEach(async () => { for (const l of open.splice(0)) await l.leave(); await liveDb.ref().set(null); await t.admin.query("delete from live_passes"); });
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

test("I do, you do: the teacher's writing is on every board as it's drawn. Each student's stays on their own, and only a teacher can see it", async () => {
  lesson();
  const [ada, ben, cy, mo] = await Promise.all(["ada", "ben", "cy", "mo"].map((x) => page(x))), told = [];
  const B = await mo.startBoard({ students: [ada, ben].map((a) => ({ cls: s.c8, student: a.id })), title: "Shares" }, (is) => told.push(is));
  const [a, b] = await Promise.all([opens(ada, B), opens(ben, B)]);
  assert.deepEqual([a.is.mode, a.is.up, a.is.say, a.is.heading.title], ["copy", false, "Live with your teacher", "Your teacher's board"]);
  await until(() => B.is.say === "Live on 2 screens", "live");
  same(B.is.who.map((w) => [w.name, w.clsName, w.closed, w.up]), [["Fernhart, Bram", "8X2", false, false], ["Quillby, Ada", "8X2", false, false]]);
  const one = await draw(B, { halfway: () => Promise.all([a, b].map((x) => until(() => x.frame(clock()).layers.some((l) => l.line?.p.length > 4), "the line, while it's being drawn"))) });
  await shows(a, { [layer("t", mo)]: [one] }); await shows(b, { [layer("t", mo)]: [one] });
  const hers = await draw(a), his = await draw(b, { from: [300, 500] });
  await until(() => B.tile(ada.id).layers.some((l) => l.name === layer("s", ada)), "hers, at the side");
  B.frame(1e12);
  same(B.tile(ada.id).layers.map((l) => [l.name, l.s]), [[layer("t", mo), [one]], [layer("s", ada), [hers]]]);
  assert.equal(B.tile(ada.id).doing[1], "writing now");
  same(seen(B), { [layer("t", mo)]: [one] }, "the teacher's own board has only their writing on it");
  await rest(100);
  same(seen(a), { [layer("t", mo)]: [one], [layer("s", ada)]: [hers] }); same(seen(b), { [layer("t", mo)]: [one], [layer("s", ben)]: [his] });
  // opening Ada's: hers comes near real time, and the pen writes on her board only, until it's put back on everyone's
  B.view(ada.id);
  assert.deepEqual([B.is.view, B.is.pen, viewLine(B.is).say], [ada.id, "theirs", "Quillby, Ada's board (2 of 2) · Your pen writes on"]);
  const only = await draw(B, { from: [500, 300] });
  await shows(a, { [layer("t", mo)]: [one], [layer("p", ada, mo)]: [only], [layer("s", ada)]: [hers] });
  B.penOn("everyone");
  const two = await draw(B, { from: [500, 700] });
  await shows(a, { [layer("t", mo)]: [one, two], [layer("p", ada, mo)]: [only], [layer("s", ada)]: [hers] });
  await shows(b, { [layer("t", mo)]: [one, two], [layer("s", ben)]: [his] }, "and nothing of Ada's");
  B.view(); assert.equal(B.layer(), layer("t", mo));
  // paper, grids and tables are for everyone
  B.objects(added(B.objects(), "table", tableFrom({ rows: 4, cols: 5, head: true }), "o1")); B.paper("iso");
  await until(() => b.frame(1e12).paper === "iso" && b.frame(1e12).objs.length === 1, "the table and the paper");
  same(b.frame(1e12).objs, B.objects()); same(seen(b)[layer("t", mo)], [one, two], "with the writing still there");
  assert.equal(cy.board(), undefined, "Cy was never on it");
  // ended: it closes on both screens, and nobody can write on it
  await B.end();
  await until(() => ada.board() === null && ben.board() === null, "it closes");
  assert.equal(told.at(-1).over, true);
  a.write([]); a.pen({ c: "#111111", w: 4, p: [1, 1, 2, 2] }); await rest(100);
  assert.equal(readInk(await value(on(B.id, `s/${ada.id}`))).page.s.length, 1, "what she did after it ended goes nowhere");
  assert.deepEqual([await value(at("class/board")), await value(at(`to/${ada.id}/board`)), mo.myBoard()], [null, null, null]);
  const db = JSON.stringify(await value(day())); assert.ok(!db.includes("Quillby") && !db.includes("Mo Boards"), "no names");
});

test("Work together: everyone sees everyone's writing as it's drawn. Going back to I do, you do, each has their own again, and nothing is lost", async () => {
  lesson();
  const [ada, ben, mo] = await Promise.all(["ada", "ben", "mo"].map((x) => page(x))), B = await everyone(mo, [ada, ben], { mode: "collab" }), [a, b] = await Promise.all([opens(ada, B), opens(ben, B)]);
  assert.equal(a.is.heading.title, "Class board: everyone writes together");
  const hers = await draw(a, { halfway: () => Promise.all([b, B].map((x) => until(() => x.frame(clock()).layers.some((l) => l.name === layer("s", ada) && l.line), "hers, while she's drawing it"))) }), his = await draw(b, { from: [300, 500] }), one = await draw(B, { from: [900, 100] });
  const all = { [layer("t", mo)]: [one], [layer("s", ada)]: [hers], [layer("s", ben)]: [his] };
  await shows(B, all); await shows(b, all); await shows(a, { [layer("t", mo)]: [one], [layer("s", ben)]: [his], [layer("s", ada)]: [hers] });
  await B.mode("copy");
  await until(() => a.is.mode === "copy" && b.is.mode === "copy", "changed");
  await shows(a, { [layer("t", mo)]: [one], [layer("s", ada)]: [hers] }); await shows(b, { [layer("t", mo)]: [one], [layer("s", ben)]: [his] }); await shows(B, { [layer("t", mo)]: [one] });
  const more = await draw(b, { from: [300, 800] }); await rest(250);
  await shows(a, { [layer("t", mo)]: [one], [layer("s", ada)]: [hers] }, "she isn't sent his any more");
  await B.mode("collab");
  await shows(a, { [layer("t", mo)]: [one], [layer("s", ben)]: [his, more], [layer("s", ada)]: [hers] });
});

test("called to the board: everyone sees what they write there, their own board is kept, and once they're sent back they can't write on it", async () => {
  lesson();
  const [ada, ben, mo] = await Promise.all(["ada", "ben", "mo"].map((x) => page(x))), B = await everyone(mo, [ada, ben]), [a, b] = await Promise.all([opens(ada, B), opens(ben, B)]);
  const mine = await draw(a);
  await B.up(ada.id);
  await until(() => a.is.up, "called up");
  assert.equal(a.is.heading.title, "You're at the board"); same(B.is.up, [ada.id]);
  assert.deepEqual([a.layer(), a.strokes()], [layer("c", ada), []], "a clear board: hers is kept");
  same(seen(a), {});
  const front = await draw(a, { from: [200, 600], halfway: () => Promise.all([b, B].map((x) => until(() => x.frame(clock()).layers.some((l) => l.name === layer("c", ada) && l.line), "as she writes it"))) });
  await shows(b, { [layer("c", ada)]: [front] }); await shows(B, { [layer("c", ada)]: [front] });
  await B.up(ada.id, false);
  await until(() => !a.is.up, "sent back");
  await shows(a, { [layer("c", ada)]: [front], [layer("s", ada)]: [mine] }, "her own board again, under what's at the front");
  assert.equal(await p.ada.write(on(B.id, `c/${ada.id}/more/${await value(on(B.id, `c/${ada.id}/id`))}/99`), { at: { ".sv": "timestamp" }, d: "A" }), false, "a changed page can't go on writing at the front");
  const next = await draw(a, { from: [200, 800] });
  await until(async () => { B.frame(1e12); return B.tile(ada.id).layers.find((l) => l.name === layer("s", ada))?.s.length === 2; }, "on her own board");
  same(B.tile(ada.id).layers.find((l) => l.name === layer("s", ada)).s, [mine, next]);
  // sent back in the middle of a line: it goes on her own board
  await B.up(ada.id); await until(() => a.is.up, "called up again"); same(a.strokes(), [front]);
  const split = await draw(a, { from: [900, 800], points: 40, halfway: () => B.up(ada.id, false).then(() => until(() => !a.is.up, "back")) });
  same(a.strokes(), [mine, next, split]);
  await until(async () => { B.frame(1e12); return B.tile(ada.id).layers.find((l) => l.name === layer("s", ada))?.s.length === 3; }, "all of it");
});

test("a board for the whole class: a student who opens the lesson late gets it, with everything on it. One who's taken off doesn't, unless they're added again", async () => {
  lesson();
  const [ada, ben, mo] = await Promise.all(["ada", "ben", "mo"].map((x) => page(x)));
  const B = await mo.startBoard({ bg: "wedo1", title: "L.O.1 · Shares" }), a = await opens(ada, B), b = await opens(ben, B);
  assert.equal(a.is.heading.title, "L.O.1 · Shares: your turn"); assert.equal(a.is.bg, "wedo1");
  assert.equal(B.is.heading.title, "L.O.1 · Shares: whiteboard");
  const one = await draw(B); B.paper("plain"); B.objects(added([], "sq", {}, "o1"));
  await draw(a);
  await B.mode("collab"); const his = await draw(b, { from: [100, 700] });
  await shows(b, { [layer("t", mo)]: [one], [layer("s", ada)]: a.strokes(), [layer("s", ben)]: [his] });
  let c;
  const two = await draw(B, { from: [600, 600], points: 120, halfway: async () => { const cy = await page("cy"); c = [cy, await opens(cy, B)]; } });
  const [cy, C] = c;
  await shows(C, { [layer("t", mo)]: [one, two], [layer("s", ada)]: a.strokes(), [layer("s", ben)]: [his] }, "everything from before he came, and the line that was being drawn");
  assert.deepEqual([C.frame(1e12).paper, C.frame(1e12).objs.length], ["plain", 1]);
  await until(() => B.is.who.length === 3, "and the teacher sees him on it"); assert.equal(B.is.say, "Live on 3 screens");
  await B.off(cy.id);
  await until(() => cy.board() === null, "closes on his screen"); assert.equal(B.is.who.length, 2);
  await cy.leave(); const again = await page("cy"); await rest(150);
  assert.equal(again.board(), undefined, "refreshing doesn't bring it back");
  await B.add([{ cls: s.c8, student: cy.id }]);
  await opens(again, B); await until(() => B.is.who.length === 3, "back on");
  // a colleague puts Ada on a board of their own: that's the one on her screen, until it ends
  const co = await page("co"), D = await everyone(co, [ada]);
  await opens(ada, D);
  assert.deepEqual(ada.told(), [B.id, D.id], "the new one takes the old one's place");
  await until(() => B.is.who.find((w) => w.id === ada.id).closed, "the first teacher sees she's closed it");
  assert.equal(B.tile(ada.id).doing[1], "closed it");
  await D.end();
  await until(() => ada.board()?.id === B.id, "then she's back on the class's"); same(ada.board().strokes().length, 1, "with her writing");
  await until(() => !B.is.who.find((w) => w.id === ada.id).closed, "and the teacher sees that");
});

test("a refresh, the teacher's or a student's: everything is still there, and they carry on", async () => {
  lesson();
  let [ada, ben, mo] = await Promise.all(["ada", "ben", "mo"].map((x) => page(x))), B = await everyone(mo, [ada, ben]), a = await opens(ada, B);
  await opens(ben, B);
  const one = await draw(B), hers = await draw(a); B.view(ada.id); const only = await draw(B, { from: [600, 200] }); B.objects(added([], "grid", {}, "o1")); B.paper("lined");
  const all = { [layer("t", mo)]: [one], [layer("p", ada, mo)]: [only], [layer("s", ada)]: [hers] };
  await shows(a, all);
  await until(async () => JSON.stringify(await value(on(B.id, `s/${ada.id}`))), "hers is there");
  await ada.leave(); ada = await page("ada"); a = await opens(ada, B);
  await shows(a, all, "all of it, after a refresh"); same(a.strokes(), [hers]);
  const more = await draw(a, { from: [100, 900] }); same(a.strokes(), [hers, more]);
  await mo.leave(); mo = await page("mo", { view: false }); // the lesson itself, not the Live class
  assert.equal(mo.myBoard(), null);
  const mine = boardsOf(mo.last("class", s.c8).value, mo.id);
  same(mine.map((b) => [b.id, b.mine]), [[B.id, true]], "the way back to it");
  B = await mo.openBoard(mine[0].id);
  await until(() => B.is.status === "live" && B.is.who.length === 2 && B.objects().length, "back");
  assert.equal(mo.myBoard()?.id, B.id);
  await until(() => B.strokes().length === 1, "their own writing"); same(B.strokes(), [one]); assert.equal(B.paper(), "lined");
  B.view(ada.id); await until(() => B.strokes().length === 1 && B.layer() === layer("p", ada, mo), "and on Ada's");
  await shows(B, { [layer("t", mo)]: [one], [layer("s", ada)]: [hers, more], [layer("p", ada, mo)]: [only] });
  B.view(); const two = await draw(B, { from: [600, 700] });
  await shows(a, { [layer("t", mo)]: [one, two], [layer("p", ada, mo)]: [only], [layer("s", ada)]: [hers, more] }); assert.equal(a.frame(1e12).objs.length, 1);
  // writing before what was there has come in: it's added to it
  await ada.leave(); ada = await page("ada"); a = await until(() => ada.board(), "at once"); const quick = { c: "#111111", w: 4, p: [5, 5, 9, 9] }; a.write([...a.strokes(), quick]);
  await until(() => a.strokes().length === 3, "both"); same(a.strokes(), [hers, more, quick]);
});

test("losing the wifi for a while, a student or the teacher, in the middle of a line: they go on writing, and when it's back nothing is lost or doubled", async () => {
  lesson();
  const [ada, ben, mo] = await Promise.all(["ada", "ben", "mo"].map((x) => page(x))), B = await everyone(mo, [ada, ben], { mode: "collab" }), [a, b] = await Promise.all([opens(ada, B), opens(ben, B)]);
  const lines = { ada: [await draw(a)], mo: [await draw(B, { from: [100, 500] })], ben: [] };
  for (const [who, x, H, other] of [["ada", ada, a, B], ["mo", mo, B, a]]) {
    const away = await draw(H, { from: [400, 300], points: 30, halfway: async () => { firebase.goOffline(x.b.db); await until(() => H.is.status === "lost", "told"); } });
    assert.equal(H.is.say, "Can't reach the live server. Trying again…");
    lines[who].push(away, await draw(H, { from: [700, 300] })); lines.ben.push(await draw(b, { from: [100, 100 + 50 * lines.ben.length] }));
    if (who === "ada") await until(() => other.is.who.find((w) => w.id === ada.id).closed, "the teacher sees she's gone");
    firebase.goOnline(x.b.db);
    await until(() => H.is.status === "live", "back");
    const want = { [layer("t", mo)]: lines.mo, [layer("s", ada)]: lines.ada, [layer("s", ben)]: lines.ben };
    await shows(B, want, `${who}: on the teacher's`); await shows(b, want, `${who}: on Ben's`); await shows(a, { [layer("t", mo)]: lines.mo, [layer("s", ben)]: lines.ben, [layer("s", ada)]: lines.ada }, `${who}: on Ada's`);
  }
});

test("starting another board closes the first for everyone. One that's for a class goes to the class that's here, or asks which", async () => {
  lesson();
  const [ada, ben, cy, gia] = await Promise.all(["ada", "ben", "cy", "gia"].map((x) => page(x))), mo = await page("mo", { classes: undefined });
  const A = await everyone(mo, [ada, ben]), first = await opens(ada, A); await opens(ben, A);
  const line = await draw(A);
  const B = await mo.startBoard({ title: "Whiteboard" }); // 8X2 has three in the lesson, 7Y1 one
  await Promise.all([ada, ben, cy].map((x) => opens(x, B)));
  assert.equal(gia.board(), undefined, "7Y1 isn't sent it");
  assert.deepEqual([first.is.status, A.is.over, mo.myBoard().id, ada.told()], ["ended", true, B.id, [A.id, B.id]]);
  same(json(await value(on(A.id, `t/${mo.id}`))) !== null, true, "what was on it is still there until midnight"); assert.ok(await value(on(A.id, "about/ended"))); assert.ok(line);
  // two classes on one board
  const C = await mo.startBoard({ students: [{ cls: s.c8, student: ada.id }, { cls: s.c7, student: gia.id }] }), g = await opens(gia, C), a = await opens(ada, C);
  await until(() => ben.board() === null && cy.board() === null, "the class's has ended");
  const hers = await draw(g); await until(() => { C.frame(1e12); return C.tile(gia.id).layers[0]?.s.length; }, "from 7Y1"); same(C.tile(gia.id).layers[0].s, [hers]);
  const both = await draw(C); await shows(a, { [layer("t", mo)]: [both] }); same(C.is.who.map((w) => w.clsName).sort(), ["7Y1", "8X2"]);
  // a teacher of only one of them can look, and not write; nor can a leader, who's shown as viewing
  for (const [who, classes] of [["co", [s.c8]], ["leader", [s.c8]]]) {
    const l = await page(who, { classes }), D = await l.openBoard(boardsOf(l.last("class", s.c8).value, l.id)[0].id);
    await shows(D, { [layer("t", mo)]: [both] }); assert.equal(D.is.may, "view");
    assert.throws(() => D.write([]), /view-only/); assert.throws(() => D.pen({ p: [1, 1, 2, 2] }), /view-only/); await assert.rejects(D.end(), /view-only/); await assert.rejects(D.up(ada.id), /view-only/);
    assert.equal(l.myBoard(), null);
    D.close(); await until(async () => Object.keys((await value(on(C.id, "eyes"))) || {}).length === 1, "stops looking");
  }
  assert.equal(await mo.startBoard({ students: [{ cls: s.c8, student: "satest004" }] }).catch((e) => e.why), "not-here", "somebody who isn't connected"); assert.equal(mo.myBoard().id, C.id, "and the open board stays open");
  await ben.leave(); await cy.leave(); // now neither class has three
  await assert.rejects(mo.startBoard({}), (e) => e.why === "pick" && e.classes.length === 2);
});

test("two teachers of a class on one board: neither writes over the other, and students see both", async () => {
  lesson();
  const [ada, ben, mo, co] = await Promise.all(["ada", "ben", "mo", "co"].map((x) => page(x))), B = await everyone(mo, [ada, ben]), a = await opens(ada, B), C = await co.openBoard(B.id);
  await until(() => C.is.status === "live", "open"); assert.deepEqual([C.is.may, C.is.mine, co.myBoard()], ["run", false, null]);
  const [one, two] = await Promise.all([draw(B), draw(C, { from: [100, 700] })]), both = Object.fromEntries([[layer("t", mo), [one]], [layer("t", co), [two]]].sort((x, y) => (x[0] < y[0] ? -1 : 1)));
  await shows(a, both); await shows(B, both); await shows(C, both);
  B.objects(added([], "sq", {}, "o1")); C.objects(added([], "iso", {}, "o2")); B.paper("lined"); await rest(60); C.paper("dots");
  await until(() => a.frame(1e12).objs.length === 2 && a.frame(1e12).paper === "dots" && B.frame(1e12).paper === "dots", "both teachers' dots, and the paper that was chosen last");
  await C.end(); await until(() => B.is.over && ada.board() === null, "either can close it");
});

test("a teacher clears a student's writing: it goes from both screens, even if the student was offline or was writing at the time, and they can write again", async () => {
  lesson();
  const [ada, ben, mo] = await Promise.all(["ada", "ben", "mo"].map((x) => page(x))), B = await everyone(mo, [ada, ben]), a = await opens(ada, B);
  const mine = () => { B.frame(1e12); return B.tile(ada.id).layers.find((l) => l.name === layer("s", ada))?.s.length ?? 0; };
  B.view(ada.id); await draw(a); await until(() => mine() === 1, "there");
  await B.wipe(ada.id);
  await until(() => a.strokes().length === 0 && mine() === 0, "gone"); assert.equal(await value(on(B.id, `s/${ada.id}`)), null);
  const next = await draw(a); await until(() => mine() === 1, "she writes again"); same(a.strokes(), [next]);
  firebase.goOffline(ada.b.db); await until(() => a.is.status === "lost", "offline"); await draw(a, { from: [100, 700] });
  await B.wipe(ada.id); assert.equal(a.strokes().length, 2);
  firebase.goOnline(ada.b.db);
  await until(() => a.strokes().length === 0, "cleared when she's back"); await rest(200); assert.equal(mine(), 0);
  await draw(a, { points: 60, halfway: () => B.wipe(ada.id).then(() => until(() => a.strokes().length === 0, "cleared")) });
  await until(() => mine() === 1, "what she drew after"); assert.equal(a.strokes().length, 1);
  await rest(200); assert.equal(JSON.parse(JSON.stringify(await value(on(B.id, `s/${ada.id}/id`)))).length > 0, true); assert.equal(mine(), 1);
});

test("how often: a teacher always near real time; a student when they stop, every 1.5 seconds while a teacher has the board on their screen, and near real time once theirs is opened", async () => {
  lesson();
  const times = { near: 40, far: 200, rest: 400 }, [ada, ben, mo] = await Promise.all(["ada", "ben", "mo"].map((x) => page(x, { times }))), B = await everyone(mo, [ada, ben]), a = await opens(ada, B);
  const gaps = (list) => list.slice(1).map(([, , t], i) => t - list[i][2]), during = async (l, H, x) => { const from = l.ink().length; await draw(H, { points: 60, ...x }); await rest(250); return l.ink().slice(from); };
  await until(async () => Object.keys((await value(on(B.id, "eyes"))) || {}).length, "on the teacher's screen"); await rest(50);
  const side = await during(ada, a); assert.ok(side.length >= 3 && side.length <= 7 && gaps(side).every((g) => g > 185), `at the side: ${gaps(side)}`);
  B.view(ada.id); await until(async () => value(on(B.id, `look/${ada.id}`)), "opened"); await rest(50);
  const large = await during(ada, a); assert.ok(large.length >= 10 && gaps(large).every((g) => g > 33), `opened: ${gaps(large)}`);
  const own = await during(mo, B); assert.ok(own.length >= 10, `the teacher: ${own.length}`);
  B.hide(); await until(async () => !(await value(on(B.id, "eyes"))) && !(await value(on(B.id, `look/${ada.id}`))), "hidden: it stays open for the students"); await rest(50);
  const hidden = await during(ada, a, { halfway: () => rest(100) }); assert.equal(hidden.length, 0, "nobody's looking");
  await until(() => ada.ink().length > side.length + large.length, "once, when she stops"); assert.equal(ada.board().id, B.id);
  B.hide(false); await until(async () => value(on(B.id, `look/${ada.id}`)), "back, with hers still open");
  // quiet: only that they're still there, and only while somebody's looking
  await rest(300); const here = () => ada.sent.filter(([w]) => w.startsWith("here/")).length, was = here(); await rest(1000); assert.ok(here() - was >= 3 && here() - was <= 6, `${here() - was} in a second`);
  B.hide(); await rest(300); const quiet = here(); await rest(700); assert.ok(here() - quiet <= 1, "nothing");
});

test("students writing where everyone sees it share 20 sends a second. The teacher's pen comes on top", async () => {
  lesson();
  const times = { near: undefined, far: undefined }, [ada, ben, cy, mo] = await Promise.all(["ada", "ben", "cy", "mo"].map((x) => page(x, { times }))), B = await everyone(mo, [ada, ben, cy], { mode: "collab" });
  const hs = await Promise.all([ada, ben, cy].map((x) => opens(x, B)));
  await draw(hs[0], { points: 80, gap: 12 }); // alone
  const alone = ada.ink().map(([, , t]) => t); assert.ok(alone.length >= 6 && alone.slice(1).every((t, i) => t - alone[i] >= 118), `alone: ${alone.length}`);
  const from = clock(); await Promise.all([...hs, B].map((H, i) => draw(H, { points: 230, gap: 12, from: [100, 100 + 150 * i] })));
  const late = [ada, ben, cy].map((x) => x.ink().filter(([, , t]) => t > from + 700 && t < from + 2700).length), all = late.reduce((x, y) => x + y) / 2, own = mo.ink().filter(([, , t]) => t > from + 700 && t < from + 2700).length / 2;
  assert.ok(all > 14 && all <= 21, `${all} a second between three: ${late}`); assert.ok(own >= 6.5 && own <= 8.5, `and the teacher ${own}`);
});

test("the markers: Catching up, Not responding, closed it and another tab on the teacher's screen, and on a student's that the teacher's board isn't updating", async () => {
  lesson();
  const slow = { far: 60_000 }, quick = { warn: 400, dead: 800 };
  const ada = await page("ada", { times: slow }), ben = await page("ben", { times: quick }), mo = await page("mo", { times: { ...quick, far: 60_000 } }), B = await everyone(mo, [ada, ben]), a = await opens(ada, B), b = await opens(ben, B), her = () => B.is.who.find((w) => w.id === ada.id);
  a.write([{ c: "#111111", w: 4, p: [1, 1, 5, 5] }]); await until(() => ada.sent.some(([w]) => w.startsWith("here")), "she's there");
  await until(() => her().lag === 1, "Catching up"); assert.equal(her().lagSay, "Catching up"); await until(() => her().lagSay === "Not responding", "Not responding");
  await until(() => b.is.lagSay === "your teacher's board isn't updating", "and Ben is told the teacher's page has stopped");
  a.pen({ c: "#111111", w: 4, p: [1, 1, 5, 5], q: [20, 20] }); B.view(ada.id); await until(async () => value(on(B.id, `look/${ada.id}`)), "opened");
  await draw(a, { points: 40 }); await until(() => her().lag === 0, "three good updates clear it");
  await draw(B, { points: 20 }); assert.equal(b.is.lag, 2, "(they were writing on hers only)"); B.view(); await draw(B, { points: 40 }); await until(() => b.is.lag === 0, "and the teacher's");
  a.shut(); await until(() => her().closed, "closed"); assert.equal(B.tile(ada.id).doing[1], "closed it"); await rest(900); assert.equal(her().lag, 0, "closed isn't not responding");
  a.shut(false); await until(() => !her().closed, "opened again");
  ada.now.hidden = true; a.shut(false); await until(async () => value(on(B.id, `here/${ada.id}/hidden`)), "on another tab"); await rest(900); assert.equal(her().lag, 0, "nor is another tab");
});

test("while a teacher writes on one student's board, the rest aren't told that it has stopped", async () => {
  lesson();
  const quick = { warn: 500, dead: 900 }, [ada, ben, mo] = await Promise.all(["ada", "ben", "mo"].map((x) => page(x, { times: quick }))), B = await everyone(mo, [ada, ben]), b = (await opens(ada, B), await opens(ben, B));
  B.view(ada.id); await draw(B, { points: 160 }); assert.ok(mo.ink("p").length > 20);
  assert.equal(b.is.lag, 0); assert.ok(!ben.said.some(([w, is]) => w === "board-is" && is.lag), "at any time"); assert.deepEqual(seen(b), {}, "nor do they see any of it");
});

test("a control that can't be sent isn't, and the teacher is told. A board that's too full stays on their own screen until some is cleared", async () => {
  lesson();
  const [ada, ben, mo] = await Promise.all(["ada", "ben", "mo"].map((x) => page(x))), B = await everyone(mo, [ada, ben]), a = await opens(ada, B);
  const big = Array.from({ length: 60 }, (_, i) => ({ c: "#111111", w: 4, p: Array.from({ length: 1200 }, (_, k) => (k * 7919 + i * 31) % 1000) }));
  a.write(big); await until(() => a.is.status === "full", "full"); assert.equal(a.is.say, "Your board is full. Rub out or clear some writing."); assert.equal(a.strokes().length, 60);
  a.write(big.slice(0, 2)); await until(() => a.is.status === "live", "room again");
  await until(() => { B.frame(1e12); return B.tile(ada.id).layers[0]?.s.length === 2; }, "and it goes");
  firebase.goOffline(mo.b.db); await until(() => B.is.status === "lost", "offline");
  for (const [go, say] of [[() => B.up(ada.id), "Changing who's at the board"], [() => B.end(), "Closing the board"], [() => everyone(mo, [ada]), "Starting the board"]]) { await assert.rejects(go(), /not-connected/); assert.ok(mo.last("not-sent").say.startsWith(say), mo.last("not-sent").say); }
  firebase.goOnline(mo.b.db); await until(() => B.is.status === "live", "back"); await rest(200);
  assert.deepEqual([a.is.up, ada.board()?.id], [false, B.id], "none of it happened late");
  for (const go of [() => B.off("satest004"), () => B.view("satest004")]) await assert.rejects(async () => go(), /not-on-it/);
});

test("one student on two devices: what they write on either is on both, and neither loses any", async () => {
  lesson();
  const [one, two, mo] = [await page("ada"), await page("ada"), await page("mo")], B = await everyone(mo, [one]), a = await opens(one, B), b = await opens(two, B), lines = [];
  assert.deepEqual([B.is.view, B.is.pen, B.is.heading.title, B.is.say], [one.id, "everyone", "Shared board with Quillby, Ada (8X2)", "Live on their screen"], "a board with one student");
  for (const H of [a, b, a, a, b]) { await until(() => H.strokes().length === lines.length, "caught up"); lines.push(await draw(H, { from: [100, 100 + 90 * lines.length] })); }
  await until(() => a.strokes().length === 5 && b.strokes().length === 5, "all on both"); same(a.strokes(), lines); same(b.strokes(), lines);
  await shows(B, { [layer("s", one)]: lines });
});

test("a student who's removed from the school, or whose access goes, is taken off boards at once, and nothing of theirs is left when they're deleted", async () => {
  lesson();
  const [ada, ben, mo] = await Promise.all(["ada", "ben", "mo"].map((x) => page(x))), B = await everyone(mo, [ada, ben], { mode: "collab" }), a = await opens(ada, B), b = await opens(ben, B);
  await B.up(ada.id); await until(() => a.is.up, "up"); await draw(a); await B.up(ada.id, false); await until(() => !a.is.up, "back"); await draw(a); B.view(ada.id); await draw(B); await draw(b);
  await until(async () => (await value(on(B.id, "p"))) && Object.keys(await value(on(B.id, "s"))).length === 2, "all there");
  await ada.leave(); await liveDb.ref(on(B.id, `here/${ada.id}`)).set({ at: real() }); // as a page that couldn't say it was going would leave it
  await until(() => !B.is.who.find((w) => w.id === ada.id).closed, "still there, as far as anyone can tell");
  await t.live.removePasses([{ school_id: "testa", day: dayOf(real()), person: ada.id, uid: `stu_${ada.id}` }]);
  await until(() => B.is.who.find((w) => w.id === ada.id).closed, "the teacher sees she's gone"); assert.equal(await p.ada.write(on(B.id, `s/${ada.id}`), { id: "aaaa11", at: { ".sv": "timestamp" }, data: "A" }), false);
  assert.ok(JSON.stringify(await value(on(B.id))).includes(ada.id));
  await t.live.deleteStudentLive("testa", ada.id);
  const left = JSON.stringify(await value(day())); assert.ok(!left.includes(ada.id), left.match(new RegExp(`.{60}${ada.id}`))?.[0]);
  assert.ok(left.includes(ben.id) && await value(on(B.id, `t`)) === null, "and Ben's is all there");
});
