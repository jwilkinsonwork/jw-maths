// The lesson catalogue (what each version of a lesson holds) and the version stamp on the testing site's pages.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readNames } from "../scripts/names.js";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { setupDb, rejects } from "./helpers.js";
import { readLessons, saveCatalogue } from "../scripts/lesson_catalogue.js";
import { readUnits } from "../scripts/units.js";
import { readBanks, saveBank } from "../scripts/test_banks.js";

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const manifest = JSON.parse(readFileSync(path.join(REPO, "dist", "manifest.json"), "utf8")).files;
let db;
before(async () => { db = await setupDb(); });
after(async () => db && db.teardown());

test("reads a published lesson's version, sections, slides and question ids, and keeps older versions", async () => {
  const { lessons, problems } = await readLessons({ only: ["u1-l1", "u5-l1"] });
  assert.deepEqual(problems, []);
  assert.deepEqual(lessons.map((l) => [l.id, l.version]), [["ma-y8-u1-l1", manifest["u1-l1"].v], ["ma-y8-u5-l1", manifest["u5-l1"].v]]);
  for (const l of lessons) {
    assert.ok(l.content.slides.length > 20 && l.content.slides.every((s, i) => s.key === `s${i + 1}`) && l.content.slides.filter((s) => !s.title).length <= 2);
    for (const s of ["donow", "practice", "exit"]) assert.ok(l.content.sections.includes(s), s);
    assert.ok(l.content.questions.includes("exA0"));
    // every question belongs to one labelled section
    const p = l.content.parts, find = (type, colour, lo) => p.find((x) => x.type === type && x.colour === colour && x.lo === lo)?.questions;
    assert.deepEqual(p.flatMap((x) => x.questions).sort(), [...l.content.questions].sort());
    assert.deepEqual(find("donow"), ["dn0", "dn1", "dn2", "dn3"]);
    assert.deepEqual([find("keywords"), find("concept", undefined, 2), find("exitA")], [["kwmatch"], ["cc1"], ["exA0", "exA1"]]);
    assert.deepEqual(find("activity", "yellow", 2).slice(0, 2), ["a1-yellow-0", "a1-yellow-1"]);
    assert.deepEqual(find("practice", "red").slice(0, 2), ["tp-gold-0", "tp-gold-1"]);
  }
  // which topic each question is about, for the strengths record and Mind the Gap (part 4)
  const [plain, mapped] = lessons.map((l) => l.content.topics);
  for (const [l, t] of [[lessons[0], plain], [lessons[1], mapped]]) {
    assert.equal(t.objectives.length, 2);
    assert.ok(t.objectives.every((o) => o.length > 3 && !/[\\$]/.test(o)), "plain words");
    const practice = l.content.parts.filter((p) => p.type === "practice").flatMap((p) => p.questions);
    assert.deepEqual(Object.keys(t.practice).sort(), [...practice].sort());
    assert.ok(Object.values(t.practice).every((lo) => lo === 1 || lo === 2), "every practice question has its L.O.");
    assert.deepEqual([t.donow.length, t.exitA.length, Object.keys(t.problems).length > 0], [4, 2, true]);
  }
  assert.deepEqual([plain.types, plain.exitA], [{}, [null, null]], "no map in this lesson yet: nothing is guessed");
  assert.ok(Object.values(mapped.types).filter((k) => k !== null).length > 5 && mapped.exitA.some((k) => k !== null));
  assert.ok(mapped.donow.every((d) => d === null || /^MA-Y\d+-U\d+-L\d+#[12]$/.test(d[0])));
  assert.equal(await saveCatalogue(db.company, lessons), 2);
  assert.deepEqual((await db.app.query("select unit, unit_title, unit_place, place, subject, key_stage, year_group, tier, specifications from lesson_info where id = 'ma-y8-u5-l1'")).rows[0],
    { unit: "MA-Y8-U5", unit_title: lessons[1].unitTitle, unit_place: 5, place: 1, subject: "maths", key_stage: 3, year_group: 8, tier: null, specifications: [] });
  assert.equal((await db.app.query("select title from units where id = 'MA-Y8-U1'")).rows[0].title, "Year 8 · Sequences");
  assert.equal(await saveCatalogue(db.company, lessons), 0, "a second run adds nothing");
  // a version recorded before the section labels existed gains them, and nothing else about it changes
  await db.admin.query("update lesson_versions set content = content - 'parts' where lesson_id = 'ma-y8-u5-l1'");
  assert.equal(await saveCatalogue(db.company, lessons.map((l) => ({ ...l, content: { ...l.content, slides: [] } }))), 1);
  const again = (await db.app.query("select content from lesson_versions where lesson_id = 'ma-y8-u5-l1'")).rows[0].content;
  assert.deepEqual(again, lessons[1].content);
  await db.admin.query("update lesson_versions set content = content - 'topics' where lesson_id = 'ma-y8-u5-l1'");
  assert.equal(await saveCatalogue(db.company, lessons), 1, "and one recorded before the topics gains those");
  assert.deepEqual((await db.app.query("select content from lesson_versions where lesson_id = 'ma-y8-u5-l1'")).rows[0].content, lessons[1].content);
  const newer = { ...lessons[0], version: "later" };
  assert.equal(await saveCatalogue(db.company, [newer]), 1);
  const v = (await db.app.query("select version from lesson_versions where lesson_id = 'ma-y8-u1-l1' order by version")).rows.map((r) => r.version);
  assert.deepEqual(v, [manifest["u1-l1"].v, "later", "test"].sort(), "the older versions are still there");
  assert.equal((await db.app.query("select version from lessons where id = 'ma-y8-u1-l1'")).rows[0].version, "later");
  await rejects(db.app.query("delete from lesson_versions"), "42501");
  await rejects(db.app.query("insert into lesson_versions (lesson_id, version, content) values ('ma-y8-u1-l1', 'x', '{}')"), "42501");
  await rejects(db.company.query("delete from lesson_versions"), "42501", /permission denied/);
});

// Year 7 maths, with Year 8's Unit 1 beside it. Its first Do Nows bring back Key Stage 2 work, which is no lesson of ours
test("a Year 7 lesson and its unit test load under their own ids, and a \"KS2 Year 6\" Do Now question has no topic", async () => {
  const pages = [1, 2, 3, 4].map((n) => `y7-u1-l${n}`), { lessons, problems } = await readLessons({ only: [...pages, "u1-l1"] });
  assert.deepEqual(problems, []);
  assert.deepEqual(lessons.map((l) => l.id), [...pages.map((p) => `ma-${p}`), "ma-y8-u1-l1"]);
  let ks2 = 0;
  for (const l of lessons.slice(0, 4)) {
    const html = readFileSync(path.join(REPO, "dist", manifest[l.page].file), "utf8"), tags = [...html.matchAll(/"tag": *"((?:YESTERDAY|LAST (?:WEEK|MONTH|YEAR)) · [^"]*)"/g)].slice(0, 4).map((m) => m[1]);
    assert.equal(tags.length, 4, `${l.page}: ${tags}`);
    assert.equal(l.content.topics.donow.length, 4);
    tags.forEach((tag, i) => { if (/^[A-Z ]+ · KS2 Year 6 /.test(tag)) { ks2++; assert.equal(l.content.topics.donow[i], null, `${l.page}: ${tag}`); } });
  }
  assert.ok(ks2 >= 10, `${ks2} found`);
  await saveCatalogue(db.company, lessons);
  const about = async (id) => (await db.app.query("select unit, unit_title, unit_place, place, year_group from lesson_info where id = $1", [id])).rows[0];
  assert.deepEqual(await about("ma-y7-u1-l4"), { unit: "MA-Y7-U1", unit_title: "Year 7 · Place value", unit_place: 1, place: 4, year_group: 7 });
  assert.deepEqual(await about("ma-y8-u1-l1"), { unit: "MA-Y8-U1", unit_title: "Year 8 · Sequences", unit_place: 1, place: 1, year_group: 8 });
  const [bank, ...more] = readBanks({ only: ["y7-u1"] });
  assert.deepEqual([bank.unit, [...new Set(bank.questions.map((q) => q.lesson_id))], more], ["MA-Y7-U1", [1, 2, 3, 4].map((n) => `MA-Y7-U1-L${n}`), []]);
  await saveBank(db.company, bank);
  assert.deepEqual((await db.admin.query("select distinct unit from test_questions where lesson_id like '%Y7-U1-%'")).rows, [{ unit: "MA-Y7-U1" }]);
});

test("the testing site's pages are at their new addresses, carry their version and what they're called here, and nothing else about them changes", () => {
  const out = execFileSync("python3", ["platform/hosting/build_site.py"], { cwd: REPO, encoding: "utf8" });
  assert.doesNotMatch(out, /warning/, "every published page is on the lists");
  const names = readNames(), { units } = readUnits(), index = readFileSync(path.join(REPO, "_site", "index.html"), "utf8");
  let lessons = 0;
  for (const [page, f] of Object.entries(manifest)) {
    if (!f.file.endsWith(".html")) continue;
    const [, called, kind] = /^(.*)-(gap|test)$/.exec(page) || [], id = names.lesson(page), unit = called && names.unit(called), of = unit && units.find((u) => u.id === unit);
    const w = id ? names.about(id) : unit && { unit, unitPlace: of.place, year: of.yearGroup };
    const address = id ? id.toLowerCase() : unit ? `${unit.toLowerCase()}-${kind}` : page, built = readFileSync(path.join(REPO, "_site", "lessons", `${address}.html`));
    const tag = [["lesson-version", f.v], ...(id ? [["lesson-id", id]] : []), ...(w ? [["unit-id", w.unit], ["unit-number", w.unitPlace], ["year-group", w.year]] : []), ...(id ? [["lesson-number", w.place]] : [])]
      .map(([k, v]) => `<meta name="${k}" content="${v}">`).join("");
    const at = built.indexOf(tag);
    assert.ok(at > 0 && at < 2000, `${page}: stamped near the top`);
    const without = Buffer.concat([built.subarray(0, at), built.subarray(at + tag.length)]);
    assert.ok(without.equals(readFileSync(path.join(REPO, "dist", f.file))), `${page}: otherwise the same page`);
    assert.ok(index.includes(`href="/lessons/${address}"`), page);
    if (id) lessons++;
  }
  assert.equal(lessons, Object.keys(manifest).filter((p) => /u\d+-l\d+$/.test(p)).length);
  assert.ok(index.includes(">Year 8, Unit 5, Lesson 1: Rounding using a number line</a>"));
  for (const line of [`<a href="/lessons/ma-y7-u1-l1">Year 7, Unit 1, Lesson 1: `, `<a href="/lessons/ma-y7-u1-test">Year 7, Unit 1: unit test questions</a>`, `<a href="/lessons/ma-y8-u1-l1">Year 8, Unit 1, Lesson 1: `]) assert.ok(index.includes(line), line);
  // a Year 7 page takes its own id; one that isn't on the lists yet gets none, so it can still be checked
  const about = (page) => JSON.parse(execFileSync("python3", ["-c", "import sys, json; sys.path.insert(0, 'platform/hosting'); import build_site; print(json.dumps(build_site.about(sys.argv[1])))", page], { cwd: REPO, encoding: "utf8", env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" } }));
  assert.equal(about("y7-u6-l1")["lesson-id"], "MA-Y7-U6-L1");
  for (const page of ["u99-l1", "u5-l99", "y7-u1-l99", "y9-u99-l1", "sci-y7-u6-l1", "home"]) assert.equal(about(page), null, page);
});
