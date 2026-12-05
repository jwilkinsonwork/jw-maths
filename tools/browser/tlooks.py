import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for L in ("l9","l11","l12"):
            pg=await b.new_page(viewport={"width":1300,"height":900}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
            await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
            await pg.goto(f"file:///home/claude/web/out_{L}.html"); await pg.wait_for_timeout(900)
            if await pg.locator("text=Student: work").count(): await pg.click("text=Student: work"); await pg.wait_for_timeout(300)
            for sec in ("p1","p2"):
                await pg.click(f'#student .tabs button[data-sec="{sec}"]'); await pg.wait_for_timeout(250)
                qs = pg.locator('#secs .q:has([data-new])'); n = await qs.count()
                out=[]
                for i in range(n):
                    q=qs.nth(i); lb=q.locator('[data-ladder]')
                    if not await lb.count(): out.append('-'); continue
                    await lb.click(); await pg.wait_for_timeout(60)
                    marks = await q.evaluate("el=>[...el.querySelectorAll('mark.look')].map(m=>m.textContent.replace(/\\s+/g,' ').slice(0,14))")
                    await lb.click(); await pg.wait_for_timeout(40)
                    how = await q.locator('.helpbox .hb-t').inner_text() if await q.locator('.helpbox .hb-t').count() else ''
                    out.append(f"Q{i+1}:{len(marks)} marks [{'|'.join(marks)[:40]}] steps:{how[:34]}")
                print(L, sec); [print('   ', o) for o in out]
            print(L,'errors',errs); await pg.close()
        await b.close()
asyncio.run(main())
