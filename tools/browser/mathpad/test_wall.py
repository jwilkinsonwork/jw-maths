import asyncio
from playwright.async_api import async_playwright
URL="file:///tmp/bu/l12_rt.html"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]
        names = ["Ade, Jaiyesimi","Austin, Heath","Cameron, Skinner","Clark, Marsden","Delilah, Anderson","George, Whitting","Henry, Moylan"]
        T = await (await b.new_context(viewport={"width":1920,"height":1000})).new_page(); T.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(800); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        await T.click("#setBtn"); await T.wait_for_timeout(300); await T.click('[data-a="books"]'); await T.wait_for_timeout(1200)
        await T.click(".bk-top [data-lists]"); await T.wait_for_timeout(300)
        await T.fill(".bk-cl [data-cn]", "8x2"); await T.fill(".bk-cl [data-cs]", "\n".join(names)); await T.click(".bk-msg [data-save]"); await T.wait_for_timeout(1000)
        await T.click(".bk-top [data-back]"); await T.wait_for_timeout(900); await T.click(".bk-top [data-codes]"); await T.wait_for_timeout(300)
        code = {r[0]: r[1] for r in await T.evaluate("[...document.querySelectorAll('.bk-codes tr')].slice(1).map(r=>r.innerText.split('\\t').slice(0,2))")}
        studs = []
        for i, nm in enumerate(names):
            pg = await (await b.new_context(viewport={"width":1280,"height":720})).new_page()
            await pg.goto(URL+"#student-donow"); await pg.wait_for_timeout(1300)
            await pg.select_option("#livebar [data-cls]", "8X2"); await pg.select_option("#livebar [data-nm]", nm); await pg.fill("#livebar [data-code]", code[nm]); await pg.click("#livebar [data-join]"); await pg.wait_for_timeout(600)
            await pg.click(f'#student .tabs button[data-sec="{["donow","p1","p2"][i%3]}"]'); studs.append(pg)
        await T.reload(); await T.wait_for_timeout(1200)
        await T.click("#setBtn"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1500)
        await T.click(".lv-h [data-mon]")
        for t in (150, 700, 1500):
            await T.wait_for_timeout(t if t==150 else t-(150 if t==700 else 700))
            txt = await T.evaluate("(document.querySelector('.mon-wait')||document.querySelector('.cc-prog')||{}).innerText||''"); print(t, "ms:", txt.replace("\n"," | "))
            if t == 700: await T.screenshot(path="/tmp/mxt/wall_connect.png")
        await T.wait_for_timeout(5000)
        await T.screenshot(path="/tmp/mxt/wall3.png")
        await T.click('[data-cols="2"]'); await T.wait_for_timeout(2500); await T.screenshot(path="/tmp/mxt/wall2.png")
        print("grid scrolls:", await T.evaluate("(()=>{const g=document.querySelector('.cc-grid'); return [g.scrollHeight, g.clientHeight]})()"))
        await T.click('[data-cols="1"]'); await T.wait_for_timeout(2500); await T.screenshot(path="/tmp/mxt/wall1.png")
        print("tile heights:", await T.evaluate("[...document.querySelectorAll('.cc-host')].slice(0,3).map(h=>[h.clientWidth,h.clientHeight])"))
        await T.click(".mon-h [data-x]"); await T.wait_for_timeout(500)
        # live class: a student's work, scrolled
        await T.locator(".lv-grid .lv-card").first.click(); await T.wait_for_timeout(1200)
        await T.evaluate("document.querySelector('.lv-det').scrollTop = 400"); await T.wait_for_timeout(300)
        await T.screenshot(path="/tmp/mxt/livedet.png")
        print("header top vs det top:", await T.evaluate("[document.querySelector('.lv-dh').getBoundingClientRect().top, document.querySelector('.lv-det').getBoundingClientRect().top, document.querySelector('.lv-det').scrollTop]"))
        print("errors:", errs); await b.close()
asyncio.run(main())
