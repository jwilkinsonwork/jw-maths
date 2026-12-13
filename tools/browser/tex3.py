import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u1-l3.html#teacher"); await pg.wait_for_timeout(1200)
        await pg.fill("#goto", "4"); await pg.press("#goto", "Enter"); await pg.wait_for_timeout(700)
        SL = "#stage .slide.active "
        fb = lambda: pg.inner_text(SL + "[data-fb]"); rd = lambda: pg.inner_text(SL + "[data-read]"); nxt = lambda: pg.click(SL + '[data-b="next"]')
        async def dragto(i, v):
            # find the bar's x and compute y for value v from the svg's own scale
            box = await pg.evaluate(f"""()=>{{const s=document.querySelector('{SL}[data-g]'), r=[...s.querySelectorAll('rect[data-i="{i}"]')][0], R=s.getBoundingClientRect(), vb=s.viewBox.baseVal, bb=r.getBBox();
               const yl=[...s.querySelectorAll('text')].filter(t=>/^\\d+$/.test(t.textContent)&&+t.getAttribute('x')<50).map(t=>[+t.textContent,+t.getAttribute('y')-4]); const [v0,y0]=yl[0],[v1,y1]=yl[yl.length-1]; const yv=y0+({v}-v0)*(y1-y0)/(v1-v0);
               return [R.left+(bb.x+bb.width/2)*R.width/vb.width, R.top+(bb.y+bb.height-4)*R.height/vb.height, R.top+yv*R.height/vb.height]}}""")
            await pg.mouse.move(box[0], box[1]); await pg.mouse.down(); await pg.mouse.move(box[0], box[1] - 10, steps=2); await pg.mouse.move(box[0], box[2], steps=8); await pg.mouse.up(); await pg.wait_for_timeout(80)
        async def tap(i):
            box = await pg.evaluate(f"""()=>{{const s=document.querySelector('{SL}[data-g]'), r=[...s.querySelectorAll('rect[data-i="{i}"]')][0].getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height-3]}}""")
            await pg.mouse.click(box[0], box[1])
        async def ans(**kw):
            for k, v in kw.items(): await pg.fill(SL + f'[data-a="{k}"]', str(v))
            await pg.click(SL + '[data-b="chk"]')
        print("1 start:", (await rd())[:80]); await dragto(4, 30); print("1 wrong bar:", (await fb())[:60]); await dragto(4, 19); await dragto(3, 15); print("1:", (await fb())[:70]); await nxt()
        await dragto(0, 5); print("2 mid:", (await fb())[:50]); await dragto(1, 11); print("2:", (await fb())[:70], "|", (await rd())[:60]); await nxt()
        await tap(7); print("3 read:", (await rd()).replace("\n", " / ")[:120]); await ans(j=8); print("3 wrong:", (await fb())[:50]); await ans(j=7); print("3:", (await fb())[:50]); await nxt()
        await ans(v=305); print("4 wrong:", (await fb())[:50]); await ans(v=299); print("4:", (await fb())[:50]); await nxt()
        await dragto(0, 20); await dragto(1, 23); print("5 read:", (await rd()).replace("\n", " / ")[:140]); await ans(a=3, d=20); print("5 wrong:", (await fb())[:50]); await ans(a=20, d=3); print("5:", (await fb())[:60])
        await pg.screenshot(path="/tmp/shots/u1-l3/ex5.png"); await nxt()
        await dragto(1, 32); await dragto(5, 50); print("free:", (await rd()).replace("\n", " / ")[:160]); await pg.screenshot(path="/tmp/shots/u1-l3/ex6.png")
        await pg.click(SL + '[data-b="lin"]'); print("relin:", (await rd())[:70])
        await pg.click(SL + '[data-b="guide"]'); print("guide:", await pg.inner_text(SL + "[data-head]"))
        print("errors:", errs); await b.close()
asyncio.run(main())
