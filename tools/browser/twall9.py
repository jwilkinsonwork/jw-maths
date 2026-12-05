import asyncio, random
from playwright.async_api import async_playwright
URL="file:///tmp/bu/l5_rt.html"; random.seed(3)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        names = ["Adebayo, Tomi","Ahmed, Zara","Brown, Zoë","Chen, Leo","Cole, Nia","Evans, Jack","Khan, Amir","Patel, Riya","Smith, Oliver"]
        studs = []
        for i, nm in enumerate(names):
            pg = await (await b.new_context(viewport={"width":1280,"height":720})).new_page()
            await pg.goto(URL+"#student-donow"); await pg.wait_for_timeout(500)
            bar = pg.locator("#livebar"); await bar.locator("input").nth(0).fill(nm); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").first.click(); await pg.wait_for_timeout(200)
            studs.append(pg)
        T = await (await b.new_context(viewport={"width":1440,"height":900})).new_page()
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(800); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        await T.click("#setBtn"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1200)
        await T.click(".lv-h [data-mon]"); await asyncio.sleep(3)
        for i, pg in enumerate(studs):
            sec = ["donow","p1","p2","p1","donow","p2","p1","donow","p2"][i]
            await pg.click(f'#student .tabs button[data-sec="{sec}"]'); await pg.wait_for_timeout(200)
            if i in (1, 5): await pg.mouse.wheel(0, 700)
            if i in (0, 3, 8):
                q = pg.locator("#secs .q[data-key] input").first; await q.fill(random.choice(["0.007", "3", "7300", "4"]))
            if i in (2, 6):
                await pg.locator("#secs [data-np]").first.click(); await pg.wait_for_timeout(300)
                cv = pg.locator(".np-ov canvas.ink"); bb = await cv.bounding_box()
                await pg.mouse.move(bb["x"]+80, bb["y"]+70); await pg.mouse.down()
                for j in range(14): await pg.mouse.move(bb["x"]+80+j*18, bb["y"]+70+((-1)**j)*14)
                await pg.mouse.up()
            if i == 4:
                await pg.locator('#secs .q[data-key="dn1"] input').fill("7300"); await pg.click('#secs .q[data-key="dn1"] [data-check]')
        await asyncio.sleep(4)
        await T.screenshot(path="/tmp/shots/live_wall.png")
        await b.close()
asyncio.run(main())
