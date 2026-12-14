import asyncio, sys
from playwright.async_api import async_playwright
LES = sys.argv[1] if len(sys.argv) > 1 else "u6-l1"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); ctx = await b.new_context(viewport={"width": 1280, "height": 900}); pg = await ctx.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await ctx.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        await pg.goto(f"file:///home/claude/web/out_{LES}.html#teacher"); await pg.wait_for_timeout(1000)
        await pg.click("button:has-text('Student: work')"); await pg.wait_for_timeout(1200)
        await pg.click("button:has-text(\"I'm the teacher\")"); await pg.wait_for_timeout(400)
        await pg.fill('#student input[placeholder="Teacher key"]', "owl"); await pg.press('#student input[placeholder="Teacher key"]', "Enter"); await pg.wait_for_timeout(1500)
        await pg.click('#student .tabs button[data-sec="exit"]'); await pg.wait_for_timeout(700)
        for i in range(2):
            c = pg.locator(f'#secs .q[data-key="exA{i}"]')
            for j in range(await c.locator(".part input").count()): await c.locator(".part input").nth(j).fill("999")
            for j in range(await c.locator(".part").count()):
                if await c.locator(".part").nth(j).locator("input").count() == 0: await c.locator(".part").nth(j).locator("button").first.click()
            cf = c.locator(".conf button")
            if await cf.count(): await cf.first.click()
            await c.locator("[data-check]").click(); await pg.wait_for_timeout(400)
            print(f"A{i+1} feedback:", await c.locator(".fb").inner_text())
        print("summary:", await pg.locator("#secs .summary:visible").inner_text())
        print("fix-it cards:", await pg.locator(".exfix").count(), "| B waiting:", [ (await x.inner_text()).replace("\n"," ") for x in await pg.locator(".exb-wait").all()], "| B questions shown:", await pg.locator('#secs .q[data-key^="exB"]').count())
        await pg.locator(".exfix").first.scroll_into_view_if_needed(); await pg.screenshot(path="/tmp/bu/exfix1.png")
        # get fix-it 1 right: wrong once first, then the right answer from the question's own marking
        fx = pg.locator(".exfix").first; q = fx.locator(".q")
        key = await q.get_attribute("data-key"); print("fix-it question key:", key, "|", (await q.locator(".qt").inner_text())[:0])
        print("fix-it question:", (await q.inner_text())[:160].replace("\n", " "))
        ans = await pg.evaluate("""(k)=>{ const m=k.match(/^exF(\\d)~(\\d+)$/), i=+m[1], v=+m[2], cy=L.cycles[i], T=cy.activity.tiers, tier=(T.yellow||[]).length?'yellow':'green', n=T[tier].length; const Q=SIM.make(`${i}-${tier}-${(v-1)%n}`, 10+v); return Q.parts.map(p=>p.t==='ratio'? p.v.join(':') : p.v!==undefined? String(p.v) : p.ans!==undefined? String(p.ans) : p.opts? String(p.opts[p.c]) : JSON.stringify(p)); }""", key)
        print("its answer:", ans)
        for j in range(await q.locator(".part input").count()): await q.locator(".part input").nth(j).fill("999")
        await q.locator("[data-check]").click(); await pg.wait_for_timeout(400); print("  wrong try ->", await q.locator(".fb").inner_text(), "| done?", await pg.evaluate("!!(state.exF0||{}).done"))
        parts = q.locator(".part")
        for j in range(await parts.count()):
            pt = parts.nth(j)
            if await pt.locator("input").count(): await pt.locator("input").fill(ans[j])
            else: await pt.locator("button", has_text=ans[j]).first.click()
        await q.locator("[data-check]").click(); await pg.wait_for_timeout(1500)
        print("  right ->  fix-it 1 done:", await pg.evaluate("!!(state.exF0||{}).done"), "| B waiting text:", [ (await x.inner_text()).replace("\n"," ")[:120] for x in await pg.locator(".exb-wait").all()])
        await pg.screenshot(path="/tmp/bu/exfix2.png", full_page=False)
        # next day: pretend A went wrong yesterday
        await pg.evaluate("()=>{ state.exA0.noAt -= 86400000; state.exA1.noAt -= 86400000; save(); }"); await pg.reload(); await pg.wait_for_timeout(2500)
        await pg.click('#student .tabs button[data-sec="exit"]'); await pg.wait_for_timeout(700)
        print("NEXT DAY: B questions shown:", await pg.evaluate("[...document.querySelectorAll('#secs .q[data-key^=\"exB\"]')].map(q=>q.dataset.key)"), "| B waiting:", [ (await x.inner_text()).replace("\n"," ")[:90] for x in await pg.locator(".exb-wait").all()])
        print("errors:", errs); await b.close()
asyncio.run(main())
