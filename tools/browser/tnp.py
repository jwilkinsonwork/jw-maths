import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        ctx=await b.new_context(viewport={"width":1300,"height":950}); pg=await ctx.new_page(); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l10.html"); await pg.wait_for_timeout(900)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(900)
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(300)
        q = pg.locator('#secs .q:has([data-new])').first
        print('button:', await q.locator('[data-np]').inner_text())
        await q.locator('[data-np]').click(); await pg.wait_for_timeout(500)
        cv = pg.locator('.np-page canvas.ink'); bb = await cv.bounding_box()
        async def stroke(pts):
            await pg.mouse.move(bb['x']+pts[0][0], bb['y']+pts[0][1]); await pg.mouse.down()
            for x,y in pts[1:]: await pg.mouse.move(bb['x']+x, bb['y']+y)
            await pg.mouse.up()
        # write "m = 3" roughly: a zig-zag and a line
        await stroke([(120+i*4, 120+ (12 if i%2 else -12)) for i in range(25)])
        await stroke([(260,110),(330,110)]); await stroke([(260,130),(330,130)])
        await stroke([(360,95),(390,90),(400,110),(375,120),(400,135),(370,145)])
        n1 = await pg.evaluate("Object.values(state.np)[0].s.length"); print('strokes after writing:', n1)
        await pg.click('.np-tools [data-tool="erase"]'); await stroke([(170,100),(172,140)])
        n2 = await pg.evaluate("Object.values(state.np)[0].s.length"); print('after rubbing through the middle of the zig-zag:', n2, '(split, not deleted)')
        await pg.click('.np-tools [data-undo]'); print('after undo:', await pg.evaluate("Object.values(state.np)[0].s.length"))
        await pg.click('.np-tools [data-tool="type"]'); await pg.keyboard.type("Gradient m = 3 because it multiplies x.\nc = 2 is the number on its own.")
        await pg.click('.np-tools [data-set]'); await pg.wait_for_timeout(200)
        for k,v in (("paper","blue"),("gap","52"),("size","5")): await pg.click(f'.np-set [data-k="{k}"][data-v="{v}"]')
        await pg.click('.np-set [data-ok]'); await pg.click('.np-tools [data-pen="#7A2BB5"]'); await pg.click('.np-tools [data-tool="pen"]')
        bb = await cv.bounding_box(); await stroke([(500,260),(560,300),(620,260)])
        await pg.wait_for_timeout(800); await pg.screenshot(path='/tmp/bu/np_open.png')
        await pg.click('.np-tools [data-clear]'); await pg.wait_for_timeout(100); print('clear asks first:', await pg.locator('.np-set [data-y]').count()); await pg.click('.np-set [data-n]')
        await pg.click('.np-head [data-close]'); await pg.wait_for_timeout(300)
        print('button after:', await q.locator('[data-np]').get_attribute('class'))
        await pg.reload(); await pg.wait_for_timeout(900); await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(300)
        print('after reload: saved strokes', await pg.evaluate("Object.values(state.np)[0].s.length"), '| text', await pg.evaluate("Object.values(state.np)[0].t.slice(0,20)"), '| settings', await pg.evaluate("JSON.stringify(state.npSet)"))
        await pg.click('#student .tabs button[data-sec="handin"]'); await pg.wait_for_timeout(500)
        print('hand-in sheet:', (await pg.locator('#handinSheet [data-pads]').inner_text())[:80].replace('\n',' / '), '| images:', await pg.locator('#handinSheet [data-pads] img').count())
        await pg.locator('#handinSheet [data-pads]').screenshot(path='/tmp/bu/np_handin.png')
        print(errs); await b.close()
asyncio.run(main())
