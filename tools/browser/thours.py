import asyncio, json, time, datetime
exec(open("/tmp/bu/tall.py").read().split("async def main")[0])
def ms(y, m, d, hh, mm): return int(datetime.datetime(y, m, d, hh, mm).timestamp() * 1000)
def chap(name, inR, inN, outR, outN, i):
    qs = []
    for k in ("a0-green-", "a0-yellow-", "tp-bronze-"):
        for j in range(inN): qs.append({"k": f"{k}{j}", "r": 1 if j < inR else 3, "t0": ms(2026, 12, 3, 10, j), "n": 1})
        for j in range(outN): qs.append({"k": f"{k}o{j}", "r": 1 if j < outR else 2, "t0": ms(2026, 12, 3, 19, j), "n": 1})
    st = {"v": 5, "los": [{"n": 1, "head": "Round to significant figures", "tried": inN + outN, "first": inR + outR}], "exit": [], "dn": [], "qs": qs, "fb": 0}
    return {"row": [ms(2026, 12, 3, 20, 0), "U5", "Accuracy and estimation", "8T", name, "U5-L1", "Rounding", f"ID{i}", "Handed in"], "stats": st}
async def main():
    post({"t": "authoff", "on": True}); post({"t": "classes", "key": "owl", "classes": {"8T": ["Jamie Holt", "Kofi Ade", "Zoe Brown", "Nia Cole"]}})
    post({"t": "links", "key": "owl", "links": [{"id": "U5-L1", "title": "Rounding", "unit": "Year 8 · Accuracy and estimation", "year": "8"}]})
    post({"t": "seed", "key": "owl", "books": [chap("Holt, Jamie", 3, 6, 6, 6, 1), chap("Ade, Kofi", 4, 6, 5, 6, 2), chap("Brown, Zoe", 5, 6, 5, 6, 3), chap("Cole, Nia", 3, 6, 3, 6, 4)]})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        T = await (await b.new_context(viewport={"width": 1440, "height": 950})).new_page(); T.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await T.goto(H + "wraph.html"); G = T.frames[1]; await until(G, "!!document.querySelector('[data-teach]')"); await G.click("[data-teach]")
        await until(G, "!!document.querySelector('#tu')"); await G.fill("#tu", "jwilkinson"); await G.fill("#tk", "owl"); await G.click("[data-go]"); await until(G, "!!document.querySelector('.side')", 30); await asyncio.sleep(3)
        await G.click('.side [data-t="shelf"]'); await until(G, "!!document.querySelector('.bkt-row:not(.hd)')", 20)
        print("Books chip:", await G.locator(".bkt-home").all_inner_texts(), "| on:", await G.locator(".bkt-row", has=G.locator(".bkt-home")).locator(".bkt-nm").first.inner_text() if await G.locator(".bkt-home").count() else "-")
        await T.screenshot(path="/tmp/mxt/hrs_books.png")
        await G.locator(".bkt-row", has=G.locator(".bkt-home")).locator("[data-prof]").last.click(); await until(G, "!!document.querySelector('.hgap')", 20)
        print("Profile card:", (await G.inner_text(".hgap")).replace("\n", " | ")[:400]); await G.locator(".hgap").scroll_into_view_if_needed(); await T.screenshot(path="/tmp/mxt/hrs_profile.png")
        await G.click('.side [data-t="dept"]'); await until(G, "!!document.querySelector('.hgap')", 30)
        print("Class analysis card:", (await G.inner_text(".hgap")).replace("\n", " | ")[:500]); await G.locator(".hgap").scroll_into_view_if_needed(); await T.screenshot(path="/tmp/mxt/hrs_analysis.png")
        await G.click('.side [data-t="settings"]'); await until(G, "!!document.querySelector('.hrs')", 10); await G.locator(".hrs").scroll_into_view_if_needed(); await T.screenshot(path="/tmp/mxt/hrs_settings.png")
        await G.locator('[data-hd="4"] [data-hoff]').check(); await G.locator('[data-hd="1"] [data-h1]').fill("12:00"); await G.locator('[data-hd="1"] [data-h0]').fill("13:00"); await G.click("[data-save]"); await asyncio.sleep(0.5)
        print("bad times:", await G.inner_text("[data-note]"))
        await G.locator('[data-hd="1"] [data-h0]').fill("08:40"); await G.locator('[data-hd="1"] [data-h1]').fill("15:20"); await G.click("[data-save]"); await asyncio.sleep(1.5)
        print("saved:", await G.inner_text("[data-note]"), "| server hours:", get("t=settings")["settings"].get("hours"))
        # Thursday made "no school": every answer (all on a Thursday) is now out of hours, so nothing to compare
        await G.click('.side [data-t="dept"]'); await until(G, "!!document.querySelector('.hgap')", 30); print("after Thursday off:", (await G.inner_text(".hgap")).replace("\n", " | ")[:260])
        print("errors:", errs); await b.close()
asyncio.run(main())
