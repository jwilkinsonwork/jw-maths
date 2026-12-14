# Builds a unit's test bank from each lesson's own question generators:
#  - the practice activity's question types (2 objectives x green/yellow/red x 3), each with many sets of numbers
#  - the extension drill at easy / medium / hard
# Each question keeps its answer parts (number, yes/no, choice), the zero to keep, the method hint, the answer, a worked
# solution where there is one, and a diagram where the question needs one (shapes). Written into out_<unit>-test.html.
import asyncio, re, json, sys
from playwright.async_api import async_playwright
UNIT = sys.argv[1]; LESSONS = sys.argv[2:]
JS = r"""() => {
  const plain = (t) => (typeof texPlain === "function" ? texPlain(t) : String(t || "")).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  const LV = { green: "easy", yellow: "medium", red: "hard" }, out = { easy: [], medium: [], hard: [] }, seen = new Set();
  const svgOf = (g) => { const s = g && (g.graph || g.spec); if (!s || !(s.shape || s.rl || s.ptab || s.rtab || s.dnl || s.bc || s.scatter || s.scats || s.bmod || s.pie || s.pies || s.tally || s.cards || s.tbl || s.poly || s.polys || s.bear || s.bears || s.circ || s.solid || s.net || s.ngrid || s.seq || s.pat || s.chain || s.dchain || s.tiles)) return ""; try { const css = getComputedStyle(document.documentElement); return graph(s, 320).replace(/var\(--([a-z0-9]+)\)/g, (m, n) => css.getPropertyValue("--" + n).trim() || m); } catch (e) { return ""; } };
  const partsOf = (ps) => { if (!Array.isArray(ps) || !ps.length) return null; const o = [];
    for (const p of ps) { if (!p || !["num", "yn", "choice", "ratio"].includes(p.t)) return null; const x = { t: p.t, v: p.v, l: plain(p.label || "") };
      if (p.t === "ratio") { if (!Array.isArray(p.v) || !p.v.every((y) => y > 0)) return null; if (p.form) x.form = p.form; }
      if (p.t === "num") { if (typeof p.v !== "number" || !isFinite(p.v)) return null; if (p.keep) x.k = String(p.keep); if (p.alt) x.alt = p.alt; }
      if (p.t === "choice") x.o = (p.opts || []).map(plain); o.push(x); } return o; };
  const bad = {};
  // the practice activity's question types
  L.cycles.forEach((cy, ci) => ["green", "yellow", "red"].forEach((t) => (cy.activity.tiers[t] || []).forEach((_, i) => {
    const slot = `${ci}-${t}-${i}`, hint = (window.__HINT || {})[slot] || ""; let n = 0;
    for (let seed = 1; seed < 1500 && n < 60; seed++) { let g; try { g = SIM.make(slot, seed * 7919); } catch (e) { continue; } if (!g) continue;
      const q = plain(g.q), parts = partsOf(g.parts), svg = svgOf(g), key = q + (svg ? "|" + svg : ""); if (!q || !parts) { bad[slot] = (bad[slot] || 0) + 1; continue; } if (seen.has(key)) continue; seen.add(key); n++; // the same words with a different graph is a different question
      const o = { s: slot, lo: ci + 1, q, p: parts, a: plain(g.a || "") }; if (g.parts && !parts) continue; if (hint) o.h = plain(hint); if (svg) o.svg = svg; out[LV[t]].push(o); } })));
  // the extension drill
  if (false) ["easy", "medium", "hard"].forEach((lv) => { let n = 0;
    for (let k = 0; k < 3000 && n < 40; k++) { let g; try { g = EXT.make(lv); } catch (e) { continue; } if (!g || !((typeof g.ans === "number" && isFinite(g.ans)) || (Array.isArray(g.ans) && g.t === "ratio"))) continue;
      const q = plain(g.q); if (!q || seen.has(q)) continue; seen.add(q); n++;
      const p = Array.isArray(g.ans) ? { t: "ratio", v: g.ans, l: "" } : { t: "num", v: g.ans, l: "" }; if (g.keep) p.k = String(g.keep); if (g.form) p.form = g.form;
      const o = { s: "x-" + q.replace(/£?\d[\d,]*(\.\d+)?%?/g, "#").slice(0, 60), lo: 0, q, p: [p], a: plain(g.keep || String(g.ans)), w: plain(g.work || "") }; const svg = svgOf(g); if (svg) o.svg = svg; out[lv].push(o); } });
  // Mind the Gap extras: types a level had none of (gap/<unit>_extra.js)
  const extra = [];
  if (window.GAPX && window.GAPX[L.id]) Object.entries(window.GAPX[L.id]).forEach(([key, fn]) => { let n = 0; const seenX = new Set();
    for (let k = 0; k < 2000 && n < 60; k++) { let g; try { g = fn(); } catch (e) { bad["x" + key] = String(e).slice(0, 80); break; } if (!g) continue;
      const q = plain(g.q), parts = partsOf(g.parts); if (!q || !parts) { bad["x" + key] = "parts"; continue; } if (seenX.has(q)) continue; seenX.add(q); n++;
      const [ci, t, lv] = key.split("-").map(Number); extra.push({ s: "g-" + key, lo: ci + 1, ci, t, lv, q, p: parts, a: plain(g.a || "") }); } });
  return { extra, bad, pairs: L.cycles.map((c) => c.pairs.map((p) => ({ change: plain(p.change || ''), method: p.method ? { title: plain(p.method.title || ''), steps: (p.method.steps || []).map((st) => st.map(plain)) } : null }))), id: L.id, title: plain(L.title), objectives: L.objectives.map((o) => plain(o.head)), easy: out.easy, medium: out.medium, hard: out.hard };
}"""
async def main():
    bank = {"unit": UNIT, "lessons": {}}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for l in LESSONS:
            pg = await b.new_page(); await pg.goto(f"file:///home/claude/web/out_{l}.html#student"); await pg.wait_for_timeout(800)
            src = open(f"/home/claude/web/out_{l}.html").read(); hb = src[src.index("const HINT = {"):] if "const HINT = {" in src else ""
            hints = {m.group(1): json.loads('"' + m.group(2) + '"') for m in re.finditer(r'"(\d+-(?:green|yellow|red)-\d+)":\s*\{[^"]*?\bt:\s*"((?:[^"\\]|\\.)*)"', hb[:200000])}
            await pg.evaluate("h => { window.__HINT = h; }", hints)
            import os
            xf = f"/home/claude/web/gap/{UNIT}_extra.js"
            if os.path.exists(xf): await pg.add_script_tag(content=open(xf).read().replace("const GAPX", "window.GAPX"))
            r = await pg.evaluate(JS); bank["lessons"][r["id"]] = r
            print(l, {k: (len(r[k]), len({x["s"] for x in r[k]})) for k in ("easy", "medium", "hard")}, "| svg:", sum(1 for k in ("easy", "medium", "hard") for x in r[k] if x.get("svg")))
            await pg.close()
        await b.close()
    js = json.dumps(bank, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    open(f"/home/claude/web/gap/{UNIT}_raw.json", "w").write(js)
    print("bank size", len(js))
asyncio.run(main())
