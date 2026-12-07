# Puts the right answer of each multiple-choice and hinge question in a balanced, unpredictable place (A, B, C or D).
# Lessons are written with the right answer first; this runs at build time, so every lesson gets it automatically.
# The same lesson always gets the same order. "was" records where each option came from, so the engine can move
# a student's saved choice to its option's new place. Teacher notes that name options by letter are relettered.
import hashlib, random, re
LET = "ABCD"
def _rng(lid): return random.Random(int(hashlib.sha256(("mcq:" + lid).encode()).hexdigest()[:12], 16))
def _targets(lid, n, k):
    r = _rng(lid); out = []
    while len(out) < n:
        block = list(range(k)); r.shuffle(block)
        if out and block[0] == out[-1]: block.append(block.pop(0))
        out += block
    return out[:n]
def reletter(text, mp):  # mp: old letter -> new letter; only standalone option letters ("B's", "ABC" and "A circle" are left alone)
    def sub(mo):
        l = mo.group(1); after = text[mo.end():mo.end() + 12]
        if l == "A" and re.match(r" [a-z]", after) and not re.match(r" (is|are|shows|means|often|checks|catches|and|or|unfair|suggests|swaps|uses|reads|forgets|treats|previews|confuses|mixes|gives|comes|says)\b", after): return l  # "A" as a word
        return mp.get(l, l)
    return re.sub(r"(?<![\w'’])([A-D])(?![\w'’])", sub, text)
def order(L, lid):
    items = []
    for ci, cy in enumerate(L.get("cycles") or []):
        for mi, m in enumerate(cy.get("mcqs") or []): items.append(m)
        if cy.get("hinge"): items.append(cy["hinge"])
    items = [m for m in items if isinstance(m.get("ans"), str) and (m.get("opts") or m.get("graphs")) and not m.get("keepOrder")]
    if not items: return []
    report = []
    tg = _targets(lid, len(items), 4)
    for m, t in zip(items, tg):
        arr = "graphs" if m.get("graphs") else "opts"; k = len(m[arr]); a = LET.index(m["ans"].strip().upper())
        t = t % k; rest = [i for i in range(k) if i != a]; new = rest[:t] + [a] + rest[t:]  # the others keep their order
        if new == list(range(k)): continue
        for f in (arr, "why"):
            if isinstance(m.get(f), list) and len(m[f]) == k: m[f] = [m[f][i] for i in new]
        m["ans"] = LET[t]; m["was"] = new
        mp = {LET[o]: LET[ni] for ni, o in enumerate(new)}
        if m.get("notes"):
            was = m["notes"]; m["notes"] = reletter(was, mp)
            if was != m["notes"]: report.append((was, m["notes"]))
    return report
