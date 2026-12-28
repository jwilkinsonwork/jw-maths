// The server works out how each question went from the saved work itself. It must read it the way the lesson page does at a
// hand-in (chapterStats), and turn it into the same strengths evidence as today's Code.gs (mastFromStats).
// The one difference allowed is the one J agreed (21 and 23 Dec 2026): a check left blank isn't an attempt.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import { readLessons } from "../../db/scripts/lesson_catalogue.js";
import { readLesson, answeredIn } from "../src/reading.js";
import { lessonEvidence } from "../src/strengths.js";
import { codeGs, toToday, fromToday } from "./today.js";

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "dist");
const LESSONS = ["u1-l4", "u5-l3", "u5-l8"]; // most lessons' shape; one that maps its questions for Mind the Gap; and one with 6 red practice questions
const today = codeGs();
let browser, pages, lessons;
before(async () => {
  lessons = Object.fromEntries((await readLessons({ only: LESSONS })).lessons.map((l) => [l.page, l.content]));
  const { chromium } = createRequire(import.meta.url)("playwright");
  browser = await chromium.launch();
  const files = JSON.parse(readFileSync(path.join(DIST, "manifest.json"), "utf8")).files;
  pages = Object.fromEntries(await Promise.all(LESSONS.map(async (id) => {
    const page = await browser.newPage();
    await page.route("**/*", (r) => (r.request().url().startsWith("file:") ? r.continue() : r.abort()));
    await page.goto(`${pathToFileURL(path.join(DIST, files[id].file))}#student`, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => { try { return chapterStats().qs.length >= 0 && reqItems().length > 0; } catch { return false; } });
    return [id, page];
  })));
});
after(async () => browser && browser.close());

test("made-up work of every kind: the page and the server read every question, and every topic's evidence, the same way", async () => {
  let seed = 5, compared = 0, evidence = 0;
  const chance = (p) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 < p; };
  const NOW = Date.now();
  for (const id of LESSONS) {
    const { parts, topics } = lessons[id], LESSON = fromToday(id.toUpperCase());
    const written = await pages[id].evaluate(() => ["bronze", "silver", "gold"].flatMap((t) => L.tiered[t].map((row, i) => (row[3]?.ms ? `tp-${t}-${i}` : null))).filter(Boolean));
    const questions = [...parts.flatMap((p) => p.questions.map((k) => [k, p.type])), ...Object.keys(topics.problems).map((k) => [k, "problem"]), ...topics.exitB.map((_, i) => [`exB${i}`, "exitB"])];
    // one, two or three checks, right or wrong, as the page logs them
    const goes = () => {
      const log = [{ t: 1, v: ["3"], ok: chance(0.5) }];
      while (!log.at(-1).ok && log.length < 3 && chance(0.5)) log.push({ t: log.length + 1, v: ["4"], ok: chance(0.5) });
      return { v: ["3"], tries: log.length, wrongN: log.filter((x) => !x.ok).length, ok: log.at(-1).ok, log };
    };
    const states = Array.from({ length: 60 }, () => {
      const s = {};
      for (const [k, type] of questions) {
        if (chance(0.25)) continue;
        if (written.includes(k)) {
          const ok = chance(0.5);
          s[k] = chance(0.2) ? { shown: true, shownAt: 5 } : { sm: [1, ok ? 1 : 0], tries: 1, ok, markedAt: 6, shownAt: 5, ...(chance(0.3) && { ch: { hist: [1, 1, 1], done: chance(0.6) } }) };
          if (s[k].sm && chance(0.2)) s[`${k}~t`] = { sm: [1, 1], tries: 1, ok: chance(0.5), markedAt: 7, shownAt: 7 };
        } else if (/^exit/.test(type) && chance(0.15)) s[k] = { sub: 9 };
        else if (type === "activity" && chance(0.2)) { // "try a similar question": the first go moves to hist
          const g = goes();
          Object.assign(s, { [k]: { v: [], tries: 0, ok: false, ver: 1, hist: [{ ok: g.ok, wrong: g.wrongN, tried: true }] }, ...(chance(0.7) && { [`${k}~1`]: goes() }) });
        } else if (!/^(keywords|concept)$/.test(type)) s[k] = goes();
      }
      return s;
    });
    const page = await pages[id].evaluate((all) => {
      const was = { ...state };
      const out = all.map((s) => {
        for (const k of Object.keys(state)) delete state[k];
        Object.assign(state, structuredClone(s));
        const { qs, exit, exitB, dn, los } = chapterStats();
        return { qs, exit, exitB, dn, los };
      });
      for (const k of Object.keys(state)) delete state[k];
      Object.assign(state, was);
      return out;
    }, states);
    states.forEach((s, i) => {
      const mine = readLesson(s, parts, topics, {}, LESSON), theirs = fromToday(page[i]);
      const went = Object.fromEntries(theirs.qs.map((q) => [q.k, [q.o, q.r]]));
      for (const q of mine.work) { // questions they haven't touched aren't in the page's list
        assert.deepEqual(q.went ? [q.lo, q.went] : (went[q.k] || [q.lo, 0]), went[q.k] || [q.lo, 0], `${id} ${q.k}: ${JSON.stringify(s[q.k])}`);
        compared++;
      }
      assert.deepEqual(mine.exitA.map((q) => q.went), theirs.exit.map((x) => x.res));
      assert.deepEqual(mine.exitB.filter((q) => q.went).map((q) => [q.lo, q.went]), theirs.exitB.filter((x) => x.res).map((x) => [x.lo, x.res]));
      assert.deepEqual(mine.donow.map((q) => q.went), theirs.dn.map((x) => x.res));
      assert.deepEqual(mine.donow.map((q) => q.topic), theirs.dn.map((x) => x.o || null));
      const short = (e) => ({ topic: e.topic || e.obj, source: e.source || e.src, right: e.right, out: e.out, ref: e.ref, detail: e.detail.replace(/ \(confidence.*/, "") });
      const sort = (l) => [...l].map(short).sort((a, b) => (a.ref < b.ref ? -1 : 1));
      const old = sort(fromToday(JSON.parse(JSON.stringify(today.mastFromStats("8X2", "Test, Person", ...toToday([LESSON, theirs]), NOW))))), now = sort(lessonEvidence(LESSON, mine, topics.objectives));
      assert.deepEqual(now, old, `${id}, work ${i}`);
      evidence += now.length;
    });
  }
  assert.ok(compared > 5000 && evidence > 500, `${compared} questions and ${evidence} pieces of evidence compared`);
});

test("a check left blank isn't an attempt, and a class's own Do Now names where each question came from", () => {
  const { parts, topics } = lessons["u5-l3"];
  const blank = readLesson({ "a0-green-0": { tries: 2, ok: true, log: [{ v: ["(left blank)"], ok: false }, { v: ["7"], ok: true }] }, "a0-green-1": { tries: 1, ok: false, log: [{ v: [""], ok: false }] } }, parts, topics, {}, "MA-Y8-U5-L3");
  assert.deepEqual(blank.work.slice(0, 2).map((q) => q.went), [1, 0]);
  const s = { dnSet: { lesson: "MA-Y8-U5-L3", qs: [{ src: "MA-Y8-U5-L2|a1-green-2" }, { src: "MA-Y8-U4-L1|exA0" }, { src: "MA-Y8-U4-L1" }, {}] } };
  const swapped = readLesson(s, parts, topics, {}, "MA-Y8-U5-L3").donow;
  assert.deepEqual(swapped.map((q) => [q.topic, q.up]), [["MA-Y8-U5-L2#2", ["s:1-green-2"]], ["MA-Y8-U4-L1#1", []], [null, []], [topics.donow[3]?.[0] ?? null, []]]);
  assert.deepEqual(swapped.map((q) => q.level), [1, null, null, null], "its level by its colour; an exit ticket question and the lesson's own have none");
  // practice names its L.O. through its own lesson's labels; a Year 7 lesson has its own name
  const more = readLesson({ dnSet: { lesson: "MA-Y8-U5-L3", qs: [{ src: "MA-Y8-U5-L2|tp-gold-1" }, { src: "MA-Y8-U5-L2|tp-silver-9" }, { src: "MA-Y7-U6-L1|a0-red-0" }] }, dn0: { tries: 1, ok: true, log: [{ v: ["7"], ok: true }] } }, parts, topics, {}, "MA-Y8-U5-L3", { "MA-Y8-U5-L2": { "tp-gold-1": 2 } });
  assert.deepEqual(more.donow.slice(0, 3).map((q) => [q.topic, q.level, q.went]), [["MA-Y8-U5-L2#2", 3, 1], [null, 2, 0], ["MA-Y7-U6-L1#1", 3, 0]]);
  assert.deepEqual(answeredIn(more), ["dn0 MA-Y8-U5-L2|tp-gold-1"], "when it was answered is kept by question, not by place");
  assert.deepEqual(readLesson(s, parts, topics, {}, "MA-Y8-U5-L4").donow[0].topic, topics.donow[0]?.[0] ?? null, "a set for another lesson is ignored");
});

test("a teacher's mark settles an exit ticket, written or not", () => {
  const { parts, topics } = lessons["u5-l3"];
  const r = readLesson({ exA0: { sub: 9 }, exA1: { sub: 9 } }, parts, topics, { exA0: 1 }, "MA-Y8-U5-L3");
  assert.deepEqual(r.exitA.map((q) => [q.went, q.submitted, q.teacher]), [[1, true, true], [0, true, false]]);
  assert.deepEqual(lessonEvidence("MA-Y8-U5-L3", r).map((e) => [e.right, e.teacher, e.detail]), [[1, true, "Exit ticket A: marked by the teacher: pass"]]);
});
