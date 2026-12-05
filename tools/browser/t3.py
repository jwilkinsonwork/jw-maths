import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":1400,"height":860}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l10.html"); await pg.wait_for_timeout(1000)
        await pg.click("text=Teacher: present"); await pg.wait_for_timeout(400)
        idx=await pg.evaluate("[...document.querySelectorAll('.slide')].findIndex(s=>s.querySelector('[data-buildup]'))")
        await pg.evaluate(f"show({idx})"); await pg.wait_for_timeout(500)
        await pg.evaluate("(()=>{const h=document.querySelector('[data-buildup]');mountBuildUp(h,BUILDUP[0],{big:true,store:{load:()=>({done:5}),save(){}}})})()")
        await pg.wait_for_timeout(700)
        # solve steps on card 6 to show all 5 rows active/done
        cd = pg.locator('[data-buildup] .bu-card').nth(5)
        c = await cd.evaluate("el=>el.__bu.Q.line.c")
        await cd.locator('.bu-step').nth(0).locator('input').fill(str(c)); await cd.locator('.bu-step').nth(0).locator('button').click()
        await pg.evaluate("(()=>{const el=document.querySelectorAll('[data-buildup] .bu-card')[5];const G=el.__bu.G;const L=G.lattice();const a=L[Math.floor(L.length/2)-1],b=L[Math.floor(L.length/2)];G.pick(a);G.pick(b)})()")
        await pg.wait_for_timeout(300)
        r = await cd.evaluate("el=>el.__bu.G.tri.run"); await cd.locator('.bu-step').nth(2).locator('input').fill(str(r)); await cd.locator('.bu-step').nth(2).locator('button').click()
        r = await cd.evaluate("el=>el.__bu.G.tri.rise"); await cd.locator('.bu-step').nth(3).locator('input').fill(str(r)); await cd.locator('.bu-step').nth(3).locator('button').click()
        await cd.locator('.bu-step').nth(4).locator('input').fill('7'); await cd.locator('.bu-step').nth(4).locator('button').click()
        await pg.wait_for_timeout(300); await pg.screenshot(path="/tmp/bu/t6.png")
        print('overflow', await pg.evaluate("(()=>{const v=document.querySelector('[data-buildup] .bu-card:nth-child(6)');return [v.scrollHeight, v.clientHeight]})()"))
        print(errs); await b.close()
asyncio.run(main())
