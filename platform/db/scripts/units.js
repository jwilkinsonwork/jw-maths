// What each unit is for (its subject, key stage, year group, specifications and tier) and which published pages are its
// lessons, from platform/db/units.json. A page's name is never read for anything else.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "units.json");
export const PLAIN = /^[A-Z0-9][A-Z0-9-]{0,39}$/; // a lesson's or unit's id: a name, and nothing more
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// -> [{ id, subject, keyStage, yearGroup, place, specifications, tier, scienceRoute, lesson (page) -> its place or null, gap, test }], and notLessons
export function readUnits(from = JSON.parse(readFileSync(FILE, "utf8"))) {
  const units = Object.entries(from.units).map(([id, u]) => {
    const bad = (why) => { throw new Error(`units.json, ${id}: ${why}`); };
    if (!PLAIN.test(id)) bad("not a plain name");
    for (const [k, ok] of [["subject", typeof u.subject === "string"], ["keyStage", [1, 2, 3, 4, 5].includes(u.keyStage)], ["yearGroup", Number.isInteger(u.yearGroup)], ["place", Number.isInteger(u.place)]]) if (!ok) bad(`no ${k}`);
    if ((u.lessons || "").split("#").length !== 2) bad("lessons needs one # for the lesson's place");
    const [before, after] = u.lessons.split("#"), page = new RegExp(`^${escape(before)}([1-9]\\d*)${escape(after)}$`);
    return {
      id, subject: u.subject, keyStage: u.keyStage, yearGroup: u.yearGroup, place: u.place, specifications: u.specifications || [], tier: u.tier || null, scienceRoute: u.scienceRoute || null,
      lesson: (name) => { const m = page.exec(name); return m ? Number(m[1]) : null; }, gap: u.gap || null, test: u.test || null,
    };
  });
  return { units, notLessons: from.notLessons || [] };
}

// Which of these pages are lessons, which hold a unit's questions, and which are none of them.
// -> { lessons: [{ page, unit, place }], gap: [{ page, unit }], test: [{ page, unit }], unknown: [pages no unit claims] }
export function sortPages(pages, { units, notLessons } = readUnits()) {
  const out = { lessons: [], gap: [], test: [], unknown: [] };
  for (const page of pages) {
    const claims = units.map((unit) => ({ unit: unit.id, place: unit.lesson(page) })).filter((c) => c.place);
    if (claims.length > 1) throw new Error(`units.json: ${claims.map((c) => c.unit).join(" and ")} both say ${page} is theirs`);
    const of = (kind) => units.find((u) => u[kind] === page)?.id;
    if (claims.length) out.lessons.push({ page, ...claims[0] });
    else if (of("gap")) out.gap.push({ page, unit: of("gap") });
    else if (of("test")) out.test.push({ page, unit: of("test") });
    else if (!notLessons.includes(page)) out.unknown.push(page);
  }
  return out;
}

// titles: { unit: the name its lessons give it }
export async function saveUnits(client, units, titles = {}) {
  for (const u of units) {
    await client.query(
      `insert into units (id, subject, key_stage, year_group, place, tier, science_route, title) values ($1, $2, $3, $4, $5, $6, $7, $8)
       on conflict (id) do update set subject = excluded.subject, key_stage = excluded.key_stage, year_group = excluded.year_group, place = excluded.place, tier = excluded.tier,
         science_route = excluded.science_route, title = coalesce(excluded.title, units.title)`, [u.id, u.subject, u.keyStage, u.yearGroup, u.place, u.tier, u.scienceRoute, titles[u.id] || null]);
    await client.query("delete from unit_specifications where unit = $1 and not (specification = any($2))", [u.id, u.specifications]);
    await client.query("insert into unit_specifications (unit, specification) select $1, unnest($2::text[]) on conflict do nothing", [u.id, u.specifications]);
  }
}

// a unit's questions can only be about its own lessons. lessons: their ids. One that isn't published yet is let through
export async function onlyItsLessons(client, unit, lessons) {
  const other = (await client.query("select upper(id) as id, unit from lessons where id = any($1) and unit <> $2 order by 1", [lessons.map((l) => l.toLowerCase()), unit])).rows;
  if (other.length) throw new Error(`${unit}'s questions are about ${other.map((l) => `${l.id}, a lesson in ${l.unit}`).join("; ")}`);
}

export const claimedBy = (kind, files, only = null) => {
  const { [kind]: pages, unknown } = sortPages(Object.keys(files));
  if (unknown.length) console.error(`Pages no unit in units.json claims: ${unknown.join(", ")}`);
  return pages.filter((p) => !only || only.includes(p.page) || only.map((x) => x.toUpperCase()).includes(p.unit));
};
