import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = await (await b.new_context(viewport={"width": 1280, "height": 900})).new_page(); S.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await S.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        async def enter():
            await S.goto("file:///home/claude/web/out_u12-l3.html#teacher"); await S.wait_for_timeout(1000)
            await S.click("button:has-text('Student: work')"); await S.wait_for_timeout(1200)
            if await S.locator("button:has-text(\"I'm the teacher\")").count():
                await S.click("button:has-text(\"I'm the teacher\")"); await S.wait_for_timeout(400)
                await S.fill('#student input[placeholder="Teacher key"]', "owl"); await S.press('#student input[placeholder="Teacher key"]', "Enter"); await S.wait_for_timeout(1500)
            await S.screenshot(path="/tmp/mxt/dbg.png"); print("tabs:", await S.evaluate("[...document.querySelectorAll('#student .tabs button')].map(b=>b.dataset.sec+':'+(b.offsetParent?1:0))"))
            await S.click('#student .tabs button[data-sec="exit"]'); await S.wait_for_timeout(500)
        await enter()
        q0 = S.locator('#secs .q[data-key="exA0"]'); q1 = S.locator('#secs .q[data-key="exA1"]')
        print("button:", await q0.locator("[data-check]").inner_text())
        await q0.locator("[data-conf='2']").click(); await q0.locator("input").fill("999"); await q0.locator("[data-check]").click(); await S.wait_for_timeout(300)
        print("A1 after wrong:", await q0.locator(".fb").inner_text(), "| input disabled:", await q0.locator("input").is_disabled(), "| check visible:", await q0.locator("[data-check]").is_visible(), "| answer shown:", await q0.locator(".model:not(.hint)").is_visible())
        await q1.locator("[data-conf='3']").click(); await q1.locator("input").fill("270"); await q1.locator("[data-check]").click(); await S.wait_for_timeout(400)
        print("A2:", await q1.locator(".fb").inner_text())
        print("summary:", await S.inner_text("#secs .summary"))
        print("B cards:", await S.evaluate("[...document.querySelectorAll('#secs .q')].map(q=>q.dataset.key)"))
        b0 = S.locator('#secs .q[data-key="exB0"]'); await b0.locator("[data-conf='1']").click(); await b0.locator("input").fill("100"); await b0.locator("[data-check]").click(); await S.wait_for_timeout(300)
        print("B1 after wrong:", await b0.locator(".fb").inner_text(), await b0.locator("input").is_disabled())
        # reload: still locked
        await enter()
        print("after reload locked:", await S.locator('#secs .q[data-key="exA0"] input').is_disabled(), await S.locator('#secs .q[data-key="exA0"] .fb').inner_text())
        await S.screenshot(path="/tmp/mxt/exit.png")
        # hand-in progress bar: a slow teacher's Drive
        await S.evaluate("""() => { state.verified = true; state.name = state.name || 'Cole, Nia'; state.cls = state.cls || '8X2'; save();
          const f0 = window.fetch; window.fetch = (u, o) => { if (o && o.method === 'POST' && /handin/.test(o.body || '')) return new Promise(r => setTimeout(() => r(new Response(JSON.stringify({ok:true,url:'https://drive.google.com/x'}))), 9000)); if (/t=check/.test(String(u))) return Promise.resolve(new Response('{"ok":true}')); return f0(u, o); }; }""")
        await S.click('#student .tabs button[data-sec="handin"]'); await S.wait_for_timeout(500)
        nm = S.locator("#secs input[data-nm], #secs .handin input").first
        ins = await S.evaluate("[...document.querySelectorAll('#secs .handin input')].map(i=>i.outerHTML.slice(0,80))"); print(ins)
        await S.evaluate("document.querySelectorAll('#secs .handin input').forEach((i,k)=>{ if(!i.value){ i.value = k? '8X2':'Cole, Nia'; i.dispatchEvent(new Event('input',{bubbles:true})); } })")
        await S.click("#secs [data-pdf]")
        for t in (300, 2500, 6000):
            await S.wait_for_timeout(t if t == 300 else t - (300 if t == 2500 else 2500))
            print(t, "ms:", (await S.inner_text("#secs [data-prog]")).replace("\n", " | "))
        await S.locator("#secs [data-prog]").screenshot(path="/tmp/mxt/handin_bar.png")
        await S.wait_for_timeout(5000); print("end:", (await S.inner_text("#secs [data-prog]")).replace("\n", " | "), "|", await S.inner_text("#secs [data-msg]"))
        print("errors:", errs); await b.close()
asyncio.run(main())
