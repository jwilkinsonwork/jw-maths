import asyncio, sys
from playwright.async_api import async_playwright
async def ctxk(b, **kw):  # a computer where the teacher key has been accepted, so the older tests can use the typed-name join
    c = await b.new_context(**kw); await c.add_init_script("try{localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-key-ok','owl');localStorage.setItem('jw-board-livedraw','1')}catch(e){} document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const b=document.querySelector('[data-asst]'); if(b) b.click();}).observe(document.documentElement,{childList:true,subtree:true})})"); return c

URL = "file:///tmp/bu/" + (sys.argv[1] if len(sys.argv) > 1 else "l5_rt.html")
INK = "(r)=>{const c=document.querySelector('.sb-board canvas.ink');if(!c)return -1;const x0=Math.floor(c.width*r[0]),y0=Math.floor(c.height*r[1]),w=Math.floor(c.width*(r[2]-r[0])),h=Math.floor(c.height*(r[3]-r[1]));const d=c.getContext('2d').getImageData(x0,y0,w,h).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n}"
async def scribble(page, r):
    bb = await page.locator(".sb-board canvas.ink").bounding_box()
    x0, y0 = bb['x']+bb['width']*(r[0]+0.03), bb['y']+bb['height']*((r[1]+r[3])/2)
    await page.mouse.move(x0, y0); await page.mouse.down()
    for i in range(14): await page.mouse.move(x0+bb['width']*(r[2]-r[0]-0.06)*i/13, y0+((-1)**i)*bb['height']*0.03)
    await page.mouse.up()
LEFT=[0.05,0.55,0.4,0.7]; RIGHT=[0.55,0.55,0.95,0.7]; LOW=[0.55,0.75,0.95,0.88]
async def join(b, nm, errs):
    pg = await (await ctxk(b, viewport={"width":1200,"height":760})).new_page(); pg.on("pageerror", lambda x, nm=nm: errs.append(nm+": "+str(x)))
    await pg.goto(URL+"#student-donow"); await pg.wait_for_timeout(600)
    bar = pg.locator("#livebar"); await bar.locator("input").nth(0).fill(nm); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").first.click(); await pg.wait_for_timeout(300)
    await pg.evaluate("window.__live.send('beat')"); return pg
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        A = await join(b, "Nia Cole", errs); B = await join(b, "Amir Khan", errs)
        T = await (await ctxk(b, viewport={"width":1440,"height":900})).new_page(); T.on("pageerror", lambda x: errs.append("T: "+str(x)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(900); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        n = await T.evaluate("slides.findIndex(s=>s.kind==='ido')"); await T.fill("#goto", str(n+1)); await T.keyboard.press("Enter"); await T.wait_for_timeout(600)
        print("button on the slide:", await T.locator(".slide.active [data-slideboard]").count())
        await T.screenshot(path="/tmp/bu/sw_slide.png")
        await T.click(".slide.active [data-slideboard]"); await T.wait_for_timeout(1500)
        print("teacher board open:", await T.locator(".sb-ov").count(), "| slide behind it:", await T.locator(".sb-ov .sb-slide .slide").count(), "| title:", await T.inner_text(".sb-ov [data-title]"))
        for pg in (A, B): await pg.evaluate("window.__live.send('beat')")
        await asyncio.sleep(2.5)
        print("students' boards:", [await pg.locator(".sb-ov").count() for pg in (A, B)], "| slide on Nia's:", await A.locator(".sb-ov .sb-slide .slide").count(), "| Nia's title:", await A.inner_text(".sb-ov [data-title]"))
        await A.screenshot(path="/tmp/bu/sw_student.png")
        # late joiner
        C = await join(b, "Zoe Brown", errs); await C.evaluate("window.__live.send('beat')"); await asyncio.sleep(2.5)
        print("late joiner gets it:", await C.locator(".sb-ov").count())
        # everyone does the We do on their own copy
        await scribble(A, RIGHT); await scribble(B, RIGHT); await asyncio.sleep(3)
        print("teacher tiles:", await T.evaluate("[...document.querySelectorAll('.sb-side .sb-tile')].map(t=>t.innerText.replace(/\\n/g,' '))"))
        print("Amir sees Nia's copy?", await B.evaluate(INK, LOW) > 0)
        # call Nia to the board
        await T.locator(".sb-side .sb-tile", has_text="Nia").locator("[data-nom]").click(); await asyncio.sleep(2.5)
        print("Nia at the board:", await A.inner_text(".sb-ov [data-title]"), "| teacher banner:", (await T.inner_text("[data-view]"))[:70])
        await scribble(A, LOW); await asyncio.sleep(3)
        print("Nia's board writing on teacher's screen:", await T.evaluate(INK, LOW) > 0, "| on Amir's:", await B.evaluate(INK, LOW) > 0, "| on Zoe's:", await C.evaluate(INK, LOW) > 0)
        await T.screenshot(path="/tmp/bu/sw_teacher_at_board.png")
        await T.click("[data-view] [data-unnom]"); await asyncio.sleep(2.5)
        print("Nia back to own board:", await A.inner_text(".sb-ov [data-title]"), "| her own copy still there:", await A.evaluate(INK, RIGHT) > 0)
        # teacher writes feedback on Amir's copy
        await T.locator(".sb-side .sb-tile", has_text="Amir").click(); await T.wait_for_timeout(500)
        await scribble(T, LEFT); await asyncio.sleep(3)
        print("Amir sees the teacher's feedback:", await B.evaluate(INK, LEFT) > 0, "| Nia doesn't:", await A.evaluate(INK, LEFT) == 0)
        # Amir closes it by accident, then rejoins
        hide = B.locator(".sb-ov [data-hide], .sb-ov button:has-text('Hide')")
        if await hide.count(): await hide.first.click(); await B.wait_for_timeout(400)
        print("Amir hid it, pill:", await B.locator(".sb-pill").count()); 
        if await B.locator(".sb-pill button").count(): await B.click(".sb-pill button"); await B.wait_for_timeout(400)
        print("Amir rejoined:", await B.evaluate("getComputedStyle(document.querySelector('.sb-ov')).display !== 'none'"))
        # close for everyone
        await T.click(".sb-ov [data-end]"); await T.wait_for_timeout(300)
        if await T.locator(".ui-ask [data-y]").count(): await T.click(".ui-ask [data-y]")
        await asyncio.sleep(3.5)
        print("closed on students:", [await pg.locator(".sb-ov").count() for pg in (A, B, C)], "| teacher:", await T.locator(".sb-ov").count())
        await asyncio.sleep(1.5)
        print("in Amir's book:", await B.evaluate("(state.boards||[]).map(x=>[x.title, x.img.length > 5000])"))
        rep = await B.evaluate("handinHTML ? 1 : 0")
        html = await B.evaluate("workbookHTML(false)")
        print("hand-in shows it:", "I do, we do" in html and "<img" in html)
        img = await B.evaluate("(state.boards||[]).slice(-1)[0].img")
        import base64; open("/tmp/bu/sw_book.jpg","wb").write(base64.b64decode(img.split(",")[1]))
        print("errors:", errs[:6]); await b.close()
asyncio.run(main())
