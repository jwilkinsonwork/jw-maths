// How hard the teacher's computer works with 30 screens replaying: today's own Live screens, on the real built lesson page,
// fed 30 made-up students who never stop writing. Then the same 30 screens fed as part 4 would feed them.
// Nothing reaches a real database: Firebase's library is swapped for a pretend one inside the page, and the network is off.
// `node measure/screens.js` (uses the Playwright that's already on this machine). SHOT=file.png saves a picture.
import { createRequire } from "node:module";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { writing, between } from "./writing.js";
const { chromium } = createRequire("/opt/")("playwright");
const dist = new URL("../../../dist/", import.meta.url), file = readdirSync(dist).find((f) => /^u5-l1-/.test(f));
const html = readFileSync(new URL(file, dist), "utf8").replace("const RT = (() => {", "window.firebase = window.__fake; const RT = (() => {");
const SECONDS = 5, LONG = 60, RATE = Number(process.env.RATE || 60), SEC = process.env.SEC || "p1"; // p1: a part of the lesson with moving pictures in it. exit: one without

// a pretend live database in the page: a tree, and who's listening
function pretend() {
  const tree = {}, on = [];
  const get = (p) => p.split("/").filter(Boolean).reduce((o, k) => (o == null ? null : o[k]), tree) ?? null;
  const put = (p, v) => { const ks = p.split("/").filter(Boolean), last = ks.pop(); let o = tree; for (const k of ks) o = o[k] = o[k] && typeof o[k] === "object" ? o[k] : {}; if (v == null) delete o[last]; else o[last] = v; };
  const snap = (k, v) => ({ key: k, val: () => v });
  const tell = (p) => on.forEach((l) => { if (!(p === l.p || p.startsWith(l.p + "/") || l.p.startsWith(p + "/"))) return;
    if (l.ev === "value") l.cb(snap("", get(l.p)));
    else { const now = get(l.p) || {}, only = p.startsWith(l.p + "/") ? [p.slice(l.p.length + 1).split("/")[0]] : [...new Set([...Object.keys(now), ...l.had])]; for (const k of only) { const is = k in now, was = l.had.has(k); if (is) l.had.add(k); else l.had.delete(k); if (is && !was && l.ev === "child_added") l.cb(snap(k, now[k])); if (is && was && l.ev === "child_changed") l.cb(snap(k, now[k])); if (!is && was && l.ev === "child_removed") l.cb(snap(k, null)); } } });
  const ref = (p) => { p = p.replace(/^\/+/, ""); return {
    set(v) { put(p, v); tell(p); return Promise.resolve(); }, update(o) { for (const [k, v] of Object.entries(o)) put(`${p}/${k}`, v); for (const k of Object.keys(o)) tell(`${p}/${k}`); return Promise.resolve(); },
    once: () => Promise.resolve(snap("", get(p))), off() {}, onDisconnect: () => ({ set: () => Promise.resolve() }),
    on(ev, cb) { const l = { p, ev, cb, had: new Set() }; on.push(l); if (ev === "value") setTimeout(() => cb(snap("", get(p)))); else for (const [k, v] of Object.entries(get(p) || {})) { l.had.add(k); if (ev === "child_added") cb(snap(k, v)); } return cb; } }; };
  const app = { name: "jw", database: () => ({ ref }), auth: () => ({ signInAnonymously: () => Promise.resolve({ user: { uid: "teacher" } }) }) };
  window.__fake = { apps: [], initializeApp: () => (window.__fake.apps.push(app), app) }; window.__ref = ref;
  try { localStorage.setItem("jw-live-key", "pretend"); } catch { /* none */ }
}

const pens = Array.from({ length: 30 }, (_, i) => writing(LONG, { seed: i + 1, line: 10 })), before = Array.from({ length: 30 }, (_, i) => writing(LONG * 2, { seed: i + 50, line: 2 })); // their pages so far: about 8 lines
// what arrives, worked out beforehand: today's messages, or one batch every 1.5 s
const feeds = { today: pens.map((w) => { const out = []; for (let t = 0; t < LONG * 1000; t += 120) out.push(between(w, t, t + 120).map((p) => ({ n: p.n, from: p.from, to: p.to, ended: p.ended }))); return out; }), batched: pens.map((w) => { const out = []; for (let t = 0; t < LONG * 1000; t += 1500) out.push(between(w, t, t + 1500).map((p) => ({ n: p.n, from: p.from, to: p.to }))); return out; }) };

async function open(browser, how) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => console.log("  page:", String(e).slice(0, 200)));
  await page.addInitScript(pretend);
  await page.route("**/*", (r) => (r.request().url() === "http://lesson.test/" ? r.fulfill({ contentType: "text/html", body: html }) : r.request().url() === "http://lesson.test/replay.js" ? r.fulfill({ contentType: "text/javascript", body: readFileSync(new URL("./replay.js", import.meta.url), "utf8") }) : r.abort()));
  await page.goto("http://lesson.test/"); await page.waitForTimeout(500);
  await page.evaluate(async ({ pens, before, feeds, how, rate, sec }) => {
    await RT.ready; const root = RT.root(), key = "a0-1", ek = RT.enc(key), id = (i) => `u${i}`;
    // each has some of the lesson done and a page of writing already
    const blob = (s) => { const o = { c: s.c, w: s.w, p: [], q: [] }; for (let k = 0; k < s.pts.length; k += 4) { o.p.push(s.pts[k], s.pts[k + 1]); o.q.push(s.pts[k + 2]); } return JSON.stringify(PEN.tidy(o)); };
    const view = (y) => JSON.stringify({ w: 1366, h: 768, y: 0, sec, np: key, npy: y, away: false });
    for (let i = 0; i < 30; i++) {
      __ref(`${root}/p/${id(i)}`).set({ p: JSON.stringify({ name: `Student ${String(i + 1).padStart(2, "0")}`, cls: "8X2", vis: "visible", focus: true, idle: 0, sec: "L.O.1" }), at: Date.now(), pt: Date.now() });
      __ref(`${root}/s/${id(i)}`).set({ st: { sec: JSON.stringify(sec) }, v: view(0), hb: Date.now(), np: { [ek]: { m: JSON.stringify({ t: "", h: 1400 }), s: before[i].map(blob) } } });
    }
    openWall(""); await new Promise((ok) => setTimeout(ok, 3500));
    const t0 = performance.now(), y = (i, t) => Math.max(0, 130 + 130 * Math.sin((t + i * 1700) / 2300) * (Math.sin((t + i * 900) / 5200) > 0.2 ? 1 : 0)); // bursts of scrolling
    if (how === "today") {
      const st = pens.map(() => ({ cur: -1, seq: 0, n: before[0].length + 200 }));
      for (let i = 0; i < 30; i++) setTimeout(() => { let k = 0; const b = `${root}/s/${id(i)}`, s = st[i]; setInterval(() => { const t = performance.now() - t0;
        for (const p of feeds.today[i][k++ % feeds.today[i].length]) { const w = pens[i][p.n].pts, ch = { p: [], q: [], t: w[4 * p.to - 1] - w[3], at: Date.now() }; for (let j = p.from; j < p.to; j++) { ch.p.push(w[4 * j], w[4 * j + 1]); ch.q.push(w[4 * j + 2]); }
          if (s.cur !== p.n) { s.cur = p.n; s.seq = 0; __ref(`${b}/cur`).set({ id: p.n, k: key, c: pens[i][p.n].c, w: pens[i][p.n].w, ch: { 0: ch } }); } else __ref(`${b}/cur/ch`).update({ [s.seq]: ch }); s.seq++;
          if (p.ended) { __ref(`${b}/cur`).set(null); __ref(`${b}/np/${ek}/s/${s.n++}`).set(blob(pens[i][p.n])); } }
        const v = view(Math.round(y(i, t))); if (v !== s.v) { s.v = v; __ref(`${b}/v`).set(v); } }, 120); }, i * 4);
    } else {
      const R = await import("/replay.js"), tiles = [];
      // each notepad is drawn at the size it's shown, not full size, and moved with a transform. Only the screens in view are drawn;
      // one that comes into view catches up at once. The lesson behind is a still copy, so its own moving pictures don't run 30 times over
      for (let i = 0; i < 30; i++) {
        const host = document.querySelector(`.cc-tile[data-id="${id(i)}"] .cc-host`), r = host.shadowRoot, sc = r.querySelector(".scr-np .np-scroll"), page = sc.querySelector(".np-page"), old = [...page.querySelectorAll("canvas")], cv = document.createElement("canvas");
        const secs = r.querySelector("#secs"); secs.replaceChildren(...[...secs.children].map((x) => x.cloneNode(true))); host.style.contain = "layout paint style";
        const shown = page.getBoundingClientRect(), k = shown.width / page.offsetWidth, w = page.offsetWidth, h = page.offsetHeight;
        cv.width = Math.round(w * k * devicePixelRatio); cv.height = Math.round(h * k * devicePixelRatio); cv.style.cssText = `width:${w}px;height:${h}px;display:block`; cv.getContext("2d").drawImage(old[0], 0, 0, cv.width, cv.height);
        old.forEach((c) => c.remove()); page.append(cv); page.style.willChange = "transform"; sc.style.overflow = "hidden";
        tiles.push({ host, page, seen: false, ink: R.strokes(PEN.draw, cv.getContext("2d"), cv.width / NP.W, 1700), y: R.deadReckoning(1500), last: -1 });
      }
      const io = new IntersectionObserver((L) => L.forEach((e) => { const T = tiles.find((x) => x.host === e.target); if (T) T.seen = e.isIntersecting; })); tiles.forEach((T) => io.observe(T.host));
      tiles.forEach((T, i) => setTimeout(() => { let k = 0; const go = () => { const now = performance.now(), n = k++ % feeds.batched[i].length, base = 1500 * n; T.ink.add(feeds.batched[i][n].map((p) => ({ c: pens[i][p.n].c, w: pens[i][p.n].w, pts: pens[i][p.n].pts.slice(0, 4 * p.to), from: p.from })), base + 1500, now); const at = now - t0; T.y.got(y(i, at), (y(i, at) - y(i, at - 100)) / 100, null, now); }; go(); setInterval(go, 1500); }, i * 50));
      let lastDraw = 0;
      const frame = (when) => { requestAnimationFrame(frame); if (when - lastDraw < 1000 / rate - 4) return; lastDraw = when; const now = performance.now(); for (const T of tiles) { if (!T.seen) continue; T.ink.frame(now); const at = Math.round(T.y.at(now)); if (at !== T.last) { T.last = at; T.page.style.transform = `translateY(${-at}px)`; } } }; requestAnimationFrame(frame);
    }
    for (let i = 0; i < 30; i++) setTimeout(() => setInterval(() => __ref(`${root}/s/${id(i)}/hb`).set(Date.now()), 1000), i * 33); // still here
    setInterval(() => { for (let i = 0; i < 30; i++) __ref(`${root}/p/${id(i)}`).update({ at: Date.now(), pt: Date.now() }); }, 15000);
    window.__frames = []; let last = performance.now(); const f = (t) => { __frames.push(t - last); last = t; requestAnimationFrame(f); }; requestAnimationFrame(f);
  }, { pens, before, feeds, how, rate: RATE, sec: SEC });
  return page;
}

const out = [], modes = process.argv[2] ? [process.argv[2]] : ["today", "batched"], browser = await chromium.launch();
for (const how of modes) {
  const page = await open(browser, how), cdp = await page.context().newCDPSession(page); await cdp.send("Performance.enable");
  const busy = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
  for (const slow of [1, 4, 6]) {
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: slow }); await page.waitForTimeout(1500);
    await page.evaluate(() => { __frames.length = 0; }); const a = await busy(); await page.waitForTimeout(SECONDS * 1000); const b = await busy(), F = (await page.evaluate(() => __frames)).slice(1).sort((x, y) => x - y);
    const r = { how, slow, frames: F.length / (F.reduce((x, y) => x + y, 0) / 1000), worst: F[Math.floor(F.length * 0.95)], busy: (b.TaskDuration - a.TaskDuration) / (b.Timestamp - a.Timestamp), script: (b.ScriptDuration - a.ScriptDuration) / (b.Timestamp - a.Timestamp), layout: (b.LayoutDuration + b.RecalcStyleDuration - a.LayoutDuration - a.RecalcStyleDuration) / (b.Timestamp - a.Timestamp), tiles: await page.evaluate(() => document.querySelectorAll(".cc-tile").length) };
    out.push(r); console.log(`${SEC} ${how}, ${slow}x slower, ${r.tiles} screens: ${r.frames.toFixed(0)} frames a second, 19 in 20 within ${r.worst.toFixed(0)} ms, computer busy ${(100 * r.busy).toFixed(0)}% of the time (code ${(100 * r.script).toFixed(0)}, layout ${(100 * r.layout).toFixed(0)})`);
  }
  const inked = await page.evaluate(() => [...document.querySelectorAll(".cc-tile .cc-host")].filter((h) => { const c = h.shadowRoot.querySelector(".scr-np canvas"); return c && [...c.getContext("2d").getImageData(0, 0, c.width, Math.min(100, c.height)).data].some((v) => v); }).length);
  if (inked !== 30) throw new Error(`only ${inked} of 30 screens show writing`);
  if (process.env.SHOT) { await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); await page.screenshot({ path: process.env.SHOT.replace(".png", `-${how}.png`) }); }
  await page.close();
}
await browser.close();
if (!process.argv[2]) writeFileSync(new URL(`./screens-${SEC}.json`, import.meta.url), `${JSON.stringify(out, null, 1)}\n`);
