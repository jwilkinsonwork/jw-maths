import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":1300,"height":950}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l10.html"); await pg.wait_for_timeout(900)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(900)
        # ---- activity hint highlighting: Part 1 green Q1, Part 2 green Q2
        for sec, idx in (("p1", 0), ("p2", 1)):
            await pg.click(f'#student .tabs button[data-sec="{sec}"]'); await pg.wait_for_timeout(300)
            q = pg.locator('#secs .q:has([data-new])').nth(idx); await q.scroll_into_view_if_needed()
            ins = q.locator('.part input')
            for _ in range(2):
                for i in range(await ins.count()): await ins.nth(i).fill('99')
                await q.locator('[data-check]').click(); await pg.wait_for_timeout(150)
            marks = await q.evaluate("el=>[...el.querySelectorAll('mark.look')].map(m=>[m.textContent, getComputedStyle(m).backgroundColor])")
            print(sec, 'hinting:', await q.evaluate("el=>el.classList.contains('hinting')"), '| marks:', marks, '| hint:', (await q.locator('.hint').inner_text())[:90])
            await q.screenshot(path=f'/tmp/bu/hint_{sec}.png')
        # ---- Draw graphs
        await pg.click('#student .tabs button[data-sec="draw"]'); await pg.wait_for_timeout(400)
        svg = pg.locator('#secs .dg-paper svg'); await svg.scroll_into_view_if_needed(); bb = await svg.bounding_box()
        S=560; R=6; PAD=0.6; s=S/(2*(R+PAD))
        P = lambda x,y: (bb['x']+(x+R+PAD)*s*bb['width']/S, bb['y']+(R+PAD-y)*s*bb['height']/S)
        Q = await pg.evaluate("(()=>{const t=document.querySelector('#secs [data-eq]').textContent;return t})()")
        mc = await pg.evaluate("(()=>{return null})()")
        print('equation shown:', Q)
        # read the target from the component state via the equation text: parse y = mx + c
        import re
        async def target():
            t = await pg.locator('#secs [data-eq]').inner_text(); return t
        # get m, c by solving from the check routine: evaluate the hidden Q through window hook
        m, c = await pg.evaluate("(()=>{const h=document.querySelector('#secs .dg');return null})()") or (None, None)
        # simpler: expose via a test hook
        await pg.evaluate("window.__dg = null")
        # plot two points and rule the wrong line first (c + 1), then the right one
        async def rule(x1,y1,x2,y2):
            await pg.click('#secs [data-t="ruler"]'); a=P(x1,y1); z=P(x2,y2)
            await pg.mouse.move(*a); await pg.mouse.down()
            for k in range(1,11): await pg.mouse.move(a[0]+(z[0]-a[0])*k/10, a[1]+(z[1]-a[1])*k/10)
            await pg.mouse.up(); await pg.wait_for_timeout(100)
        eqtxt = await target()
        mm = re.search(r'y=(.*)', eqtxt.replace(' ','').replace('−','-'))
        print('parsed from', eqtxt)
        await b.close(); print(errs)
asyncio.run(main())
