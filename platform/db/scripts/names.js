// What each lesson and unit is called today, and its id on the new platform: the fixed list in platform/db/lesson_ids.json
// (J, 27 Dec 2026). Everything that reads today's pages or records changes the names here as it reads them. A name that isn't
// on the list is never guessed at.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { UNIT, LESSON } from "../../auth/src/lessonIds.js";
import { readUnits, saveUnits } from "./units.js";

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "lesson_ids.json");

// "Y8-U5-L1", "U5 L1" and "u5-l1" are the same lesson in today's records. A Year 7 lesson keeps its "Y7-"
const plain = (name) => String(name ?? "").trim().toUpperCase().replace(/\s+/g, "-").replace(/^Y8-?(?=U\d)/, "").replace(/^(Y\d+)-?(?=U\d)/, "$1-").replace(/^((?:Y\d+-)?U\d+)-?(?=L\d+$)/, "$1-");

// -> { lesson(today's name) -> its id, or null; unit(today's name) -> its id, or null; about(id) -> { unit, unitPlace, year, place } or null; lessons: every id }
export function readNames(from = JSON.parse(readFileSync(FILE, "utf8")), { units } = readUnits()) {
  const about = new Map();
  for (const [what, list, form] of [["unit", from.units, UNIT], ["lesson", from.lessons, LESSON]]) {
    for (const [old, id] of Object.entries(list)) {
      const bad = (why) => { throw new Error(`lesson_ids.json, ${old}: ${why}`); };
      if (plain(old) !== old) bad("write it in capitals, with hyphens");
      if (!form.test(id)) bad(`${id} isn't a ${what}'s id`);
      if (what === "unit" && !units.some((u) => u.id === id)) bad(`${id} isn't in units.json`);
      const of = what === "lesson" && units.map((u) => ({ unit: u.id, unitPlace: u.place, year: u.yearGroup, place: u.lesson(old.toLowerCase()) })).find((x) => x.place);
      if (of) {
        if (about.has(id)) bad(`${id} is another lesson's`);
        about.set(id, of);
      }
    }
  }
  for (const [old, id] of Object.entries(from.lessons)) if (!about.has(id)) throw new Error(`lesson_ids.json, ${old}: no unit in units.json has ${id}`);
  const find = (list) => {
    const ids = new Set(Object.values(list));
    return (name) => { const p = plain(name); return Object.hasOwn(list, p) ? list[p] : ids.has(p) ? p : null; };
  };
  return { lesson: find(from.lessons), unit: find(from.units), about: (id) => about.get(id) || null, lessons: [...about.keys()] };
}

// for the published pages, which can't be loaded without an id. One that's already in the new form is its own
export function idFor(names, name, kind = "lesson") {
  const id = names[kind](name) ?? ((kind === "unit" ? UNIT : LESSON).test(name) ? name : null);
  if (!id) throw new Error(`${name} isn't in lesson_ids.json, so it has no id here`);
  return id;
}
// "U5-L7#2" -> "MA-Y8-U5-L7#2"
export const topicFor = (names, topic) => { const [lesson, lo] = topic.split("#"); return `${idFor(names, lesson)}#${lo}`; };

// Every lesson on the list is in the catalogue, built or not, so its unit, year and place are known wherever its name turns
// up. One that hasn't been published has no version yet.
export async function saveListed(client) {
  const names = readNames();
  await saveUnits(client, readUnits().units);
  await client.query(`insert into lessons (id, unit, place) select lower(x.id), x.unit, x.place from jsonb_to_recordset($1::jsonb) as x (id text, unit text, place smallint) on conflict (id) do nothing`,
    [JSON.stringify(names.lessons.map((id) => ({ id, ...names.about(id) })))]);
}
