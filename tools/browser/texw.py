import asyncio, sys
from playwright.async_api import async_playwright
LES = sys.argv[1]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1280, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto(f"file:///home/claude/web/out_{LES}.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        # pretend both Exit ticket A questions were handed in and marked ✗ by the teacher
        await pg.evaluate("""()=>{ for (const i of [0,1]) { state['exA'+i] = Object.assign(state['exA'+i]||{v:[],tries:0}, {sub: Date.now()}); } state.npFb = state.npFb || {}; for (const i of [0,1]) state.npFb['exA'+i] = { w: [{ k: 1, s: VERDICT.no }] }; save(); }""")
        await pg.reload(); await pg.wait_for_timeout(2500)
        await pg.click('#student .tabs button[data-sec="exit"]'); await pg.wait_for_timeout(900)
        print("summary:", await pg.locator("#secs .summary:visible").inner_text())
        print("fix-it cards:", await pg.locator(".exfix").count(), "| B waiting:", [(await x.inner_text()).replace("\n", " ")[:100] for x in await pg.locator(".exb-wait").all()], "| B shown:", await pg.locator('#secs [data-key^="exB"]').count())
        print("A feedback:", await pg.locator('#secs [data-key="exA0"] .fb').first.inner_text())
        print("errors:", errs); await b.close()
asyncio.run(main())
