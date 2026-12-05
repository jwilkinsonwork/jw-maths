import asyncio, json, urllib.request, time
from playwright.async_api import async_playwright
H = "http://localhost:8787/page/"; OUT = "/tmp/mock_home/"
def post(d): return json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8787/exec", data=json.dumps(d).encode(), headers={"Content-Type": "text/plain"})))
U5 = "Year 8 · Accuracy and estimation"
T = [("U5-L1","Rounding using a number line"),("U5-L2","What might the rounded number have been?"),("U5-L3","Rounding to decimal places"),("U5-L4","Estimation"),("U5-L5","Significant figures"),("U5-L6","Rounding to one significant figure")]
async def main():
    post({"t": "classes", "key": "owl", "classes": {"8X2": ["Nia Cole", "Amir Khan"]}})
    code = [r for r in post({"t": "setcode", "key": "owl", "cls": "8X2", "name": "Khan, Amir", "code": "kite-55"})["rows"] if r["name"] == "Cole, Nia"][0]["code"]
    post({"t": "links", "key": "owl", "links": [{"id": i, "title": t, "unit": U5, "url": "https://sites.google.com/example/" + i.lower()} for i, t in T] + [{"id": "U5-L7", "title": "Estimating to check calculations", "unit": U5, "url": ""}]})
    d = lambda n: int((time.time() - n * 86400) * 1000)
    rows = [[d(9), "U5", U5, "", "", "U5-L1", "", "", "Handed in"], [d(7), "U5", U5, "", "", "U5-L2", "", "", "Handed in"], [d(4), "U5", U5, "", "", "U5-L3", "", "", "Handed in"], [d(2), "U5", U5, "", "", "U5-L4", "", "", "Handed in"], [d(0), "U5", U5, "", "", "U5-L5", "", "", "In progress · 12 of 30 answered"]]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for w, h, tag in ((1280, 820, "laptop"), (390, 844, "phone")):
            ctx = await b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2)
            async def fake(route):
                if "t=mybooks" in route.request.url: await route.fulfill(content_type="application/json", body=json.dumps({"ok": True, "rows": rows}), headers={"Access-Control-Allow-Origin": "*"})
                else: await route.continue_()
            await ctx.route("http://127.0.0.1:8787/exec?*", fake)
            S = await ctx.new_page(); await S.goto(H + "home.html"); await S.wait_for_timeout(1500)
            await S.select_option("#hC", "8X2"); await S.select_option("#hN", "Cole, Nia")
            await S.screenshot(path=OUT + f"1_sign_in_{tag}.png", full_page=True)
            await S.fill("#hK", code); await S.click("[data-go]"); await S.wait_for_timeout(1800)
            await S.screenshot(path=OUT + f"2_home_{tag}.png", full_page=True)
            await ctx.close()
        await b.close()
asyncio.run(main())
