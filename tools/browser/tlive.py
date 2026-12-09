import asyncio, sys, time
exec(open("/tmp/bu/tslide.py").read().split("async def main")[0])
TILE = "(nm)=>{const t=[...document.querySelectorAll('.sb-side .sb-tile')].find(x=>x.innerText.includes(nm));if(!t)return -1;const c=t.querySelector('canvas');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]<120&&d[i+1]<120&&d[i+2]>150)n++;return n}"
async def until(fn, limit=12):
    t0 = time.time()
    while time.time() - t0 < limit:
        if await fn(): return time.time() - t0
        await asyncio.sleep(0.05)
    return None
async def slow(page, r, secs=2.0):  # a line drawn over a couple of seconds; returns once the pen is down and moving
    bb = await page.locator(".sb-board canvas.ink").bounding_box()
    x0, y0 = bb['x']+bb['width']*(r[0]+0.03), bb['y']+bb['height']*((r[1]+r[3])/2)
    await page.mouse.move(x0, y0); await page.mouse.down()
    for i in range(20): await page.mouse.move(x0+bb['width']*(r[2]-r[0]-0.06)*i/19, y0+((-1)**i)*bb['height']*0.03); await asyncio.sleep(secs/20)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        A = await join(b, "Nia Cole", errs); B = await join(b, "Amir Khan", errs)
        T = await (await ctxk(b, viewport={"width":1440,"height":900})).new_page(); T.on("pageerror", lambda x: errs.append("T: "+str(x)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(900); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        n = await T.evaluate("slides.findIndex(s=>s.kind==='ido')"); await T.fill("#goto", str(n+1)); await T.keyboard.press("Enter"); await T.wait_for_timeout(600)
        await T.click(".slide.active [data-slideboard]")
        t0 = time.time()
        while time.time()-t0 < 20 and not (await A.locator(".sb-ov").count() and await B.locator(".sb-ov").count()): await asyncio.sleep(0.1)
        await asyncio.sleep(2)
        print("switch shown, off:", await T.locator("[data-rtd]").count(), await T.locator("[data-rtd]").is_checked())
        # OFF: the script only
        await scribble(T, LEFT)
        t0 = time.time()
        while time.time()-t0 < 12 and await A.evaluate(INK, LEFT) <= 0: await asyncio.sleep(0.05)
        print(f"OFF: teacher's line on Nia's screen after {time.time()-t0:.1f} s")
        # ON
        await T.check("[data-rtd]"); await asyncio.sleep(1.5)
        print("status:", await T.inner_text(".sb-ov [data-st]"), "| Nia:", await A.inner_text(".sb-ov [data-st]"))
        task = asyncio.ensure_future(slow(T, RIGHT, 2.4)); t0 = time.time()
        while time.time()-t0 < 12 and await A.evaluate(INK, RIGHT) <= 0: await asyncio.sleep(0.05)
        tin = time.time()-t0; penup = task.done()
        print(f"ON: Nia sees the teacher's line after {tin:.1f} s, while the pen is still down: {not penup}")
        await task; await T.mouse.up(); t0 = time.time(); a0 = await A.evaluate(INK, RIGHT); await asyncio.sleep(0.6)
        print("finished line on Nia's screen:", await A.evaluate(INK, RIGHT) > 0, "| Amir's:", await B.evaluate(INK, RIGHT) > 0)
        # a student's line reaches the teacher's thumbnail
        await scribble(A, LOW); t0 = time.time()
        while time.time()-t0 < 12 and await T.evaluate(TILE, "Nia") <= 0: await asyncio.sleep(0.05)
        print(f"ON: Nia's line on the teacher's thumbnail after {time.time()-t0:.1f} s")
        # undo: the line goes everywhere
        await T.click(".sb-ov [data-u]"); t0 = time.time()
        while time.time()-t0 < 12 and await A.evaluate(INK, RIGHT) > 0: await asyncio.sleep(0.05)
        print(f"ON: teacher's undo reaches Nia after {time.time()-t0:.1f} s (gone: {await A.evaluate(INK, RIGHT) == 0}); the earlier line stays: {await A.evaluate(INK, LEFT) > 0}")
        # wait for the script to catch up, then check nothing flickers back
        await asyncio.sleep(5); print("after the script caught up: right line still gone:", await A.evaluate(INK, RIGHT) == 0, "| left kept:", await A.evaluate(INK, LEFT) > 0)
        # OFF again: carries on through the script
        await T.uncheck("[data-rtd]"); await asyncio.sleep(1); await scribble(T, RIGHT); t0 = time.time()
        while time.time()-t0 < 12 and await A.evaluate(INK, RIGHT) <= 0: await asyncio.sleep(0.05)
        print(f"OFF again: line arrives after {time.time()-t0:.1f} s | Nia status: {await A.inner_text('.sb-ov [data-st]')}")
        await T.screenshot(path="/tmp/bu/tlive_t.png"); await A.screenshot(path="/tmp/bu/tlive_a.png")
        # closing clears the database copy
        await T.click(".sb-ov [data-end]"); await asyncio.sleep(1)
        await T.click(".ui-ask [data-y]")
        await asyncio.sleep(1.5)
        import urllib.request, json
        root = await T.evaluate("RT.root()"); v = json.load(urllib.request.urlopen("http://127.0.0.1:8787/rt?path=" + root + "/bd"))
        print("teacher board still open:", await T.locator(".sb-ov").count(), "| students':", await A.locator(".sb-ov").count(), await B.locator(".sb-ov").count())
        print("board data left in the database after closing:", v)
        print("errors:", errs)
        await b.close()
asyncio.run(main())
