import asyncio, json, urllib.request
from playwright.async_api import async_playwright
URL = "file:///tmp/bu/l5_rt.html"
def post(d):
    r = urllib.request.Request("http://127.0.0.1:8787/exec", data=json.dumps(d).encode(), headers={"Content-Type": "text/plain"}); return json.loads(urllib.request.urlopen(r).read())
def get(q): return json.loads(urllib.request.urlopen("http://127.0.0.1:8787/exec?" + q).read())
async def join(pg, name, code):
    await pg.select_option("#livebar [data-cls]", "8X2"); await pg.select_option("#livebar [data-nm]", name); await pg.fill("#livebar [data-code]", code); await pg.click("#livebar [data-join]")
async def main():
    j = post({"t": "classes", "key": "owl", "classes": {"8X2": ["Nia Cole", "Amir Khan"]}}); codes = {r["name"]: r["code"] for r in j["rows"]}; print("codes:", codes)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        A = await (await b.new_context(viewport={"width":1280,"height":760})).new_page(); A.on("pageerror", lambda x: errs.append("A: "+str(x)))
        await A.goto(URL+"#student-donow"); await A.wait_for_timeout(1500); await join(A, "Cole, Nia", codes["Cole, Nia"]); await A.wait_for_timeout(2500)
        await A.locator('#secs .q[data-key="dn1"] input').fill("7300"); await A.click('#secs .q[data-key="dn1"] [data-check]')
        await A.click('#student .tabs button[data-sec="board"]'); await A.wait_for_timeout(400)
        bb = await A.locator(".wb-area canvas").bounding_box(); await A.mouse.move(bb["x"]+50, bb["y"]+50); await A.mouse.down()
        for i in range(10): await A.mouse.move(bb["x"]+50+i*20, bb["y"]+50+(i%2)*25)
        await A.mouse.up(); await A.wait_for_timeout(300)
        await A.evaluate("KEEP.push()"); await A.wait_for_timeout(1200)
        sv = get("t=load&lesson=U5-L5&cls=8X2&name=Cole,%20Nia&code=" + codes["Cole, Nia"])["sv"]
        print("saved on the teacher's side:", bool(sv), "| dn1 in it:", '"dn1"' in (sv or {}).get("st", ""), "| whiteboard lines:", len(json.loads((sv or {}).get("wb") or "[]")))
        print("whiteboard in hand-in:", "My whiteboard" in await A.evaluate("workbookHTML(false)"))
        await A.evaluate("KEEP.draft()"); await A.wait_for_timeout(1500); print("in-progress chapters sent:", get("t=drafts")["n"])
        # a fresh Chromebook (or emptied storage): join, and the work comes back
        B = await (await b.new_context(viewport={"width":1280,"height":760})).new_page(); B.on("pageerror", lambda x: errs.append("B: "+str(x)))
        await B.goto(URL+"#student-donow"); await B.wait_for_timeout(1500); print("fresh Chromebook, Nia's 7300 before join:", await B.evaluate("JSON.stringify(state).includes('7300')"))
        await join(B, "Cole, Nia", codes["Cole, Nia"]); await B.wait_for_timeout(4000)
        print("after joining: dn1 back:", await B.evaluate("JSON.stringify(state).includes('7300')"), "| whiteboard back:", await B.evaluate("JSON.parse(localStorage.getItem(SAVE+'-wb')||'[]').length"), "| note shown:", await B.locator(".ui-ask").count())
        await B.screenshot(path="/tmp/bu/keep_back.png")
        # another student on that Chromebook: they don't get Nia's work
        print("note says:", (await B.inner_text(".ui-ask")) if await B.locator(".ui-ask").count() else "-")
        if await B.locator(".ui-ask [data-y]").count(): await B.click(".ui-ask [data-y]")
        nb = B.locator("#livebar [data-not], #livebar button:has-text('Not you')")
        if await nb.count(): await nb.first.click(); await B.wait_for_timeout(500)
        await join(B, "Khan, Amir", codes["Khan, Amir"]); await B.wait_for_timeout(4000)
        print("Amir on Nia's Chromebook sees her answers?", await B.evaluate("JSON.stringify(state).includes('7300')"), "| whiteboard:", await B.evaluate("JSON.parse(localStorage.getItem(SAVE+'-wb')||'[]').length"), "| name:", await B.evaluate("state.name"))
        # Nia refreshes on the first Chromebook: still all there, no reload loop
        await A.reload(); await A.wait_for_timeout(4000); print("Nia refresh: dn1 still there:", await A.evaluate("JSON.stringify(state).includes('7300')"), "| tab:", await A.evaluate("state.sec"))
        print("errors:", errs[:6]); await b.close()
asyncio.run(main())
