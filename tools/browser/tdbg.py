import asyncio, json, urllib.request
from playwright.async_api import async_playwright
def post(d): return json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8787/exec", data=json.dumps(d).encode(), headers={"Content-Type": "text/plain"})))
async def main():
    post({"t": "classes", "key": "owl", "classes": {"8X2": ["Nia Cole"]}}); code = post({"t": "setcode", "key": "owl", "cls": "8X2", "name": "Cole, Nia", "code": "kite-55"})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        S = await (await b.new_context()).new_page(); S.on("console", lambda m: print("console:", m.text) if "DBG" in m.text else None)
        await S.add_init_script("""window.addEventListener('load',()=>{const f=window.fetch;window.fetch=function(u,o){if(String(u).includes('t=load'))return f(u,o).then(r=>r.clone().json().then(j=>{console.log('DBG load sv.at',j.sv&&j.sv.at,'local',JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('jw-')&&k.includes('U5-L5'))||'null')||'null')?.savedAt);return r}));return f(u,o)}})""")
        await S.goto("file:///tmp/bu/l5_live.html#student-donow"); await S.wait_for_timeout(1500)
        await S.select_option("#livebar [data-cls]", "8X2"); await S.select_option("#livebar [data-nm]", "Cole, Nia"); await S.fill("#livebar [data-code]", "kite-55"); await S.click("#livebar [data-join]"); await S.wait_for_timeout(900)
        print("state owner:", await S.evaluate("state.owner"), "| stored:", await S.evaluate("(JSON.parse(localStorage.getItem('u5-l5-student'))||{}).owner"), "| saved at", await S.evaluate("(JSON.parse(localStorage.getItem('u5-l5-student'))||{}).savedAt"))
        await S.reload(); await S.wait_for_timeout(2000)
        print("ask:", await S.evaluate("[...document.querySelectorAll('.ui-ask')].length"))
        await b.close()
asyncio.run(main())
