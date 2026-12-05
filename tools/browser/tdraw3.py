import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":1300,"height":950}, has_touch=True); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l10.html"); await pg.wait_for_timeout(900)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(900)
        await pg.click('#student .tabs button[data-sec="draw"]'); await pg.wait_for_timeout(400)
        svg = pg.locator('#secs .dg-paper svg'); await svg.scroll_into_view_if_needed(); bb = await svg.bounding_box()
        S=560; R=6; PAD=0.6; s=S/(2*(R+PAD))
        P = lambda x,y: (bb['x']+(x+R+PAD)*s*bb['width']/S, bb['y']+(R+PAD-y)*s*bb['height']/S)
        Q = lambda: pg.evaluate("(()=>{const q=document.querySelector('#secs .dg').parentElement.__dg.Q;return [q.m,q.c,q.text]})()")
        fb = lambda: pg.locator('#secs [data-fb]').inner_text()
        async def tool(t): await pg.click(f'#secs [data-t="{t}"]')
        async def drag(x1,y1,x2,y2,n=12):
            a=P(x1,y1); z=P(x2,y2); await pg.mouse.move(*a); await pg.mouse.down()
            for k in range(1,n+1): await pg.mouse.move(a[0]+(z[0]-a[0])*k/n, a[1]+(z[1]-a[1])*k/n)
            await pg.mouse.up(); await pg.wait_for_timeout(120)
        def span(m,c):
            xs=[x/4 for x in range(-24,25) if abs(m*x/4+c)<=5.8]; return xs[0], xs[-1]
        for lv in ("easy","medium","hard"):
            await pg.click(f'#secs [data-lv="{lv}"]'); await pg.wait_for_timeout(150)
            m,c,t = await Q(); x0,x1 = span(m,c)
            # 1) plot two points, then a line with the wrong c
            await tool("point"); 
            for x in (0,1): a=P(x, m*x+c); await pg.mouse.click(*a)
            await tool("ruler"); await drag(x0, m*x0+c+1.2, x1, m*x1+c+1.2)
            print('  items:', await pg.evaluate("JSON.stringify(document.querySelector('#secs .dg').parentElement.__dg.items())"), 'from', (x0, m*x0+c+1.2), 'to', (x1, m*x1+c+1.2))
            await pg.click('#secs [data-go]'); await pg.wait_for_timeout(150); w1 = await fb()
            # 2) undo it and rule the correct line through the points (snaps to them)
            await pg.click('#secs [data-u]'); await drag(x0, m*x0+c, x1, m*x1+c)
            await pg.click('#secs [data-go]'); await pg.wait_for_timeout(150); w2 = await fb()
            print(f'{lv}: {t} (m={m:.2f}, c={c}) | wrong c -> {w1} | correct -> {w2[:40]}')
            if lv=="easy": await pg.screenshot(path='/tmp/bu/draw_ok.png')
            await pg.click('#secs [data-n]'); await pg.wait_for_timeout(150)
        # wrong gradient direction, then hints
        m,c,t = await Q(); x0,x1 = span(-m if m else 1, c)
        await drag(x0, -m*x0+c, x1, -m*x1+c); await pg.click('#secs [data-go]'); await pg.wait_for_timeout(100); print('wrong slope:', await fb())
        await pg.click('#secs [data-c]'); await drag(-3, 2, 3, 2.3, 8); await pg.click('#secs [data-go]'); await pg.wait_for_timeout(100); print('2nd wrong:', await fb())
        print('hint shown:', await pg.locator('#secs [data-hint]').is_visible(), '|', (await pg.locator('#secs [data-hint]').inner_text())[:70], '| marked:', await pg.locator('#secs [data-eq] mark.look').all_inner_texts())
        await pg.click('#secs [data-h]'); await pg.wait_for_timeout(100); print('hint 2 marked:', await pg.locator('#secs [data-eq] mark.look').all_inner_texts())
        await pg.screenshot(path='/tmp/bu/draw_hint.png')
        # freehand: a wobbly pen line, then the rubber
        await pg.click('#secs [data-n]'); await tool("pen"); m,c,t = await Q(); x0,x1=span(m,c)
        a=P(x0,m*x0+c); z=P(x1,m*x1+c); await pg.mouse.move(*a); await pg.mouse.down()
        import math
        for k in range(1,30): f=k/29; await pg.mouse.move(a[0]+(z[0]-a[0])*f + 25*math.sin(f*9), a[1]+(z[1]-a[1])*f)
        await pg.mouse.up(); await pg.click('#secs [data-go]'); await pg.wait_for_timeout(100); print('wobbly pen:', await fb())
        await tool("rubber"); await drag(x0,m*x0+c,x1,m*x1+c,20); print('items after rubber:', await pg.evaluate("document.querySelector('#secs .dg').parentElement.__dg.items().length"))
        await pg.click('#student .tabs button[data-sec="handin"]'); await pg.wait_for_timeout(300)
        print('handin row:', await pg.locator('#handinSheet tr', has_text='Draw graphs').inner_text())
        print(errs); await b.close()
asyncio.run(main())
