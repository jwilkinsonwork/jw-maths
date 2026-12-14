import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page()
        await pg.goto("file:///home/claude/web/out_u5-l8.html#student"); await pg.wait_for_timeout(1500)
        r = await pg.evaluate("() => { state.exA0 = { log: [{ ok: false, t: Date.now(), v: ['1'] }] }; state.dn1 = { log: [{ ok: false, t: Date.now(), v: ['1'] }, { ok: true, t: Date.now(), v: ['2'] }] }; const s = chapterStats(); return { dn: s.dn.map((x) => ({ o: x.o, gt: x.gt, res: x.res, src: x.src })), exit: s.exit.map((x) => ({ lo: x.lo, res: x.res, gt: x.gt })), tiers: s.tiers[0] }; }")
        print(json.dumps(r)); await b.close()
asyncio.run(main())
