import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = await b.new_page(viewport={"width": 1440, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") and "127.0.0.1" not in r.request.url else r.continue_())
        for lid in sys.argv[1:]:
            await pg.goto(f"file:///home/claude/web/out_{lid}.html#student"); await pg.wait_for_timeout(1500)
            ok = await pg.evaluate("""()=>{ for (const t of document.querySelectorAll('#student .tabs button')) { t.click(); const qs=[...document.querySelectorAll('#secs .q')].filter(q=>q.querySelector('svg[viewBox]') && q.querySelector('.npbtn')); const q=qs[qs.length-1]; if(q){ q.querySelector('.npbtn').click(); return t.dataset.sec;} } return null; }""")
            await pg.wait_for_timeout(500); n = await pg.locator(".np-ov .np-cp").count()
            if n: await pg.locator(".np-ov .np-cp").first.click(); await pg.wait_for_timeout(800)
            r = await pg.evaluate("""async ()=>{const k=document.querySelector('.np-ov').dataset.k,d=state.np[k],p=d.im&&d.im[0]; if(!p) return null; const im=NPIMG.get(p.svg); await new Promise(r=>setTimeout(r,300));
              const cv=npCanvas(JSON.parse(JSON.stringify(d)),null,500,false,true); await new Promise(r=>setTimeout(r,400)); const c=cv.getContext('2d'), px=c.getImageData(0,0,cv.width,cv.height).data; let dark=0; for(let i=0;i<px.length;i+=4) if(px[i]<120&&px[i+1]<120&&px[i+2]<160) dark++;
              return {len:p.svg.length, ready:NPIMG.ready(im), nat:[im.naturalWidth,im.naturalHeight], darkPixelsInTeacherView:dark}}""")
            print(lid, ok, "copy buttons", n, r)
            await pg.screenshot(path=f"/tmp/shots/pic_{lid}.png"); await pg.click(".np-ov [data-close]")
        print("errors:", errs); await b.close()
asyncio.run(main())
