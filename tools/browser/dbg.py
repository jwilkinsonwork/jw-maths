import asyncio
exec(open("tall.py").read().split("async def main")[0])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); S = await b.new_page(); errs=[]
        S.on("pageerror", lambda e: errs.append(str(e))); S.on("console", lambda m: errs.append("c:"+m.text) if m.type=="error" else None)
        await S.goto(H + "wraph.html"); await asyncio.sleep(8)
        print([f.url for f in S.frames]); F=S.frames[1]; print((await F.evaluate("document.body.innerText"))[:300]); print(errs[:5]); await b.close()
asyncio.run(main())
