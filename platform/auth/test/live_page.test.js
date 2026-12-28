// The pages' own live code (public/live.js) against the live database's rules: a student's page saying what they're doing, and
// the Live class seeing it, with Firebase's own library, as in a browser. Timings are shortened; nothing else is.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readInk } from "../public/ink.js";
import * as firebase from "firebase/database";
import { start, liveDb, bucket } from "./harness.js";
import { peopleOf, pagesOf, closeBrowsers, NOW, until, rest } from "./live_people.js";
import { joinLive } from "../public/live.js";
import { studentsOf, countsOf, alertsOf, viewersOf } from "../public/liveClass.js";
import { dayOf } from "../src/london.js";

let t, p, c8, c7, school, pages;
before(async () => {
  t = await start();
  const { a, b } = t.data, is = peopleOf(t);
  c8 = a.classes.c8.id; c7 = a.classes.c7.id; school = `schools/testa/${dayOf(Date.now())}`;
  p = { ada: await is.student("acode001xx"), bram: await is.student("acode002xx"), gia: await is.student("acode007xx"), kai: await is.student("bcode001xx"),
    teacher: await is.staff(a.teacher), head: await is.staff(a.admin), leader: await is.staff(a.leader), teacherB: await is.staff(b.teacher, "testb") };
  pages = pagesOf({ p, open, joinLive, firebase });
  await t.admin.query("delete from class_staff where school_id = 'testa' and staff_id = $1", [a.admin.id]); // the admin teaches nobody
  await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2) on conflict do nothing", [c7, a.teacher.id]); // two classes
  await p.head.api("/live/settings/change", { values: { leaderWalk: true } });
  for (const table of ["lesson_save_backups", "lesson_progress"]) await t.admin.query(`delete from ${table} where school_id = 'testa'`); // nothing saved yet
});
const open = [];
afterEach(async () => { for (const l of open.splice(0)) await l.leave(); await liveDb.ref("schools").set(null); await t.admin.query("delete from live_passes"); });
after(async () => { await closeBrowsers(); if (t) await t.stop(); });

const value = async (path) => (await liveDb.ref(path).get()).val();
const at = (cls, what = "") => `${school}/live/${cls}/MA-Y8-U1-L1${what && `/${what}`}`;

// a page of theirs in the lesson
async function join(who, more) {
  const l = await pages(who, more);
  return { ...l, list: (cls = c8) => { const c = l.opened()?.classes.find((x) => x.id === cls); return c && l.last("class", cls) ? studentsOf(c, l.last("class", cls).value, l.now()) : []; } };
}
const doing = (more) => ({ vis: "visible", focus: true, idle: 0, sec: "Practice", r: "012", w: "003", np: {}, help: null, ...more });

test("a check-in reaches the teacher as the student sent it: where they are, right and wrong, what they're typing, a request for help", async () => {
  const d = doing({ vq: "tp-gold-1", ty: "12", np: { exA0: 3 }, name: "Ada Quillby", cls: "8X2" }), ada = await join("ada", { doing: d }), teacher = await join("teacher", { classes: [c8] });
  const card = await until(() => teacher.list()[0], "a card");
  assert.deepEqual([teacher.list().length, card.id, card.name, card.label, card.sec, card.ty, card.right, card.wrong, card.untried, card.stuck, card.np], [1, "satest001", teacher.opened().classes[0].students.find((s) => s.id === "satest001").name, "Working", "Practice", "12", 1, 1, 1, [2], { exA0: 3 }]);
  assert.doesNotMatch(JSON.stringify(await value(at(c8))), /Quillby|8X2/, "no name goes with it");
  d.help = { q: "Practice · Q2", at: Date.now(), k: "tp-gold-1" };
  ada.changed();
  const [alert] = await until(() => { const x = alertsOf(teacher.list(), teacher.opened().classes).filter((a) => a.kind === "help"); return x.length && x; }, "the request for help");
  assert.deepEqual([alert.q, alert.k, alert.student.id, alert.sound, alert.reply], ["Practice · Q2", "tp-gold-1", "satest001", true, true]);
  d.help = null; d.vis = "hidden";
  ada.changed();
  await until(() => teacher.list()[0]?.label === "On another tab" && !teacher.list()[0].help, "the request taken back, and another tab");
});

test("a page that has nothing new to say only says it's still there; how long it has been idle isn't sent each time", async () => {
  const d = doing(), t0 = Date.now(), ada = await join("ada", { doing: d }), here = at(c8, `here/satest001/${ada.page}/at`), check = at(c8, `doing/satest001/${ada.page}`);
  await until(() => value(check), "the first check-in");
  const first = [await value(here), await value(`${check}/at`)];
  for (let i = 0; i < 5; i++) { d.idle = (Date.now() - t0) / 1000; await rest(250); }
  assert.ok(await value(here) > first[0], "still there");
  assert.equal(await value(`${check}/at`), first[1], "nothing else sent");
  d.idle = 60; // it has been longer than the live database would think
  await until(async () => (await value(check)).idle === 60, "sent when it's wrong");
});

test("answers and notepads: only for the student who's opened, live as they write; a class's are never downloaded together", async () => {
  const ada = await join("ada", { doing: doing() }), bram = await join("bram", { doing: doing() }), teacher = await join("teacher", { classes: [c8] });
  ada.answers({ q1: "12" }); bram.answers({ q1: "13" });
  let text = "first line";
  ada.notepad("tp-gold-1~2.x/#$", () => ({ t: text, s: [] }), "Practice · Q1");
  bram.notepad("exA0", () => ({ t: "Bram's", s: [] }));
  await until(() => teacher.list().length === 2, "both there");
  const seen = [], { close } = teacher.look({ cls: c8, student: "satest001", notepad: "tp-gold-1~2.x/#$" }, (x) => seen.push(x));
  await until(() => seen.at(-1)?.data?.t === "first line", "the notepad");
  assert.deepEqual([seen.at(-1).label, seen.at(-1).saved], ["Practice · Q1", undefined]);
  text = "second line";
  for (let i = 0; i < 5; i++) ada.notepad("tp-gold-1~2.x/#$", () => ({ t: text, s: [] }), "Practice · Q1"); // five strokes, one sending
  await until(() => seen.at(-1).data.t === "second line", "as they write");
  assert.equal(seen.filter((x) => x).length, 2);
  close();
  const answers = [];
  teacher.look({ cls: c8, student: "satest001" }, (x) => answers.push(x));
  await until(() => answers.at(-1)?.data.q1 === "12", "the answers");
  ada.answers({ q1: "14" });
  await until(() => answers.at(-1).data.q1 === "14", "the new answer");
  assert.equal(seen.length, 2 + seen.filter((x) => !x).length, "a notepad that's closed isn't followed any more");
  assert.deepEqual(Object.entries(await teacher.notepads({ cls: c8, student: "satest002" })).map(([k, v]) => [k, v.data.t]), [["exA0", "Bram's"]]);
  assert.doesNotMatch(JSON.stringify(teacher.said), /second line|Bram's/, "nothing but check-ins comes with the class");
  assert.throws(() => teacher.look({ cls: c7, student: "satest007" }, () => {}), /isn't picked/);
});

const LONG = "x".repeat(95_001);
const save = (who, work, no) => p[who].api("/lesson/save", { lesson: "MA-Y8-U1-L1", state: JSON.stringify(work), whiteboard: "", version: "v1", base: no - 1, page: `save-page-${who}`, seq: no });

test("a notepad or answers too long to send live: the teacher gets the last saved copy, marked as saved, then the live one once it fits", async () => {
  const one = await save("ada", { code: "acode001xx", ans: { q1: "12" }, np: { exA0: { t: "saved " + LONG, s: [] }, exA1: { t: "short", s: [] } }, npSet: { pen: "#123" } }, 1);
  assert.equal(one.json.saved, true, JSON.stringify(one.json));
  const ada = await join("ada", { doing: doing() }), teacher = await join("teacher", { classes: [c8] });
  let pad = { t: LONG, s: [] };
  ada.notepad("exA0", () => pad); ada.notepad("exA1", () => ({ t: "live and short", s: [] })); ada.answers({ q1: LONG });
  await until(() => value(at(c8, "students/satest001/notepad/exA0")), "sent");
  assert.deepEqual(Object.keys(await value(at(c8, "students/satest001/notepad/exA0"))).sort(), ["at", "id", "long"]);
  await until(() => teacher.list().length, "there");
  const seen = [], answers = [];
  teacher.look({ cls: c8, student: "satest001", notepad: "exA0" }, (x) => seen.push(x));
  teacher.look({ cls: c8, student: "satest001" }, (x) => answers.push(x));
  await until(() => seen.length && answers.at(-1)?.saved, "the saved copies");
  assert.deepEqual([seen[0].saved, seen[0].data.t.slice(0, 6), seen[0].data.set, typeof seen[0].savedAt], [true, "saved ", { pen: "#123" }, "string"]);
  assert.equal(answers.at(-1).work.ans.q1, "12");
  assert.doesNotMatch(JSON.stringify([teacher.asked, seen, answers, (await p.teacher.api("/live/saved", { cls: c8, lesson: "MA-Y8-U1-L1", student: "satest001" })).json]), /acode001/, "never their sign-in code");
  // it goes on asking while it's open, and shows the next save. Nothing is said again when nothing has changed
  await save("ada", { np: { exA0: { t: "saved again " + LONG, s: [] } } }, 2);
  await until(() => seen.at(-1).data.t.startsWith("saved again"), "the next save");
  await rest(700);
  assert.equal(seen.length, 2);
  const all = await teacher.notepads({ cls: c8, student: "satest001" });
  assert.deepEqual(Object.entries(all).sort().map(([k, v]) => [k, !!v.saved, v.data.t.slice(0, 8)]), [["exA0", true, "saved ag"], ["exA1", false, "live and"]]);
  pad = { t: "short now", s: [] };
  ada.notepad("exA0", () => pad);
  await until(() => seen.at(-1).data.t === "short now", "live again");
  const n = teacher.asked.length;
  await rest(600);
  assert.ok(teacher.asked.slice(n).every(([, b]) => b.notepad !== "exA0"), "and the saved copy isn't asked for any more");
});

test("a student whose page can't connect: Live blocked, their last saved work opens, and the card changes when they leave or get in", async () => {
  await save("bram", { np: { exA0: { t: "Bram saved", s: [] } } }, 1);
  const teacher = await join("teacher", { classes: [c8] }), bram = await join("bram", { doing: doing(), broken: true });
  await until(() => teacher.list()[0]?.label === "Live blocked", "the card");
  assert.deepEqual([countsOf(teacher.list()).blocked, bram.asked.map(([x]) => x)], [1, ["/api/live/open", "/api/live/cant-connect"]]);
  assert.equal(bram.last("cant-connect").noted, true);
  const seen = [];
  teacher.look({ cls: c8, student: "satest002", notepad: "exA0" }, (x) => seen.push(x));
  await until(() => seen.at(-1)?.saved && seen.at(-1).data.t === "Bram saved", "their saved notepad");
  assert.deepEqual(Object.keys(await teacher.notepads({ cls: c8, student: "satest002" })), ["exA0"]);
  const again = await join("bram", { doing: doing() }); // the wifi is fixed and they refresh
  await until(() => teacher.list()[0]?.label === "Working", "in after all");
  again.notepad("exA0", () => ({ t: "Bram live", s: [] }));
  await until(() => seen.at(-1)?.data?.t === "Bram live", "live from then on");
  await again.leave();
  // blocked, then closed: the live database can't notice that for itself, so the server says so
  await p.bram.open();
  await p.bram.api("/live/cant-connect", { lesson: "MA-Y8-U1-L1" });
  await until(() => teacher.list()[0]?.label === "Live blocked", "blocked again");
  assert.equal((await p.bram.api("/live/close", { lesson: "MA-Y8-U1-L1", page: "test-page-0001" })).json.closed, true);
  await until(() => teacher.list()[0]?.label === "Left the lesson", "gone");
});

test("the connection drops: the student's page is shown as gone, and when it's back everything said meanwhile arrives", async () => {
  const d = doing(), ada = await join("ada", { doing: d }), teacher = await join("teacher", { classes: [c8] });
  await until(() => teacher.list()[0]?.label === "Working", "there");
  firebase.goOffline(ada.b.db);
  await until(() => ada.last("connected") === false && teacher.list()[0]?.label === "Left the lesson", "gone");
  d.sec = "Exit ticket"; ada.changed(); ada.answers({ q1: "typed while away" }); ada.notepad("exA0", () => ({ t: "drawn while away", s: [] }));
  await rest(400);
  firebase.goOnline(ada.b.db);
  await until(() => teacher.list()[0]?.label === "Working" && teacher.list()[0].sec === "Exit ticket", "back");
  await until(async () => readInk(await value(at(c8, "students/satest001/notepad/exA0")))?.page.t === "drawn while away" && /while away/.test(JSON.stringify(await value(at(c8, "students/satest001/answers")))), "their work too");
});

test("refreshing leaves one check-in behind each time: the next page clears them, and never one that's still open", async () => {
  const one = await join("ada", { doing: doing() }), two = await join("ada", { doing: doing() });
  await until(async () => Object.keys(await value(at(c8, "doing/satest001")) || {}).length === 2, "two pages");
  await two.leave();
  const three = await join("ada", { doing: doing({ sec: "Exit ticket" }) });
  await until(async () => { const x = Object.keys(await value(at(c8, "doing/satest001"))); return x.length === 2 && x.includes(one.page) && x.includes(three.page); }, "the closed one's has gone");
});

test("a student moved to another class while the lesson is open: their page goes to the new class with everything, by itself", async () => {
  const ada = await join("ada", { doing: doing() }), teacher = await join("teacher", { classes: [c8, c7] });
  ada.answers({ q1: "12" });
  await until(() => teacher.list(c8).length === 1, "in 8X2");
  await t.admin.query("update enrolments set until_at = now() where student_id = 'satest001' and until_at is null");
  await t.admin.query("insert into enrolments (school_id, student_id, class_id, from_at) values ('testa', 'satest001', $1, now())", [c7]);
  await t.live.removePasses([{ school_id: "testa", day: dayOf(Date.now()), person: "satest001", uid: "stu_satest001" }]);
  await until(async () => (await value(at(c7, "students/satest001/answers")))?.data === '{"q1":"12"}' && await value(at(c7, `doing/satest001/${ada.page}`)), "in 7Y1, with their answers");
  assert.equal(await value(at(c8, "doing/satest001")), null);
  await until(() => teacher.list(c8).length === 0, "off 8X2's list");
  // on 7Y1's, by name, though they weren't in it when the teacher opened it
  await until(() => teacher.list(c7)[0]?.label === "Working", "on 7Y1's list");
  assert.deepEqual([teacher.list(c7)[0].id, !!teacher.list(c7)[0].name], ["satest001", true]);
  const n = teacher.asked.length;
  await rest(400);
  assert.equal(teacher.asked.length, n, "asked once, not each time");
  await t.admin.query("update enrolments set until_at = now() where student_id = 'satest001' and until_at is null");
  await t.admin.query("insert into enrolments (school_id, student_id, class_id, from_at) values ('testa', 'satest001', $1, now())", [c8]);
  await t.live.removePasses([{ school_id: "testa", day: dayOf(Date.now()), person: "satest001", uid: "stu_satest001" }]);
});

test("a student in 8X2 and a maths group: the page is told to ask which, and then it's in that class only", async () => {
  const group = (await t.admin.query("insert into classes (school_id, name, subject, year_group, academic_year) values ('testa', 'Maths group', 'maths', 8, 2026) returning id")).rows[0].id;
  await t.admin.query("insert into enrolments (school_id, student_id, class_id, from_at) values ('testa', 'satest001', $1, now())", [group]);
  await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [group, t.data.a.teacher.id]);
  try {
    const teacher = await join("teacher", { classes: [c8, group] }), ada = await join("ada", { doing: doing() });
    const which = ada.last("which-class");
    assert.deepEqual(which.map((c) => [c.id, c.name]).sort((a, b) => (a[1] < b[1] ? -1 : 1)), [[c8, "8X2"], [group, "Maths group"]]);
    assert.deepEqual([ada.count("connected"), ada.count("closed"), ada.count("cant-connect")], [0, 0, 0], "not live yet, and nothing's wrong");
    ada.changed(); ada.answers(["7"]); // she's working meanwhile
    await ada.inClass(group);
    await until(() => teacher.list(group).find((s) => s.id === "satest001")?.label === "Working", "her card in the group");
    assert.equal(teacher.list(c8).find((s) => s.id === "satest001"), undefined, "8X2's teacher doesn't see her as in their lesson");
    assert.deepEqual([JSON.parse((await until(() => value(at(group, "students/satest001/answers")), "her answers")).data), await value(at(c8, "students/satest001"))], [["7"], null], "her work goes to the group's lesson only");
    // an answer shown to one class, and a lock, never reach a student who's there with the other
    await teacher.show("Q3", true, c8); await teacher.lock(true, { cls: c8 });
    await rest(200);
    assert.deepEqual([ada.last("shown"), ada.count("lock")], [{}, 0]);
    await teacher.show("Q3", true, group);
    await until(() => ada.last("shown").Q3, "the group's answer");
    // she changes to 8X2 on the same page: its lock and its answers now, and none of the group's
    await ada.inClass(c8);
    await until(() => ada.last("lock") === true, "8X2's lock");
    await until(() => teacher.list(group).find((s) => s.id === "satest001").label === "Left the lesson", "and she's left the group's");
    assert.deepEqual((await t.admin.query("select c.name, s.what from sign_ins s join classes c on c.id = s.class_id where s.student_id = 'satest001' and s.what like '%lesson' and s.at > now() - interval '1 minute' order by s.at, s.what desc")).rows.filter((r) => r.name === "Maths group").map((r) => r.what), ["Opened lesson", "Closed lesson"]);
    assert.deepEqual(ada.asked.filter(([path]) => path === "/api/live/open").map(([, b]) => b.cls), [undefined, group, c8]);
    await teacher.lock(false, { cls: c8 });
    // a page that knows says so, and isn't asked
    const second = await join("ada", { cls: group });
    assert.deepEqual([second.count("which-class"), second.opened().live.path], [0, at(group)]);
  } finally {
    await t.admin.query("delete from class_staff where class_id = $1", [group]);
    await t.admin.query("delete from enrolments where class_id = $1", [group]);
  }
});

test("picking classes: the ones left are dropped at once, and no longer say anyone is there", async () => {
  const ada = await join("ada", { doing: doing() }), gia = await join("gia", { doing: doing() }), teacher = await join("teacher"), me = p.teacher.id;
  assert.deepEqual(teacher.opened().classes.map((c) => c.id).sort(), [c7, c8].sort(), "their own, to begin with");
  await until(() => teacher.list(c8).length === 1 && teacher.list(c7).length === 1, "both classes");
  await teacher.pick([c7]);
  await until(async () => !(await value(at(c8, `screen/${me}`))) && await value(at(c7, `screen/${me}`)), "only 7Y1 now");
  const n = teacher.said.filter(([w, d]) => w === "class" && d.cls === c8).length;
  ada.answers({ q1: "1" }); await rest(400);
  assert.equal(teacher.said.filter(([w, d]) => w === "class" && d.cls === c8).length, n);
  assert.throws(() => teacher.look({ cls: c8, student: "satest001" }, () => {}));
  assert.equal(gia.last("closed"), undefined);
  // a class they don't teach: refused, and told so
  await t.admin.query("delete from class_staff where class_id = $1 and staff_id = $2", [c7, me]);
  await teacher.pick([c7]);
  assert.equal(teacher.last("closed").error, "not-your-class");
  await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c7, me]);
});

test("a leader and the school admin: shown as viewing, they see what the teacher sees; the leader gets no sounds and can't answer", async () => {
  const ada = await join("ada", { doing: doing({ help: { q: "Practice · Q1", at: Date.now() } }) }), teacher = await join("teacher", { classes: [c8] });
  ada.answers({ q1: "12" });
  for (const [who, may] of [["leader", "view"], ["head", "run"]]) {
    const v = await join(who, { classes: [c8] });
    const [card] = await until(() => v.list().length && v.list(), "the class");
    assert.deepEqual([card.label, card.stuck], ["Working", [2]]);
    const seen = [];
    v.look({ cls: c8, student: "satest001" }, (x) => seen.push(x));
    await until(() => seen.at(-1)?.data.q1 === "12", "the answers");
    assert.equal(v.opened().classes[0].may, may);
    assert.deepEqual(alertsOf(v.list(), v.opened().classes).map((a) => [a.kind, a.sound, a.reply]), [["help", may === "run", may === "run"], ["stuck", may === "run", undefined]]);
    await until(() => viewersOf(teacher.last("class")?.value, teacher.opened().viewers).some((x) => x.id === p[who].id), "the teacher sees who it is");
    // offline: their name goes, so nothing is shown until it's up again
    firebase.goOffline(v.b.db);
    await until(() => !viewersOf(teacher.last("class")?.value, teacher.opened().viewers).length, "gone");
    firebase.goOnline(v.b.db);
    await until(() => viewersOf(teacher.last("class")?.value, teacher.opened().viewers).length, "back");
    ada.answers({ q1: `for ${who}` });
    await until(() => seen.at(-1)?.data.q1 === `for ${who}`, "and seeing again");
    assert.equal(v.last("closed"), undefined);
    await v.leave();
    await until(() => !viewersOf(teacher.last("class")?.value, teacher.opened().viewers).length, "left");
    ada.answers({ q1: "12" });
  }
});

test("the walk is turned off while a leader is looking: closed at once, and told once", async () => {
  const leader = await join("leader", { classes: [c8] });
  await until(() => leader.last("class"), "in");
  await p.head.api("/live/settings/change", { values: { leaderWalk: false } });
  await until(() => leader.last("closed"), "closed");
  await rest(300);
  assert.equal(leader.said.filter(([w]) => w === "closed").length, 1);
  assert.equal((await p.leader.api("/live/saved", { cls: c8, lesson: "MA-Y8-U1-L1", student: "satest001" })).json.error, "not-your-class");
  await p.head.api("/live/settings/change", { values: { leaderWalk: true } });
});

// ---------- /live/saved: who may ask for a student's last saved work ----------

test("a student's last saved work: only for staff who may see that class's Live class, and only for a student in it", async () => {
  await save("ada", { ans: { q1: "saved" }, np: { exA0: { t: "ink", s: [] } } }, 3);
  const ask = (who, more = {}) => p[who].api("/live/saved", { cls: c8, lesson: "MA-Y8-U1-L1", student: "satest001", ...more });
  const no = async (r, error, status = 403) => { const x = await r; assert.deepEqual([x.status, x.json.error, x.json.work], [status, error, undefined]); };
  assert.equal((await ask("teacher")).json.work.ans.q1, "saved");
  for (const who of ["ada", "bram", "kai"]) await no(ask(who), "staff-only"); // their own included: they have /lesson/load
  await no(ask("teacherB"), "not-your-class");
  // not their class, or not a student in it, whichever way it's asked
  await no(ask("teacher", { student: "satest007" }), "not-your-student");
  await no(ask("teacher", { cls: c7 }), "not-your-student");
  await no(ask("teacher", { student: "sbtest001" }), "not-your-student");
  await no(ask("teacher", { cls: t.data.b.classes.c8.id, student: "sbtest001" }), "not-your-class");
  for (const student of [undefined, null, 5, ["satest001"], { id: "satest001" }]) await no(ask("teacher", { student }), "not-your-student");
  for (const cls of [undefined, "8X2", [c8]]) await no(ask("teacher", { cls }), "classes", 400);
  for (const notepad of ["", 5, "x".repeat(61), ["exA0"], null]) await no(ask("teacher", { notepad }), "notepad", 400);
  await t.admin.query("delete from class_staff where class_id = $1 and staff_id = $2", [c8, p.teacher.id]);
  await no(ask("teacher"), "not-your-class");
  await t.admin.query("insert into class_staff (school_id, class_id, staff_id) values ('testa', $1, $2)", [c8, p.teacher.id]);
  // a leader, and the admin in a class they don't teach: only while the teacher can see they're there, in that class and lesson
  for (const who of ["leader", "head"]) {
    await no(ask(who), "not-viewing");
    assert.equal((await p[who].open({ classes: [c8] })).json.ok, true);
    await no(ask(who), "not-viewing");
    assert.equal(await p[who].write(at(c8, `viewing/${p[who].id}/a-page-0001`), { at: NOW }), true);
    assert.equal((await ask(who)).json.work.ans.q1, "saved", who);
    await no(ask(who, { lesson: "MA-Y8-U1-L2" }), "not-viewing");
    await no(ask(who, { cls: c7, student: "satest007" }), "not-viewing");
    await p[who].write(at(c8, `viewing/${p[who].id}/a-page-0001`), null);
    await no(ask(who), "not-viewing");
  }
  // a student who has left the school, or the class
  await t.admin.query("update students set left_at = now() - interval '1 day' where id = 'satest001'");
  await no(ask("teacher"), "not-your-student");
  await t.admin.query("update students set left_at = null where id = 'satest001'");
});

test("what /live/saved gives: one notepad or everything, from the database or from a file, and nothing when there's nothing", async () => {
  const ask = async (more = {}) => (await p.teacher.api("/live/saved", { cls: c8, lesson: "MA-Y8-U1-L1", student: "satest001", ...more })).json;
  assert.deepEqual(Object.keys((await ask({ notepad: "exA0" })).notepad), ["t", "s", "set"]);
  for (const notepad of ["never", "constructor", "__proto__"]) assert.equal((await ask({ notepad })).notepad, null);
  assert.deepEqual(await ask({ lesson: "MA-Y8-U1-L3" }), { ok: true, savedAt: null });
  const big = "y".repeat(1_100_000); // kept as a file
  assert.equal((await save("ada", { code: "acode001xx", np: { exA0: { t: big, s: [] } } }, 4)).json.saved, true);
  assert.ok((await bucket.getFiles({ prefix: "testa/saves/satest001/" }))[0].length);
  assert.equal((await ask({ notepad: "exA0" })).notepad.t.length, big.length);
  assert.equal((await ask()).work.code, undefined);
  for (const state of ["not json", "[]", "null", '"text"']) {
    await t.admin.query("update lesson_progress set state = $1, storage_path = null where student_id = 'satest001' and lesson_id = 'MA-Y8-U1-L1'", [state]);
    assert.deepEqual((await ask()).work, {}, state);
    assert.equal((await ask({ notepad: "exA0" })).notepad, null);
  }
});
