// Loads the unit tests' questions and answers from the published pages in dist/ (u5-test-....html) into test_questions, so
// the server can pick each test and mark it. Run it every time a unit's test page is published: a unit has a test once it
// has been loaded. It only reads the pages. Questions no longer in a unit's page are taken out; a test already being taken
// keeps its own copy, so it isn't affected. Which page is which unit's, and what the unit is for (subject, key stage, year
// group), come from platform/db/units.json. The unit and its lessons go in under their ids here, from
// platform/db/lesson_ids.json.
//
//   DATABASE_URL=... node scripts/test_banks.js [--only u5]
//
// DATABASE_URL: a platform_company login (or a local admin one). It lists the kinds of question with no L.O. (they count in
// the score only), for the lessons chat.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import pg from "pg";
import { compile } from "../../auth/src/testMarking.js";
import { claimedBy, onlyItsLessons, readUnits, saveUnits } from "./units.js";
import { readNames, idFor } from "./names.js";

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "dist");
const ANSWERS = ["num", "yn", "choice", "ratio", "ex"]; // the kinds of answer the server can mark (platform/auth/src/gapMarking.js)
const LEVELS = { easy: 1, medium: 2, hard: 3 };

// one unit's page -> { unit, questions: [test_questions rows], noObjective: [kinds] }
export function readBank(html, names = readNames()) {
  const start = html.indexOf('id="bank">');
  if (start < 0) throw new Error("no question bank in the page");
  const b = JSON.parse(html.slice(start + 'id="bank">'.length, html.lastIndexOf("</script>")));
  const unit = idFor(names, b.unit, "unit");
  const questions = [], ids = new Map(), steps = new Map(), noObjective = new Set();
  const add = (q, lesson, level, objectives) => {
    const kind = `${lesson || "X"}|${q.s}`, bad = (why) => { throw new Error(`${unit} ${kind} "${String(q.q).slice(0, 60)}": ${why}`); };
    if (!q.s || !q.q) bad("no slot or question");
    const boxes = [...(Array.isArray(q.p) && q.p.length ? q.p : bad("no answer")), ...(q.sp || [])];
    if (boxes.some((p) => !ANSWERS.includes(p.t) || (p.t === "ex" ? !p.in?.length : p.v === undefined || p.v === null))) bad("an answer the server can't mark");
    if (!Number.isInteger(q.m) || q.m < 1) bad("no marks");
    if (!["all", "each", "dep"].includes(q.mk || "all")) bad(`marked "${q.mk}"`);
    if (q.sp) {
      if (q.sp.length < 2 || q.m !== q.sp.length || q.p.length !== 1) bad("its steps and marks don't match");
      const s = q.sp.slice(0, -1).map(() => 1);
      if (q.fx && typeof compile(q.fx)(s) !== "number") bad(`can't follow on with ${q.fx}`);
    } else if (q.mk === "each" && (q.pw || q.p.map(() => 1)).reduce((n, w) => n + w, 0) !== q.m) bad("its parts and marks don't match");
    else if (q.mk === "dep" && (q.p.length !== q.m || !q.p[q.d])) bad("its parts and marks don't match");
    // a kind is stepped or it isn't: the test is picked by kind
    if ((steps.get(`${level} ${kind}`) ?? !!q.sp) !== !!q.sp) bad("some of this kind have steps and some don't");
    steps.set(`${level} ${kind}`, !!q.sp);
    const lo = !lesson ? null : Number.isInteger(q.lo) && q.lo >= 1 && q.lo <= objectives.length ? q.lo : null;
    if (lesson && !lo) noObjective.add(kind);
    const content = {
      text: q.q, svg: q.svg || null, parts: q.p, steps: q.sp || null, follow: q.fx || null, marking: q.mk || "all", weights: q.pw || null,
      depends: q.d ?? null, hint: q.h || null, working: q.w || null, answer: q.a || null,
    };
    const hash = createHash("sha256").update(JSON.stringify([kind, level, q.m, content])).digest("hex").slice(0, 16), copies = ids.get(hash) || 0;
    ids.set(hash, copies + 1);
    questions.push({
      id: copies ? `${hash}-${copies}` : hash, unit, place: questions.length, lesson_id: lesson, needs: lesson ? [] : (q.needs || []).map((l) => idFor(names, l)), kind, level, lo, marks: q.m,
      skill: q.ao || null, worded: !!q.wd, cross_topic: !!q.xt, stepped: !!q.sp,
      calculator: !!q.calc || /calculator/i.test(`${q.q} ${q.p.map((p) => p.l || "").join(" ")}`), content,
    });
  };
  for (const [called, L] of Object.entries(b.lessons)) {
    const id = idFor(names, called);
    for (const level of Object.keys(LEVELS)) for (const q of L[level] || []) add(q, id, LEVELS[level], L.objectives || []);
  }
  for (const q of b.cross || []) {
    if (!q.needs?.length) throw new Error(`${unit} ${q.s}: a problem on more than one topic that doesn't say which lessons it needs`);
    add(q, null, LEVELS.hard, []);
  }
  if (!questions.length) throw new Error(`${unit}: no questions`);
  return { unit, questions, noObjective: [...noObjective] };
}

export function readBanks({ dist = DIST, only = null } = {}) {
  const files = JSON.parse(readFileSync(path.join(dist, "manifest.json"), "utf8")).files, names = readNames(); // only: units, by today's names or their ids
  return claimedBy("test", files, only?.map((x) => names.unit(x) ?? x)).map(({ page, unit }) => {
    const b = readBank(readFileSync(path.join(dist, files[page].file), "utf8"));
    if (b.unit !== unit) throw new Error(`${page} holds ${b.unit}'s questions, but units.json says it's ${unit}'s`);
    return b;
  });
}

const COLUMNS = "id, unit, place, lesson_id, needs, kind, level, lo, marks, skill, worded, cross_topic, stepped, calculator, content";
// each unit goes in whole or not at all
export async function saveBank(client, { unit, questions }) {
  await client.query("begin");
  try {
    await saveUnits(client, readUnits().units.filter((u) => u.id === unit));
    await onlyItsLessons(client, unit, [...new Set(questions.flatMap((q) => [q.lesson_id, ...q.needs]).filter(Boolean))]);
    await client.query("delete from test_questions where unit = $1", [unit]);
    await client.query(
      `insert into test_questions (${COLUMNS}) select ${COLUMNS} from jsonb_to_recordset($1::jsonb) as q (id text, unit text, place integer, lesson_id text, needs text[], kind text,
         level smallint, lo smallint, marks smallint, skill text, worded boolean, cross_topic boolean, stepped boolean, calculator boolean, content jsonb)`, [JSON.stringify(questions)]);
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
      console.log(`${b.unit}: ${b.questions.length} questions.${b.noObjective.length ? ` Score only, as they have no L.O.: ${b.noObjective.join(", ")}` : ""}`);
    }
  } finally {
    await client.end();
  }
  if (!banks.length) console.log("No unit test pages found.");
}
