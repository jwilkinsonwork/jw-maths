// The parts that need no browser: dates in words, search, and the version numbers.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dueWords, greeting, longDate, monday, onlineWords, weeksOn, when } from "../src/shared/time.js";
import { find } from "../src/staff/find.js";
import { firstLast } from "../src/shared/name.js";

const NOW = "2027-01-13T15:30:00Z"; // a Wednesday

test("when work is due, in words, by UK days", () => {
  const says = { "2027-01-13T16:00:00Z": "Due today", "2027-01-13T08:00:00Z": "Was due today", "2027-01-14T00:10:00Z": "Due tomorrow", "2027-01-15T08:00:00Z": "Due Friday", "2027-01-19T08:00:00Z": "Due Tuesday",
    "2027-01-20T08:00:00Z": "Due 20 January", "2027-01-12T23:59:00Z": "Was due yesterday", "2027-01-11T08:00:00Z": "Was due Monday", "2027-01-06T08:00:00Z": "Was due 6 January" };
  for (const [at, words] of Object.entries(says)) assert.equal(dueWords(at, NOW), words, at);
  assert.equal(dueWords("2027-07-01T23:30:00Z", "2027-07-01T12:00:00Z"), "Due tomorrow", "half past midnight in summer time is the next day");
  assert.deepEqual(["2027-01-18T08:00:00Z", "2027-01-11T08:00:00Z", null].map((at) => onlineWords(at, NOW)), ["Online, due Monday", "Online, was due Monday", "Online, no deadline"]);
});

test("the greeting changes at 12 and at 6, UK time, as today", () => {
  for (const [at, words] of [["2027-01-13T11:59:00Z", "Good morning"], ["2027-01-13T12:00:00Z", "Good afternoon"], ["2027-01-13T17:59:00Z", "Good afternoon"], ["2027-01-13T18:00:00Z", "Good evening"], ["2027-07-13T11:00:00Z", "Good afternoon"], ["2027-01-13T00:05:00Z", "Good morning"]]) assert.equal(greeting(at), words, at);
  assert.equal(longDate("2027-07-13T23:30:00Z"), "Wednesday 14 July");
});

test("when a reply came", () => {
  for (const [at, words] of [["2027-01-13T10:42:00Z", "10:42"], ["2027-01-12T10:42:00Z", "Yesterday"], ["2027-01-10T10:42:00Z", "Sunday"], ["2027-01-06T10:42:00Z", "6 January"]]) assert.equal(when(at, NOW), words, at);
});

test("the testing site's dates move by whole weeks, and stay at the same time of day when the clocks change", () => {
  assert.equal(new Date(monday(Date.parse(NOW))).toISOString(), "2027-01-11T08:00:00.000Z");
  assert.equal(new Date(monday(Date.parse("2027-07-18T22:59:00Z"))).toISOString(), "2027-07-12T07:00:00.000Z", "Sunday belongs to the week before, and 8am in summer is 7am UTC");
  assert.equal(new Date(monday(Date.parse("2027-07-18T23:30:00Z"))).toISOString(), "2027-07-19T07:00:00.000Z", "just after midnight on Monday");
  assert.equal(weeksOn("2027-01-11T08:00:00.000Z", 26), "2027-07-12T07:00:00.000Z");
  assert.equal(weeksOn("2027-01-11T08:00:00.000Z", -2), "2026-12-28T08:00:00.000Z");
});

test("search: any part of a name in any order, accents or not, classes and lessons", () => {
  const list = { students: [{ id: "1", name: "Quillby, Ada" }, { id: "2", name: "O'Brindle, Zoë" }, { id: "3", name: "Adamsholt, Quin" }], classes: [{ id: "c", name: "8A" }],
    lessons: [{ id: "L5", name: "Year 8, Unit 5, Lesson 1: Rounding" }, { id: "L15", name: "Year 8, Unit 15, Lesson 5: Area" }] };
  const ids = (typed) => find(list, typed).flatMap((g) => g.shown.map((r) => r.id)).join(" ");
  for (const [typed, hits] of [["ada", "1 3"], ["ada qu", "1 3"], ["quillby, ada", "1"], ["zoe", "2"], ["o'brin", "2"], ["brindle", "2"], ["8a", "c"], ["class 8a", "c"], ["unit 5 round", "L5"], ["unit 5", "L5 L15"], ["zzz", ""], [" , ", "1 2 3 c L5 L15"]]) assert.equal(ids(typed), hits, typed);
  const many = find({ students: Array.from({ length: 9 }, (_, i) => ({ id: String(i), name: `Ash, Kit${i}` })), classes: [], lessons: [] }, "ash");
  assert.deepEqual([many[0].shown.length, many[0].more], [6, 3], "the first six, and it says there are more");
});

test("names are shown first name first, as today", () => {
  assert.equal(firstLast("Quillby, Ada"), "Ada Quillby");
  assert.equal(firstLast("Ada"), "Ada");
});

test("every package is pinned to one exact version", () => {
  const p = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  for (const [name, v] of Object.entries({ ...p.dependencies, ...p.devDependencies })) assert.match(v, /^\d+\.\d+\.\d+$/, name);
});
