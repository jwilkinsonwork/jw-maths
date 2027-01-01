// Each class's Do Now, side by side with today's Code.gs: the same made-up class, lesson by lesson and term by term, in both.
// Every Do Now, every question's place in the cycle and every misconception tag has to come out the same. The first difference
// J agreed (25 Dec 2026: only answers to the exact question count) has its own test here. In the histories, today's code is
// handed each answer in the place its question has now, as if it knew which question was answered.
// J agreed two more on 1 Jan 2027, about a lesson marked "Don't count it". Today's Do Now takes no notice of that. Here, it's left
// out while it's dismissed, and dated from "Mark as taught" if that's pressed later. Each has its own test at the end: our class
// beside today's, and beside what today's would do if the mistake had never happened. So the made-up classes have none in them.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setupDb, inSchool, A } from "../../db/test/helpers.js";
import { readBank, saveBank } from "../../db/scripts/do_now_bank.js";
import { addLesson } from "./catalogue.js";
import { doNowToday, dice } from "./today.js";
import * as doNow from "../src/doNow.js";

let db;
before(async () => { db = await setupDb(); });
after(async () => db && db.teardown());

const DAY = 864e5, COURSE = [1, 2, 3].flatMap((u) => [1, 2, 3, 4].map((l) => `MA-Y8-U${u}-L${l}`)), ABSENT = "MA-Y8-U9-L9"; // published, with nothing in the bank
const KEYS = ["a0-green-0", "a0-yellow-1", "a1-red-0", "tp-bronze-0", "exA0"];
// each question has 1 to 3 versions
const BANK = Object.fromEntries(COURSE.map((l, i) => [l, { t: `Lesson ${i} $x^2$`, u: "Unit", i: Object.fromEntries(KEYS.map((k, j) => [k, {
  l: `Question ${j}`, v: Array.from({ length: 1 + ((i + j) % 3) }, (_, v) => ({ q: `${l} ${k} v${v}`, a: `${v}`, p: [{ t: "num", v, label: "" }], ...(v === 1 && { g: { r: 1 } }), ...(v === 2 && { line: { from: 0 } }) })),
}])) }]));

// one made-up class, in today's code and in the new server
let taps = 0;
async function bothClasses(rnd) {
  const pick = (list) => list[Math.floor(rnd() * list.length)], c = db.app;
  const { c8 } = db.data.a.classes, teacher = db.data.a.teacher;
  for (const t of ["do_now_sets", "do_now_cycle", "tags", "taught", "not_counted", "lesson_checks"]) await c.query(`delete from ${t}`);
  await c.query("delete from settings where scope = 'class' and key in ('dnMode', 'dnThr')");
  const names = (await c.query("select st.id from students st join enrolments e on e.student_id = st.id and e.until_at is null where e.class_id = $1 order by st.id", [c8.id])).rows.map((r) => r.id);
  const old = doNowToday(BANK, [...names]), clock = { now: Date.parse("2026-09-07T09:00:00Z") };
  const as = { ctx: { kind: "staff", role: "teacher", personId: teacher.id, schoolId: A }, db: c, now: () => clock.now };
  const did = new Map(), shown = new Map(); // what each student's latest record says; and the Do Nows made so far
  const w = {
    old, clock, pick, rnd, names, did, shown,
    on: (days) => { clock.now += Math.round(days * DAY); old.now = clock.now; },
    ask: (fn, input) => doNow[fn]({ ...as, after() {}, input: { cls: c8.id, ...input } }),
    // a student's latest results for a lesson. server: read from their saved work by the server, or else (imported) the hand-in's own
    async work(name, lesson, qs, dn, server) {
      old.rec(name, lesson, { qs, dn });
      await c.query("insert into handins (school_id, student_id, class_id, lesson_id, stats, handed_in_at) values ('testa', $1, $2, $3, $4, $5)",
        [name, c8.id, lesson, JSON.stringify({ qs, dn: server ? [] : dn }), new Date(clock.now)]);
      if (server) await c.query("insert into lesson_checks (school_id, student_id, lesson_id, do_now, opened_at) values ('testa', $1, $2, $3, $4) on conflict (student_id, lesson_id) do update set do_now = excluded.do_now",
        [name, lesson, JSON.stringify(Object.fromEntries(dn.filter((d) => d?.src && d.res).map((d) => [d.src, d.res]))), new Date(clock.now)]);
    },
    // noticed in the lesson, or a teacher's tap (step 5, part 2): the same to the Do Now
    async taught(lesson) { old.taught(lesson); await c.query("insert into taught (school_id, class_id, lesson_id, at, how) values ('testa', $1, $2, $3, $4)", [c8.id, lesson, new Date(clock.now), ["live", "button"][taps++ % 2]]); },
    async tag(name, lesson, question) { old.tag(name, lesson, question); await c.query("insert into tags (school_id, student_id, lesson_id, question, misconception, status, at) values ('testa', $1, $2, $3, 'A mix-up', 'open', $4)", [name, lesson, question, new Date(clock.now)]); },
    async tick(name, src) { old.tick(name, src); await doNow.tickTags(c, name, [{ src, at: clock.now }]); },
    async rule(key, value) {
      old.rule[key] = value;
      await c.query("delete from settings where scope = 'class' and class_id = $1 and key = $2", [c8.id, key]);
      await c.query("insert into settings (school_id, scope, class_id, key, value) values ('testa', 'class', $1, $2, $3)", [c8.id, key, JSON.stringify(value)]);
    },
    async leaves(name) { old.names = old.names.filter((n) => n !== name); names.splice(names.indexOf(name), 1); await c.query("update enrolments set until_at = $2 where student_id = $1 and until_at is null", [name, new Date(clock.now)]); },
    async cycle() {
      return (await c.query("select * from do_now_cycle order by created_at, id")).rows.map((r) => ({
        question: r.question, title: r.lesson_title, label: r.which_question, status: r.status || "", shown: r.times_shown, last: r.last_shown?.getTime() || 0,
        pct: r.last_pct_wrong === null ? null : Number(r.last_pct_wrong), next: r.next_check?.getTime() || 0,
      }));
    },
    async sets() {
      return (await c.query("select * from do_now_sets order by created_at, id")).rows.map((r) => ({
        lesson: r.lesson_id, made: r.made_at.getTime(), mode: r.mode, checked: r.checked_at?.getTime() || 0,
        questions: r.questions.map((x) => { if (!x) return null; const { q, a, parts, graph, line, ...rest } = x; return rest; }), // today's have no copy of the words
      }));
    },
    async same(note) {
      const by = (k) => (a, b) => (a[k] < b[k] ? -1 : 1);
      assert.deepEqual((await w.cycle()).sort(by("question")), old.cycle().sort(by("question")), `${note}: the cycle`);
      assert.deepEqual((await w.sets()).sort(by("lesson")), old.sets().sort(by("lesson")), `${note}: the Do Nows`);
      assert.equal(Number((await c.query("select count(*) as n from tags where status <> 'done'")).rows[0].n), old.openTags(), `${note}: open tags`);
    },
  };
  return w;
}
const reply = ({ made, mode, def, qs }) => ({ made, mode, def, qs });

test("40 made-up classes over a year or more: every Do Now and every question's place in the cycle is the same as today", async () => {
  for (const x of [...COURSE, ABSENT]) await addLesson(db.admin, x, "v");
  await db.admin.query("delete from handins where school_id = 'testa'");
  await saveBank(db.admin, readBank(BANK));
  const seen = { why: {}, status: {}, words: 0, asked: 0 };
  for (let run = 0; run < 40; run++) {
    await inSchool(db.app, A, async () => {
      const rnd = dice(run + 1), w = await bothClasses(rnd), { pick, old } = w, server = rnd() < 0.5, able = pick([0, 1, 2]); // how well they do on a question that comes back; 0: they keep getting it wrong
      await w.rule("dnMode", pick(["spaced", "mistakes", "mix"]));
      const sets = old.sets; old.place = (lesson, dn) => (sets().find((s) => s.lesson === lesson)?.questions || []).map((q) => (q && dn.find((d) => d.src === q.src)) || { res: 0 });
      await w.rule("dnThr", pick([5, 30, 30, 60]));
      const kept = async (lesson, r) => { // what each of them says about one lesson's Do Now
        const [mine, theirs] = r;
        assert.deepEqual(reply(mine), reply(theirs), `run ${run}: ${lesson}`);
        w.shown.set(lesson, theirs.qs);
        seen.asked++;
        for (const q of theirs.qs) if (q) { seen.why[q.why] = (seen.why[q.why] || 0) + 1; seen.words += q.q ? 1 : 0; }
      };
      const steps = 40;
      for (let i = 0; i < steps; i++) {
        w.on(pick([0.01, 0.5, 1, 2, 4, 7, 7, 15, i % 13 === 12 ? 250 : 3]) * (0.5 + rnd()));
        const what = rnd(), lesson = what < 0.75 ? COURSE[Math.min(COURSE.length - 1, Math.floor((i / steps) * COURSE.length + rnd() * 2))] : pick([...COURSE, ABSENT]);
        if (what < 0.6) { // a lesson: its Do Now, then the work
          await kept(lesson, [await w.ask("get", { lesson }), old.get(lesson)]);
          const hard = able ? rnd() : rnd() * 0.5, result = () => pick(rnd() < hard ? [2, 3] : [1, 1, 1, 0]);
          for (const name of w.names.filter(() => rnd() < 0.85)) {
            w.on(0.00001);
            const qs = [...KEYS, "a9-green-9"].flatMap((k) => [k, ...(rnd() < 0.2 ? [`${k}~1`] : [])]).filter(() => rnd() < 0.9).map((k) => ({ k, r: result() }));
            const dn = w.shown.get(lesson).map((q) => ({ res: rnd() < able * 0.4 ? 1 : able ? result() : pick([2, 3]), ...(q && { src: q.src }) }));
            await w.work(name, lesson, qs, dn, server);
          }
        } else if (what < 0.72) {
          const mode = pick(["spaced", "mistakes", "mix", null]);
          await kept(lesson, [await w.ask("change", { lesson, mode }), old.change(lesson, mode)]);
        } else if (what < 0.8) await w.tag(pick(w.names), lesson, pick([...KEYS, "a0-green-0~2", "a9-green-9"]));
        else if (what < 0.84) await w.tick(pick(w.names), `${lesson}|${pick(KEYS)}`);
        else if (what < 0.88) await w.taught(lesson);
        else if (what < 0.91) await w.rule(...pick([["dnMode", "mix"], ["dnMode", "mistakes"], ["dnThr", 45]]));
        else if (what < 0.92 && w.names.length > 4) await w.leaves(pick(w.names));
        else for (const q of old.info().reteach) { assert.equal(old.retaught(q.src).ok, true); await w.ask("retaught", { question: q.src }); }
        await w.same(`run ${run}, step ${i}`);
        const mine = await w.ask("classView", {}), theirs = old.info();
        assert.deepEqual([mine.active, mine.secured, mine.done, mine.mode, mine.threshold], [theirs.active, theirs.secured, theirs.done, old.rule.dnMode, old.rule.dnThr]);
        assert.deepEqual(mine.reteach.map((q) => ({ src: q.question, title: q.title, label: q.label, pct: q.pct, shown: q.shown, at: q.at.getTime() })), theirs.reteach);
        for (const x of old.cycle()) seen.status[x.status] = (seen.status[x.status] || 0) + 1;
      }
    });
  }
  for (const why of ["tag", "mistake", "again", "check"]) assert.ok(seen.why[why] > 20, `${why}: ${JSON.stringify(seen)}`);
  for (const st of ["Showing", "Checking", "Resting", "Secured", "Done", "Reteach", ""]) assert.ok(seen.status[st] > 20, `${st}: ${JSON.stringify(seen)}`);
  assert.ok(seen.asked > 900 && seen.words > 500, JSON.stringify(seen));
  console.log("compared:", JSON.stringify(seen));
});

test("agreed difference: only answers to that exact question count, not whatever was in its place", async () => {
  await inSchool(db.app, A, async () => {
    const w = await bothClasses(dice(5));
    await w.rule("dnMode", "mistakes");
    for (const name of w.names) { w.on(0.0001); await w.work(name, "MA-Y8-U1-L1", [{ k: "a0-green-0", r: 3 }], [], true); }
    w.on(1);
    const [given] = (await w.ask("get", { lesson: "MA-Y8-U1-L2" })).qs;
    w.old.get("MA-Y8-U1-L2");
    assert.equal(given.src, "MA-Y8-U1-L1|a0-green-0");
    // everyone had already answered the lesson's own first question (right), before the class's Do Now reached their page
    for (const name of w.names) { w.on(0.0001); await w.work(name, "MA-Y8-U1-L2", [], [{ res: 1 }], true); }
    w.on(1);
    await w.ask("get", { lesson: "MA-Y8-U1-L3" });
    w.old.get("MA-Y8-U1-L3");
    const status = async () => [(await w.cycle())[0].status, w.old.cycle()[0].status];
    assert.deepEqual(await status(), ["Showing", "Secured"], "today it's Secured, though nobody has answered it");
    w.on(8);
    await w.ask("get", { lesson: "MA-Y8-U1-L4" });
    assert.equal((await w.cycle())[0].status, "Resting", "nobody answered it in a week: it rests and comes back");
  });
});

// J's example: 8A are in Unit 1, and open Unit 3, Lesson 1 by mistake. Everybody gets its first question wrong before it's dismissed.
// -> ask(lesson, mode): [ours, today's, today's for a class that never opened it], each the questions it brings back
async function mistakeIn(seed) {
  const ONE = "MA-Y8-U3-L1", w = await bothClasses(dice(seed)), c = db.app, cls = db.data.a.classes.c8.id, never = doNowToday(BANK, [...w.names]);
  const wrong = [{ k: "a0-green-0", r: 3 }], on = (days) => { w.on(days); never.now = w.clock.now; };
  const lesson = async (id, mistake = false) => {
    await c.query("insert into taught (school_id, class_id, lesson_id, at) values ('testa', $1, $2, $3)", [cls, id, new Date(w.clock.now)]); w.old.taught(id); if (!mistake) never.taught(id);
    for (const name of w.names) { on(0.00001); await w.work(name, id, wrong, [], true); if (!mistake) never.rec(name, id, { qs: wrong, dn: [] }); }
  };
  const back = (r) => r.qs.map((q) => q && [q.src, q.tag.split(" · ")[0]]);
  return {
    ONE, on, lesson, never, w,
    dismiss: () => c.query("insert into not_counted (school_id, class_id, lesson_id, at) values ('testa', $1, $2, $3)", [cls, ONE, new Date(w.clock.now)]),
    press: () => c.query("insert into taught (school_id, class_id, lesson_id, at, how) values ('testa', $1, $2, $3, 'button')", [cls, ONE, new Date(w.clock.now)]),
    ask: async (id, mode) => [back(await w.ask("change", { lesson: id, mode })), back(w.old.change(id, mode)), back(never.change(id, mode))],
  };
}
const LAST = (lesson) => [[`${lesson}|a0-green-0`, "LAST LESSON"], null, null, null];

test("agreed difference: a lesson marked \"Don't count it\" is left out, as if the class had never opened it. Today's code recaps it", async () => {
  await inSchool(db.app, A, async () => {
    const x = await mistakeIn(6);
    await x.lesson("MA-Y8-U1-L1"); x.on(1);
    await x.lesson(x.ONE, true); await x.dismiss(); x.on(1);
    const [ours, today, never] = await x.ask("MA-Y8-U1-L2", "mix");
    assert.deepEqual([ours, today], [LAST("MA-Y8-U1-L1"), LAST(x.ONE)], "the next day: ours recaps Unit 1, today's the mistake");
    assert.deepEqual(ours, never);
    const all = await x.ask("MA-Y8-U1-L2", "mistakes"), has = (qs) => qs.some((q) => q?.[0].startsWith(`${x.ONE}|`));
    assert.deepEqual(all.map(has), [false, true, false]); assert.deepEqual(all[0], all[2]);
  });
});

test("agreed difference: marked as taught after that, it's dated from then. Today's code still dates it from the mistake", async () => {
  await inSchool(db.app, A, async () => {
    const x = await mistakeIn(7);
    await x.lesson(x.ONE, true); await x.dismiss(); x.on(28);
    await x.lesson("MA-Y8-U1-L1"); x.on(1);
    await x.press(); x.never.taught(x.ONE); for (const name of x.w.names) x.never.rec(name, x.ONE, { qs: [{ k: "a0-green-0", r: 3 }], dn: [] }); // today's, for a class that first did it now
    x.on(1);
    const [ours, today, never] = await x.ask("MA-Y8-U3-L2", "mix");
    assert.deepEqual([ours[0], today[0]], [LAST(x.ONE)[0], LAST("MA-Y8-U1-L1")[0]], "the next day: it's yesterday's lesson here, and a month old in today's");
    assert.deepEqual(ours, never);
  });
});
