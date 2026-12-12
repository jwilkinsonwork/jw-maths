import asyncio, json, urllib.request
from playwright.async_api import async_playwright
exec(open("/tmp/bu/tgrid.py").read().split("async def main")[0])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        T = await (await ctxk(b, viewport={"width": 1440, "height": 950})).new_page(); T.on("pageerror", lambda x: errs.append(str(x)[:200]))
        await T.goto(URL + "#teacher"); await T.wait_for_timeout(1500)
        await T.click("#setBtn"); await T.wait_for_timeout(300); await T.click('[data-a="books"]'); await T.wait_for_timeout(1500)
        await T.click("[data-lists]"); await T.wait_for_timeout(500)
        await T.screenshot(path="/tmp/bu/sid_dbg.png"); print("lists dialog:", await T.evaluate("!!document.querySelector('.bk-cl [data-cn]')"), await T.evaluate("[...document.querySelectorAll('[data-save]')].length"))
        await T.fill(".bk-cl [data-cn]", "9x2"); await T.fill(".bk-cl [data-cs]", "Zoe Brown\nNia Cole\nSam O'Lee\nSam Lee")
        T.on("response", lambda r: asyncio.ensure_future(show(r)))
        async def show(r):
            if "8787/exec" in r.url and r.request.method == "POST":
                try: print("POST", (r.request.post_data or "")[:80], "→", (await r.text())[:300])
                except Exception as e: print("resp err", e)
        await T.click("[data-save]"); await T.wait_for_timeout(1500); await T.wait_for_timeout(2000); print("save:", await T.evaluate("[...document.querySelectorAll('[data-m]')].map(e => e.className + ' :: ' + e.innerText.slice(0, 300))"), errs)
        await T.wait_for_timeout(1500); await T.click(".bk-ov [data-m] details summary"); await T.wait_for_timeout(200)
        await T.locator(".bk-ov [data-m] [data-sl]", has_text="The one in 8Y1").click(); await T.wait_for_timeout(800)
        await T.locator(".bk-ov [data-m] details [data-sl]").first.click(); await T.wait_for_timeout(800)
        print("after:\n" + await T.inner_text(".bk-ov [data-m]"))
        await T.locator(".bk-ov [data-m]").screenshot(path="/tmp/bu/sid_msg.png")
        print("server got:", [x for x in json.load(urllib.request.urlopen("http://127.0.0.1:8787/exec?t=dnlog"))["log"] if x[0] == "sidlink"])
        print("errors:", errs[:5]); await b.close()
asyncio.run(main())
