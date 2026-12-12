import asyncio, random
from playwright.async_api import async_playwright
HTML = """<!doctype html><html><body style="margin:0"><div id=a style="width:800px"></div><div id=b style="width:800px"></div><script>""" + open("/home/claude/web/pad.js").read() + """
window.A = PAD.mount(document.getElementById('a'), { set: { style: 'lined', steady: 'on', left: true } });
window.B = PAD.mount(document.getElementById('b'), { set: { style: 'lined', steady: 'off' } });
</script></body></html>"""
async def line(pg, sel, pts):
    box = await pg.locator(sel + " canvas").bounding_box(); await pg.mouse.move(box["x"] + pts[0][0], box["y"] + pts[0][1]); await pg.mouse.down()
    for x, y in pts[1:]: await pg.mouse.move(box["x"] + x, box["y"] + y)
    await pg.mouse.up()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 900, "height": 1500}); errs = []; pg.on("pageerror", lambda x: errs.append(str(x)))
        await pg.set_content(HTML); await pg.wait_for_timeout(300); random.seed(3)
        pts = [(100 + i * 4, 200 + random.uniform(-6, 6)) for i in range(100)]
        await line(pg, "#a", pts); await line(pg, "#b", pts)
        rough = "(P) => { const s = JSON.parse(P.get()).s[0].p, ys = []; for (let i = 1; i < s.length; i += 2) ys.push(s[i]); let r = 0; for (let i = 1; i < ys.length; i++) r += Math.abs(ys[i] - ys[i-1]); return [ys.length, Math.round(r)]; }"
        print("steady on (points, wobble):", await pg.evaluate(f"({rough})(A)"), "| off:", await pg.evaluate(f"({rough})(B)"))
        print("left-handed tools:", await pg.evaluate("getComputedStyle(document.querySelector('#a .pad-tools')).flexDirection"), "| saved set:", await pg.evaluate("JSON.stringify(JSON.parse(A.get()).set)"))
        print("errors", errs); await b.close()
asyncio.run(main())
