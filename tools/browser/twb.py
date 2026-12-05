import asyncio
from playwright.async_api import async_playwright
URL="file:///tmp/bu/l5_rt.html"
TILE = "(()=>{const t=document.querySelector('.cc-tile');return t&&t.querySelector('.cc-host').shadowRoot})()"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); errs=[]
        S = await (await b.new_context(viewport={"width":1280,"height":760})).new_page(); S.on("pageerror", lambda x: errs.append("S: "+str(x)))
        await S.goto(URL+"#student-donow"); await S.wait_for_timeout(700)
        bar = S.locator("#livebar"); await bar.locator("input").nth(0).fill("Nia Cole"); await bar.locator("input").nth(1).fill("8X2"); await bar.locator("button").first.click(); await S.wait_for_timeout(1200)
        T = await (await b.new_context(viewport={"width":1440,"height":900})).new_page(); T.on("pageerror", lambda x: errs.append("T: "+str(x)))
        await T.goto(URL+"#teacher"); await T.wait_for_timeout(800); await T.evaluate("localStorage.setItem('jw-live-key','owl')")
        await T.click("#setBtn"); await T.wait_for_timeout(200); await T.click('[data-a="live"]'); await T.wait_for_timeout(1200); await T.click(".lv-h [data-mon]"); await asyncio.sleep(3)
        # whiteboard tab
        await S.click('#student .tabs button[data-sec="board"]'); await S.wait_for_timeout(400)
        bb = await S.locator(".wb-area canvas").bounding_box(); await S.mouse.move(bb["x"]+60, bb["y"]+60); await S.mouse.down()
        for i in range(12): await S.mouse.move(bb["x"]+60+i*25, bb["y"]+60+(i%2)*30); await S.wait_for_timeout(50)
        await asyncio.sleep(1.2)
        px = "(()=>{const r=%s;const c=r&&r.querySelector('.wb-area canvas');if(!c)return 'no canvas';const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n})()" % TILE
        print("whiteboard line on the wall while drawing:", await T.evaluate(px))
        await S.mouse.up(); await asyncio.sleep(1.5); print("after the line is finished:", await T.evaluate(px))
        await T.click(".cc-tile"); await asyncio.sleep(1.5); await T.screenshot(path="/tmp/bu/wb_wall.png"); await T.keyboard.press("Escape")
        # scrolling lines up
        await S.click('#student .tabs button[data-sec="p1"]'); await S.wait_for_timeout(400)
        for dy in (700, 1500, 2600):
            await S.evaluate(f"window.scrollTo(0,{dy})"); await asyncio.sleep(1.5)
            stud = await S.evaluate("(()=>{const secs=document.querySelector('#student #secs');const tb=document.querySelector('.topbar').getBoundingClientRect().bottom;let el=null;for(const dy of [0,30,60,120]){const e=document.elementFromPoint(innerWidth/2,tb+6+dy);if(e&&e!==secs&&secs.contains(e)){el=e;break;}}if(!el)return null;const path=[];let e=el;while(e&&e!==secs){path.unshift([...e.parentElement.children].indexOf(e));e=e.parentElement;}const p=path.slice(0,4);let t=secs;for(const i of p)t=t.children[i];return [p, Math.round(t.getBoundingClientRect().top), (t.innerText||'').slice(0,30)]})()")
            tile = await T.evaluate("((p)=>{const r=%s;let t=r.querySelector('#secs');for(const i of p)t=t&&t.children[i];if(!t)return null;const scr=r.querySelector('.scr');const s=scr.getBoundingClientRect().width/parseFloat(scr.style.width);return Math.round((t.getBoundingClientRect().top-scr.getBoundingClientRect().top)/s)})" % TILE, stud[0])
            print(f"scrolled {dy}: top of student's screen shows '{stud[2]}' at {stud[1]}px | on the wall it's at {tile}px")
        print("errors:", errs[:5]); await b.close()
asyncio.run(main())
