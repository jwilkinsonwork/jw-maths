import asyncio, sys
from playwright.async_api import async_playwright
SIZES=[("Chromebook",1366,640,False),("Chromebook in Sites embed",1280,560,False),("small Chromebook",1180,520,False),("phone",390,740,True),("tablet portrait",820,1100,True)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for L in sys.argv[1:]:
          for name,w,h,touch in SIZES:
            ctx=await b.new_context(viewport={"width":w,"height":h},has_touch=touch,is_mobile=touch); pg=await ctx.new_page(); errs=[]
            pg.on("pageerror",lambda e:errs.append(str(e)))
            await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
            await pg.goto(f"file:///home/claude/web/out_{L}.html"); await pg.wait_for_timeout(700)
            await pg.click('#student .tabs button[data-sec="draw"]'); await pg.wait_for_timeout(1200)
            r=await pg.evaluate("""(()=>{const p=document.querySelector('#student .dg-paper').getBoundingClientRect(), t=document.querySelector('#student .tabs').getBoundingClientRect(), e=document.querySelector('#student .dg-eqtop'), er=e.getBoundingClientRect(); return {top:Math.round(p.top),bottom:Math.round(p.bottom),w:Math.round(p.width),tabsBottom:Math.round(t.bottom),eqTop:getComputedStyle(e).display!=='none'?Math.round(er.top):null,eq:e.textContent.trim().slice(0,30),vh:innerHeight}})()""")
            ok = r['top']>=r['tabsBottom']-1 and r['bottom']<=r['vh']
            print(f"{L} {name:26s} grid {r['w']}px, top {r['top']} (bars end {r['tabsBottom']}), bottom {r['bottom']}/{r['vh']} -> {'FITS' if ok else 'DOES NOT FIT'}" + (f" | equation above: {r['eq']}" if r['eqTop'] is not None else ""), errs or "")
            if L=="l10": await pg.screenshot(path=f"/tmp/bu/fit_{name.split()[0]}_{w}.png")
            await ctx.close()
        await b.close()
asyncio.run(main())
