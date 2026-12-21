// The student's book (build step 4, part 2): every lesson they've handed in or started, by unit. Read only.
// Who may read it, as today: the student, their parent (while parent access is on), the class's teachers, leaders and
// the school admin. Class figures and the student's history are for staff only. The replies use Code.gs's own names
// (chapters, versions, cs, hist ...), so today's books page needs few changes.
//
// The book pages themselves (html) aren't in these lists: a unit's pages can come to more than one reply can carry
// (32 MB on Cloud Run). The page asks for each one it shows, with /book/page.
import { Refused } from "./requests.js";
import { studentToRead, permissionsOf, HAS_LEFT } from "./access.js";
import { resultsOf, classFigures, historyOf } from "./results.js";

const IN_PROGRESS = /^In progress( · )?/;
const summaryOf = (r) => { // in-progress copies are marked in the summary line, as today (imported ones already are)
  const s = r.summary || "";
  return r.draft ? `In progress · ${s.replace(IN_PROGRESS, "")}` : s;
};
const statsOf = (r) => (r.stats && typeof r.stats === "object" ? r.stats : null); // imported text that was cut short in the sheet: none, as today
const ms = (d) => new Date(d).getTime();
const lessonNumber = (l) => Number((/(\d+)\D*$/.exec(l) || [])[1] || 0);

const ROWS = `select h.id, h.handed_in_at, h.unit, h.unit_title, h.lesson_id, h.lesson_title, h.summary, h.draft, h.work_saved_at, s.name as by_name`;
const FROM = `from handins h left join staff s on s.school_id = h.school_id and s.id = h.by_staff_id where h.student_id = $1`;

// { student (staff only) } -> { name, cls, rows: [{ id, at, unit, unitTitle, lesson, title, summary, draft, by }] }: every hand-in and in-progress lesson
export async function lessons(t) {
  const st = await studentToRead(t, t.input.student);
  const rows = (await t.db.query(`${ROWS} ${FROM} order by h.handed_in_at, h.created_at, h.id`, [st.id])).rows;
  return {
    name: st.name, cls: st.cls?.name ?? null,
    rows: rows.map((r) => ({ id: r.id, at: ms(r.handed_in_at), unit: r.unit, unitTitle: r.unit_title || "", lesson: r.lesson_id, title: r.lesson_title || "", summary: summaryOf(r), draft: r.draft, by: r.by_name })),
  };
}

// a class's (or one student's) latest hand-in with results, for each lesson. Hand-ins from before results were kept
// have theirs worked out from the stats saved with them.
const LATEST = (where) => `select distinct on (h.student_id, h.lesson_id) h.student_id, h.lesson_id as lesson, h.results, h.stats, h.handed_in_at from handins h
  where ${where} and not h.draft and (jsonb_typeof(h.results) = 'object' or jsonb_typeof(h.stats -> 'qs') = 'array')
  order by h.student_id, h.lesson_id, h.handed_in_at desc, h.created_at desc, h.id`;
const resultOf = (r) => (r.results && typeof r.results === "object" ? { ...r.results, at: r.results.at || ms(r.handed_in_at) } : resultsOf(r.stats, ms(r.handed_in_at)));

// { unit, student (staff only) } -> that unit, in lesson order: each lesson's latest hand-in (or the in-progress copy if
// it hasn't been handed in), and every hand-in of it. by: the teacher who handed it in, or null.
export async function unit(t) {
  const { ctx, db, input } = t;
  const st = await studentToRead(t, input.student);
  const name = typeof input.unit === "string" ? input.unit : "";
  const rows = (await db.query(`${ROWS}, h.stats ${FROM} and h.unit = $2 order by h.handed_in_at, h.created_at, h.id`, [st.id, name])).rows;
  const by = new Map();
  for (const r of rows) by.set(r.lesson_id, [...(by.get(r.lesson_id) || []), r]);
  const chapters = [...by].sort(([a], [b]) => lessonNumber(a) - lessonNumber(b)).map(([lesson, all]) => {
    const handed = all.filter((r) => !r.draft);
    const show = handed.at(-1) || all.at(-1);
    const one = (r) => ({ id: r.id, at: ms(r.handed_in_at), summary: summaryOf(r), draft: r.draft, by: r.by_name, savedAt: r.by_name ? ms(r.work_saved_at) : null, stats: statsOf(r) });
    return {
      ...one(show), lesson, title: show.lesson_title || "", times: handed.map((r) => ms(r.handed_in_at)),
      versions: (handed.length ? handed : [show]).map(one), qf: [], // question feedback: step 9
    };
  });
  const out = { unit: name, unitTitle: rows[0]?.unit_title || "", cls: st.cls?.name ?? "", name: st.name, chapters, redo: [], canSet: st.teaches, hist: [] };
  if (ctx.kind !== "staff") return out;
  // the class now: each student's results come with them if they've moved from another class, and students who have left
  // are out. Only this leaves them out: their own results, history and book stay (J, 21 Dec 2026).
  const figures = !st.cls ? [] : (await db.query(
    LATEST(`h.lesson_id = any($2) and h.student_id in (select e.student_id from enrolments e join students st on st.id = e.student_id where e.class_id = $1 and e.until_at is null and not ${HAS_LEFT})`),
    [st.cls.id, chapters.map((c) => c.lesson)])).rows;
  for (const c of chapters) c.cs = classFigures(figures.filter((r) => r.lesson === c.lesson).map(resultOf));
  out.hist = historyOf((await db.query(LATEST("h.student_id = $1"), [st.id])).rows.map((r) => ({ lesson: r.lesson, d: resultOf(r) })));
  const has = await permissionsOf(t);
  out.may = { handInFor: st.teaches && has["hand-in-for"], bringBack: st.teaches && has["bring-back"] };
  return out;
}

// { id } -> { id, html }: one hand-in's (or in-progress copy's) book page. Clean it and show it in a sandboxed frame.
export async function page(t) {
  const { ctx, db, files, input } = t;
  const id = typeof input.id === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(input.id) ? input.id : null;
  const row = id && (await db.query("select student_id, book_path from handins where id = $1", [id])).rows[0];
  if (!row || (ctx.kind !== "staff" && row.student_id !== ctx.personId)) throw new Refused(404, "no-hand-in");
  if (ctx.kind === "staff") await studentToRead(t, row.student_id).catch((e) => { throw e instanceof Refused ? new Refused(404, "no-hand-in") : e; });
  const html = await files.getBook(ctx.schoolId, row.book_path);
  return html === null ? { id, html: "<p>This hand-in's file could not be opened.</p>", missing: true } : { id, html };
}
