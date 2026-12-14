# Mind the Gap: turns gap/<unit>_raw.json (from make_gap.py) into gap/<unit>.json, the bank home loads.
# Each subtopic (lesson + objective) keeps its type names and its questions, each with a level (0 Emerging, 1 Expected,
# 2 Exceeding) and a type (index into the names, or -1 when it fits none). Also prints the type x level coverage.
import json, sys, collections, importlib, hashlib
UNIT = sys.argv[1]
T = importlib.import_module(f"gap_types_{UNIT}").TYPES
raw = json.load(open(f"/home/claude/web/gap/{UNIT}_raw.json"))
LV = {"easy": 0, "medium": 1, "hard": 2}
PER_SLOT = 40
out = {"unit": UNIT.upper(), "subtopics": []}
gaps = []
for lid, x in raw["lessons"].items():
    for ci, (labels, fn) in enumerate(T[lid]):
        items, per = [], collections.Counter()
        for lv, k in LV.items():
            for it in x[lv]:
                if not it["s"][0].isdigit() or int(it["s"][0]) != ci: continue
                if per[it["s"]] >= PER_SLOT: continue
                per[it["s"]] += 1
                t = fn(it["q"]); items.append(dict(it, lv=k, t=-1 if t is None else t))
        for it in x.get("extra", []):
            if it["ci"] != ci or per[it["s"]] >= PER_SLOT: continue
            per[it["s"]] += 1; items.append({k: v for k, v in it.items() if k != "ci"})
        for it in items:
            it["k"] = hashlib.md5(it["q"].encode()).hexdigest()[:10]  # the same question is never served twice
            it.pop("lo", None)
        cov = collections.Counter((it["lv"], it["t"]) for it in items)
        for ti, lab in enumerate(labels):
            for l in range(3):
                if not cov[(l, ti)]: gaps.append(f"{lid} {ci} {lab} level {l}")
        # the preview: one question per level, types spread out
        prev = []
        for l in range(3):
            pool = [it for it in items if it["lv"] == l and it["t"] >= 0 and not it.get("svg")] or [it for it in items if it["lv"] == l]
            if pool: prev.append(pool[(l * 7) % len(pool)]["q"])
        # the subtopic's name is the lesson's own cycle title (what students saw in the lesson)
        name = json.load(open(f"/home/claude/web/{lid.lower()}.json"))["cycles"][ci]["title"]
        # each lesson question slot's usual type (lessons, Do Nows from other lessons and unit tests only know the slot)
        bys = collections.defaultdict(collections.Counter)
        for it in items:
            if it["s"][0].isdigit() and it["t"] >= 0: bys[it["s"]][it["t"]] += 1
        slot = {k: c.most_common(1)[0][0] for k, c in bys.items()}
        out["subtopics"].append({"id": f"{lid}#{ci + 1}", "lesson": lid, "o": ci + 1, "name": name, "types": labels, "preview": prev, "slot": slot, "items": items})
# what each lesson tells the server with a hand-in: the subtopic and type of its own Do Now, exit ticket A and B questions
def classify(lid, q, prefer=None):
    if lid not in T: return [lid + "#0", -1]
    hits = [(ci, fn(q)) for ci, (labels, fn) in enumerate(T[lid])]
    if prefer is not None: return [f"{lid}#{prefer + 1}", T[lid][prefer][1](q) if T[lid][prefer][1](q) is not None else -1]
    for ci, t in hits:
        if t is not None: return [f"{lid}#{ci + 1}", t]
    return [lid + "#0", -1]
lmap = {}
import re as _re
for lid in raw["lessons"]:
    d = json.load(open(f"/home/claude/web/{lid.lower()}.json"))
    dn = []
    for x in d["doNow"]:
        m = _re.search(r"U(\d+) L(\d+)", x.get("tag", ""))
        dn.append(classify(f"U{m.group(1)}-L{m.group(2)}", x["q"]) if m else ["", -1])
    # each lesson question's subtopic, type and level: activity a<ci>-<tier>-<j> and practice tp-<tier>-<i> (through pmap)
    subs = {st["o"] - 1: st for st in out["subtopics"] if st["lesson"] == lid}
    qt = {}
    for ci, st in subs.items():
        for slot, t in st["slot"].items():
            c, tier, j = slot.split("-"); qt[f"a{c}-{tier}-{j}"] = [int(c) + 1, t, ["green", "yellow", "red"].index(tier)]
    pm = json.load(open("/home/claude/web/pmap.json")).get(lid.lower(), {})
    for k, slots in pm.items():
        tier, i = k.split("-"); sl = slots[0] if slots else ""; c = int(sl.split("-")[0]) if sl else -1
        if c in subs and sl in subs[c]["slot"]: qt[f"tp-{k}"] = [c + 1, subs[c]["slot"][sl], {"bronze": 0, "silver": 1, "gold": 2}[tier]]
    lmap[lid] = {"qt": qt, "dn": dn, "exA": [classify(lid, x["q"], i) for i, x in enumerate(d["exitA"])], "exB": [classify(lid, x["q"], i) for i, x in enumerate(d["exitB"])]}
open(f"/home/claude/web/gap/{UNIT}_map.json", "w").write(json.dumps(lmap, ensure_ascii=False))
print("lesson map:", json.dumps(lmap["U5-L8"]))
js = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
open(f"/home/claude/web/gap/{UNIT}.json", "w").write(js)
# every unit's subtopic names and types in one small file (the staff area shows them; build_home.py puts it in the page)
import glob as _glob, os as _os
names = {}
for f in sorted(_glob.glob("/home/claude/web/gap/u*.json")):
    if not _re.match(r"u\d+\.json$", _os.path.basename(f)): continue
    for st in json.load(open(f))["subtopics"]: names[st["id"]] = {"n": st["name"], "t": st["types"]}
open("/home/claude/web/gap/names.json", "w").write(json.dumps(names, ensure_ascii=False, separators=(",", ":")))
# the page home loads (published like a unit test bank): out_<unit>-gap.html
page = js.replace("</", "<\\/")
open(f"/home/claude/web/out_{UNIT}-gap.html", "w").write(f'<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>{UNIT.upper()} Mind the Gap questions</title></head><body><script>const BUILD = "gap bank";</script><script type="application/json" id="bank">{page}</script></body></html>')
print("subtopics", len(out["subtopics"]), "items", sum(len(s["items"]) for s in out["subtopics"]), "size", len(js) // 1024, "KB")
print("empty type x level cells:", len(gaps)); [print("  ", g) for g in gaps]
untyped = sum(1 for s in out["subtopics"] for it in s["items"] if it["t"] < 0)
print("questions with no single type:", untyped)
