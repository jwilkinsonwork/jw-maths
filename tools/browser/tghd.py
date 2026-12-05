import asyncio
exec(open("tall.py").read().split("async def main")[0])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); S = await (await b.new_context()).new_page(); logs = []
        S.on("console", lambda m: logs.append(m.text[:200])); S.on("pageerror", lambda e: logs.append("ERR " + str(e)[:300]))
        await S.goto(H + "wraph.html"); await asyncio.sleep(8); F = S.frames[1]
        print("frames:", [f.url[:60] for f in S.frames]); print("text:", (await F.evaluate("document.body.innerText"))[:300])
        print("logs:", logs[:10]); await S.screenshot(path="/tmp/shots/ghd.png"); await b.close()
asyncio.run(main())
