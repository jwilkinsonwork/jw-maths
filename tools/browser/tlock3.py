import asyncio
from playwright.async_api import async_playwright
async def ctxk(b, **kw):  # a computer where the teacher key has been accepted, so the older tests can use the typed-name join
    c = await b.new_context(**kw); await c.add_init_script("try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){} document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})})"); return c

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]
        S = await (await ctxk(b, viewport={"width":1280,"height":800})).new_page(); S.on("pageerror", lambda x: errs.append(str(x)))
        await S.goto("file:///tmp/bu/l5_live.html#student-donow"); await S.wait_for_timeout(800)
        await S.locator('#secs .q[data-key="dn0"] [data-np]').first.click(); await S.wait_for_timeout(400)
        await S.click('.np-ov [data-tool="type"]'); ta = S.locator(".np-ov textarea"); await ta.click(); await S.keyboard.type("60 x 400 = 24000"); await S.wait_for_timeout(200)
        await S.evaluate("NP.got('dn0', { s: [{ c: '#1E8E3E', w: 3, p: [300, 60, 360, 90] }], w: [], at: Date.now() })"); await S.wait_for_timeout(300)
        await ta.click(); await S.keyboard.press("End"); 
        for i in range(6): await S.keyboard.press("Backspace")
        print("after deleting marked typing:", repr(await ta.input_value()))
        await S.keyboard.type("\nCorrection: 24,000"); await S.wait_for_timeout(100)
        print("adding a correction:", repr(await ta.input_value()))
        for i in range(5): await S.keyboard.press("Backspace")
        print("correction can be edited:", repr(await ta.input_value()), "| errors:", errs)
        await b.close()
asyncio.run(main())
