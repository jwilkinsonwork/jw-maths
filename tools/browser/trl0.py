import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await (await b.new_context()).new_page()
        await pg.goto("file:///tmp/bu/l12_rl.html#student"); await pg.wait_for_timeout(800)
        print(await pg.evaluate("JSON.stringify(['0-green-0','0-green-1','0-yellow-0','1-red-2'].map(s => { const Q = SIM.make(s, 3); return Q && { q: Q.q.slice(0,80), a: Q.a, parts: Q.parts }; }))"))
        print(await pg.evaluate("JSON.stringify(Object.keys(L.tiered).map(t => L.tiered[t].map((r,i) => PCHAIN.can(`tp-${t}-${i}`))))"))
        await b.close()
asyncio.run(main())
