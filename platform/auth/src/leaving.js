// Leaving the lesson (build step 5, part 3c): when a student goes to another tab, app or window, or shuts the lid, in school
// hours. As today's (Code.gs, offStore and offRows), with three agreed differences: only the school admin can turn it on, one
// trip away is recorded once, and the times are the server's, so a Chromebook with the wrong clock makes no difference
// (J, 27 Dec 2026). What counts as leaving is worked out on the page: public/leaving.js.
import { Refused } from "./requests.js";
import { classToRead } from "./access.js";
import { lessonId } from "./lessons.js";
import { settingsFor } from "./settings.js";
import { holidaysOf } from "./due.js";
import { lessonClass, theirClass } from "./classes.js";
import { schoolDay, inSchoolHours } from "./london.js";

const KINDS = { tab: "Another tab or app", lid: "Lid closed or asleep", win: "Another window (lesson on screen)" }; // today's labels
const MOST = 60; // trips away in one request, as today
const LISTED = 5000;
const clean = (s, longest) => String(s ?? "").replace(/[^\w \-'.:·()=+−/]/g, "").trim().slice(0, longest); // Code.gs: clean
const text = (s, longest) => { const v = String(s ?? "").replaceAll("\0", "").slice(0, longest); return v.toWellFormed(); };
const date = (ms) => new Date(ms);

// For a lesson that's opening or saving: today's school hours if the school records leaving, so that the page can say so and
// notice it only then: { from, to, now }. null: it doesn't, or there's no school today
export async function watching({ db, now }) {
  const at = now(), { offtab, hours } = (await settingsFor(db, []))(null), day = offtab && schoolDay(at, hours, await holidaysOf(db));
  return day ? { ...day, now: at } : null;
}

// Student: { lesson, cls (the class it's for, if the page knows), clock: this computer's time now, away: [{ id, k: "tab" | "lid" | "win",
// t0, t1: when they left and came back, by this computer's clock, sec, q, nw }] } -> { done: [ids] }: the ones the page can forget,
// recorded or not. Only trips that began in school hours while the setting is on are recorded.
export async function add(t) {
  const { ctx, db, input } = t, at = t.now(), lesson = lessonId(input.lesson);
  if (ctx.kind !== "student") throw new Refused(403, "students-only");
  if (!Array.isArray(input.away) || !Number.isSafeInteger(input.clock)) throw new Refused(400, "away");
  const all = input.away.slice(0, MOST).filter((e) => typeof e?.id === "string" && /^[A-Za-z0-9-]{8,64}$/.test(e.id)), done = all.map((e) => e.id);
  const { offtab, hours } = (await settingsFor(db, []))(null);
  if (!offtab || !all.length) return { done };
  const ahead = input.clock - at, holidays = await holidaysOf(db); // how far this computer's clock is ahead of the server's
  const rows = all.filter((e) => Object.hasOwn(KINDS, e.k) && Number.isSafeInteger(e.t0) && Number.isSafeInteger(e.t1) && e.t0 > 0 && e.t1 >= e.t0)
    .map((e) => ({ ...e, left: e.t0 - ahead, back: Math.min(e.t1 - ahead, at) })).filter((e) => e.left > 0 && e.left <= e.back && inSchoolHours(e.left, hours, holidays));
  if (!rows.length) return { done };
  const cls = (await theirClass(t, input.cls, lesson)) ?? (await lessonClass(db, ctx.personId, lesson)).class_id;
  for (const e of rows) {
    await db.query(
      `insert into leaving_lessons (school_id, student_id, class_id, lesson_id, section, kind, seconds, question, window_narrowed, left_at, back_at, event_id)
       values (app_school_id(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) on conflict (student_id, event_id) do nothing`,
      [ctx.personId, cls, lesson, clean(e.sec, 30), KINDS[e.k], Math.round((e.back - e.left) / 1000), text(e.q, 60), !!e.nw, date(e.left), date(e.back), e.id]);
  }
  return { done };
}

// Staff: { cls (or none: every class they may read), student, lesson, since (milliseconds) } ->
//   { on, rows: [{ at, back, cls: { id, name }, student, name, lesson, sec, k: "tab" | "lid" | "win", secs, q, nw }], more }, newest first
// A teacher sees their own classes' rows, the school admin and leaders every class's, as today. "lid" is shown apart and not
// counted, as today. more: there are older ones than these
export async function list(t) {
  const { ctx, db, input } = t;
  if (ctx.kind !== "staff") throw new Refused(403, "staff-only");
  const cls = input.cls === undefined || input.cls === null ? null : (await classToRead(t, input.cls)).id, lesson = input.lesson === undefined || input.lesson === null ? null : lessonId(input.lesson);
  const rows = (await db.query(
    `select l.*, c.name as class_name, st.name from leaving_lessons l join students st on st.id = l.student_id left join classes c on c.id = l.class_id
      where ($1::uuid is null or l.class_id = $1) and ($2 in ('admin', 'leader') or exists (select 1 from class_staff s where s.class_id = l.class_id and s.staff_id = $3))
        and ($4::text is null or l.student_id = $4) and ($5::text is null or upper(l.lesson_id) = $5) and l.left_at >= $6 order by l.left_at desc, l.id limit $7`,
    [cls, ctx.role, ctx.personId, typeof input.student === "string" ? input.student : null, lesson, date(Number.isSafeInteger(input.since) && input.since > 0 ? input.since : 0), LISTED + 1])).rows;
  const kind = (words) => (words.startsWith("Lid") ? "lid" : words.startsWith("Another window") ? "win" : "tab");
  return {
    on: (await settingsFor(db, []))(null).offtab, more: rows.length > LISTED,
    rows: rows.slice(0, LISTED).map((r) => ({ at: r.left_at.getTime(), back: r.back_at?.getTime() ?? null, cls: r.class_id && { id: r.class_id, name: r.class_name }, student: r.student_id, name: r.name, lesson: r.lesson_id,
      sec: r.section || "", k: kind(r.kind || ""), secs: r.seconds ?? 0, q: r.question || "", nw: !!r.window_narrowed })),
  };
}
