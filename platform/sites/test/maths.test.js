// Maths on the sites must look exactly as it does in the lessons.
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { createRequire } from "node:module";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { build } from "vite";
import { mathsWith } from "../src/shared/mathsWith.js";
import { clean, open, signIn } from "./browser.js";
import { PIECES, siteConfig, TOTEX } from "../vite.config.js";

const require = createRequire(import.meta.url), { pieces } = require(PIECES), src = new URL("../../../src/", import.meta.url);
const katex = (() => { const m = { exports: {} }; new Function("module", "exports", readFileSync(new URL("../../design/katex/katex.min.js", import.meta.url), "utf8"))(m, m.exports); return m.exports; })();

// The lessons' own tex(), and its toTex while that's still in lesson.html, cut out of the page and run here
const page = readFileSync(new URL("lesson.html", src), "utf8");
const cut = (from, to) => { const a = page.indexOf(from), b = page.indexOf(to, a); if (a < 0 || b < 0) throw new Error(`src/lesson.html has moved: can't find ${from}`); return page.slice(a, b); };
const inPage = page.includes("\nfunction toTex(") ? cut("const FR = {", "function tex(") : null;
const lessons = vm.runInNewContext(`${cut("const esc = ", "\n")}\n${inPage ?? "const toTex = shared;"}\n${cut("function tex(", "// ---------- graphs as SVG")}\n({ tex, toTex })`,
  { MF: { pieces }, window: { katex }, katex, shared: existsSync(TOTEX) ? require(TOTEX).toTex : null });

test("the lessons' toTex is in its own file, src/shared/totex.js, for the sites to use", () => {
  assert.ok(existsSync(TOTEX), "WAITING FOR THE LESSONS CHAT, not a fault here. src/shared/totex.js doesn't exist yet. Until the lessons chat moves toTex out of src/lesson.html into it, the sites show maths in the plain maths font instead of KaTeX. This test passes by itself once the file is there.");
  const { toTex } = require(TOTEX);
  assert.equal(typeof toTex, "function", "src/shared/totex.js is there, but doesn't end with: module.exports = { toTex };");
  assert.equal(toTex("3x² − ⅔"), "3x^{2} - \\tfrac{2}{3}");
});

test("the sites draw every line of every lesson as the lesson does", () => {
  const ours = mathsWith({ pieces, toTex: lessons.toTex, katex }), lines = new Set();
  for (const f of readdirSync(src).filter((f) => f.endsWith(".lesson.js"))) {
    for (const [text] of readFileSync(new URL(f, src), "utf8").matchAll(/"(?:[^"\\\n]|\\.)+"/g)) { try { const s = JSON.parse(text); if (!s.includes("\n")) lines.add(s); } catch { /* not a line of text */ } }
  }
  const maths = [...lines].filter((s) => pieces(s).some((p) => p.math));
  assert.ok(maths.length > 2000, `only ${maths.length} lines with maths found`);
  for (const s of maths) assert.equal(ours(s), lessons.tex(s), s);
});

test("without KaTeX, or without toTex, the maths still shows, and nothing typed can become part of the page", () => {
  const plain = mathsWith({ pieces, toTex: null, katex: null });
  assert.equal(plain("Solve 3x + 4 = 10"), 'Solve <span class="ds-maths">3x + 4 = 10</span>');
  for (const draw of [plain, mathsWith({ pieces, toTex: lessons.toTex, katex })]) assert.doesNotMatch(draw('<img src=x onerror="alert(1)"> 3x + 1'), /<img/);
});

test("a built page draws maths with KaTeX, from our own site, once toTex has its own file", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "sites-maths-"));
  try {
    const totex = inPage ? path.join(dir, "totex.cjs") : TOTEX;
    if (inPage) writeFileSync(totex, `${inPage}\nmodule.exports = { toTex };\n`); // the file the lessons chat will make, from today's code
    await build(siteConfig("staff", { outDir: path.join(dir, "out/staff"), totex }));
    // no lesson on Home has maths in its name yet, so give one some
    const assets = path.join(dir, "out/staff/assets"), main = readdirSync(assets).map((f) => path.join(assets, f)).find((f) => /index-.*\.js$/.test(f)), code = readFileSync(main, "utf8"), name = "Unit 5, Lesson 6: Rounding to one significant figure";
    assert.ok(code.includes(name));
    writeFileSync(main, code.replaceAll(name, "Unit 5, Lesson 6: Solve 3x² + 1 = 28"));
    const site = await open(path.join(dir, "out"));
    try {
      const p = await site.page(); await signIn(p, "Robin Tallowmere");
      const next = p.getByRole("article", { name: "Class 8A" }).locator("b").first();
      await next.locator(".katex").waitFor();
      assert.equal(await next.locator("annotation").textContent(), "3x^{2} + 1 = 28");
      assert.equal(await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].some((f) => f.family.replaceAll('"', "") === "KaTeX_Main" && f.status === "loaded"); }), true);
      clean(p);
    } finally { await site.stop(); }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
