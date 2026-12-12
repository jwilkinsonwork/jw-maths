import asyncio, json, urllib.request
from playwright.async_api import async_playwright
src = open("/tmp/bu/twd.py").read(); exec(src[:src.index("async def main():")])
async def main():
    post({"t": "classes", "key": "owl", "classes": {"8X2": ["Zoe Brown", "Nia Cole", "Sam Lee"]}})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs = []
        S = [await join(b, n, a, errs) for n, a in [("Zoe Brown", "1200"), ("Nia Cole", "1,200 m²"), ("Sam Lee", "120")]]; pg = S[0][0]
        pg.on("console", lambda m: print("console:", m.text[:200]) if "rror" in m.text else None)
        for i in range(5):
            lv = json.load(urllib.request.urlopen("http://127.0.0.1:8787/exec?t=live&lesson=U5-L8&key=owl"))
            print(i, [(k, v.get("np"), v.get("wd")) for k, v in lv["students"].items() if 1])
            await asyncio.sleep(4)
        print(errs); await b.close()
asyncio.run(main())
