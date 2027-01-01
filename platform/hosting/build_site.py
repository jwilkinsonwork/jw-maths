"""Build the testing site (_site/) from the published lessons in dist/.

Each lesson is copied to a stable address with the new platform's id in it,
/lessons/ma-y8-u5-l1, and an index page lists them. Run by the GitHub workflow
before deploying to ks-learn-dev. Each copy is stamped with its lesson version
(the manifest's), so the page can say which version a student's work came
from, and with what the lesson is called on the new platform
(platform/db/lesson_ids.json and units.json). Those tags are the only
difference from dist/, and dist/ itself isn't changed.

A page that isn't on those lists yet keeps today's address and gets no id, so
a new lesson can still be checked here. The index and the run both say so.

The design system's sample page goes in too, at /design/ (platform/design), and
the staff site at /staff/ (platform/sites), which has to be built first:
npm ci && npm run build, in platform/sites. The workflow does that.
"""
import json, os, re, shutil, html

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DIST, SITE, DB = os.path.join(ROOT, "dist"), os.path.join(ROOT, "_site"), os.path.join(ROOT, "platform", "db")
DESIGN = os.path.join(ROOT, "platform", "design")
STAFF = os.path.join(ROOT, "platform", "sites", "build", "testing", "staff")

def load(*path):
    with open(os.path.join(*path), encoding="utf-8") as f:
        return json.load(f)

files, units, listed = load(DIST, "manifest.json")["files"], load(DB, "units.json")["units"], load(DB, "lesson_ids.json")["lessons"]

def about(page):
    """What a page is on the new platform: its tags, or None if it isn't on the lists."""
    for uid, u in units.items():
        tags = {"unit-id": uid, "unit-number": u["place"], "year-group": u["yearGroup"]}
        if page in (u.get("gap"), u.get("test")):
            return tags
        m = re.fullmatch(re.escape(u["lessons"]).replace(re.escape("#"), r"([1-9]\d?)"), page)
        if m and page.upper() in listed:
            return {"lesson-id": listed[page.upper()], **tags, "lesson-number": int(m.group(1))}
    return None

def stamp(page, tags):
    """Add the tags straight after the page's <head>."""
    for v in tags.values():
        assert re.fullmatch(r"[A-Za-z0-9.-]{1,64}", str(v)), v
    line = "".join(f'<meta name="{k}" content="{v}">' for k, v in tags.items()).encode()
    out, n = re.subn(rb"<head[^>]*>", lambda m: m.group(0) + line, page, count=1)
    assert n == 1, "no <head>"
    return out

def design():
    """The design system's sample page, with only the files it loads and their licences."""
    to = os.path.join(SITE, "design")
    os.makedirs(os.path.join(to, "icons"))
    shutil.copyfile(os.path.join(DESIGN, "sample.html"), os.path.join(to, "index.html"))
    shutil.copyfile(os.path.join(DESIGN, "design.css"), os.path.join(to, "design.css"))
    shutil.copyfile(os.path.join(DESIGN, "icons", "LICENSE"), os.path.join(to, "icons", "LICENSE"))
    shutil.copytree(os.path.join(DESIGN, "fonts"), os.path.join(to, "fonts"))
    # the sample's maths is already drawn, so it needs KaTeX's styles and fonts but not its script
    shutil.copytree(os.path.join(DESIGN, "katex"), os.path.join(to, "katex"), ignore=shutil.ignore_patterns("*.js"))

def staff():
    """The staff site, if it's been built. -> the front page's link to it."""
    if not os.path.exists(os.path.join(STAFF, "index.html")):
        print("::warning::The staff site isn't built, so it's left out: run npm ci && npm run build in platform/sites first.")
        return ""
    shutil.copytree(STAFF, os.path.join(SITE, "staff"))
    return '\n<p><a href="/staff/">Staff site</a></p>'

def main():
    shutil.rmtree(SITE, ignore_errors=True)
    os.makedirs(os.path.join(SITE, "lessons"))
    design()
    staff_link = staff()
    rows, unlisted = [], []
    for page, f in files.items():
        src = os.path.join(DIST, f["file"])
        if not src.endswith(".html") or not os.path.exists(src):
            continue
        with open(src, "rb") as s:
            body = s.read()
        what = about(page)
        t = re.search(r"<title>(.*?)</title>", body[:20000].decode("utf-8", "ignore"), re.S)
        title = html.escape(html.unescape(t.group(1).strip())) if t else page
        address, order = page, (1, 0, 0, 0, page)
        if what:
            n, unit = what.get("lesson-number"), what["unit-id"].lower()
            address = what["lesson-id"].lower() if n else f"{unit}-{'gap' if page.endswith('gap') else 'test'}"
            # nobody's class: the year is always shown. Today's titles start "U5-L1 · " or "U5 "
            title = f"Year {what['year-group']}, Unit {what['unit-number']}" + (f", Lesson {n}" if n else "") + ": " + re.sub(r"^\S*U\d\S* (· )?", "", title)
            order = (0, what["year-group"], what["unit-number"], n or 99, page)
        elif page != "home":
            unlisted.append(page)
            title += " (no lesson ID yet)"
        with open(os.path.join(SITE, "lessons", address + ".html"), "xb") as out:  # x: two pages can't share an address
            out.write(stamp(body, {"lesson-version": f["v"], **(what or {})}))
        rows.append((order, address, title))

    items = "\n".join(f'<li><a href="/lessons/{address}">{title}</a></li>' for _, address, title in sorted(rows))
    with open(os.path.join(SITE, "index.html"), "w", encoding="utf-8") as out:
        out.write(f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lessons (testing site)</title>
<style>body{{font-family:system-ui,sans-serif;max-width:760px;margin:2rem auto;padding:0 1rem;color:#23264A;line-height:1.5}}
li{{margin:.2rem 0}}a{{font-weight:700;color:#0F6E5C}}p{{color:#4B5563}}</style></head>
<body><h1>Lessons (testing site)</h1>
<p>Testing copy of the published lessons on ks-learn-dev. Saving and sign-in still use today's system.</p>
<p><a href="/design/">Design system sample</a></p>{staff_link}
<ul>
{items}
</ul></body></html>""")
    print(len(rows), "pages")
    if unlisted:  # GitHub shows a line that starts like this on the run's page
        print(f"::warning::No lesson ID yet, so these keep today's address: {', '.join(unlisted)}. Add them to platform/db/lesson_ids.json (and a new unit to units.json).")

if __name__ == "__main__":
    main()
