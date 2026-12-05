import asyncio
from playwright.async_api import async_playwright
H2C = open("/tmp/h2c/node_modules/html2canvas/dist/html2canvas.min.js").read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await (await b.new_context(viewport={"width":1366,"height":768})).new_page()
        await pg.goto("file:///tmp/bu/l5_live.html#student-p1"); await pg.wait_for_timeout(1500)
        await pg.add_script_tag(content=H2C)
        cdp = await pg.context.new_cdp_session(pg); await cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
        for i in range(3):
            r = await pg.evaluate("""async () => { const t0 = performance.now(); const c = await html2canvas(document.body, { x: scrollX, y: scrollY, width: innerWidth, height: innerHeight, scale: 0.35, logging: false, useCORS: true }); const d = c.toDataURL('image/jpeg', 0.6); return [Math.round(performance.now() - t0), d.length]; }""")
            print("html2canvas 4x slower CPU: ms, bytes:", r)
        r = await pg.evaluate("""async () => { const c = await html2canvas(document.body, { x: scrollX, y: scrollY, width: innerWidth, height: innerHeight, scale: 0.35, logging: false }); return c.toDataURL('image/jpeg', 0.6); }""")
        import base64; open("/tmp/bu/cap.jpg","wb").write(base64.b64decode(r.split(",")[1]))
        await b.close()
asyncio.run(main())
