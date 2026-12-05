import asyncio, json
from playwright.async_api import async_playwright
SOLVE = """async (ci) => {
  // solve the current card on the page using the generated question
  const view = document.querySelectorAll('.bu')[ci];
  return null;
}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":1400,"height":860}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        await pg.goto("file:///home/claude/web/out_l10.html"); await pg.wait_for_timeout(1200)
        idx=await pg.evaluate("[...document.querySelectorAll('.slide')].findIndex(s=>s.querySelector('[data-buildup]'))")
        print('slide idx', idx)
        await pg.click("text=Teacher: present"); await pg.wait_for_timeout(500); await pg.evaluate(f"show({idx})"); await pg.wait_for_timeout(800)
        await pg.screenshot(path="/tmp/bu/s1.png")
        # card 1: type wrong twice then right
        sl=f".slide[data-i='{idx}'] "
        c=await pg.evaluate(f"(()=>{{const t=document.querySelector(\"{sl}.bu-card .bu-q\");return t.textContent}})()")
        print(c)
        await b.close(); print(errs)
asyncio.run(main())
