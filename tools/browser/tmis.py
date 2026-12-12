import asyncio
from playwright.async_api import async_playwright
SET = """(k) => { state.redoWas = { [k]: { id: 'x', q: 'q', a: '1', log: [{ v: ['9'], ok: false }] } }; REDO.list = [{ id: 'r1', parts: ['q:' + k], status: 'open' }]; delete (state.relearn || {})[k]; RELEARN.open(k); state.relearn[k].step = 3; RELEARN.open(k); }"""
# answer: pick right (True) or wrong (False) on whatever common mistake is showing, then press Next
PICK = """(ok) => { const b = document.querySelector('.rl-ov .rl-body'); const lines = [...b.querySelectorAll('[data-line]')], opts = [...b.querySelectorAll('[data-h]')];
  const k = Object.keys(state.relearn)[0], S = state.relearn[k], seq = S.k.seq; 
  if (lines.length) { const right = +[...lines].findIndex((x, i) => i === window.__wrong); }
  return [lines.length, opts.length, b.querySelector('.rl-mut').textContent]; }"""
async def run(pg, k, plan):
    await pg.evaluate(SET, k); await pg.wait_for_timeout(300); out = []
    for ok in plan:
        info = await pg.evaluate("""(ok) => { const b = document.querySelector('.rl-ov .rl-body'); if (!b.querySelector('.rl-hd h2') || !/Common mistakes/.test(b.querySelector('h2').textContent)) return 'LEFT: ' + b.querySelector('h2').textContent;
          const head = b.querySelector('.rl-hd .rl-mut').textContent, k = Object.keys(state.relearn)[0], S = state.relearn[k];
          const lines = [...b.querySelectorAll('[data-line]')], opts = [...b.querySelectorAll('[data-h]')];
          // which is right: read it from the lesson data the same way step 3 does
          const cy = L.cycles[1], POOL = (cy.miscons||[]).slice(0,2).map(m=>({t:'m',m})).concat(cy.hinge?[{t:'h',m:cy.hinge}]:[]).concat((cy.miscons||[]).slice(2).map(m=>({t:'m',m}))).concat((cy.mcqs||[]).map(m=>({t:'h',m})));
          const it = POOL[S.k.seq[S.k.i]], right = it.t === 'm' ? it.m.wrong : 'ABCD'.indexOf(it.m.ans), pick = ok ? right : (right + 1) % (lines.length || opts.length);
          (lines.length ? lines : opts)[pick].click(); const after = document.querySelector('.rl-ov .rl-no'); document.querySelector('.rl-ov [data-next]').click();
          return head + (after ? '  →  ' + after.textContent.slice(0, 60) : ''); }""", ok)
        out.append(("✓ " if ok else "✗ ") + info)
    out.append("now: " + await pg.evaluate("document.querySelector('.rl-ov .rl-body h2').textContent"))
    return out
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        pg = await (await b.new_context(viewport={"width": 1366, "height": 768})).new_page(); pg.on("pageerror", lambda x: errs.append(str(x)[:200]))
        await pg.goto("file:///tmp/bu/l58.html#student-p2"); await pg.wait_for_timeout(1200)
        for name, plan in [("all right", [1,1,1]), ("first wrong", [0,1,1]), ("last wrong", [1,1,0,1,1,1]), ("keeps getting it wrong", [0,0,0,0,0,0,0])]:
            print("==", name); [print("  ", x) for x in await run(pg, "a1-yellow-1", [bool(x) for x in plan])]
        print("errors:", errs[:4]); await b.close()
asyncio.run(main())
