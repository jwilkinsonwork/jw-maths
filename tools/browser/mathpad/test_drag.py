import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1366, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u12-l3.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        await pg.click('#student .tabs button[data-sec="p1"]'); await pg.wait_for_timeout(600)
        await pg.locator("#secs .npbtn:visible").first.click(); await pg.wait_for_timeout(600)
        await pg.click(".np-tools [data-tool=maths]"); await pg.wait_for_timeout(300)
        bb = lambda: pg.locator(".np-page canvas.ink").bounding_box()
        box = await bb(); M = lambda: pg.evaluate("JSON.stringify(Object.values(state.np)[0].mt||[])")
        # before typing: open a box, drag it with Move, then type
        await pg.mouse.click(box["x"] + 150, box["y"] + 90); await pg.wait_for_timeout(700)
        g = await pg.locator(".np-mx [data-mv]").bounding_box()
        await pg.mouse.move(g["x"] + 10, g["y"] + 8); await pg.mouse.down(); await pg.mouse.move(g["x"] + 210, g["y"] + 100, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(200)
        await pg.keyboard.type("3/4"); await pg.wait_for_timeout(200)
        # during typing: drag again
        g = await pg.locator(".np-mx [data-mv]").bounding_box()
        await pg.mouse.move(g["x"] + 10, g["y"] + 8); await pg.mouse.down(); await pg.mouse.move(g["x"] + 60, g["y"] + 40, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(200)
        await pg.keyboard.press("ArrowRight"); await pg.keyboard.type("+x"); await pg.click(".np-mx [data-ok]"); await pg.wait_for_timeout(300)
        print("after typing:", await M())
        # after typing: drag the drawn maths
        it = await pg.evaluate("(()=>{const m=Object.values(state.np)[0].mt[0], b=MX.box(m); return [ (b.x0+b.x1)/2, (b.y0+b.y1)/2 ]})()")
        box = await bb(); u = box["width"] / 800
        sx, sy = box["x"] + it[0] * u, box["y"] + it[1] * u
        await pg.mouse.move(sx, sy); await pg.mouse.down(); await pg.mouse.move(sx - 120, sy + 130, steps=10); await pg.mouse.up(); await pg.wait_for_timeout(300)
        print("after drag:", await M(), "| editor open:", await pg.locator(".np-mx").count())
        # tap it: opens to change it
        it = await pg.evaluate("(()=>{const m=Object.values(state.np)[0].mt[0], b=MX.box(m); return [ (b.x0+b.x1)/2, (b.y0+b.y1)/2 ]})()")
        await pg.mouse.click(box["x"] + it[0] * u, box["y"] + it[1] * u); await pg.wait_for_timeout(500)
        print("tap opens:", await pg.evaluate("(document.querySelector('.np-mx math-field')||{}).value"))
        # tap the page while editing: keeps it and opens a new box there
        await pg.mouse.click(box["x"] + 500, box["y"] + 400); await pg.wait_for_timeout(600)
        print("new box:", await pg.locator(".np-mx").count(), "| value:", await pg.evaluate("(document.querySelector('.np-mx math-field')||{}).value"))
        await pg.keyboard.type("2x"); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(300)
        print("now:", await M())
        await pg.click(".np-tools [data-undo]"); await pg.wait_for_timeout(200); print("undo:", await M())
        await pg.screenshot(path="/tmp/mxt/drag.png")
        print("gone:", await pg.evaluate("JSON.stringify((Object.values(state.np)[0].gone||[]).map(g=>g.m))"))
        print("errors:", errs); await b.close()
asyncio.run(main())
