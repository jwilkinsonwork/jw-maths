// Reads what each published lesson holds (its version, tabs, slides, question ids, and which section each question
// belongs to) by opening the pages in dist/ in a browser, and records it in lesson_versions, so work saved from an older
// version can still be compared later, and judged as complete or not. It only reads the pages. A version already recorded
// is left as it was (one recorded before the section or topic labels existed gains them); older versions are never removed.
//
//   node scripts/lesson_catalogue.js --out catalogue.json            read every lesson into a file
//   DATABASE_URL=... node scripts/lesson_catalogue.js                 read every lesson into the database
//   ... --only u5-l1,u1-l3                                            just these
//
// Which unit a page belongs to, and its place in it, come from platform/db/units.json, never from reading its name. A page no
// unit there claims is reported, not skipped. Each lesson goes in under its id here, from platform/db/lesson_ids.json; the
// pages and --only keep today's names. Every lesson on that list gets a row, published or not.
//
// DATABASE_URL: a platform_company login (or a local admin one). Needs Playwright with Chromium.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import pg from "pg";
import { readUnits, sortPages, saveUnits } from "./units.js";
import { readNames, idFor, topicFor, saveListed } from "./names.js";

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "dist");

export async function readLessons({ dist = DIST, only = null, atOnce = 6 } = {}) {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const files = JSON.parse(readFileSync(path.join(dist, "manifest.json"), "utf8")).files, names = readNames();
  const pages = sortPages(Object.keys(files)), of = new Map(pages.lessons.map((p) => [p.page, p]));
  const ids = [...of.keys()].filter((id) => !only || only.includes(id));
  const out = [];
  const problems = pages.unknown.filter((id) => !only || only.includes(id)).map((id) => ({ id, problem: "no unit in platform/db/units.json claims it" }));
  const browser = await chromium.launch();
  try {
    await Promise.all(Array.from({ length: atOnce }, async () => {
      for (let id = ids.shift(); id; id = ids.shift()) {
        const page = await browser.newPage();
        try {
          // nothing but the page itself loads: today's server and live database are never contacted
          await page.route("**/*", (r) => (r.request().url().startsWith("file:") ? r.continue() : r.abort()));
          await page.goto(`${pathToFileURL(path.join(dist, files[id].file))}#student`, { waitUntil: "domcontentloaded" });
          await page.waitForFunction(() => { try { return slides.length > 0 && reqItems().length > 0 && document.querySelectorAll("#student .tabs button").length > 0; } catch { return false; } }, null, { timeout: 30000 });
          const got = await page.evaluate(() => ({
            title: L.title || document.title, unitTitle: L.unit || null, build: BUILD, lesson: L.id,
            content: {
              sections: [...document.querySelectorAll("#student .tabs button")].map((b) => b.dataset.sec).filter(Boolean),
              // slides have no ids of their own yet: a slide is its place in this version (the objective dividers have no title or kind)
              slides: slides.map((s, i) => ({ key: `s${i + 1}`, kind: s.kind || null, title: s.title || null, part: s.part ?? null })),
              questions: reqItems().map((q) => q[0]),
              // the sections completion can use, labelled from the lesson itself. Practice's bronze, silver and gold are Green, Yellow and Red.
              parts: [
                { type: "donow", questions: (L.doNow || []).map((_, i) => `dn${i}`) },
                { type: "keywords", questions: (L.keywords || []).length ? ["kwmatch"] : [] },
                ...(L.cycles || []).flatMap((c, i) => [
                  { type: "concept", lo: i + 1, questions: c.cloze ? [`cc${i}`] : [] },
                  ...["green", "yellow", "red"].map((colour) => ({ type: "activity", colour, lo: i + 1, questions: (c.activity?.tiers?.[colour] || []).map((_, n) => `a${i}-${colour}-${n}`) })),
                ]),
                ...[["bronze", "green"], ["silver", "yellow"], ["gold", "red"]].map(([tier, colour]) => ({ type: "practice", colour, questions: (L.tiered?.[tier] || []).map((_, n) => `tp-${tier}-${n}`) })),
                { type: "exitA", questions: (L.exitA || []).map((_, i) => `exA${i}`) },
              ].filter((p) => p.questions.length),
              // which topic each question is about, for the strengths record and Mind the Gap. gapMap is the lesson's own:
              // {qt: {question: [L.O., kind, level]}, dn: [["U5-L7#2", kind], ...], exA and exB: [["U5-L8#1", kind], ...]}.
              // A Do Now entry ending #0 names only a lesson, not an L.O., so it can't send anyone to Mind the Gap.
              topics: (() => {
                const G = L.gapMap || {};
                const kind = (v) => (Number.isInteger(v) && v >= 0 ? v : null);
                const objective = (k) => qObj(k) || null;
                const practice = Object.values(L.tiered || {}).length ? ["bronze", "silver", "gold"].flatMap((t) => (L.tiered[t] || []).map((_, n) => `tp-${t}-${n}`)) : [];
                return {
                  objectives: (L.objectives || []).map((o) => texPlain(o.head)),
                  practice: Object.fromEntries(practice.map((k) => [k, objective(k)])),
                  problems: Object.fromEntries((L.cycles || []).flatMap((c, i) => (c.problem ? [[`prob${i}`, i + 1]] : []))),
                  donow: (L.doNow || []).map((q, i) => { const m = (G.dn || [])[i]; return Array.isArray(m) && /^[A-Z0-9][A-Z0-9-]*#[1-9]\d*$/.test(m[0]) ? [m[0], kind(m[1])] : null; }),
                  types: Object.fromEntries(Object.entries(G.qt || {}).filter(([k]) => /^a\d/.test(k)).map(([k, m]) => [k, kind(m[1])])),
                  exitA: (L.exitA || []).map((_, i) => kind(((G.exA || [])[i] || [])[1])),
                  exitB: (L.exitB || []).map((_, i) => kind(((G.exB || [])[i] || [])[1])),
                };
              })(),
            },
          }));
          if (got.lesson.toLowerCase() !== id) throw new Error(`the page says it is ${got.lesson}`);
          if (new Set(got.content.questions).size !== got.content.questions.length) throw new Error("two questions share an id");
          const inParts = got.content.parts.flatMap((p) => p.questions);
          if ([...inParts].sort().join() !== [...got.content.questions].sort().join()) throw new Error("the sections don't hold exactly the page's own questions");
          got.content.topics.donow = got.content.topics.donow.map((m) => m && [topicFor(names, m[0]), m[1]]); // the lessons its Do Now brings questions from
          out.push({ id: idFor(names, got.lesson).toLowerCase(), page: id, unit: of.get(id).unit, place: of.get(id).place, version: files[id].v, title: got.title, unitTitle: got.unitTitle, build: got.build, content: got.content });
        } catch (e) {
          problems.push({ id, problem: String(e.message).split("\n")[0] });
        } finally {
          await page.close();
        }
      }
    }));
  } finally {
    await browser.close();
  }
  return { lessons: out.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true })), problems };
}

export async function saveCatalogue(client, lessons) {
  let added = 0;
  const { units } = readUnits(), used = new Set(lessons.map((l) => l.unit));
  await client.query("begin");
  try {
    await saveListed(client);
    await saveUnits(client, units.filter((u) => used.has(u.id)), Object.fromEntries(lessons.map((l) => [l.unit, l.unitTitle])));
    for (const l of lessons) {
      await client.query(
        `insert into lessons (id, unit, place, title, version) values ($1, $2, $3, $4, $5)
         on conflict (id) do update set unit = excluded.unit, place = excluded.place, title = excluded.title, version = excluded.version`, [l.id, l.unit, l.place, l.title, l.version]);
      added += (await client.query(
        `insert into lesson_versions (lesson_id, version, build, content) values ($1, $2, $3, $4)
         on conflict (lesson_id, version) do update set content = lesson_versions.content || jsonb_build_object('parts', excluded.content -> 'parts', 'topics', excluded.content -> 'topics')
           where not lesson_versions.content ?& array['parts', 'topics']`,
        [l.id, l.version, l.build, JSON.stringify(l.content)])).rowCount;
    }
    await client.query("commit");
  } catch (e) {
    await client.query("rollback");
    throw e;
  }
  return added;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
  const outFile = arg("--out");
  if (!outFile && !process.env.DATABASE_URL) {
    console.error("Give --out <file>, or set DATABASE_URL.");
    process.exit(1);
  }
  const { lessons, problems } = await readLessons({ only: arg("--only")?.split(",") });
  if (outFile) writeFileSync(outFile, JSON.stringify(lessons, null, 1));
  if (process.env.DATABASE_URL) {
    const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
    await client.connect();
    try {
      console.log(`${await saveCatalogue(client, lessons)} new version(s) recorded.`);
    } finally {
      await client.end();
    }
  }
  console.log(`${lessons.length} lessons read.`);
  for (const p of problems) console.error(`NOT READ ${p.id}: ${p.problem}`);
  if (problems.length) process.exitCode = 1;
}
