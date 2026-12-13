import asyncio, base64
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u13-l1.html#student"); await pg.wait_for_timeout(1500)
        print("tabs:", await pg.evaluate("[...document.querySelectorAll('#student .tabs button')].map(b=>b.dataset.sec).join(',')"))
        # open a notepad for a question with a diagram: the first .npbtn whose question card has an svg
        ok = await pg.evaluate("""()=>{ for (const t of document.querySelectorAll('#student .tabs button')) { t.click(); const q=[...document.querySelectorAll('#secs .q')].find(q=>q.querySelector('svg[viewBox]') && q.querySelector('.npbtn')); if(q){ q.querySelector('.npbtn').click(); return t.dataset.sec + ' | ' + q.textContent.slice(0,60);} } return null; }""")
        print("opened:", ok); await pg.wait_for_timeout(600)
        print("copy buttons:", await pg.locator(".np-ov .np-cp").count())
        await pg.locator(".np-ov .np-cp").first.click(); await pg.wait_for_timeout(1500)
        info = await pg.evaluate("()=>{const k=document.querySelector('.np-ov').dataset.k, d=state.np[k]; return {k, n:(d.im||[]).length, p:d.im&&d.im[0]&&{x:d.im[0].x,y:d.im[0].y,w:d.im[0].w,h:d.im[0].h,len:d.im[0].svg.length}, tool:!document.querySelector('[data-pictool]').hidden}}")
        print("picture:", info)
        cv = pg.locator(".np-ov canvas.ink"); bb = await cv.bounding_box(); u = bb["width"] / 800
        P = lambda x, y: (bb["x"] + x * u, bb["y"] + y * u)
        pic = info["p"]; cx, cy = pic["x"] + pic["w"] / 2, pic["y"] + pic["h"] / 2
        # write on the picture with the pen
        await pg.mouse.move(*P(cx - 40, cy)); await pg.mouse.down()
        for i in range(10): await pg.mouse.move(*P(cx - 40 + i * 8, cy + (i % 2) * 6))
        await pg.mouse.up(); await pg.wait_for_timeout(300)
        k = info["k"]
        await pg.screenshot(path="/tmp/shots/u13-l1/pic0.png"); print("bb", bb, "strokes", await pg.evaluate(f"state.np['{k}'].s.length"), await pg.evaluate("document.elementFromPoint(%f,%f).className" % P(cx, cy)))
        s0 = await pg.evaluate(f"state.np['{k}'].s.slice(-1)[0].p.slice(0,2)")
        # picture tool: move it 60 right and 40 down, then resize from the corner
        await pg.click(".np-ov [data-pictool]")
        await pg.mouse.move(*P(cx, cy)); await pg.mouse.down(); await pg.mouse.move(*P(cx + 30, cy + 20)); await pg.mouse.move(*P(cx + 60, cy + 40)); await pg.mouse.up(); await pg.wait_for_timeout(300)
        q = await pg.evaluate(f"(()=>{{const d=state.np['{k}'];return [d.im[0].x,d.im[0].y,d.s.slice(-1)[0].p.slice(0,2)]}})()")
        print("moved picture:", q[0] - pic["x"], q[1] - pic["y"], "stroke moved:", q[2][0] - s0[0], q[2][1] - s0[1])
        await pg.evaluate("document.querySelector('.np-ov .np-scroll').scrollBy(0, 300)"); await pg.wait_for_timeout(300); bb = await cv.bounding_box()
        P = lambda x, y: (bb["x"] + x * u, bb["y"] + y * u)
        x1, y1 = q[0] + pic["w"] - 10, q[1] + pic["h"] - 10
        await pg.mouse.move(*P(x1, y1)); await pg.mouse.down(); await pg.mouse.move(*P(x1 + 50, y1)); await pg.mouse.move(*P(x1 + 100, y1)); await pg.mouse.up(); await pg.wait_for_timeout(300)
        print("resized w:", await pg.evaluate(f"state.np['{k}'].im[0].w"), "from", pic["w"])
        await pg.click(".np-ov [data-undo]"); await pg.wait_for_timeout(200); print("after undo w:", await pg.evaluate(f"state.np['{k}'].im[0].w"))
        await pg.screenshot(path="/tmp/shots/u13-l1/pic.png")
        await pg.click(".np-ov [data-tool=pen]"); await pg.click(".np-ov [data-clear]"); await pg.wait_for_timeout(200); await pg.click(".np-ov .np-set [data-y]"); await pg.wait_for_timeout(300)
        print("after clear: strokes", await pg.evaluate(f"state.np['{k}'].s.length"), "pictures", await pg.evaluate(f"state.np['{k}'].im.length"))
        img = await pg.evaluate(f"NP.image('{k}', 0.6, 'image/png')")
        open("/tmp/shots/u13-l1/handin.png", "wb").write(base64.b64decode(img.split(",")[1]))
        await pg.click(".np-ov [data-close]"); await pg.wait_for_timeout(300)
        print("errors:", errs); await b.close()
asyncio.run(main())
