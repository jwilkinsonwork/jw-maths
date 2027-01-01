// npm run lesson-ids: fails when a lesson published in dist/manifest.json has no lesson ID yet, or no unit in units.json,
// and says which. Needs no database. The testing site still shows such a lesson (platform/hosting/build_site.py), but it
// can't be saved, imported or listed until it has its line in lesson_ids.json. test/published_ids.test.js runs this too.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { readNames } from "./names.js";
import { sortPages } from "./units.js";

const MANIFEST = new URL("../../../dist/manifest.json", import.meta.url);

// pages: today's names for them, as the manifest has them. -> what's missing, one line for each page
export function missingIds(pages, names = readNames(), sort = sortPages) {
  const { lessons, gap, test, unknown } = sort(pages);
  return [
    ...unknown.map((page) => `${page}: no unit in units.json says this page is its own. Add the unit to units.json, and the unit and its lessons to lesson_ids.json`),
    ...lessons.filter(({ page }) => !names.lesson(page)).map(({ page, unit, place }) => `${page}: no lesson ID. Add "${page.toUpperCase()}": "${unit}-L${place}" to lesson_ids.json`),
    ...[...gap, ...test].filter(({ page }) => !names.unit(page.replace(/-(gap|test)$/, ""))).map(({ page, unit }) => `${page}: no unit ID. Add "${page.replace(/-(gap|test)$/, "").toUpperCase()}": "${unit}" to lesson_ids.json`),
  ];
}
export const published = () => Object.keys(JSON.parse(readFileSync(MANIFEST, "utf8")).files);

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const pages = published(), missing = missingIds(pages);
  if (missing.length) {
    console.error(`Published with no ID on the new platform (${missing.length}):\n${missing.map((m) => `  ${m}`).join("\n")}\nAn ID never changes, so check the unit and number first.`);
    process.exit(1);
  }
  console.log(`All ${sortPages(pages).lessons.length} published lessons have their ID.`);
}
