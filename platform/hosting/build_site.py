"""Build the testing site (_site/) from the published lessons in dist/.

Each lesson is copied to a stable address, /lessons/<id>, and an index page
lists them. Run by the GitHub workflow before deploying to ks-learn-dev.
Each copy is stamped with its lesson version (the manifest's), so the page can
say which version a student's work came from. That line is the only difference
from dist/, and dist/ itself isn't changed.
"""
import json, os, re, shutil, html

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DIST, SITE = os.path.join(ROOT, "dist"), os.path.join(ROOT, "_site")
shutil.rmtree(SITE, ignore_errors=True)
os.makedirs(os.path.join(SITE, "lessons"))
files = json.load(open(os.path.join(DIST, "manifest.json")))["files"]

def key(i):  # u2-l10 after u2-l9; home and tests last
    m = re.match(r"u(\d+)-l(\d+)$", i)
    return (0, int(m.group(1)), int(m.group(2))) if m else (1, 0, i)

def stamp(page, version):
    """Add <meta name="lesson-version"> straight after the page's <head>."""
    assert re.fullmatch(r"[A-Za-z0-9.-]{1,64}", version), version
    out, n = re.subn(rb"<head[^>]*>", lambda m: m.group(0) + b'<meta name="lesson-version" content="' + version.encode() + b'">', page, count=1)
    assert n == 1, "no <head>"
    return out

rows = []
for lid in sorted(files, key=key):
    f = files[lid]["file"]
    if not f.endswith(".html") or not os.path.exists(os.path.join(DIST, f)):
        continue
    with open(os.path.join(DIST, f), "rb") as src, open(os.path.join(SITE, "lessons", lid + ".html"), "wb") as out:
        out.write(stamp(src.read(), files[lid]["v"]))
    head = open(os.path.join(DIST, f), encoding="utf-8", errors="ignore").read(20000)
    t = re.search(r"<title>(.*?)</title>", head, re.S)
    rows.append((lid, html.escape(t.group(1).strip()) if t else lid))

items = "\n".join(f'<li><a href="/lessons/{lid}">{title}</a></li>' for lid, title in rows)
open(os.path.join(SITE, "index.html"), "w").write(f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lessons (testing site)</title>
<style>body{{font-family:system-ui,sans-serif;max-width:760px;margin:2rem auto;padding:0 1rem;color:#23264A;line-height:1.5}}
li{{margin:.2rem 0}}a{{font-weight:700;color:#0F6E5C}}p{{color:#4B5563}}</style></head>
<body><h1>Lessons (testing site)</h1>
<p>Testing copy of the published lessons on ks-learn-dev. Saving and sign-in still use today's system.</p>
<ul>
{items}
</ul></body></html>""")
print(len(rows), "pages")
