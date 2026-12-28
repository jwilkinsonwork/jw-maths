// Mind the Gap's questions, read from the published pages into the database (build step 4, part 4).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { setupDb, inSchool, rejects, count, A } from "./helpers.js";
import { readBank, readBanks, saveBank } from "../scripts/gap_banks.js";

let db;
before(async () => { db = await setupDb(); });
after(async () => db && db.teardown());

const [u5] = readBanks({ only: ["u5"] });
const source = JSON.parse(readFileSync(new URL("../../../src/gap/u5.json", import.meta.url), "utf8"));

test("every published question and answer goes in, on the new 1-3 scale", async () => {
  await saveBank(db.company, u5);
  assert.deepEqual([u5.unit, u5.topics.length], ["MA-Y8-U5", 16], "8 lessons, two L.O.s each");
  const rows = (await db.company.query("select topic_id, level, count(*)::int as n from gap_questions group by 1, 2")).rows;
  assert.equal(rows.length, 48, "every topic has questions at all three levels");
  assert.equal(rows.reduce((n, r) => n + r.n, 0), u5.topics.reduce((n, t) => n + t.questions.length, 0));
  assert.ok(rows.every((r) => [1, 2, 3].includes(r.level) && r.n >= 5), "at least 5 at every level, or a topic couldn't be cleared without a repeat");
  const all = (await db.company.query("select q.*, t.types from gap_questions q join gap_topics t on t.id = q.topic_id")).rows;
  for (const q of all) {
    assert.ok(q.parts.length && q.parts.every((p) => p.v !== undefined), `${q.topic_id} ${q.id}: every part has its answer`);
    assert.ok(q.type === null || q.types[q.type] !== undefined, `${q.topic_id} ${q.id}: a kind the topic has`);
  }
  assert.ok(source.subtopics.every((s) => u5.topics.some((t) => t.id === `MA-Y8-${s.id}` && t.title === s.name)), "the topics the lessons chat wrote");
});

test("loading again changes nothing; a question or topic that's gone comes out; a bad page changes nothing", async () => {
  const picture = async () => (await db.company.query("select md5(string_agg(q::text, '|' order by q.topic_id, q.id)) as h from (select topic_id, id, level, type, question, svg, parts, answer, how from gap_questions) q")).rows[0].h;
  const was = await picture();
  await saveBank(db.company, u5);
  assert.equal(await picture(), was);
  const fewer = { ...u5, topics: u5.topics.slice(0, 15).map((t) => ({ ...t, questions: t.questions.slice(1) })) };
  await saveBank(db.company, fewer);
  assert.equal(await count(db.company, "select count(*) as n from gap_topics"), 15);
  assert.equal(await count(db.company, "select count(*) as n from gap_questions"), fewer.topics.reduce((n, t) => n + t.questions.length, 0));
  await saveBank(db.company, u5);
  assert.equal(await picture(), was);
  await assert.rejects(saveBank(db.company, { ...u5, topics: [{ ...u5.topics[0], questions: [{ ...u5.topics[0].questions[0], level: 4 }] }] }));
  assert.equal(await picture(), was);
  const page = (b) => `<script type="application/json" id="bank">${JSON.stringify(b)}</script>`;
  const q = { k: "a", lv: 0, t: 0, q: "1 + 1", p: [{ t: "num", v: 2 }], a: "2", h: "Add." };
  const s = { id: "MA-Y8-U9-L1#1", lesson: "MA-Y8-U9-L1", o: 1, name: "Adding", items: [q, { ...q, k: "b", lv: 1 }, { ...q, k: "c", lv: 2 }] };
  assert.equal(readBank(page({ unit: "MA-Y8-U9", subtopics: [s] })).topics[0].questions.length, 3);
  assert.throws(() => readBank(page({ unit: "MA-Y8-U9", subtopics: [{ ...s, items: [q, q] }] })), /share the id/);
  assert.throws(() => readBank(page({ unit: "MA-Y8-U9", subtopics: [{ ...s, items: [{ ...q, p: [{ t: "drawing" }] }] }] })), /can't mark/);
  assert.throws(() => readBank(page({ unit: "MA-Y8-U9", subtopics: [{ ...s, items: [q] }] })), /no questions at level 2/);
});

test("a school can read the questions and change none", async () => {
  await inSchool(db.app, A, async () => assert.ok(await count(db.app, "select count(*) as n from gap_questions") > 6000));
  await inSchool(db.app, A, () => rejects(db.app.query("update gap_questions set answer = 'x'"), "42501", /permission denied/));
  await inSchool(db.app, A, () => rejects(db.app.query("delete from gap_topics"), "42501", /permission denied/));
});
