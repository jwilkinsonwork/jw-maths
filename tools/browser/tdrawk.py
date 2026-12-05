import asyncio, sys
from playwright.async_api import async_playwright
async def main(L, want, lv):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":1300,"height":1000}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto(f"file:///home/claude/web/out_{L}.html"); await pg.wait_for_timeout(900)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(900)
        if await pg.locator("text=Student: work").count(): await pg.click("text=Student: work")
        await pg.click('#student .tabs button[data-sec="draw"]'); await pg.wait_for_timeout(300)
        await pg.click(f'#secs [data-lv="{lv}"]'); await pg.wait_for_timeout(100)
        api = "document.querySelector('#secs .dg').parentElement.__dg"
        for _ in range(60):
            k = await pg.evaluate(f"{api}.Q.kind")
            if k == want: break
            await pg.click('#secs [data-n]')
        Q = await pg.evaluate(f"(()=>{{const q={api}.Q;return {{text:q.text,A:q.A,B:q.B,C:q.C,kind:q.kind}}}})()")
        svg = pg.locator('#secs .dg-paper svg')
        S=560; R=6; PAD=0.6; s=S/(2*(R+PAD))
        async def P(x,y):
            await svg.scroll_into_view_if_needed(); bb = await svg.bounding_box(); return (bb['x']+(x+R+PAD)*s*bb['width']/S, bb['y']+(R+PAD-y)*s*bb['height']/S)
        fb = lambda: pg.locator('#secs [data-fb]').inner_text()
        async def tap(x,y): await pg.mouse.click(*(await P(x,y))); await pg.wait_for_timeout(150)
        async def drag(x1,y1,x2,y2):
            a=await P(x1,y1); z=await P(x2,y2); await pg.mouse.move(*a); await pg.mouse.down()
            for k in range(1,13): await pg.mouse.move(a[0]+(z[0]-a[0])*k/12, a[1]+(z[1]-a[1])*k/12)
            await pg.mouse.up(); await pg.wait_for_timeout(150)
        A,B,C = Q['A'],Q['B'],Q['C']; print(L, Q['text'], Q['kind'])
        print('  step text:', (await pg.locator('#secs .dg-step.on').inner_text()).replace('\n',' ')[:90])
        if Q['kind']=='vert':
            k=C/A; await tap(k+1, 2); print('  wrong x:', await fb()); await pg.wait_for_timeout(1000)
            await tap(k, 2); print('  ', await fb()); await tap(k, -3); print('  ', await fb()); await drag(k, -5.5, k, 5.5)
        elif Q['kind']=='horiz':
            k=C/B; await tap(2, k); print('  off axis:', await fb()); await pg.wait_for_timeout(1000)
            await tap(0, k); print('  ', await fb()); await tap(3, k); print('  ', await fb()); await drag(-5.5, k, 5.5, k)
        else:
            yi=C/B; xi=C/A; await tap(xi, 0); print('  x-int first:', await fb()); await pg.wait_for_timeout(1000)
            await tap(0, yi); print('  ', await fb()); await tap(xi, 0); print('  ', await fb())
            m=-A/B; c=yi; xs=[x/4 for x in range(-24,25) if abs(m*x/4+c)<=5.8]; await drag(xs[0], m*xs[0]+c, xs[-1], m*xs[-1]+c)
        print('  result:', await fb())
        # unassisted wrong attempt for the same kind
        await pg.click('#secs [data-md="free"]'); await pg.wait_for_timeout(100)
        Q2 = await pg.evaluate(f"(()=>{{const q={api}.Q;return {{text:q.text,A:q.A,B:q.B,C:q.C,kind:q.kind}}}})()")
        if Q2['kind']=='vert': k=Q2['C']/Q2['A']; await drag(k+1,-5,k+1,5)
        elif Q2['kind']=='horiz': k=Q2['C']/Q2['B']; await drag(-5,k-1,5,k-1)
        else: await drag(-4,-4,4,4.5)
        await pg.click('#secs [data-go]'); await pg.wait_for_timeout(100); print('  unassisted wrong', Q2['text'], '->', await fb())
        await pg.click('#secs [data-h]'); print('  hint:', (await pg.locator('#secs [data-hint]').inner_text())[:90])
        print('  errors', errs); await b.close()
asyncio.run(main(*sys.argv[1:]))
