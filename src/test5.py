import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1100,"height":900}); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l9.html#student"); await pg.wait_for_timeout(800); await pg.click(".tabs button[data-sec=p1]"); await pg.wait_for_timeout(300)
        for t in ["green","yellow","red"]:
            qs = await pg.query_selector_all(f"#secs div[data-tier={t}] .q"); print(t, len(qs))
        q5 = (await pg.query_selector_all("#secs div[data-tier=yellow] .q"))[1]
        await (await q5.query_selector("input")).fill("3"); await (await q5.query_selector("button[data-val=false]")).click()
        await (await q5.query_selector("[data-check]")).click()
        print("Q5:", await (await q5.query_selector(".fb")).inner_text(), "|", (await q5.inner_text())[:90].replace("\n"," "))
        print(errs); await b.close()
asyncio.run(main())
