import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        S = await (await b.new_context(viewport={"width":1280,"height":800})).new_page()
        await S.goto("file:///tmp/bu/l5_live.html#student-donow"); await S.wait_for_timeout(800)
        await S.locator('#secs .q[data-key="dn0"] [data-np]').first.click(); await S.wait_for_timeout(400)
        bb = await S.locator(".np-ov canvas.ink").bounding_box()
        await S.mouse.move(bb["x"]+60, bb["y"]+60); await S.mouse.down()
        for i in range(10): await S.mouse.move(bb["x"]+60+i*25, bb["y"]+60)
        await S.mouse.up(); await S.wait_for_timeout(200)
        await S.evaluate("NP.got('dn0', { s: [{ c: '#1E8E3E', w: 3, p: [300, 60, 360, 90] }], w: [], at: Date.now() })"); await S.wait_for_timeout(300)
        print("locked:", await S.evaluate("state.np.dn0.s.map(x=>x.lk)"), "tool buttons:", await S.evaluate("[...document.querySelectorAll(\".np-ov [data-tool]\")].map(b=>b.dataset.tool)"))
        print("stroke y values:", await S.evaluate("state.np.dn0.s[0].p.filter((v,i)=>i%2).slice(0,4)"), "x:", await S.evaluate("state.np.dn0.s[0].p.filter((v,i)=>i%2==0).slice(0,4)"))
        bb = await S.locator(".np-ov canvas.ink").bounding_box()
        await S.evaluate("window.__m=[]; new MutationObserver((ms)=>ms.forEach(m=>window.__m.push(m.target.textContent||m.target.nodeValue))).observe(document.querySelector(\"[data-fbnote]\"),{childList:true,characterData:true,subtree:true})"); S.on("console", lambda m: print("console:", m.text)); S.on("pageerror", lambda e: print("pageerror:", e))
        await S.click('.np-ov [data-tool="erase"]'); await S.wait_for_timeout(1); await S.mouse.move(bb["x"]+120, bb["y"]+60); await S.mouse.down(); await S.mouse.move(bb["x"]+160, bb["y"]+61)
        print("erase on:", await S.evaluate("document.querySelector(\".np-ov [data-tool=erase]\").classList.contains(\"on\")"), "cursor:", await S.evaluate("document.querySelector(\".np-ov canvas.ink\").style.cursor"))
        print("changes:", await S.evaluate("window.__m"))
        print("during rubbing:", await S.evaluate("[...document.querySelectorAll(\"[data-fbnote]\")].map(n=>n.textContent.slice(0,40)+\" hidden=\"+n.hidden)"), "| strokes:", await S.evaluate("state.np.dn0.s.length"))
        await S.mouse.up(); await b.close()
asyncio.run(main())
