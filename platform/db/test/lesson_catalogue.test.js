// The lesson catalogue (what each version of a lesson holds) and the version stamp on the testing site's pages.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { setupDb, rejects } from "./helpers.js";
import { readLessons, saveCatalogue } from "../scripts/lesson_catalogue.js";

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const manifest = JSON.parse(readFileSync(path.join(REPO, "dist", "manifest.json"), "utf8")).files;
let db;
before(async () => { db = await setupDb(); });
after(async () => db && db.teardown());

test("reads a published lesson's version, sections, slides and question ids, and keeps older versions", async () => {
  const { lessons, problems } = await readLessons({ only: ["u1-l1", "u5-l1"] });
  assert.deepEqual(problems, []);
  assert.deepEqual(lessons.map((l) => [l.id, l.version]), [["u1-l1", manifest["u1-l1"].v], ["u5-l1", manifest["u5-l1"].v]]);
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
  assert.ok(mapped.donow.every((d) => d === null || /^(Y\d+-)?U\d+-L\d+#[12]$/.test(d[0])));
  assert.equal(await saveCatalogue(db.company, lessons), 2);
  assert.deepEqual((await db.app.query("select unit, unit_title, unit_place, place, subject, key_stage, year_group, tier, specifications from lesson_info where id = 'u5-l1'")).rows[0],
    { unit: "U5", unit_title: lessons[1].unitTitle, unit_place: 5, place: 1, subject: "maths", key_stage: 3, year_group: 8, tier: null, specifications: [] });
  assert.equal((await db.app.query("select title from units where id = 'U1'")).rows[0].title, "Year 8 · Sequences");
  assert.equal(await saveCatalogue(db.company, lessons), 0, "a second run adds nothing");
  // a version recorded before the section labels existed gains them, and nothing else about it changes
  await db.admin.query("update lesson_versions set content = content - 'parts' where lesson_id = 'u5-l1'");
  assert.equal(await saveCatalogue(db.company, lessons.map((l) => ({ ...l, content: { ...l.content, slides: [] } }))), 1);
  const again = (await db.app.query("select content from lesson_versions where lesson_id = 'u5-l1'")).rows[0].content;
  assert.deepEqual(again, lessons[1].content);
  await db.admin.query("update lesson_versions set content = content - 'topics' where lesson_id = 'u5-l1'");
  assert.equal(await saveCatalogue(db.company, lessons), 1, "and one recorded before the topics gains those");
  assert.deepEqual((await db.app.query("select content from lesson_versions where lesson_id = 'u5-l1'")).rows[0].content, lessons[1].content);
  const newer = { ...lessons[0], version: "later" };
  assert.equal(await saveCatalogue(db.company, [newer]), 1);
  const v = (await db.app.query("select version from lesson_versions where lesson_id = 'u1-l1' order by version")).rows.map((r) => r.version);
  assert.deepEqual(v, [manifest["u1-l1"].v, "later", "test"].sort(), "the older versions are still there");
  assert.equal((await db.app.query("select version from lessons where id = 'u1-l1'")).rows[0].version, "later");
  await rejects(db.app.query("delete from lesson_versions"), "42501");
  await rejects(db.app.query("insert into lesson_versions (lesson_id, version, content) values ('u1-l1', 'x', '{}')"), "42501");
  await rejects(db.company.query("delete from lesson_versions"), "42501", /permission denied/);
});

test("the testing site's pages carry their version, and nothing else about them changes", () => {
  execFileSync("python3", ["platform/hosting/build_site.py"], { cwd: REPO, stdio: "pipe" });
  for (const [id, f] of Object.entries(manifest)) {
    if (!f.file.endsWith(".html")) continue;
    const tag = `<meta name="lesson-version" content="${f.v}">`;
    const built = readFileSync(path.join(REPO, "_site", "lessons", `${id}.html`));
    const at = built.indexOf(tag);
    assert.ok(at > 0 && at < 2000, `${id}: stamped near the top`);
    const without = Buffer.concat([built.subarray(0, at), built.subarray(at + tag.length)]);
    assert.ok(without.equals(readFileSync(path.join(REPO, "dist", f.file))), `${id}: otherwise the same page`);
  }
});
