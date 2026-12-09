import asyncio
from playwright.async_api import async_playwright
URL="file:///tmp/bu/l10_live.html"
INK = "(r)=>{const c=document.querySelector('.sb-board canvas.ink');if(!c)return -1;const x0=Math.floor(c.width*r[0]),y0=Math.floor(c.height*r[1]),w=Math.floor(c.width*(r[2]-r[0])),h=Math.floor(c.height*(r[3]-r[1]));const d=c.getContext('2d').getImageData(x0,y0,w,h).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n}"
TOP=[0.05,0.05,0.5,0.2]; LEFT=[0.05,0.4,0.3,0.6]; RIGHT=[0.6,0.4,0.9,0.6]; BOT=[0.35,0.75,0.65,0.95]; MID=[0.35,0.4,0.55,0.6]
async def scribble(page, r):
    bb = await page.locator(".sb-board canvas.ink").bounding_box()
    x0, y0 = bb['x']+bb['width']*(r[0]+0.03), bb['y']+bb['height']*((r[1]+r[3])/2)
    await page.mouse.move(x0, y0); await page.mouse.down()
    for i in range(14): await page.mouse.move(x0+bb['width']*(r[2]-r[0]-0.06)*i/13, y0+((-1)**i)*bb['height']*0.04)
    await page.mouse.up()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        studs = {}; errs = []
        for nm, cl in [("Amy Ade","8X2"),("Ben Bo","8X2"),("Cal Cox","8X2"),("Dee Dot","8Y1")]:
            pg = await (await b.new_context(viewport={"width":1200,"height":760})).new_page(); pg.on("pageerror", lambda x, nm=nm: errs.append(nm+": "+str(x)))
            await pg.goto(URL); await pg.wait_for_timeout(500)
            bar = pg.locator("#livebar"); await bar.locator("input").nth(0).fill(nm); await bar.locator("input").nth(1).fill(cl); await bar.locator("button").click(); await pg.wait_for_timeout(200)
            await pg.evaluate("window.__live.send('beat')"); studs[nm.split()[0]] = pg
        A,B,C,D = studs["Amy"],studs["Ben"],studs["Cal"],studs["Dee"]
        T = await (await b.new_context(viewport={"width":1440,"height":900})).new_page(); T.on("pageerror", lambda x: errs.append("T: "+str(x)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(800); await T.evaluate("localStorage.setItem('jw-live-key','owl');localStorage.setItem('jw-board-livedraw','1')")
        await T.click("button[aria-label*='Settings'], button:has-text('⚙')"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1500)
        await T.click(".lv-h [data-gb]"); await T.wait_for_timeout(800)
        print("picker lists:", await T.locator(".sb-pick .who label").count())
        await T.select_option(".sb-pick [data-c]", "8X2"); await T.click(".sb-pick [data-all]"); print("start button:", await T.inner_text(".sb-pick [data-go]"))
        await T.screenshot(path="/tmp/bu/gp_picker.png")
        await T.click(".sb-pick [data-go]"); await T.wait_for_timeout(1000)
        for pg in (A,B,C,D): await pg.evaluate("window.__live.send('beat')")
        await asyncio.sleep(2.5)
        print("boards open A,B,C,D:", [await pg.locator(".sb-ov").count() for pg in (A,B,C,D)])
        print("student banner:", await A.inner_text(".sb-view"))
        # teacher writes on everyone's board
        await scribble(T, TOP); await asyncio.sleep(3)
        print("teacher writing on A,B,C:", [await pg.evaluate(INK, TOP) > 0 for pg in (A,B,C)])
        # A writes left, B writes right: copy mode keeps them apart
        await scribble(A, LEFT); await scribble(B, RIGHT); await asyncio.sleep(3.5)
        print("copy mode: B sees A?", await B.evaluate(INK, LEFT) > 0, "| A sees B?", await A.evaluate(INK, RIGHT) > 0, "| teacher's own board shows A?", await T.evaluate(INK, LEFT) > 0)
        print("tiles:", await T.evaluate("[...document.querySelectorAll('.sb-side .sb-tile')].map(t=>t.querySelector('b').textContent+': '+t.querySelector('.ws').textContent)"))
        # teacher looks at Amy's board and writes only on hers
        await T.locator(".sb-side .sb-tile", has_text="Amy").click(); await T.wait_for_timeout(300)
        print("teacher view:", (await T.inner_text(".sb-view"))[:90].replace("\n"," "), "| sees A's writing:", await T.evaluate(INK, LEFT) > 0)
        await scribble(T, BOT); await asyncio.sleep(3.5)
        print("private note: A sees it?", await A.evaluate(INK, BOT) > 0, "| B sees it?", await B.evaluate(INK, BOT) > 0)
        await T.screenshot(path="/tmp/bu/gp_teacher_amy.png")
        # next student with ▶ and the arrow key
        await T.click(".sb-view [data-next]"); print("after ▶:", (await T.inner_text(".sb-view b")))
        await T.keyboard.press("ArrowRight"); print("after → key:", (await T.inner_text(".sb-view b")))
        await T.click(".sb-view [data-back]")
        # switch to working together
        await T.click('.sb-head [data-mode="collab"]'); await asyncio.sleep(3.5)
        print("collab: B sees A?", await B.evaluate(INK, LEFT) > 0, "| A sees B?", await A.evaluate(INK, RIGHT) > 0, "| B sees A's private note?", await B.evaluate(INK, BOT) > 0, "| title:", await B.inner_text(".sb-head [data-title]"))
        await scribble(C, MID); await asyncio.sleep(3.5); print("collab: A sees C?", await A.evaluate(INK, MID) > 0)
        await B.screenshot(path="/tmp/bu/gp_student_collab.png")
        # see all boards
        await T.click(".sb-view [data-allb]"); await T.wait_for_timeout(500); print("see-all tiles:", await T.locator(".sb-all .sb-tile").count()); await T.screenshot(path="/tmp/bu/gp_all.png")
        await T.locator(".sb-all .sb-tile", has_text="Ben").click(); await T.wait_for_timeout(300); print("clicked Ben from see-all:", await T.inner_text(".sb-view b"), "| overlay closed:", await T.locator(".sb-all").count()==0)
        # clear Amy's writing
        await T.locator(".sb-side .sb-tile", has_text="Amy").click(); await T.click(".sb-view [data-wipe]"); await T.wait_for_timeout(200); await T.click(".ui-ask [data-y]"); await asyncio.sleep(4)
        print("after clear: A's own writing gone on A?", await A.evaluate(INK, LEFT) == 0, "| on B?", await B.evaluate(INK, LEFT) == 0)
        await scribble(A, LEFT); await asyncio.sleep(3.5); print("A can write again, B sees it:", await B.evaluate(INK, LEFT) > 0)
        # take Cal off
        await T.locator(".sb-side .sb-tile", has_text="Cal").locator("[data-rm]").click(); await T.wait_for_timeout(200); await T.click(".ui-ask [data-y]"); await asyncio.sleep(4)
        print("Cal's board closed:", await C.locator(".sb-ov").count()==0, "| Cal's picture saved:", await C.evaluate("(state.boards||[]).length"))
        # add Dee from the other class
        await T.click(".sb-head [data-addst]"); await T.wait_for_timeout(800); print("add picker lists:", await T.evaluate("[...document.querySelectorAll('.sb-pick .who label')].map(l=>l.textContent.trim())"))
        await T.locator(".sb-pick .who label", has_text="Dee").click(); await T.click(".sb-pick [data-go]"); await T.wait_for_timeout(600)
        await D.evaluate("window.__live.send('beat')"); await asyncio.sleep(3)
        print("Dee's board open:", await D.locator(".sb-ov").count(), "| sees teacher's writing:", await D.evaluate(INK, TOP) > 0, "| tiles:", await T.locator(".sb-side .sb-tile").count())
        # hide and come back
        await T.click(".sb-head [data-min]"); await T.wait_for_timeout(300); print("live button:", await T.inner_text(".lv-h [data-gb]"))
        await T.click(".lv-h [data-gb]"); await T.wait_for_timeout(300); print("board back:", await T.evaluate("getComputedStyle(document.querySelector('.sb-ov')).display"))
        await T.screenshot(path="/tmp/bu/gp_teacher.png")
        # end for everyone
        await T.evaluate("window.confirm=()=>false; window.alert=()=>{}")  # like a Google Sites embed: browser pop-ups blocked
        print("close button says:", await T.inner_text(".sb-head [data-end]"))
        await T.click(".sb-head [data-end]"); await T.wait_for_timeout(300)
        print("in-page box:", await T.inner_text(".ui-ask .ui-ask-box")); await T.screenshot(path="/tmp/bu/gp_close.png")
        await T.click(".ui-ask [data-n]"); await T.wait_for_timeout(200); print("cancel keeps board:", await T.locator(".sb-ov").count())
        await T.click(".sb-head [data-end]"); await T.wait_for_timeout(200); await T.click(".ui-ask [data-y]"); await asyncio.sleep(4)
        print("after end, boards open A,B,D:", [await pg.locator(".sb-ov").count() for pg in (A,B,D)], "| live button:", await T.inner_text(".lv-h [data-gb]"))
        print("errors:", errs); await b.close()
asyncio.run(main())
