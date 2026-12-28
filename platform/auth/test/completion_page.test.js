// The server reads a student's saved work the way the lesson page itself does: the same made-up work, counted by the
// published pages' own list (reqItems, today's "what counts") and by the server, must match question by question.
// The only differences allowed are the ones J agreed (21 and 23 Dec 2026): a blank answer isn't an attempt, a Do Now question
// with several parts needs every part filled in, and key words and concept checks are done only when they're all right.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import { readLessons } from "../../db/scripts/lesson_catalogue.js";
import { countWork } from "../src/completion.js";

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "dist");
const LESSONS = ["u1-l4", "u5-l8"]; // most lessons' shape; and the one with 6 red practice questions, one of them marked by the page
let browser, pages, parts;
before(async () => {
  parts = Object.fromEntries((await readLessons({ only: LESSONS })).lessons.map((l) => [l.page, l.content.parts]));
  const { chromium } = createRequire(import.meta.url)("playwright");
  browser = await chromium.launch();
  const files = JSON.parse(readFileSync(path.join(DIST, "manifest.json"), "utf8")).files;
  pages = Object.fromEntries(await Promise.all(LESSONS.map(async (id) => {
    const page = await browser.newPage();
    await page.route("**/*", (r) => (r.request().url().startsWith("file:") ? r.continue() : r.abort()));
    await page.goto(`${pathToFileURL(path.join(DIST, files[id].file))}#student`, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => { try { return reqItems().length > 0; } catch { return false; } });
    return [id, page];
  })));
});
after(async () => browser && browser.close());

// one question at a time, so any difference names its question
const server = (state, id) => Object.fromEntries(parts[id].flatMap((p) => p.questions.map((k) => {
  const c = countWork(state, [{ ...p, questions: [k] }]).counts[0];
  return [k, [c.done, c.right ? 1 : c.wrong ? 0 : -1]];
})));

test("made-up work of every kind: the page and the server agree on every question", async () => {
  let seed = 7;
  const chance = (p) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 < p; };
  let compared = 0;
  for (const id of LESSONS) {
    // practice the student marks themselves, against a mark scheme (all but one question)
    const written = await pages[id].evaluate(() => ["bronze", "silver", "gold"].flatMap((t) => L.tiered[t].map((row, i) => (row[3]?.ms ? `tp-${t}-${i}` : null))).filter(Boolean));
    const states = Array.from({ length: 40 }, () => {
      const s = {};
      for (const p of parts[id]) for (const k of p.questions) {
        if (chance(0.3)) continue;
        const ok = chance(0.5), did = { tries: 1, ok, log: [{ t: 1, v: ["3"], ok }] };
        if (p.type === "activity" && chance(0.4)) {
          s[k] = { v: [], tries: 1, ok: false, ver: 1, hist: [{ ok: chance(0.5), wrong: 3, tried: chance(0.8) }] };
          if (chance(0.7)) s[`${k}~1`] = chance(0.7) ? did : { v: [], tries: 0 };
        } else if (written.includes(k)) {
          s[k] = chance(0.2) ? { shown: true, shownAt: 5 } : { ...did, markedAt: 6, ...(chance(0.3) && { ch: { hist: [1, 1, 1], done: chance(0.6) } }) };
          if (chance(0.2)) s[`${k}~t`] = { ...did, ok: chance(0.5), markedAt: 7 };
        } else if (p.type === "exitA" && chance(0.3)) s[k] = { sub: 9 };
        else s[k] = chance(0.1) ? { v: ["3"], tries: 0 } : did;
      }
      return s;
    });
    const page = await pages[id].evaluate((all) => {
      const was = { ...state };
      const out = all.map((s) => {
        for (const k of Object.keys(state)) delete state[k];
        Object.assign(state, structuredClone(s));
        return reqItems().map((q) => q.slice(0, 3));
      });
      for (const k of Object.keys(state)) delete state[k];
      Object.assign(state, was);
      return out;
    }, states);
    states.forEach((s, i) => {
      const mine = server(s, id);
      for (const [k, done, right] of page[i]) {
        const wrongMatch = /^(kwmatch|cc)/.test(k) && done && !right; // tried, not all right yet: J's rule says not done
        assert.deepEqual(mine[k], [wrongMatch ? 0 : done, right], `${id} ${k}: ${JSON.stringify(s[k])}`);
        compared++;
      }
    });
  }
  assert.ok(compared > 3000, `${compared} answers compared`);
});

test("answers typed and checked on the real page: the server counts them, and not the ones left blank", async () => {
  const page = pages["u1-l4"];
  const got = await page.evaluate(() => {
    // the page's own question cards, answered as a student would
    const answer = (k, parts, blank) => {
      const el = qCard(k, 1, "red", "q", "a", parts);
      document.body.appendChild(el);
      if (!blank) el.querySelectorAll(".part").forEach((p) => { const box = p.querySelector("input"); if (box) { box.value = "1"; box.dispatchEvent(new Event("input", { bubbles: true })); } else p.querySelector("button").click(); });
      el.querySelector("[data-check]").click();
      el.remove();
    };
    for (let i = 0; i < 4; i++) answer(`dn${i}`, CHECKS.doNow[i], i === 0);
    return { state: JSON.stringify(state), page: reqItems().filter((q) => /^dn/.test(q[0])).map((q) => q[1]) };
  });
  const c = countWork(JSON.parse(got.state), parts["u1-l4"]).counts.find((x) => x.type === "donow");
  assert.deepEqual(got.page, [1, 1, 1, 1], "today's page counts the blank one");
  assert.equal(c.done, 3, "the server doesn't");
});

test("a real Do Now question with two parts: one part checked isn't an attempt; filling in the other and checking again is", async () => {
  const id = "u5-l8", k = "dn3"; // choose one, and a number
  const [half, full] = await pages[id].evaluate((k) => {
    const el = qCard(k, 1, "red", "q", "a", CHECKS.doNow[3]), out = [];
    document.body.appendChild(el);
    state[k].work = "2x < 10"; // this question asks for working before it can be checked
    const [choice, number] = el.querySelectorAll(".part"), box = number.querySelector("input"), check = () => { el.querySelector("[data-check]").click(); out.push(JSON.stringify(state)); };
    box.value = "1"; box.dispatchEvent(new Event("input", { bubbles: true }));
    check();
    choice.querySelector("button").click();
    check();
    el.remove();
    return out;
  }, k);
  const read = (state) => { const w = countWork(JSON.parse(state), [{ type: "donow", questions: [k] }]); return [JSON.parse(state)[k].tries, w.counts[0].done, w.started]; };
  assert.deepEqual(read(half), [1, 0, true]);
  assert.deepEqual(read(full), [2, 1, true]);
});
