# Mark schemes for tiered practice: ms/*.txt, one line per question ("b0 | point ‖ point ‖ answer") under "## <lesson id>".
# build.py calls attach(L, LID): each tiered row [lo, q, a] gets {ms: [...]} so the lesson shows it as a written question.
import glob, os, re
W = os.path.dirname(os.path.abspath(__file__)) + "/"
TIER = {"b": "bronze", "s": "silver", "g": "gold"}
def load():
    out = {}
    for f in sorted(glob.glob(W + "ms/*.txt")):
        lid = None
        for line in open(f, encoding="utf-8"):
            line = line.rstrip("\n")
            if line.startswith("## "): lid = line[3:].split()[0]; out.setdefault(lid, {}); continue
            m = re.match(r"^([bsg])(\d+) \| (.+)$", line)
            if m and lid: out[lid][(TIER[m.group(1)], int(m.group(2)))] = [r.strip() for r in m.group(3).split("‖") if r.strip()]
    return out
def attach(L, LID, MS=None):
    MS = load() if MS is None else MS; got = MS.get(LID.lower())
    if not got: return 0
    n = 0
    for t, rows in L.get("tiered", {}).items():
        for i, r in enumerate(rows):
            ms = got.get((t, i))
            if not ms: continue
            if len(r) > 3 and isinstance(r[3], dict):
                if not r[3].get("ms"): r[3]["ms"] = ms; n += 1
            else: rows[i] = list(r[:3]) + [{"ms": ms}]; n += 1
    return n
if __name__ == "__main__":
    import json, sys
    MS = load(); bad = 0
    for lid in sorted(MS, key=lambda s: [int(x) for x in re.findall(r"\d+", s)]):
        L = json.load(open(W + lid + ".json")); want = {(t, i) for t, rows in L["tiered"].items() for i in range(len(rows))}
        have = set(MS[lid]); miss = want - have; extra = have - want
        if miss or extra: bad += 1; print(lid, "missing", sorted(miss), "extra", sorted(extra))
    print(len(MS), "lessons,", sum(len(v) for v in MS.values()), "mark schemes,", bad, "with problems")
