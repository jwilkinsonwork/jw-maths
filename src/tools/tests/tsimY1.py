import asyncio
from playwright.async_api import async_playwright
JS = """() => { const out = {}; const slots = []; ['0','1'].forEach(c => ['green','yellow','red'].forEach(t => [0,1,2,3,4].forEach(i => slots.push(`${c}-${t}-${i}`))));
  for (const s of slots) { let bad = [], n = 0, seen = new Set();
    for (let v = 0; v < 300; v++) { const q = SIM.make(s, v); if (!q) { bad.push('null'); continue; } n++; seen.add(q.q);
      for (const p of q.parts) { if (['choice', 'coords', 'eq', 'yn'].includes(p.t)) { if (p.t === 'coords' && p.set && checkPart(p, q.a) !== true) bad.push('set≠a ' + q.a); continue; } const x = +p.v; if (!Number.isFinite(x)) bad.push('nan ' + q.q.slice(0,40)); if (/Bearing/.test(p.label) && (x < 0 || x >= 360)) bad.push('brg ' + x); if (/Angle/.test(p.label) && (x <= 0 || x > 180)) bad.push('ang ' + x + ' ' + q.q.slice(0, 60));
        const VF = {'½': 1/2, '⅓': 1/3, '⅔': 2/3, '¼': 1/4, '¾': 3/4, '⅕': 1/5, '⅖': 2/5, '⅗': 3/5, '⅘': 4/5, '⅙': 1/6, '⅚': 5/6, '⅛': 1/8, '⅜': 3/8, '⅝': 5/8, '⅞': 7/8}; const A = String(q.a).replace(/−/g, '-').replace(/(\\d),(?=\\d{3})/g, '$1'), digits = [...A.matchAll(/(-?)(\\d+(?:\\.\\d+)?)(?:\\/(\\d+))?/g)].map(m => (m[1] ? -1 : 1) * (m[3] ? m[2] / m[3] : +m[2])).concat([...A.matchAll(/(-?)([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])/g)].map(m => (m[1] ? -1 : 1) * VF[m[2]])); if (!digits.some(d => Math.abs(d - x) < 1e-9)) bad.push('a≠parts ' + q.a + ' vs ' + x); }
      if (q.graph) { try { graph(q.graph, 300); } catch (e) { bad.push('graph ' + e.message); } } }
    out[s] = [n, seen.size, bad.slice(0, 3)]; }
  const h = SIM.hint('1-red-3'); out.hint = !!(h && h.hint);
  return out; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(); errs = []
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.goto("file:///home/claude/web/out_y7-u1-l1.html#student"); await pg.wait_for_timeout(1500)
        r = await pg.evaluate(JS)
        for k, v in r.items(): print(k, v)
        # extension and follow-along
        print("ext", await pg.evaluate("['easy','medium','hard'].map(l => { const q = EXT.make(l); return q && [q.ans, q.q.slice(0, 60)]; })"))
        print("errors", errs[:3]); await b.close()
asyncio.run(main())
