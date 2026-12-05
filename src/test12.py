import asyncio
from playwright.async_api import async_playwright
html = open("/home/claude/web/out_l9.html").read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(); msgs=[]
        pg.on("console", lambda m: msgs.append(m.text) if m.type == "error" else None)
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.set_content('<iframe id="f" sandbox="allow-scripts allow-same-origin"></iframe>')
        await pg.evaluate("h => { document.getElementById('f').srcdoc = h; }", html); await pg.wait_for_timeout(1200)
        f = pg.frames[1]
        print("raw replaceState in srcdoc:", await f.evaluate("(() => { try { history.replaceState(null, '', '#x'); return 'ok'; } catch (e) { return e.name; } })()"))
        for t in ["p1","p2","exit","ext","handin"]:
            await f.click(f".tabs button[data-sec={t}]"); await f.wait_for_timeout(150)
        print("console errors:", msgs)
        await b.close()
asyncio.run(main())
