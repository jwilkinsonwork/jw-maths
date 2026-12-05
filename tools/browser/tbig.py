import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for L in ("l9","l10","l11","l12"):
            pg=await b.new_page(viewport={"width":1400,"height":860}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
            await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
            await pg.goto(f"file:///home/claude/web/out_{L}.html"); await pg.wait_for_timeout(900)
            await pg.click("text=Teacher: present"); await pg.wait_for_timeout(300)
            idx=await pg.evaluate("[...document.querySelectorAll('.slide')].findIndex(s=>s.querySelector('[data-buildup]'))")
            await pg.evaluate(f"show({idx})"); await pg.wait_for_timeout(300)
            await pg.evaluate("(()=>{const h=document.querySelector('[data-buildup]');mountBuildUp(h,BUILDUP[0],{big:true,store:{load:()=>({done:8}),save(){}}})})()")
            await pg.wait_for_timeout(500)
            for i in range(8): await pg.locator('[data-buildup] .bu-dot').nth(i).click(); await pg.wait_for_timeout(120)
            res = await pg.evaluate("(()=>[...document.querySelectorAll('[data-buildup] .bu-card')].map((c,i)=>{ if(!c.__bu) return '-'; return c.scrollHeight - c.clientHeight }))()")
            print(L, 'slide', idx+1, 'overflow per built card:', res, errs)
            await pg.close()
        await b.close()
asyncio.run(main())
