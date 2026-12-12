# Builds the Do Now recap bank: for every lesson, each auto-marked question a class can get wrong (L.O. activity questions,
# problem solving, practice questions that can be regenerated, exit ticket A), as a few versions with new numbers (or the original
# where there's no generator). Code.gs picks the class's mistakes from this, so any lesson's Do Now can show any earlier lesson's question.
# Run: python3 tools/recap_bank.py  (needs the lessons built: out_<id>.html). Writes recap_bank.json.
import asyncio, json, sys, re
from playwright.async_api import async_playwright
W = '/home/claude/web/'
sys.path.insert(0, W)
PAGES = re.search(r"PAGES = (\[.*?\])", open(W + 'publish.py').read()).group(1)
PAGES = json.loads(PAGES.replace("'", '"'))
NVER = 3  # versions with new numbers per question: one for each time it can come back
JS = r"""(NVER) => {
  const out = [], seedOf = (k, j) => { let x = 7; for (const c of k) x = (x * 31 + c.charCodeAt(0)) % 9973; return 500 + x * 7 + j * 131; };
  const clean = (Q) => { if (!Q || !Q.q || !Array.isArray(Q.parts) || !Q.parts.length) return null; if (!Q.parts.every((p) => p && (["num", "choice", "text", "ratio", "yn"].indexOf(p.t) >= 0))) return null;
    const o = { q: String(Q.q), a: String(Q.a == null ? "" : Q.a), p: Q.parts }; if (Q.graph) o.g = Q.graph; if (Q.line) o.line = Q.line; return o; };
  const vers = (make) => { const v = [], seen = new Set(); for (let j = 0; j < 40 && v.length < NVER; j++) { let Q = null; try { Q = clean(make(j)); } catch (e) { Q = null; } if (Q && !seen.has(Q.q + "|" + Q.a)) { seen.add(Q.q + "|" + Q.a); v.push(Q); } } return v; };
  L.cycles.forEach((cy, ci) => {
    ["green", "yellow", "red"].forEach((t) => (cy.activity.tiers[t] || []).forEach((qq, i) => { const k = `a${ci}-${t}-${i}`, slot = `${ci}-${t}-${i}`;
      let v = []; if (typeof SIM === "object" && SIM && SIM.make) v = vers((j) => SIM.make(slot, seedOf(k, j)));
      const orig = clean({ q: qq.qText || qq.q, a: qq.a, parts: CHECKS.activity[ci][t][i], graph: qq.graph, line: qq.line });
      if (!v.length && orig && !/the diagram|the graph below|shown below/i.test(orig.q)) v = [orig];
      if (v.length) out.push({ k, l: `L.O.${ci + 1} ${t} Q${i + 1}`, lo: ci + 1, v }); }));
    if (cy.problem && CHECKS.problem && CHECKS.problem[ci]) { const o = clean({ q: cy.problem.qText || cy.problem.q, a: cy.problem.a, parts: CHECKS.problem[ci], graph: cy.problem.graph }); if (o && o.p.length <= 3 && !/the diagram|shown below/i.test(o.q)) out.push({ k: `prob${ci}`, l: `L.O.${ci + 1} problem solving`, lo: ci + 1, v: [o] }); }
  });
  if (L.tiered && typeof PCHAIN === "object") Object.keys(L.tiered).forEach((tier) => L.tiered[tier].forEach((it, i) => { const k = `tp-${tier}-${i}`; if (!PCHAIN.can || !PCHAIN.can(k)) return;
    const v = vers((j) => { const f = PCHAIN.fresh(k, 60 + j * 7, it.q || ""); return f ? PCHAIN.build(k, f) : null; });
    if (v.length) out.push({ k, l: `Practice ${tier} Q${i + 1}`, v }); }));
  (L.exitA || []).forEach((it, i) => { const o = clean({ q: it.qText || it.q, a: it.a, parts: (CHECKS.exitA || [])[i], graph: it.graph, line: it.line }); if (o && !/the diagram|shown below/i.test(o.q)) out.push({ k: `exA${i}`, l: `Exit ticket Q${i + 1}`, lo: i + 1, v: [o] }); });
  return { id: L.id, title: L.title, unit: L.unit || "", items: out };
}"""
async def main():
    only = sys.argv[1:] or PAGES
    bank = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await (await b.new_context()).new_page()
        for pid in only:
            errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:120]))
            await pg.goto("file://" + W + f"out_{pid}.html"); await pg.wait_for_timeout(400)
            try: r = await pg.evaluate(JS, NVER)
            except Exception as e: print(pid, "FAILED", str(e)[:200]); continue
            bank[pid.upper()] = {"t": r["title"], "u": r["unit"], "i": {x["k"]: {"l": x["l"], "v": x["v"]} for x in r["items"]}}
            print(pid, len(r["items"]), "questions", sum(len(x["v"]) for x in r["items"]), "versions")
        await b.close()
    old = {}
    try: old = json.load(open(W + 'recap_bank.json'))
    except Exception: pass
    old.update(bank)
    s = json.dumps(old, separators=(",", ":"), ensure_ascii=False)
    open(W + 'recap_bank.json', 'w').write(s); print("recap_bank.json", len(s), "bytes")
asyncio.run(main())
