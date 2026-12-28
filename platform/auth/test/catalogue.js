// Units, lessons and levels for the tests, all made up. A unit is Year 8 maths unless the test says otherwise.

// db: an admin connection. id: "MA-Y8-U9". about: { subject, keyStage, yearGroup, place, title }. One that's there already stays as it is
export async function addUnit(db, id, about = {}) {
  const { subject = "maths", keyStage = 3, yearGroup = 8, place = Number(/\d+$/.exec(id)?.[0] || 1), title = null } = about;
  await db.query("insert into units (id, subject, key_stage, year_group, place, title) values ($1, $2, $3, $4, $5, $6) on conflict (id) do nothing", [id, subject, keyStage, yearGroup, place, title]);
}
// lesson: "MA-Y8-U9-L1". Its unit and place are what the name says, only because that's how these tests name them. about: { unit, place, ...the unit's }
export async function addLesson(db, lesson, version = "v1", { unit = lesson.replace(/-L\d+$/i, "").toUpperCase(), place = Number(/\d+$/.exec(lesson)?.[0] || 1), ...about } = {}) {
  await addUnit(db, unit, about);
  await db.query("insert into lessons (id, unit, place, title, version) values (lower($1), $2, $3, $1, $4) on conflict (id) do update set version = excluded.version", [lesson, unit, place, version]);
}
export const setLevels = (db, student, { level = null, gapLevel = 2, subject = "maths" }) => db.query(
  `insert into student_levels (school_id, student_id, subject, level, gap_level) select school_id, id, $2, $3, $4 from students where id = $1
   on conflict (student_id, subject) do update set level = excluded.level, gap_level = excluded.gap_level`, [student, subject, level, gapLevel]);
