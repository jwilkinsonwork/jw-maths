# The small embed code for one page (a lesson, or the home page). Paste it into Google Sites once.
# It asks the live class script for the page's current version and shows it, so later fixes arrive without pasting again.
# It asks which version is current before opening, so a fix shows on the next visit; if that check is slow it opens the copy kept on the device.
import json, os, sys
from brand import ICON_LINKS
W = '/home/claude/web/'
PID = sys.argv[1].lower()                       # e.g. u5-l5, or home
OUT = sys.argv[2] if len(sys.argv) > 2 else None
SCHOOL = ''.join(ch for ch in (os.environ.get('SCHOOL') or (sys.argv[3] if len(sys.argv) > 3 else '')).lower() if ch.isalnum())[:12]  # another school's embed code: its school code (none or s1 = the first school)
SC_TAG = f'<script>window.__SC = {json.dumps(SCHOOL)};</script>' if SCHOOL and SCHOOL != 's1' else ''
live = os.environ.get('LIVE_URL') or json.load(open(W + 'live.json')).get('url', '')
gh = os.environ['PAGES_URL'] if 'PAGES_URL' in os.environ else json.load(open(W + 'live.json')).get('pages', '')
TITLE = {'home': 'SucceedEd'}.get(PID, f'SucceedEd · {PID.upper()}')
html = f'''<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8">{SC_TAG}{ICON_LINKS}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{TITLE}</title><meta name="author" content="J. Wilkinson"><meta name="copyright" content="© 2026 J. Wilkinson. All rights reserved.">
<style>html,body{{margin:0;height:100%;background:#F4F7F8;color:#0B1F24;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}}
.ld{{min-height:100%;display:grid;place-items:center;text-align:center;padding:24px;box-sizing:border-box}}.ld b{{font-size:22px}}.ld b::after{{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#F2B33D;margin-left:6px;vertical-align:3px}}
.ld p{{color:#5B6E73;margin:10px 0 0}}.ld .bar{{width:260px;max-width:80vw;height:8px;border-radius:4px;background:#DCE3E5;margin:16px auto 0;overflow:hidden}}.ld .bar i{{display:block;width:40%;height:100%;background:#0F3D45;animation:go 1.1s ease-in-out infinite}}
.ld .bar.det i{{animation:none;transform:none;width:0;transition:width .15s linear;border-radius:4px}}.ld .pc{{font:600 14px inherit;font-family:inherit;color:#0F3D45;margin-top:8px;min-height:18px}}@keyframes go{{0%{{transform:translateX(-100%)}}100%{{transform:translateX(250%)}}}}@media (prefers-reduced-motion:reduce){{.ld .bar i{{animation:none;width:100%}}}}
.ld button{{margin-top:14px;font:600 15px inherit;font-family:inherit;padding:8px 16px;border-radius:8px;border:0;background:#0F3D45;color:#fff;cursor:pointer}}</style></head>
<body><div class="ld"><div><b>SucceedEd</b><p data-m>Opening {"the home page" if PID == "home" else "the lesson"}…</p><div class="bar" data-bar role="progressbar" aria-label="Loading" aria-valuemin="0" aria-valuemax="100"><i></i></div><div class="pc" data-pc></div></div></div>
<script>
(function () {{
  var ID = {json.dumps(PID)}, SRC = {json.dumps(live)}, msg = document.querySelector("[data-m]");
  function report(m, d) {{ try {{ fetch(SRC, {{ method: "POST", headers: {{ "Content-Type": "text/plain" }}, body: JSON.stringify({{ t: "err", where: ID + " (loading)", v: "loader", msg: m, detail: d || "", who: "", ua: navigator.userAgent }}) }}); }} catch (e) {{}} }}
  function db() {{ return new Promise(function (ok) {{ try {{ var r = indexedDB.open("jw-pages", 1); r.onupgradeneeded = function () {{ r.result.createObjectStore("p"); }}; r.onsuccess = function () {{ ok(r.result); }}; r.onerror = function () {{ ok(null); }}; }} catch (e) {{ ok(null); }} }}); }}
  function read(d) {{ return new Promise(function (ok) {{ if (!d) return ok(null); try {{ var q = d.transaction("p").objectStore("p").get(ID); q.onsuccess = function () {{ ok(q.result || null); }}; q.onerror = function () {{ ok(null); }}; }} catch (e) {{ ok(null); }} }}); }}
  function keep(d, v, html) {{ try {{ if (d) d.transaction("p", "readwrite").objectStore("p").put({{ v: v, html: html, at: Date.now() }}, ID); }} catch (e) {{}} }}
  function show(html) {{ if (window.__SC) html = html.replace(/<head([^>]*)>/i, function (m) {{ return m + "<script>window.__SC=" + JSON.stringify(window.__SC) + "</" + "script>"; }}); document.open(); document.write(html); document.close(); }}
  // Firebase Hosting first (built for a whole school at once); the live class script if it can't be reached
  var GH = {json.dumps(gh)}, FILE = null, SIZE = 0, bar = document.querySelector("[data-bar]"), pc = document.querySelector("[data-pc]");
  // a bar that fills as the page arrives: the manifest gives the page's size, so the share received is exact
  function setP(f) {{ f = Math.max(0, Math.min(1, f)); bar.className = "bar det"; bar.firstChild.style.width = (f * 100).toFixed(1) + "%"; bar.setAttribute("aria-valuenow", Math.round(f * 100)); pc.textContent = Math.round(f * 100) + "%"; }}
  function getText(u) {{ return fetch(u).then(function (r) {{ if (!r.ok) throw new Error("HTTP " + r.status); if (!SIZE || !r.body || !r.body.getReader || typeof TextDecoder === "undefined") return r.text();
    var rd = r.body.getReader(), dec = new TextDecoder(), got = 0, out = ""; setP(0);
    function pump() {{ return rd.read().then(function (x) {{ if (x.done) {{ out += dec.decode(); setP(1); return out; }} got += x.value.length; out += dec.decode(x.value, {{ stream: true }}); setP(got / SIZE); return pump(); }}); }}
    return pump(); }}); }}
  function slow(p, ms) {{ return Promise.race([p, new Promise(function (_, no) {{ setTimeout(function () {{ no(new Error("no answer in " + ms / 1000 + " s")); }}, ms); }})]); }}
  function ghNote(e) {{ try {{ var k = "jw-gh-note", dd = new Date().toDateString(); if (localStorage.getItem(k) === dd) return; localStorage.setItem(k, dd); }} catch (x) {{}} report("Firebase Hosting not reachable, used the script: " + String((e && e.message) || e).slice(0, 120), ""); }}
  function good(t) {{ return t && t.length > 1000 && t.indexOf("<html") >= 0; }}
  function sVersion() {{ return fetch(SRC + "?t=lessonv&id=" + encodeURIComponent(ID)).then(function (r) {{ return r.json(); }}).then(function (j) {{ return j && j.ok ? j.v : null; }}); }}
  function version() {{
    if (!GH) return sVersion();
    return slow(fetch(GH + "manifest.json?m=" + Math.floor(Date.now() / 60000)).then(function (r) {{ if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }}), 5000)
      .then(function (m) {{ var x = m && m.files && m.files[ID]; if (!x) throw new Error("not listed"); FILE = x.file; SIZE = x.size || 0; return x.v; }})
      .catch(function (e) {{ ghNote(e); return sVersion(); }});
  }}
  function sPage(n) {{ return fetch(SRC + "?t=lessonsrc&id=" + encodeURIComponent(ID)).then(function (r) {{ return r.text(); }}).then(function (t) {{ if (!good(t)) throw new Error("empty page"); return t; }})
    .catch(function (e) {{ if (n >= 3) throw e; msg.textContent = "Busy. Trying again (" + (n + 1) + " of 4)…"; return new Promise(function (ok) {{ setTimeout(ok, 1500 * (n + 1) + Math.random() * 2500 * (n + 1)); }}).then(function () {{ return sPage(n + 1); }}); }}); }}
  function page() {{
    if (!FILE) return sPage(0);
    return slow(getText(GH + FILE), 25000).then(function (t) {{ if (!good(t)) throw new Error("incomplete page"); return t; }})
      .catch(function (e) {{ ghNote(e); return sPage(0); }});
  }}
  function fail(e, d) {{ report("Couldn't load " + ID + ": " + ((e && e.message) || e), ""); msg.innerHTML = "Couldn't open this page. Check you're online, then try again."; var b = document.createElement("button"); b.textContent = "Try again"; b.onclick = function () {{ location.reload(); }}; msg.parentNode.appendChild(b); }}
  db().then(function (d) {{
    read(d).then(function (c) {{
      if (c && c.html) {{ // ask which version is current first: open the newest one; fall back to the copy on this device if the check is slow
        var done = false, old = function () {{ if (!done) {{ done = true; show(c.html); }} }}, t = setTimeout(old, 3000);
        version().then(function (v) {{
          if (!v || v === c.v) {{ clearTimeout(t); return old(); }}
          if (done) return page().then(function (h) {{ keep(d, v, h); }}); // already showing this device's copy: the newer one is ready next time
          clearTimeout(t); t = setTimeout(old, 20000); msg.textContent = "Getting the latest version…";
          return page().then(function (h) {{ keep(d, v, h); if (!done) {{ done = true; clearTimeout(t); show(h); }} }}, function () {{ clearTimeout(t); old(); }});
        }}).catch(function () {{ clearTimeout(t); old(); }});
        return;
      }}
      version().then(function (v) {{ return page().then(function (h) {{ keep(d, v, h); show(h); }}); }}).catch(function (e) {{ fail(e, d); }});
    }});
  }});
}})();
</script></body></html>'''
open(OUT or (W + f'loader_{PID}.html'), 'w').write(html)
print('loader', PID, len(html), 'bytes')
