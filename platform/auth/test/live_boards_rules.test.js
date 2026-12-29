// The live database's rules for shared boards: who can read and write each place on a board, tried by every kind of person, straight at the
// database (a changed page can't get round them). Everyone signs in as the real pages do, and gets in through /live/open.
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { start, liveDb } from "./harness.js";
import { peopleOf, may, NOW } from "./live_people.js";
import { dayOf } from "../src/london.js";

let t, p, c8, c7, school;
const L = "MA-Y8-U1-L1", B = "board001";
before(async () => {
  t = await start();
  const { a, b } = t.data, is = peopleOf(t);
  c8 = a.classes.c8.id; c7 = a.classes.c7.id; school = `schools/testa/${dayOf(Date.now())}`;
  const second = (await t.admin.query("insert into staff (school_id, name, role) values ('testa', 'Test Teacher A2', 'teacher') returning *")).rows[0];
  await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c7, second.id]);
  const head = (await t.admin.query("insert into staff (school_id, name, role) values ('testa', 'Test Admin A2', 'admin') returning *")).rows[0];
  await t.admin.query("insert into settings (school_id, scope, key, value) values ('testa', 'school', 'leaderWalk', 'true')");
  p = {
    ada: await is.student("acode001xx"), bram: await is.student("acode002xx"), cy: await is.student("acode003xx"), // 8X2, school A. Cy isn't on the board
    gia: await is.student("acode007xx"), // 7Y1, school A
    kai: await is.student("bcode001xx"), // 8X2, school B
    teacher: await is.staff(a.teacher), // 8X2
    otherTeacher: await is.staff(second), // 7Y1
    leader: await is.staff(a.leader), // no class of their own
    admin: await is.staff(a.admin), // a school admin who teaches 8X2 and 7Y1
    head: await is.staff(head), // a school admin with no class of their own
    teacherB: await is.staff(b.teacher, "testb"), // school B's 8X2
    nobody: is.nobody,
  };
  for (const [who, body] of [["ada"], ["bram"], ["cy"], ["gia"], ["kai"], ["teacher"], ["otherTeacher"], ["teacherB"], ["admin", { classes: [c8, c7] }], ["head", { classes: [c8] }], ["leader", { classes: [c8] }]]) {
    const r = (await p[who].open(body)).json;
    assert.ok(r.live, `${who}: ${JSON.stringify(r)}`);
  }
});
after(async () => t && t.stop());

const lesson = (path, cls = c8) => `${school}/live/${cls}/${L}/${path}`, at = (path = "", b = B) => `${school}/boards/${L}/${b}${path ? `/${path}` : ""}`;
const ink = (data = "A", id = "aaaa11") => ({ id, at: NOW, data }), piece = (d = "A") => ({ at: NOW, d }), STAFF = ["teacher", "admin"];
const there = () => ({ id: "aaaa11", at: 1, data: "A", more: { aaaa11: { 0: { at: 1, d: "A" } } } });
const pressed = () => Object.fromEntries(Object.values(p).filter((x) => x.uid).map((x) => [x.id, Date.now()]));
// a board for Ada and Bram, with something of everything on it
const board = (more = {}) => {
  const me = p.teacher.id, both = (v) => ({ satest001: v, satest002: v });
  return { cls: { a: c8 }, about: { by: me, at: 1, mode: "copy", title: "Shares", bg: "wedo", ...more.about }, who: { satest001: { cls: c8, at: 1, ...more.ada }, satest002: { cls: c8, at: 1 }, ...more.who },
    t: { [me]: there() }, p: both({ [me]: there() }), s: both(there()), c: both(there()), here: both({ at: 1 }), on: { [me]: { at: 1 } }, eyes: { "test-look-0001": { by: me, at: 1 } }, look: both({ "test-look-0001": { by: me, at: 1 } }), ...more.places };
};
// everyone in 8X2 has the lesson open, and every teacher has just pressed something: only who they are, and what they send, decides each try
async function fill(more, { viewing = [] } = {}) {
  const here = (...ids) => Object.fromEntries(ids.map((id) => [id, { "test-page-0001": { at: 1 } }]));
  await liveDb.ref(school).update({
    boards: { [L]: { [B]: board(more) } },
    ...Object.fromEntries([[c8, here("satest001", "satest002", "satest003")], [c7, here("satest007")]].flatMap(([cls, who]) => Object.entries({ here: who, pressed: pressed(), boards: null, class: null, to: null, viewing: Object.fromEntries(viewing.map((x) => [p[x].id, { "test-page-0001": { at: 1 } }])) }).map(([k, v]) => [`live/${cls}/${L}/${k}`, v]))),
  });
}
beforeEach(() => fill());
async function only(allowed, what, tryIt) {
  for (const who of Object.keys(p)) assert.equal(await tryIt(p[who], who), allowed.includes(who), `${who} ${allowed.includes(who) ? "should" : "must not"} ${what}`);
}
const send = (who, updates) => may(who.token, "PATCH", "", updates);

const READERS = () => ({
  "": STAFF, cls: STAFF, who: STAFF, here: STAFF, s: STAFF, p: STAFF, look: STAFF,
  "who/satest001": ["ada", ...STAFF], "who/satest002": ["bram", ...STAFF],
  about: ["ada", "bram", ...STAFF], t: ["ada", "bram", ...STAFF], c: ["ada", "bram", ...STAFF], on: ["ada", "bram", ...STAFF], eyes: ["ada", "bram", ...STAFF],
  "s/satest001": ["ada", ...STAFF], "s/satest002": ["bram", ...STAFF], "p/satest001": ["ada", ...STAFF], "p/satest002": ["bram", ...STAFF], "look/satest001": ["ada", ...STAFF], "look/satest002": ["bram", ...STAFF],
});

test("reading a board, I do, you do: its students see their teacher's writing and their own. No other student, class or school sees anything", async () => {
  for (const [what, who] of Object.entries(READERS())) await only(who, `read ${what || "the whole board"}`, (x) => x.read(at(what)));
  for (const up of [`${school}/boards`, `${school}/boards/${L}`]) await only([], `read ${up}`, (x) => x.read(up)); // nobody can look through the boards there are
});

test("reading a board, Work together: its students see each other's writing, but not what a teacher writes on one student's board", async () => {
  await fill({ about: { mode: "collab" } });
  for (const [what, who] of Object.entries({ ...READERS(), s: ["ada", "bram", ...STAFF], "s/satest001": ["ada", "bram", ...STAFF], "s/satest002": ["ada", "bram", ...STAFF] })) await only(who, `read ${what || "the whole board"}`, (x) => x.read(at(what)));
});

test("a leader on a learning walk, and a school admin who doesn't teach them, see a board only while they're shown as viewing", async () => {
  for (const viewing of [["leader"], ["head"], ["leader", "head"]]) {
    await fill({}, { viewing });
    for (const what of ["", "t", "s", "s/satest001", "c", "who"]) await only([...READERS()[what], ...viewing], `read ${what || "the whole board"}`, (x) => x.read(at(what)));
  }
});

test("writing: each person only in their own place, their teachers too. A leader writes nothing at all", async () => {
  const viewing = ["leader", "head"], me = (x) => x.id ?? "nobody", run = [...STAFF, "head"], look = [...run, "leader"], cases = {
    "a teacher's own writing": [run, (x) => [at(`t/${me(x)}`), ink()]], "on one student's board": [run, (x) => [at(`p/satest001/${me(x)}`), ink()]], "that their board is on": [run, (x) => [at(`on/${me(x)}`), { at: NOW }]],
    "as Ada": [["ada"], () => [at("s/satest001"), ink("AS", "bbbb22")]], "a piece, as Ada": [["ada"], () => [at("s/satest001/more/aaaa11/1"), piece()]], "that Ada has it open": [["ada"], () => [at("here/satest001"), { at: NOW, shut: true, hidden: true }]],
    "as Bram": [["bram"], () => [at("s/satest002"), ink("AS", "bbbb22")]], "a piece, as Bram": [["bram"], () => [at("s/satest002/more/aaaa11/1"), piece()]],
    "at the board, without being called": [[], () => [at("c/satest001"), ink()]],
    "that they're looking": [look, (x) => [at("eyes/test-look-0009"), { by: me(x), at: NOW }]], "that they're looking at Ada's": [look, (x) => [at("look/satest001/test-look-0009"), { by: me(x), at: NOW }]],
  };
  for (const [what, [who, how]] of Object.entries(cases)) await only(who, `write ${what}`, async (x) => { await fill({}, { viewing }); return x.write(...how(x)); });
  // and never in anybody else's name
  await fill({}, { viewing });
  for (const [who, x] of Object.entries(p)) {
    for (const [other, y] of Object.entries(p).filter(([other, y]) => other !== who && y.id)) {
      const places = [`t/${y.id}`, `p/satest001/${y.id}`, `on/${y.id}`, `s/${y.id}`, `c/${y.id}`, `here/${y.id}`];
      for (const place of places) assert.equal(await x.write(at(place), place.startsWith("on") || place.startsWith("here") ? { at: NOW } : ink()), false, `${who} wrote ${place}, as ${other}`);
      assert.equal(await x.write(at("eyes/test-look-0009"), { by: y.id, at: NOW }), false, `${who} looked as ${other}`);
    }
  }
  // a piece on the end of somebody else's
  const theirs = [`t/${p.teacher.id}`, `p/satest001/${p.teacher.id}`, "s/satest001", "s/satest002"];
  for (const [who, x] of Object.entries(p)) for (const [i, place] of theirs.entries()) if (![["teacher"], ["teacher"], ["ada"], ["bram"]][i].includes(who)) assert.equal(await x.write(at(`${place}/more/aaaa11/1`), piece()), false, `${who} added to ${place}`);
  for (const who of Object.keys(p).filter((x) => !run.includes(x))) for (const place of ["", "about", "about/mode", "who", "who/satest001", "who/satest001/up", "cls", "t", "p", "s", "c", ...theirs.filter((x) => !["ada", "bram"].includes(who) || !x.startsWith("s/"))]) assert.equal(await p[who].write(at(place), null), false, `${who} cleared ${place || "the board"}`);
});

test("only the teacher starts, changes and ends a board. Not a student, a leader, or anybody else", async () => {
  const run = [...STAFF, "head"], viewing = ["leader", "head"], me = (x) => x.id ?? "nobody";
  const start = (x, b = "board002", more = {}) => ({ [at("cls/a", b)]: c8, [at("about", b)]: { by: me(x), at: NOW, mode: "copy", ...more }, [at("who/satest001", b)]: { cls: c8, at: NOW }, [lesson(`boards/${b}`)]: { by: me(x), at: NOW }, [lesson("to/satest001/board")]: { id: b, at: NOW } });
  const cases = {
    "start a board for one student": (x) => start(x), "start one for the class": (x) => ({ ...start(x, "board002", { all: true, bg: "wedo", title: "Shares" }), [lesson("class/board")]: { id: "board002", at: NOW } }),
    "say that it's only for one student": (x) => ({ ...start(x, "board002", { one: true }), [lesson("boards/board002")]: { by: me(x), at: NOW, one: true } }), "and that it isn't any more": () => ({ [at("about/one")]: null, [lesson(`boards/${B}/one`)]: null }),
    "add Cy": () => ({ [at("who/satest003")]: { cls: c8, at: NOW }, [lesson("to/satest003/board")]: { id: B, at: NOW } }), "take Ada off": () => ({ [at("who/satest001/off")]: true, [at("who/satest001/up")]: false, [lesson("to/satest001/board")]: { id: B, off: true, at: NOW } }),
    "call Ada up": () => ({ [at("who/satest001/up")]: NOW }), "send Ada back": () => ({ [at("who/satest001/up")]: false }), "change how it works": () => ({ [at("about/mode")]: "collab" }),
    "clear Ada's writing": () => ({ [at("who/satest001/wiped")]: NOW, [at("s/satest001")]: null }), "end it": () => ({ [at("about/ended")]: NOW, [lesson("boards/board001/ended")]: NOW, [lesson("to/satest001/board")]: null }),
  };
  const ready = async () => { await fill({}, { viewing }); await liveDb.ref(lesson(`boards/${B}`)).set({ by: p.teacher.id, at: 1 }); };
  for (const [what, how] of Object.entries(cases)) {
    await only(run, what, async (x) => { await ready(); return send(x, how(x)); });
    // and a control that arrives late is refused, whoever sends it. Clearing a student's writing goes with a note of when, which is too
    await ready();
    await liveDb.ref(lesson(`pressed/${p.teacher.id}`)).set(Date.now() - 7000);
    assert.equal(await send(p.teacher, how(p.teacher)), false, `${what}: pressed 7 seconds ago`);
  }
  await ready();
  assert.equal(await send(p.teacher, { ...start(p.teacher), [at("about", "board002")]: { by: p.admin.id, at: NOW, mode: "copy" } }), false, "in someone else's name");
  assert.equal(await send(p.teacher, start(p.teacher, "board002", { by: p.admin.id })), false, "nor there");
  assert.equal(await send(p.admin, { [at("about/by")]: p.admin.id }), false, "nor is a board taken over");
  assert.equal(await send(p.teacher, { [at("who/satest007")]: { cls: c7, at: NOW } }), false, "a student from a class that isn't on the board");
  assert.equal(await send(p.teacher, { [at("who/satest007")]: { cls: c8, at: NOW } }), false, "or who isn't in this one");
  assert.equal(await send(p.teacher, { [at("who/sbtest001")]: { cls: c8, at: NOW } }), false, "or this school");
});

test("a student is on a board until they're taken off it, it ends, or they leave the class", async () => {
  const writes = async (x) => [await x.write(at("s/satest001"), ink()), await x.write(at("here/satest001"), { at: NOW }), await x.write(at("c/satest001"), ink())], reads = async () => Promise.all(["t", "c", "s/satest001", "p/satest001", "about"].map((what) => p.ada.read(at(what))));
  await fill({ ada: { up: 5 } });
  assert.deepEqual(await writes(p.ada), [true, true, true], "at the board");
  assert.equal(await p.bram.write(at("c/satest002"), ink()), false, "Bram hasn't been called up");
  assert.equal(await p.bram.write(at("c/satest001"), ink()), false);
  await fill({ ada: { up: false } });
  assert.deepEqual(await writes(p.ada), [true, true, false], "sent back");
  await fill({ ada: { off: true, up: 5 } });
  assert.deepEqual([await writes(p.ada), await reads()], [[false, false, false], [false, false, false, false, false]], "taken off");
  assert.equal(await p.ada.read(at("who/satest001")), true, "they can see that they've been taken off");
  await fill({ about: { ended: 5 }, ada: { up: 5 } });
  assert.deepEqual([await writes(p.ada), await reads()], [[false, false, false], [false, false, false, false, true]], "it has ended, and they can see that");
  for (const x of [p.teacher, p.admin]) for (const [place, v] of [[`t/${x.id}`, ink()], ["about/mode", "copy"], ["about/ended", null], ["who/satest001/off", true], ["", null]]) assert.equal(await x.write(at(place), v), false, `${place}: nothing changes on a board that has ended`);
  assert.equal(await p.teacher.read(at()), true, "its teachers can still read it");
  // Ada has moved to 7Y1
  await fill();
  const pass = liveDb.ref(`${school}/pass/stu_satest001/in`), was = (await pass.get()).val();
  try {
    await pass.set({ [c7]: true });
    assert.deepEqual([(await writes(p.ada)), await reads()], [[false, false, false], [false, false, false, false, false]], "no longer in the class");
  } finally { await pass.set(was); }
});

test("a student who comes late joins a board that's for the whole class, and no other", async () => {
  const join = (who, id, cls = c8) => p[who].write(at(`who/${id}`), { cls, at: NOW });
  assert.equal(await join("cy", "satest003"), false, "it's for Ada and Bram");
  const all = { about: { all: true } };
  await fill(all);
  assert.equal(await join("cy", "satest003"), true);
  assert.equal(await p.cy.read(at("t")), true);
  await fill(all);
  for (const [who, id, cls] of [["bram", "satest003"], ["gia", "satest007"], ["gia", "satest007", c7], ["kai", "sbtest001"], ["cy", "satest003", c7]]) assert.equal(await join(who, id, cls), false, `${who} as ${id}`);
  for (const v of [{ cls: c8, at: NOW, up: NOW }, { cls: c8, at: NOW, off: "no" }, { cls: c8, at: 1 }, { cls: c8 }, true]) assert.equal(await p.cy.write(at("who/satest003"), v), false, JSON.stringify(v));
  await fill({ ...all, who: { satest003: { cls: c8, at: 1, off: true } } });
  assert.equal(await join("cy", "satest003"), false, "they've been taken off it");
  assert.equal(await p.cy.write(at("who/satest003"), null), false);
  await fill({ about: { all: true, ended: 5 } });
  assert.equal(await join("cy", "satest003"), false, "it has ended");
});

test("a board with two classes: only someone who has the controls for both can write on it. Either's teachers can look", async () => {
  const two = { places: { cls: { a: c8, b: c7 } }, who: { satest007: { cls: c7, at: 1 } } };
  await fill(two);
  await only(["ada", "bram", "gia", "teacher", "otherTeacher", "admin"], "read the teacher's writing", (x) => x.read(at("t")));
  await only(["admin"], "write on it", async (x) => x.write(at(`t/${x.id ?? "nobody"}`), ink()));
  assert.equal(await p.gia.write(at("s/satest007"), ink()), true);
  await only(["admin"], "change how it works", async (x) => { await fill(two); return send(x, { [at("about/mode")]: "collab" }); });
  // a class is added by someone who has it, and never swapped or taken away
  await fill();
  assert.equal(await send(p.teacher, { [at("cls/b")]: c7 }), false, "a class they don't teach");
  assert.equal(await send(p.admin, { [at("cls/a")]: c7 }), false, "in place of another");
  assert.equal(await send(p.admin, { [at("cls/b")]: c7, [at("who/satest007")]: { cls: c7, at: NOW }, [lesson("to/satest007/board", c7)]: { id: B, at: NOW }, [lesson(`boards/${B}`, c7)]: { by: p.teacher.id, at: NOW } }), true, "added, and still the board of whoever started it");
  assert.equal(await p.teacher.write(at(`t/${p.teacher.id}`), ink()), false, "and the teacher who doesn't have the other class can only look now");
  assert.equal(await send(p.admin, { [at("cls/e")]: c7 }), false, "no more than four");
  assert.equal(await p.teacherB.write(at("cls/c"), t.data.b.classes.c8.id), false, "nor another school's");
});

test("only what each place should hold, and by the database's own clock", async () => {
  const bad = {
    [`t/${p.teacher.id}`]: [ink("x".repeat(95_001)), { id: "aaaa11", at: 1, data: "A" }, { id: "aaaa11", at: NOW }, { ...ink(), more: 1 }, { ...ink(), final: true }, "A", { id: "aaaa11", at: NOW, long: true }], [`t/${p.teacher.id}/more/aaaa11/1`]: [piece("x".repeat(4001)), { at: 1, d: "A" }, "A"], [`t/${p.teacher.id}/more/bbbb22/0`]: [piece()],
    "about/mode": ["both", 1, null], "about/bg": ["x".repeat(41), 1], "about/title": ["x".repeat(61)], "about/all": [false, "yes"], "about/one": [false, "yes", 1], "about/ended": [5, true], "about/more": [1],
    "who/satest001": [true, { at: NOW }, { cls: c8 }, { cls: c8, at: NOW, name: "Ada" }], "who/satest001/up": [5, true, "now"], "who/satest001/off": ["yes"], "who/satest001/wiped": [5, true],
    [`on/${p.teacher.id}`]: [{ at: 1 }, true, { at: NOW, hidden: "yes" }, { at: NOW, name: "x" }], "eyes/test-look-0009": [{ at: NOW }, { by: p.teacher.id, at: 1 }], "eyes/x": [{ by: p.teacher.id, at: NOW }], "more": [1], "s/satest001/more": [1],
  };
  for (const [path, values] of Object.entries(bad)) for (const v of values) assert.equal(await p.teacher.write(at(path), v), false, `${path}: ${JSON.stringify(v).slice(0, 60)}`);
  for (const v of [ink("x".repeat(95_001)), { ...ink(), at: 1 }, { ...ink(), label: "Board" }, 1]) assert.equal(await p.ada.write(at("s/satest001"), v), false, JSON.stringify(v).slice(0, 60));
  for (const v of [{ at: 1 }, true, { at: NOW, shut: "yes" }, { at: NOW, more: 1 }]) assert.equal(await p.ada.write(at("here/satest001"), v), false, JSON.stringify(v));
  for (const id of ["x", "board/two", "BOARD0001", "b".repeat(25)]) assert.equal(await send(p.teacher, { [at("cls/a", id)]: c8, [at("about", id)]: { by: p.teacher.id, at: NOW, mode: "copy" } }), false, `a board called ${id}`);
  await liveDb.ref(lesson("pressed")).set(pressed());
  for (const [path, v] of [["class/board", { id: "x", at: NOW }], ["class/board", { id: B, at: 1 }], ["class/board", { id: B, at: NOW, off: true }], ["to/satest001/board", { id: B }], ["to/satest001/board", { id: B, at: NOW, off: false }], [`boards/${B}`, { by: p.admin.id, at: NOW }], [`boards/${B}`, { by: p.teacher.id }], [`boards/${B}`, { by: p.teacher.id, at: NOW, who: ["Ada"] }]]) {
    assert.equal(await p.teacher.write(lesson(path), v), false, `${path}: ${JSON.stringify(v)}`);
  }
});

test("a leader or a school admin whose name comes down can't go on reading or writing", async () => {
  await fill({}, { viewing: ["leader", "head"] });
  assert.deepEqual([await p.leader.read(at()), await p.head.read(at()), await p.head.write(at(`t/${p.head.id}`), ink())], [true, true, true]);
  await fill();
  assert.deepEqual([await p.leader.read(at()), await p.head.read(at()), await p.head.write(at(`t/${p.head.id}`), ink())], [false, false, false]);
});
