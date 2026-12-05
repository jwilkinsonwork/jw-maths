import asyncio
from playwright.async_api import async_playwright
async def ctxk(b, **kw):  # a computer where the teacher key has been accepted, so the older tests can use the typed-name join
    c = await b.new_context(**kw); await c.add_init_script("try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl')}catch(e){} document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})})"); return c

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = await (await ctxk(b, viewport={"width":1280,"height":800})).new_page(); S.on("pageerror", lambda x: errs.append(str(x)))
        await S.goto("file:///tmp/bu/l5_live.html#student-donow"); await S.wait_for_timeout(800)
        await S.locator('#secs .q[data-key="dn0"] [data-np]').first.click(); await S.wait_for_timeout(400)
        cv = S.locator(".np-ov canvas.ink"); bb = await cv.bounding_box()
        async def line(y):
            await S.mouse.move(bb["x"]+60, bb["y"]+y); await S.mouse.down()
            for i in range(10): await S.mouse.move(bb["x"]+60+i*25, bb["y"]+y+(i%2)*10)
            await S.mouse.up(); await S.wait_for_timeout(150)
        await line(60)
        n = lambda: S.evaluate("state.np.dn0.s.length")
        print("before marking, strokes:", await n())
        await S.evaluate("NP.got('dn0', { s: [{ c: '#1E8E3E', w: 3, p: [300, 60, 360, 90] }], w: [], at: Date.now() })"); await S.wait_for_timeout(400)
        print("note:", await S.inner_text(".np-ov [data-fbnote]")); bb = await cv.bounding_box()
        # rub out over the marked line
        await S.click('.np-ov [data-tool="erase"]'); await S.mouse.move(bb["x"]+100, bb["y"]+60); await S.mouse.down(); await S.mouse.move(bb["x"]+200, bb["y"]+65); await S.mouse.up(); await S.wait_for_timeout(200)
        print("after rubbing out the marked line, strokes:", await n(), "| hint:", (await S.inner_text(".np-ov [data-fbnote]"))[:60])
        await S.click('.np-ov [data-undo]'); await S.wait_for_timeout(150); print("after undo:", await n())
        # a correction after marking can still be undone
        await S.click('.np-ov [data-tool="pen"]'); await line(160); print("correction added:", await n())
        await S.click('.np-ov [data-undo]'); await S.wait_for_timeout(150); print("correction undone, marked work kept:", await n())
        await line(200); before = await S.evaluate("JSON.stringify(state.np.dn0.s.filter(x=>!x.lk).map(x=>x.p.length))")
        await S.click('.np-ov [data-tool="erase"]'); await S.mouse.move(bb["x"]+100, bb["y"]+200); await S.mouse.down(); await S.mouse.move(bb["x"]+200, bb["y"]+205); await S.mouse.up(); await S.wait_for_timeout(200)
        after = await S.evaluate("JSON.stringify(state.np.dn0.s.filter(x=>!x.lk).map(x=>x.p.length))")
        print("rubber on an unmarked correction works:", before != after, before, after)
        await S.mouse.move(bb["x"]+100, bb["y"]+62); await S.mouse.down(); await S.mouse.move(bb["x"]+200, bb["y"]+66); await S.mouse.up(); await S.wait_for_timeout(200)
        print("rubber on the marked line: locked strokes intact:", await S.evaluate("JSON.stringify(state.np.dn0.s.filter(x=>x.lk).map(x=>x.p.length))"), "| hint:", (await S.inner_text(".np-ov [data-fbnote]"))[:50])
        await S.click('.np-ov [data-clear]'); await S.wait_for_timeout(200)
        y = S.locator(".np-ov .ui-ask [data-y], .np-ov [data-yes], .np-ov button:has-text('Clear')")
        if await y.count(): await y.last.click(); await S.wait_for_timeout(200)
        print("after Clear, strokes left:", await n(), "(the marked one)")
        print("errors:", errs); await b.close()
asyncio.run(main())
