import asyncio, json, urllib.request
from playwright.async_api import async_playwright
H = "http://localhost:8787/page/home.html"; SH = "/tmp/shots/d/"
def get(q): return json.load(urllib.request.urlopen("http://127.0.0.1:8787/exec?" + q))
def post(d): return json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8787/exec", data=json.dumps(d).encode(), headers={"Content-Type": "text/plain"})))
async def signin(pg, u, k):
    await pg.goto(H + "?teacher"); await pg.wait_for_timeout(600); await pg.fill("#tu", u); await pg.fill("#tk", k); await pg.click("[data-go]"); await pg.wait_for_timeout(1500)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        O = await (await b.new_context(viewport={"width": 1366, "height": 900})).new_page(); O.on("pageerror", lambda e: errs.append("O:" + str(e)))
        await signin(O, "JWilkinson", "owl")
        print("owner tabs:", await O.evaluate("[...document.querySelectorAll('.stabs button')].map(b=>b.textContent)"), "|", await O.inner_text(".who"))
        await O.click('[data-t="access"]'); await O.wait_for_timeout(300)
        await O.click("[data-add]"); await O.fill('tbody tr:last-child [data-f="user"]', "mokoro"); await O.fill('tbody tr:last-child [data-f="name"]', "Mrs Okoro")
        tkey = await O.input_value('tbody tr:last-child [data-f="key"]')
        await O.click("[data-add]"); await O.fill('tbody tr:last-child [data-f="user"]', "head"); await O.fill('tbody tr:last-child [data-f="name"]', "Mr Adeyemi"); await O.select_option('tbody tr:last-child [data-f="role"]', "leader")
        hkey = await O.input_value('tbody tr:last-child [data-f="key"]')
        await O.click("[data-save]"); await O.wait_for_timeout(700); print("saved:", await O.inner_text("[data-note]"))
        await O.select_option('[data-own="8Y1"]', "mokoro"); await O.click("[data-save]"); await O.wait_for_timeout(700); print("owners:", get("t=staff&key=owl&user=jwilkinson")["owners"])
        await O.screenshot(path=SH + "a1_accounts.png", full_page=True)
        print("wrong username with your key:", get("t=whoami&key=owl&user=someone").get("error"), "| key alone (lessons):", get("t=live&key=owl&lesson=U5-L5").get("ok"))
        # the teacher
        T = await (await b.new_context(viewport={"width": 1366, "height": 900})).new_page(); T.on("pageerror", lambda e: errs.append("T:" + str(e)))
        await signin(T, "mokoro", "wrong-key"); print("wrong key:", await T.inner_text(".note"))
        await signin(T, "mokoro", tkey)
        print("teacher tabs:", await T.evaluate("[...document.querySelectorAll('.stabs button')].map(b=>b.textContent)"), "|", await T.inner_text(".who"))
        print("teacher sees classes:", await T.evaluate("[...document.querySelectorAll('[data-f=cls] option')].map(o=>o.textContent)"), "| heading:", await T.inner_text("main h1"))
        await T.screenshot(path=SH + "a2_teacher.png")
        await T.click('[data-t="shelf"]'); await T.wait_for_timeout(1500); print("teacher shelf classes:", await T.evaluate("[...document.querySelectorAll('.bk-cls h3')].map(h=>h.textContent.split(' ')[0])"))
        await T.click(".bk-ov [data-codes]"); await T.wait_for_timeout(800); print("teacher book codes rows:", await T.locator(".bk-codes tr").count() - 1)
        await T.click(".bk-ov [data-x]"); await T.wait_for_timeout(300)
        await T.click('[data-t="shelf"]'); await T.wait_for_timeout(1500); await T.click(".bk-ov [data-lists]"); await T.wait_for_timeout(500)
        await T.click(".bk-ov [data-add]"); await T.fill(".bk-cl:last-child [data-cn]", "8X2"); await T.fill(".bk-cl:last-child [data-cs]", "Test Pupil"); await T.click(".bk-ov [data-save]"); await T.wait_for_timeout(800)
        print("taking 8X2:", await T.inner_text(".bk-ov [data-m]"))
        await T.fill(".bk-cl:last-child [data-cn]", "8Z3"); await T.fill(".bk-cl:last-child [data-cs]", "Pupil One\nPupil Two"); await T.click(".bk-ov [data-save]"); await T.wait_for_timeout(900)
        print("new class 8Z3:", (await T.inner_text(".bk-ov [data-m]"))[:60], "| owners:", get("t=staff&key=owl&user=jwilkinson")["owners"])
        print("everyone's classes kept:", sorted(get("t=classes")["classes"].keys()))
        bid = [x for x in get("t=staff&key=owl&user=jwilkinson")["bq"]] 
        print("teacher marking an 8X2 question:", post({"t": "bqmark", "user": "mokoro", "key": tkey, "id": "none", "ok": True}).get("error"), "| sending a note to 8X2:", post({"t": "note", "user": "mokoro", "key": tkey, "cls": "8X2", "text": "hi"}).get("error"))
        # the leader
        L = await (await b.new_context(viewport={"width": 1366, "height": 900})).new_page(); L.on("pageerror", lambda e: errs.append("L:" + str(e)))
        await signin(L, "head", hkey)
        print("leader tabs:", await L.evaluate("[...document.querySelectorAll('.stabs button')].map(b=>b.textContent)"), "|", await L.inner_text(".who"), "| classes:", await L.evaluate("[...document.querySelectorAll('[data-f=cls] option')].map(o=>o.textContent)"))
        print("leader book codes:", get(f"t=codes&key={hkey}&user=head").get("error"), "| leader saving classes:", post({"t": "classes", "user": "head", "key": hkey, "classes": {}}).get("error"))
        print("errors:", errs); await b.close()
asyncio.run(main())
