import asyncio
from playwright.async_api import async_playwright
async def ctxk(b, **kw):  # a computer where the teacher key has been accepted, so the older tests can use the typed-name join
    c = await b.new_context(**kw); await c.add_init_script("try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){} document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})})"); return c

async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for L in (__import__("sys").argv[1:] or ["l9","l10","l11","l12","u5-l1","u5-l2","u5-l3","u5-l4","u5-l5"]):
            ctx=await ctxk(b, viewport={"width":390,"height":800},has_touch=True,is_mobile=True); pg=await ctx.new_page(); errs=[]
            pg.on("pageerror",lambda e:errs.append(str(e)))
            await pg.goto(f"file:///home/claude/web/out_{L}.html"); await pg.wait_for_timeout(800)
            secs = await pg.evaluate("[...document.querySelectorAll('#student .tabs button[data-sec]')].map(b=>b.dataset.sec)")
            wide=[]
            for s in secs:
                await pg.click(f'#student .tabs button[data-sec="{s}"]'); await pg.wait_for_timeout(250)
                w=await pg.evaluate("document.documentElement.scrollWidth")
                if w>392: wide.append((s,w))
            await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(200)
            n=await pg.locator('#secs [data-np]').count()
            await pg.locator('#secs [data-np]').first.click(); await pg.wait_for_timeout(300)
            r=await pg.evaluate("document.querySelector('.np-win').getBoundingClientRect().right")
            print(L, "tabs:",len(secs),"| too wide:",wide,"| notepad buttons in Part 1:",n,"| notepad right edge:",round(r),"| errors:",errs)
            await ctx.close()
        await b.close()
asyncio.run(main())
