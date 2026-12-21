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
  }
  assert.equal(await saveCatalogue(db.company, lessons), 2);
  assert.equal(await saveCatalogue(db.company, lessons), 0, "a second run adds nothing");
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
