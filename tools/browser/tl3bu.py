import asyncio, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg=await b.new_page(viewport={"width":1366,"height":900}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_u5-l3.html"); await pg.wait_for_timeout(900)
        await pg.evaluate("""(()=>{const h=document.createElement('div');h.id='tbu';h.style.cssText='position:fixed;inset:0;z-index:99999;background:#fff;overflow:auto';document.body.appendChild(h);
          mountBuildUp(h, BUILDUP[0], {store:{load:()=>({done:8}), save:()=>{}}});})()""")
        await pg.wait_for_timeout(300)
        await pg.click("#tbu .bu-dot[data-i='5']"); await pg.wait_for_timeout(500)
        print("parts:", await pg.evaluate("[...document.querySelectorAll('#tbu [class^=bu]')].slice(0,30).map(e=>e.className).join(' ')"))
        card = pg.locator("#tbu .bu-card").nth(5)
        txt = await card.inner_text(); m = re.search(r"Round ([\d.]+) to", txt); v = float(m.group(1)); lo = int(v*10)/10; hi = round(lo+0.1,1)
        print("question:", m.group(0), v)
        ins = card.locator("input.bu-in, input")
        await ins.nth(0).fill(f"{lo:.1f}"); await ins.nth(0).press("Enter"); await pg.wait_for_timeout(300)
        await ins.nth(1).fill(str(int(hi))); await ins.nth(1).press("Enter"); await pg.wait_for_timeout(300)
        print("typed", int(hi), "->", await card.evaluate("c=>[...c.querySelectorAll('.bu-fb')].map(f=>f.textContent).filter(Boolean)"))
        await ins.nth(1).fill(f"{hi:.1f}"); await ins.nth(1).press("Enter"); await pg.wait_for_timeout(300)
        print("typed", f"{hi:.1f}", "->", await card.evaluate("c=>[...c.querySelectorAll('.bu-fb')].map(f=>f.textContent).filter(Boolean)"))
        print("errors:", errs); await b.close()
asyncio.run(main())
