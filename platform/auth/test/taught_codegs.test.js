// Taught, side by side with today's: src/live/Code.gs (read, never changed; run here with pretend Google services). What J
// kept is the same: school hours, and 3 or more in the lesson while a teacher has a live screen open. What he changed on
// 26 Dec 2026 is shown as it was, so that a later change to either side is noticed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { codeGs, dice } from "./today.js";
import { noticeTaught } from "../src/taught.js";
import { inSchoolHours } from "../src/london.js";
import { settingsFor } from "../src/settings.js";

// the settings chain with only this school's hours in it, over the company's default (migration 0020)
const DEFAULT = { 1: ["08:30", "15:30"], 2: ["08:30", "15:30"], 3: ["08:30", "15:30"], 4: ["08:30", "15:30"], 5: ["08:30", "15:30"] };
async function hoursOf(own) {
  const rest = { level: 2, doneGreen: 50, doneYellow: 50, doneRed: 50, doneExpectedRed: false, donePassMark: 0, doneDoNow: [1, 1, 1], gapF: 70, gapStays: false, due: "monday", dnMode: "spaced", dnThr: 30, leaderWalk: false, offtab: false };
  const db = { query: async (sql) => ({ rows: sql.includes("company_settings") ? Object.entries({ ...rest, hours: DEFAULT }).map(([key, value]) => ({ key, value, locked: false })) : own === undefined ? [] : [{ key: "hours", scope: "school", class_id: null, value: own }] }) };
  return (await settingsFor(db, []))(null).hours;
}

test("school hours: 60,000 moments over two years, with odd settings and holidays, come out the same", async () => {
  const roll = dice(7), any = (list) => list[Math.floor(roll() * list.length)], DAY = 864e5;
  const times = ["08:30", "09:05", "15:30", "12:00", "00:00", "23:59", "24:00", "8:30", "", null, 830], day = () => any([[any(times), any(times)], ["08:30", "15:30"], ["07:45", "16:10"], [], [any(times)], null, "08:30", undefined]);
  const from = Date.parse("2026-09-01T00:00:00Z"), iso = (ms) => new Date(ms).toISOString().slice(0, 10);
  let open = 0, all = 0;
  for (let school = 0; school < 200; school++) {
    const own = any([undefined, null, "all day", [], {}, 0, 1, 2].slice(0, 5).concat(Array.from({ length: 6 }, () => Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((d) => [d, day()])))));
    const holidays = Array.from({ length: Math.floor(roll() * 6) }, () => { const a = from + Math.floor(roll() * 700) * DAY; return { from: iso(a), to: iso(a + Math.floor(roll() * 15) * DAY) }; });
    const gs = codeGs({ holidays }), saved = own === undefined ? undefined : JSON.parse(JSON.stringify(own)), hours = await hoursOf(saved);
    const st = { hours: gs.schoolHours(saved) };
    gs.Session = { getScriptTimeZone: () => "Europe/London" };
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hourCycle: "h23", weekday: "short", hour: "2-digit", minute: "2-digit", year: "numeric", month: "2-digit", day: "2-digit" });
    gs.Utilities.formatDate = (d, zone, how) => {
      assert.deepEqual([zone, how], ["Europe/London", "u|HH:mm|yyyy-MM-dd"]);
      const p = Object.fromEntries(parts.formatToParts(d).map((x) => [x.type, x.value]));
      return `${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(p.weekday) + 1}|${p.hour}:${p.minute}|${p.year}-${p.month}-${p.day}`;
    };
    for (let i = 0; i < 300; i++) {
      // half of them right on a time that a setting could name
      const at = from + Math.floor(roll() * 730) * DAY + (i % 2 ? Math.floor(roll() * DAY) : any([7.75, 8.5, 9 + 5 / 60, 12, 15.5, 16 + 10 / 60, 0]) * 36e5 - any([0, 1, 36e5, 36e5 + 1]));
      const now = inSchoolHours(at, hours, holidays);
      assert.equal(now, gs.schoolAt(at, st), `${new Date(at).toISOString()} ${JSON.stringify({ own, holidays })}`);
      all++; if (now) open++;
    }
  }
  assert.ok(open > 5000 && open < all / 2, `${open} of ${all} were in school hours`);
});

// one look at a lesson, by both. students: how many of the class of 28 have it open; screen: a teacher's live screen is open
async function look({ students, screen, at = "2027-01-12T10:00:00Z", twice = false }) {
  const gs = codeGs(), rows = [], kept = new Map(), ids = Array.from({ length: 28 }, (_, i) => `s${i}`);
  gs.rowsOf = () => rows; gs.sheetOf = () => ({ appendRow: (r) => rows.push(r) });
  const today = () => { if (screen) gs.noteTaught({ get: (k) => kept.get(k) ?? null, put: (k, v) => kept.set(k, v) }, "u5-l3", Object.fromEntries(ids.slice(0, students).map((id) => [`8X2|${id}`, {}]))); };
  const here = new Set(ids.slice(0, students)), made = [];
  const q = { query: async (sql) => ({ rowCount: 1, rows:
    sql.includes("insert into taught") ? (made.push(1), []) : sql.includes("from lesson_visits") ? (made.length ? [] : [{ cls: "c", lesson: "MA-Y8-U5-L3", opened: [...here], cant: [] }])
      : sql.includes("from class_staff") ? [{ id: "mr", class_id: "c" }] : sql.includes("from students") ? ids.map((id) => ({ id, class_id: "c" }))
        : sql.includes("company_settings") ? [{ key: "hours", value: DEFAULT, locked: false }, ...Object.entries({ level: 2, doneGreen: 50, doneYellow: 50, doneRed: 50, doneExpectedRed: false, donePassMark: 0, doneDoNow: [1, 1, 1], gapF: 70, gapStays: false, due: "monday", dnMode: "spaced", dnThr: 30, leaderWalk: false, offtab: false }).map(([key, value]) => ({ key, value, locked: false }))] : [] }) };
  const run = () => noticeTaught({ now: () => Date.parse(at), db: { schoolsInLessons: async () => ["testa"], forSchool: (_, fn) => fn(q) }, live: { whosIn: async () => ({ students: here, screens: new Set(screen ? ["mr"] : []) }) } });
  for (let i = 0; i < (twice ? 2 : 1); i++) { today(); await run(); }
  return { today: rows.length, now: made.length };
}

test("with a teacher's live screen open: the same as today for any number of students, and only once", async () => {
  for (let students = 0; students <= 28; students++) {
    const r = await look({ students, screen: true, twice: true });
    assert.deepEqual(r, { today: students >= 3 ? 1 : 0, now: students >= 3 ? 1 : 0 }, `${students} students`);
  }
});

test("what J changed: no live screen is needed once it's more than half the class, and never outside school hours", async () => {
  for (const [students, now] of [[14, 0], [15, 1], [28, 1]]) assert.deepEqual(await look({ students, screen: false }), { today: 0, now }, `${students} of 28, no live screen`);
  assert.deepEqual(await look({ students: 28, screen: true, at: "2027-01-16T10:00:00Z" }), { today: 1, now: 0 }, "a Saturday");
});
