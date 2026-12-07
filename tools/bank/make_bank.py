# Builds the book-question bank for each lesson from the lesson's own exit tickets and question generator.
import asyncio, json, sys
from playwright.async_api import async_playwright
LESSONS = sys.argv[1:] or ["u5-l1", "u5-l2", "u5-l3", "u5-l4", "u5-l5"]
JS = r"""() => {
  const plain = (t) => (typeof texPlain === "function" ? texPlain(t) : String(t || "")).replace(/\s+/g, " ").trim();
  const num1 = (parts) => (parts && parts.length === 1 && parts[0].t === "num" ? parts[0].v : null);
  const out = [], seen = new Set(), add = (o) => { if (!o.q || seen.has(o.q) || /\b(the|this) (graphs?|grids?|diagrams?|tables?)\b/i.test(o.q)) return;  // a book question has no picture, so it must stand on its own
    seen.add(o.q); out.push(o); };
  L.exitA.forEach((x, i) => !x.graph && add({ q: plain(x.q), a: plain(x.a), n: num1(CHECKS.exitA[i]), lo: i + 1, src: "exit" }));
  L.exitB.forEach((x, i) => !x.graph && add({ q: plain(x.q), a: plain(x.a), n: num1(CHECKS.exitB[i]), lo: i + 1, src: "exit" }));
  for (let k = 0; k < 400 && out.length < 44; k++) { const lv = k % 2 ? "hard" : "medium", g = EXT.make(lv);
    add({ q: plain(g.q), a: plain(g.work || "") + (g.keep ? ` Answer: ${g.keep}` : g.shown ? ` Answer: ${plain(g.shown)}` : ` Answer: ${Array.isArray(g.ans) ? g.ans.join(" : ") : +(+g.ans).toFixed(6)}`), n: typeof g.ans === "number" ? g.ans : null, keep: g.keep || "", lo: 0, src: lv }); }
  return { id: L.id, title: plain(L.title), objectives: L.objectives.map((o) => plain(o.head)), qs: out.map((x, i) => Object.assign({ id: L.id + "-" + (i + 1) }, x)) };
}"""
async def main():
    import os
    bank = json.load(open("/home/claude/web/bq_bank.json")) if os.path.exists("/home/claude/web/bq_bank.json") else {}  # add to the bank, never drop other lessons
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for l in LESSONS:
            pg = await b.new_page(); await pg.goto(f"file:///home/claude/web/out_{l}.html#student"); await pg.wait_for_timeout(800)
            r = await pg.evaluate(JS); bank[r["id"]] = r; print(l, r["id"], len(r["qs"]), "|", r["qs"][0]["q"][:70], "|", r["qs"][-1]["q"][:70], r["qs"][-1]["n"])
            await pg.close()
        await b.close()
    json.dump(bank, open("/home/claude/web/bq_bank.json", "w"), ensure_ascii=False)
asyncio.run(main())
