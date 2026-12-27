// Loads Mind the Gap's questions and answers from the published pages in dist/ (u5-gap-....html) into gap_topics and
// gap_questions, so the server can choose the questions and mark the answers. Run it every time a unit's page is published:
// a unit's topics appear on students' lists once it has been loaded. It only reads the pages. Levels go in as 1 Emerging,
// 2 Expected, 3 Exceeding (the page counts from 0). Questions no longer in a unit's page are taken out. Which page is which
// unit's, and what the unit is for (subject, key stage, year group), come from platform/db/units.json. The unit, its lessons
// and its topics go in under their ids here, from platform/db/lesson_ids.json.
//
//   DATABASE_URL=... node scripts/gap_banks.js [--only u5]
//
// DATABASE_URL: a platform_company login (or a local admin one).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import pg from "pg";
import { claimedBy, onlyItsLessons, readUnits, saveUnits } from "./units.js";
import { readNames, idFor } from "./names.js";

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "dist");
const KINDS = ["num", "yn", "choice", "ratio", "ex"]; // the kinds of answer the server can mark (platform/auth/src/gapMarking.js)

// one unit's page -> { unit, topics: [{ id, lesson, title, types, slots, preview, questions: [...] }] }
export function readBank(html, names = readNames()) {
  const start = html.indexOf('id="bank">');
  if (start < 0) throw new Error("no question bank in the page");
  const b = JSON.parse(html.slice(start + 'id="bank">'.length, html.lastIndexOf("</script>")));
  const topics = b.subtopics.map((s) => {
    if (s.id !== `${s.lesson}#${s.o}` || !/^[A-Z0-9][A-Z0-9-]*#[1-9]\d*$/.test(s.id)) throw new Error(`a topic called ${s.id}`);
    const seen = new Set();
    const questions = s.items.map((q) => {
      if (!q.k || seen.has(q.k)) throw new Error(`${s.id}: two questions share the id ${q.k}`);
      seen.add(q.k);
      if (![0, 1, 2].includes(q.lv)) throw new Error(`${s.id} ${q.k}: level ${q.lv}`);
      if (!Array.isArray(q.p) || !q.p.length || q.p.some((p) => !KINDS.includes(p.t))) throw new Error(`${s.id} ${q.k}: an answer the server can't mark`);
      return { id: q.k, level: q.lv + 1, type: q.t >= 0 ? q.t : null, question: q.q, svg: q.svg || null, parts: q.p, answer: q.a || null, how: q.h || null };
    });
    for (const level of [1, 2, 3]) if (!questions.some((q) => q.level === level)) throw new Error(`${s.id}: no questions at level ${level}`);
    const lesson = idFor(names, s.lesson);
    return { id: `${lesson}#${s.o}`, lesson, title: s.name, types: s.types || [], slots: s.slot || {}, preview: s.preview || [], questions };
  });
  return { unit: idFor(names, b.unit, "unit"), topics };
}

export function readBanks({ dist = DIST, only = null } = {}) {
  const files = JSON.parse(readFileSync(path.join(dist, "manifest.json"), "utf8")).files, names = readNames(); // only: units, by today's names or their ids
  return claimedBy("gap", files, only?.map((x) => names.unit(x) ?? x)).map(({ page, unit }) => {
    const b = readBank(readFileSync(path.join(dist, files[page].file), "utf8"));
    if (b.unit !== unit) throw new Error(`${page} holds ${b.unit}'s questions, but units.json says it's ${unit}'s`);
    return b;
  });
}

// each unit goes in whole or not at all
export async function saveBank(client, { unit, topics }) {
  await client.query("begin");
  try {
    await saveUnits(client, readUnits().units.filter((u) => u.id === unit));
    await onlyItsLessons(client, unit, topics.map((t) => t.lesson));
    await client.query("delete from gap_topics where unit = $1 and not (id = any($2))", [unit, topics.map((t) => t.id)]);
    for (const t of topics) {
      await client.query(
        `insert into gap_topics (id, unit, lesson_id, title, types, slots, preview) values ($1, $2, $3, $4, $5, $6, $7)
         on conflict (id) do update set unit = excluded.unit, lesson_id = excluded.lesson_id, title = excluded.title, types = excluded.types, slots = excluded.slots, preview = excluded.preview`,
        [t.id, unit, t.lesson, t.title, JSON.stringify(t.types), JSON.stringify(t.slots), JSON.stringify(t.preview)]);
      await client.query("delete from gap_questions where topic_id = $1 and not (id = any($2))", [t.id, t.questions.map((q) => q.id)]);
      await client.query(
        `insert into gap_questions (topic_id, id, level, type, question, svg, parts, answer, how)
         select $1, q.id, q.level, q.type, q.question, q.svg, q.parts, q.answer, q.how
           from jsonb_to_recordset($2::jsonb) as q (id text, level smallint, type smallint, question text, svg text, parts jsonb, answer text, how text)
         on conflict (topic_id, id) do update set level = excluded.level, type = excluded.type, question = excluded.question, svg = excluded.svg,
           parts = excluded.parts, answer = excluded.answer, how = excluded.how`, [t.id, JSON.stringify(t.questions)]);
    }
    await client.query("commit");
  } catch (e) {
    await client.query("rollback");
    throw e;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf("--only");
  if (!process.env.DATABASE_URL) {
    console.error("Set DATABASE_URL.");
    process.exit(1);
  }
  const banks = readBanks({ only: i > 0 ? process.argv[i + 1].split(",") : null });
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    for (const b of banks) {
      await saveBank(client, b);
      console.log(`${b.unit}: ${b.topics.length} topics, ${b.topics.reduce((n, t) => n + t.questions.length, 0)} questions.`);
    }
  } finally {
    await client.end();
  }
  if (!banks.length) console.log("No Mind the Gap pages found.");
}
