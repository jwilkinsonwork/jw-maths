import asyncio, sys
from playwright.async_api import async_playwright
LID=sys.argv[1]; START=int(sys.argv[2])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg=await b.new_page(viewport={"width":1280,"height":720}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto(f"file:///home/claude/web/out_{LID}.html#teacher"); await pg.wait_for_timeout(1200)
        seen=set(); k=0
        for i in range(200):
            cur = await pg.evaluate("(document.querySelector('.slide.active, .slide.on, .slide.cur')||{}).dataset ? [...document.querySelectorAll('.slide')].findIndex(s=>getComputedStyle(s).display!=='none'&&s.getBoundingClientRect().width>0) : -1")
            if cur not in seen:
                seen.add(cur)
                if cur >= START: await pg.wait_for_timeout(500); await pg.screenshot(path=f"/tmp/bu/sl2/{cur:03d}.png"); k+=1
            await pg.keyboard.press("ArrowRight"); await pg.wait_for_timeout(120)
        print("shots", k, "errors", errs); await b.close()
asyncio.run(main())
