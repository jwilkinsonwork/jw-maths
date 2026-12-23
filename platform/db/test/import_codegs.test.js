// The importer's list of tabs and columns must be exactly what today's Code.gs writes.
// Reads src/live/Code.gs (never changes it): if Code.gs gains a tab or a column, this fails until the importer follows.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { TABS, HANDIN_LOG, FIRST_SCHOOL, FIRST_SCHOOL_PERMS, PASS_MARK, classPassMark } from "../import/codegs.js";

const code = readFileSync(fileURLToPath(new URL("../../../src/live/Code.gs", import.meta.url)), "utf8");
const arrayAfter = (re) => {
  const m = re.exec(code);
  return m ? JSON.parse(m[1]) : null;
};

// the columns Code.gs gives each tab when it makes it
function codeHeaders() {
  const out = {};
  for (const m of code.matchAll(/sheetOf\("([^"]+)",\s*([A-Z_]+)\)/g)) {
    const cols = arrayAfter(new RegExp(`\\b${m[2]}\\s*=\\s*(\\[[^\\]]*\\])`));
    assert.ok(cols, `Code.gs: no column list ${m[2]} for "${m[1]}"`);
    if (out[m[1]]) assert.deepEqual(out[m[1]], cols, `Code.gs gives "${m[1]}" two different column lists`);
    out[m[1]] = cols;
  }
  out.Classes = arrayAfter(/setName\("Classes"\);\s*c\.appendRow\((\[[^\]]*\])\)/);
  out.Books = arrayAfter(/insertSheet\("Books"\)\.appendRow\((\[[^\]]*\])\)/);
  out.Students = arrayAfter(/insertSheet\("Students"\);\s*sh\.appendRow\((\[[^\]]*\])\)/);
  return out;
}

test("every tab Code.gs writes has exactly Code.gs's columns, in order", () => {
  const fromCode = codeHeaders();
  for (const [tab, cols] of Object.entries(fromCode)) {
    assert.ok(cols, `Code.gs: couldn't find the columns for "${tab}"`);
    assert.deepEqual(TABS[tab], cols, `"${tab}": the importer's columns differ from Code.gs's`);
  }
  assert.deepEqual(Object.keys(TABS).sort(), Object.keys(fromCode).sort(), "the importer's tabs differ from the tabs Code.gs makes");
});

test("every tab name Code.gs reads or writes is one the importer knows", () => {
  const names = new Set([...code.matchAll(/(?:sheetOf|getSheetByName|insertSheet)\("([^"]+)"/g)].map((m) => m[1]));
  for (const n of names) assert.ok(TABS[n], `Code.gs uses a tab the importer doesn't know: "${n}"`);
});

test("the Hand-in log's columns are Code.gs's", () => {
  assert.deepEqual(HANDIN_LOG, arrayAfter(/getSheets\(\)\[0\]\.appendRow\((\["Time", "Lesson"[^\]]*\])\)/));
});

test("the first school, and its teachers' permissions while the page was never saved, are Code.gs's", () => {
  assert.equal(FIRST_SCHOOL, /const S1 = "([^"]+)";/.exec(code)[1]);
  const [, first, others] = /if \(!P\) P = SCH === S1 \? (\{.*?\}) : (\{.*?\});/.exec(code);
  const read = (js) => JSON.parse(js.replace(/([{,]\s*)(\w+):/g, '$1"$2":'));
  assert.deepEqual(read(first), FIRST_SCHOOL_PERMS);
  assert.deepEqual(read(others), { roles: {}, people: {} });
});

test("the pass mark is Code.gs's: the same default, and a class's own read the same way", () => {
  const [, js] = /\bthr: (r\.thr === [^,]+?Math\.max\(0, Math\.min\(100, [^)]*\)\)),/.exec(code);
  const codeGs = new Function("r", `return ${js};`); // the expression as Code.gs has it
  assert.equal(codeGs({}), PASS_MARK);
  for (const thr of [undefined, null, 0, 1, 40, 60, 100, 140, -5, "45", "x"]) assert.equal(classPassMark(thr) ?? PASS_MARK, codeGs({ thr }), String(thr));
});
