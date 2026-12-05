import asyncio, json
from playwright.async_api import async_playwright
T=["Draw y = 3x − 1. Write three points you plotted.","Draw y = ½x − 2. Write three points you plotted.","Sam was asked to draw y = −½x + 2. Sam's line goes through (0, 2)","Without drawing, does y = −3x + 7 pass through (2, 1)?","Draw y = 3x + 2 and y = −3x + 2 on the same grid. What do you notice?","Draw y = −¾x + 2. Which grid point does it reach first","The line y = 2x + c passes through (1, 5). Find c, then draw the line.","Draw y = ⅓x + 1.","Draw y = −2x + 3 on the grid. Write the value of y when x = 0","Draw x = 3 and y = −2.","Draw the line $y = 2x + 1$."]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg=await b.new_page()
        await pg.goto("file:///tmp/bu/l10_live.html"); await pg.wait_for_timeout(800)
        for t in T: print(t[:60], "->", await pg.evaluate("t=>drawLinesIn(t).map(l=>l.text+' ['+l.kind+(l.m!==undefined?' m='+(+l.m.toFixed(3))+' c='+l.c:'')+']').join(' & ')", t))
        await b.close()
asyncio.run(main())
