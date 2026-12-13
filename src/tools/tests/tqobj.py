import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:150]))
        await pg.goto("file:///home/claude/web/out_u14-l10.html#student"); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("['a0-green-0','a1-red-2~2','prob1','exA1','exB0','tp-bronze-0','tp-gold-4','dn2','mc1-0'].map(k => k + ' → ' + qObj(k))"))
        print("tiered LOs:", await pg.evaluate("Object.fromEntries(Object.entries(L.tiered).map(([t, r]) => [t, r.map(x => x[0]).join(',')]))"))
        s = await pg.evaluate("(() => { const q = chapterStats().qs; return [q.length, q.slice(0, 4).map(x => x.k + ':' + x.o)]; })()"); print("hand-in rows:", s, "errors:", errs)
        await b.close()
asyncio.run(main())
