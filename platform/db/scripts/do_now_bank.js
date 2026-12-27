// Loads the published Do Now bank (dist/recap-....json: each lesson's questions, with new numbers) into do_now_questions, so
// the server can make each class's Do Now. Run it every time lessons are published. A Do Now that's already been made keeps
// its own copy of its questions. Questions no longer in the bank are taken out. Lessons go in under their ids here, from
// platform/db/lesson_ids.json.
//
//   DATABASE_URL=... node scripts/do_now_bank.js
//
// DATABASE_URL: a platform_company login (or a local admin one).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import pg from "pg";
import { readNames, idFor } from "./names.js";

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "dist");
// the ids that say which topic, and which level if it has a colour (platform/auth/src/reading.js reads them)
const QUESTION = /^(a\d+-(green|yellow|red)-\d+|tp-(bronze|silver|gold)-\d+|exA\d+|prob\d+)$/;

// the bank file's contents -> [{ lesson_id, question, lesson_title, label, versions }]
export function readBank(json, names = readNames()) {
  const out = [];
  for (const [called, { t: title, i: questions }] of Object.entries(json)) {
    const lesson = idFor(names, called);
    if (!title) throw new Error(`${called} has no title`);
    for (const [question, { l: label, v: versions }] of Object.entries(questions)) {
      const name = `${lesson} ${question}`;
      if (!QUESTION.test(question)) throw new Error(`${name}: the id doesn't say which L.O. it's about`);
      if (!label || !versions?.length) throw new Error(`${name}: no label or no questions`);
      if (versions.some((v) => !v.q || v.a === undefined || !v.p?.length)) throw new Error(`${name}: a version with no question, answer or parts`);
      out.push({ lesson_id: lesson, question, lesson_title: title, label, versions });
    }
  }
  if (!out.length) throw new Error("an empty Do Now bank");
  return out;
}
export function publishedBank({ dist = DIST } = {}) {
  const { recap } = JSON.parse(readFileSync(path.join(dist, "manifest.json"), "utf8"));
  return readBank(JSON.parse(readFileSync(path.join(dist, recap.file), "utf8")));
}

// all of it goes in or none of it
export async function saveBank(client, questions) {
  await client.query("begin");
  try {
    const rows = JSON.stringify(questions);
    await client.query(
      `delete from do_now_questions d where not exists
         (select 1 from jsonb_to_recordset($1::jsonb) as q (lesson_id text, question text) where q.lesson_id = d.lesson_id and q.question = d.question)`, [rows]);
    await client.query(
      `insert into do_now_questions (lesson_id, question, lesson_title, label, versions)
       select * from jsonb_to_recordset($1::jsonb) as q (lesson_id text, question text, lesson_title text, label text, versions jsonb)
       on conflict (lesson_id, question) do update set lesson_title = excluded.lesson_title, label = excluded.label, versions = excluded.versions`, [rows]);
    await client.query("commit");
  } catch (e) {
    await client.query("rollback");
    throw e;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.env.DATABASE_URL) {
    console.error("Set DATABASE_URL.");
    process.exit(1);
  }
  const questions = publishedBank();
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await saveBank(client, questions);
  } finally {
    await client.end();
  }
  console.log(`${questions.length} questions from ${new Set(questions.map((q) => q.lesson_id)).size} lessons.`);
}
