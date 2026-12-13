import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto("file:///home/claude/web/out_u14-l10.html#teacher"); await pg.wait_for_timeout(1200)
        for k in range(5):
            await pg.evaluate(f"openViz(null, {k})"); await pg.wait_for_timeout(400)
            a = await pg.inner_html(".kw-modal .kw-viz"); await pg.wait_for_timeout(1200); b_ = await pg.inner_html(".kw-modal .kw-viz")
            cap = await pg.inner_text(".kw-modal .kw-cap")
            if k == 1: await pg.screenshot(path="/tmp/shots/u14-l10/kw.png")
            print(k, "animated" if a != b_ else "STATIC", "|", cap[:70])
            await pg.evaluate("document.querySelectorAll('.kw-modal').forEach(m=>m.remove())")
        print("errors:", errs); await b.close()
asyncio.run(main())
