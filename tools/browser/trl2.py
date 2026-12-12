import asyncio, sys
from playwright.async_api import async_playwright
LES = sys.argv[1:] or ["l12_rl.html"]
JS = """async (k) => { state.redoWas = state.redoWas || {}; state.redoWas[k] = { id: 'x', q: (QTEXT[k]||{}).q || 'q', a: '1', log: [{ v: ['9'], ok: false }] };
  if (/^tp-/.test(k) && PCHAIN.can(k)) { const f = PCHAIN.fresh(k, 1, ''); if (f) state.redoWas[k].gen = f; }
  REDO.list = [{ id: 'r' + k, parts: ['q:' + k], labels: {}, status: 'open' }];
  const can = RELEARN.can(k); if (!can) return k + ': cannot';
  RELEARN.open(k); const S = state.relearn[k]; S.step = 4; RELEARN.open(k);
  const out = []; for (let i = 0; i < 4; i++) { const q = document.querySelector('.rl-ov .q[data-key]'); if (!q) { out.push('none:' + document.querySelector('.rl-body').innerText.slice(0,60)); break; } const kk = q.dataset.key; out.push(kk + ' ' + q.querySelector('.qt').innerText.slice(0, 50).replace(/\\n/g,' '));
    S.q.n++; RELEARN.open(k); }
  S.step = 5; RELEARN.open(k); const h = document.querySelector('.rl-ov .q[data-key]'); out.push('push: ' + (S.pushOn ? (h ? h.querySelector('.qt').innerText.slice(0,50).replace(/\\n/g,' ') : 'none') : 'off'));
  document.querySelectorAll('.rl-ov').forEach(x => x.remove()); delete state.relearn[k]; return k + ' →\\n    ' + out.join('\\n    '); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        for f in LES:
            pg = await (await b.new_context(viewport={"width": 1366, "height": 768})).new_page(); pg.on("pageerror", lambda x: errs.append(f + ": " + str(x)[:200]))
            await pg.goto("file:///tmp/bu/" + f + "#student-p1"); await pg.wait_for_timeout(1200)
            await pg.evaluate("['practice','exit','p1','p2'].forEach(s => { const t = document.querySelector(`#student .tabs button[data-sec=\"${s}\"]`); if (t) t.click(); })")
            for k in ["a1-yellow-1", "tp-bronze-0", "tp-gold-1", "exA0", "a0-red-2"]:
                try: print(f, await pg.evaluate(JS, k))
                except Exception as e: print(f, k, "ERR", str(e)[:200])
        print("errors:", errs[:5]); await b.close()
asyncio.run(main())
