import asyncio, sys
from playwright.async_api import async_playwright
SOLVE = r"""(el, k) => {
  const x = el.__bu, s = x.Q.steps[k], f = (v) => { const sg = v < 0 ? '-' : '', a = Math.abs(v); for (const d of [1,2,3,4,5]) { const t = a*d; if (Math.abs(t-Math.round(t))<1e-9) return d===1 ? sg+Math.round(t) : sg+Math.round(t)+'/'+d; } return String(v); };
  const ans = (d) => d.kind === 'eq' ? (d.x !== undefined ? 'x=' + f(d.x) : (d.m === 0 ? 'y=' + f(d.c) : 'y=' + f(d.m) + 'x+' + f(d.c))) : d.kind === 'pick' ? String(typeof d.ans === 'function' ? d.ans(x) : d.ans) : f(typeof d.ans === 'function' ? d.ans(x) : d.ans);
  if (s.kind === 'page') return s.lines.map(ans);
  return [s.kind, s.kind === 'tri' ? null : ans(s)];
}"""
async def main(L):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":1300,"height":950}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto(f"file:///home/claude/web/out_{L}.html"); await pg.wait_for_timeout(900)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(900)
        if await pg.locator("text=Student: work").count(): await pg.click("text=Student: work"); await pg.wait_for_timeout(300)
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(400)
        for i in range(8):
            cd = pg.locator('#student .bu-card').nth(i); await pg.wait_for_timeout(650)
            ns = await cd.locator('.bu-step').count()
            for k in range(ns):
                row = cd.locator('.bu-step').nth(k); kind = await cd.evaluate("(el,k)=>el.__bu.Q.steps[k].kind", k)
                if kind == 'tri':
                    await cd.evaluate("(el,k)=>{const G=el.__bu.G;const L=G.lattice();G.pick(L[1]);G.pick(L[2])}", k); await pg.wait_for_timeout(100); continue
                a = await cd.evaluate(SOLVE, k)
                if kind == 'page':
                    await row.locator('.pg-bar .ty').click(); ins = row.locator('.pg-ty input')
                    for j, v in enumerate(a): await ins.nth(j).fill(v)
                    await row.locator('.pg-bar .go').click(); await pg.wait_for_timeout(150); continue
                if kind == 'pick':
                    await row.locator(f'.bu-pick[data-v="{a[1]}"]').click(); await pg.wait_for_timeout(120); continue
                await row.locator('input').fill(a[1]); await row.locator('button', has_text='Check').click(); await pg.wait_for_timeout(120)
                if 'done' not in (await row.get_attribute('class')): print(f'  card {i+1} step {k+1} NOT accepted: {a[1]!r} ->', (await row.locator('.bu-fb').inner_text())[:90])
            done = await cd.locator('.bu-end').count()
            print(L, 'card', i+1, 'done' if done else 'NOT DONE', '|', (await cd.locator('.bu-q').inner_text()).replace('\n',' ')[:90])
            if i in (4,7): await pg.screenshot(path=f'/tmp/bu/{L}_c{i+1}.png')
            if i < 7 and done: await cd.locator('[data-next]').click()
            if not done: break
        print(L, 'errors', errs); await b.close()
asyncio.run(main(sys.argv[1]))
