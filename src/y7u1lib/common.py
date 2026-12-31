# Shared helpers for building Year 7 Unit 1 lesson JSON (a copy of the Year 8 Unit 4 helpers, plus base 10 blocks and place value counters)
import re, json
SUP, SUB = "⁰¹²³⁴⁵⁶⁷⁸⁹", "₀₁₂₃₄₅₆₇₈₉"
def fr(n, d): return "".join(SUP[int(c)] for c in str(n)) + "⁄" + "".join(SUB[int(c)] for c in str(d))
def rl(xr, yr, xt="", yt="", lines=(), dots=(), reads=(), marks=(), curves=(), sketch=False, xl=None, yl=None, aspect=None):
    g = {"xr": list(xr), "yr": list(yr), "xt": xt, "yt": yt}
    if lines: g["lines"] = [dict(l) for l in lines]
    if curves: g["curves"] = [dict(l) for l in curves]
    if dots: g["dots"] = [dict(d) for d in dots]
    if reads: g["reads"] = [dict(r) for r in reads]
    if marks: g["marks"] = [dict(m) for m in marks]
    if sketch: g["sketch"] = True
    if xl: g["xl"] = xl
    if yl: g["yl"] = yl
    if aspect: g["aspect"] = aspect
    return {"rl": g}
def L(pts, color="accent3", label=None, lx=None, ly=None, dash=False):
    d = {"pts": [list(p) for p in pts], "color": color}
    if label: d["label"] = label
    if lx is not None: d["lx"], d["ly"] = lx, ly
    if dash: d["dash"] = True
    return d
def D(x, y, label=None, color="accent1", **k): return {"x": x, "y": y, "color": color, **({"label": label} if label else {}), **k}
def rtab(heads, rows, arrows=None): return {"rtab": {"heads": heads, "rows": rows, **({"arrows": arrows} if arrows else {})}}
def fix(x):
    if isinstance(x, str):
        x = re.sub(r"(?<![\d.])1 m\b(?!/)", "1 metre", x); x = re.sub(r"(\d) m\b(?!/)", r"\1 metres", x)  # "5 m" would be set as algebra
        return re.sub(r"(?<![\d.,/])(\d+)/(\d+)(?![\d/])", lambda m: fr(m.group(1), m.group(2)), x)
    if isinstance(x, list): return [fix(y) for y in x]
    if isinstance(x, dict): return {k: (v if k in ("tag", "lines", "fix", "pts") else fix(v)) for k, v in x.items()}
    return x
TIMING = lambda p1, p2: [["0–5", "Do Now"], ["5–9", "Key words and explore"], ["9–24", f"Part 1: {p1}"], ["24–39", f"Part 2: {p2} (with problem solving)"], ["39–54", "Tiered practice"], ["54–58", "Exit ticket A and self-mark"], ["58–60", "Plenary"]]
PACE = {"donow": [0, 5], "obj": [5, 6], "kw": [6, 8], "explore": [8, 9], "p1": [9, 24], "p2": [24, 39], "tier": [39, 54], "exit": [54, 58], "plen": [58, 60]}
def save(Ld, lid):
    Ld = fix(Ld); json.dump(Ld, open(f"/home/claude/web/{lid}.json", "w"), ensure_ascii=False, indent=1)
    print("ok", lid, sum(len(c["pairs"]) for c in Ld["cycles"]), "pairs")

def pt(heads, rows, down=None, across=None):
    o = {"heads": heads, "rows": rows}
    if down: o["down"] = [{"from": a, "to": b, "t": t} for a, b, t in down]
    if across: o["across"] = across
    return {"ptab": o}
def dnl(rows, hide=None, hl=None, arrows=None):
    o = {"rows": [{"label": l, "vals": v} for l, v in rows]}
    if hide: o["hide"] = hide
    if hl is not None: o["hl"] = hl
    if arrows: o["arrows"] = arrows
    return {"dnl": o}

# ---- Unit 9 data diagrams ----
def bc(cats, vals=None, series=None, xt="", yt="Frequency", ymax=None, ystep=None, gap=True, hide=None, top=False, line=None, cubes=False, colors=None):
    o = {"cats": cats, "xt": xt, "yt": yt}
    if series: o["series"] = series
    else: o["vals"] = vals
    for k, v in (("ymax", ymax), ("ystep", ystep), ("hide", hide), ("line", line), ("colors", colors)):
        if v is not None: o[k] = v
    if not gap: o["gap"] = False
    if top: o["top"] = True
    if cubes: o["cubes"] = True
    return {"bc": o}
def pie(cats, vals, show="none", legend=True, title=None, hide=None, colors=None):
    o = {"cats": cats, "vals": vals, "show": show}
    if not legend: o["legend"] = False
    if title: o["title"] = title
    if hide: o["hide"] = hide
    if colors: o["colors"] = colors
    return {"pie": o}
def tally(heads, rows): return {"tally": {"heads": heads, "rows": rows}}
def cards(vals, hl=None, cross=None, label=None):
    o = {"vals": vals}
    if hl: o["hl"] = hl
    if cross: o["cross"] = cross
    if label: o["label"] = label
    return {"cards": o}
def tbl(heads, rows, widths=None, hl=None, wide=None, hc=None):
    o = {"heads": heads, "rows": rows}
    if hc: o["hc"] = hc
    if widths: o["widths"] = widths
    if hl: o["hl"] = hl
    if wide: o["wide"] = wide
    return {"tbl": o}
def pies(cats, piel, show="none", colors=None):
    o = {"cats": cats, "pies": [dict(p) for p in piel], "show": show}
    if colors: o["colors"] = colors
    return {"pies": o}
def bmod(rows, brace=None, top=None):
    """rows: [(label, [(w, text, colour), ...]), ...]: one box per seg, width proportional to w."""
    o = {"rows": [{"label": lab, "segs": [{"w": w, "t": str(t), "c": c} for w, t, c in segs]} for lab, segs in rows]}
    if brace: o["brace"] = brace
    if top: o["top"] = top
    return {"bmod": o}

# ---- Unit 10 bivariate diagrams ----
def sc(pts, xt="", yt="", xmin=0, xmax=10, ymin=0, ymax=10, xstep=None, ystep=None, lobf=None, guide=None, hl=None, out=None, vl=None, hz=None, q=None, aspect=None, trunc=None, minor=None, lines=None, res=None):
    o = {"pts": [list(p) for p in pts], "xt": xt, "yt": yt, "xmin": xmin, "xmax": xmax, "ymin": ymin, "ymax": ymax}
    for k, v in (("xstep", xstep), ("ystep", ystep), ("lobf", lobf), ("guide", guide), ("hl", hl), ("out", out), ("vl", vl), ("hz", hz), ("q", q), ("aspect", aspect), ("trunc", trunc), ("minor", minor), ("lines", lines), ("res", res)):
        if v is not None: o[k] = v
    return {"scatter": o}

import random as _rnd
def scats(panels, cols=None):
    o = {"panels": panels}
    if cols: o["cols"] = cols
    return {"scats": o}
def corr(dir, spread, n=10, seed=1, lo=0.8, hi=9.4):
    r = _rnd.Random(seed); pts = []
    for i in range(n):
        x = lo + (hi - lo) * (i + 0.15 + r.random() * 0.7) / n
        y = ((0.6 + 0.9 * x) if dir > 0 else (9.6 - 0.9 * x)) + (r.random() + r.random() + r.random() - 1.5) * spread * 1.3 if dir else 1 + r.random() * 8
        pts.append([round(x, 2), round(max(0.3, min(9.7, y)), 2)])
    return pts

# ---- Unit 11 polygon diagrams ----
import math as _m
def reg(n, r=1, rot=None):
    """A regular polygon's vertices (maths coordinates), first vertex at angle rot (degrees)."""
    if rot is None: rot = 90 + (180 / n if n % 2 == 0 else 0)
    return [[round(r * _m.cos(_m.radians(rot + 360 * i / n)), 4), round(r * _m.sin(_m.radians(rot + 360 * i / n)), 4)] for i in range(n)]
def poly(pts, **o):
    """Polygon diagram. Options: labels, angs [{at, t, c, right, r, show}], ext [{at, t, len}], diags [[i, j]], tris [{v, c}], eq [i], sides [{i, t}], dots, hlv, aspect, open, fill, extra, texts."""
    d = {"pts": [list(p) for p in pts]}
    d.update({k: v for k, v in o.items() if v is not None})
    return {"poly": d}
def polys(panels, cols=None, pa=None):
    o = {"panels": panels}
    if cols: o["cols"] = cols
    if pa: o["pa"] = pa
    return {"polys": o}
def pp(pts, **o):
    """One panel for polys()."""
    d = {"pts": [list(p) for p in pts]}; d.update(o); return d
def angle_sum(n): return (n - 2) * 180
def tri(A, B, base=6):
    """Triangle with angle A at (0, 0) and angle B at (base, 0): returns [[0, 0], [base, 0], C]."""
    a, b = _m.radians(A), _m.radians(B)
    t = base * _m.sin(b) / _m.sin(a + b)  # length AC
    return [[0, 0], [base, 0], [round(t * _m.cos(a), 4), round(t * _m.sin(a), 4)]]
def fan(parts, L0=4, th0=-20):
    """Polygon split into triangles by diagonals from A. parts = [(angle at A, angle at the first far vertex of that triangle), ...].
    Returns [A, V0, V1, ..., Vk] (anticlockwise): triangle i is A, Vi, Vi+1."""
    pts = [[0, 0]]; L = L0; th = th0
    pts.append([round(L * _m.cos(_m.radians(th)), 4), round(L * _m.sin(_m.radians(th)), 4)])
    for a, b in parts:
        L = L * _m.sin(_m.radians(b)) / _m.sin(_m.radians(180 - a - b)); th += a
        pts.append([round(L * _m.cos(_m.radians(th)), 4), round(L * _m.sin(_m.radians(th)), 4)])
    return pts
def sub(P, i, j, k, t, col=None, r=None):
    """Arc at vertex i of point list P, anticlockwise from the direction of j to the direction of k."""
    d = {"c": P[i], "a": P[j], "b": P[k], "t": t}
    if col: d["col"] = col
    if r: d["r"] = r
    return d

# ---------- Unit 12 Bearings ----------
import math as _bm
def brg(b): return [_bm.sin(_bm.radians(b)), _bm.cos(_bm.radians(b))]
def go(p, b, d): v = brg(b); return [round(p[0] + v[0] * d, 4), round(p[1] + v[1] * d, 4)]
def brgof(p, q): return (_bm.degrees(_bm.atan2(q[0] - p[0], q[1] - p[1])) + 360) % 360
def bear(**o): return {"bear": o}
def P(n, at, **o): return {"n": n, "at": at, **o}
def b3(b): return f"{int(round(b)) % 360:03d}°"
def bears(panels, cols=None, pa=None):
    d = {"panels": [x["bear"] if "bear" in x else x for x in panels]}
    if cols: d["cols"] = cols
    if pa: d["pa"] = pa
    return {"bears": d}

# ---------- Unit 13 Circles ----------
def oc(c, r, d):
    """The point on the circle centre c, radius r, at angle d (maths degrees: 0 = right, 90 = up)."""
    return [round(c[0] + r * _bm.cos(_bm.radians(d)), 4), round(c[1] + r * _bm.sin(_bm.radians(d)), 4)]
def circ(**o): return {"circ": o}
def num(v):
    """3.0 → "3", 2.5 → "2.5"."""
    v = round(v, 4); return str(int(v)) if v == int(v) else str(v)
def solid(**o): return {"solid": o}

# ---------- Unit 3: number lines showing sets (drawn by EXTRA_GRAPHS.inl in u3.common.js) ----------
def S(a=None, ao=True, b=None, bo=True, label=None, c=None):
    d = {"a": a, "ao": ao, "b": b, "bo": bo}
    if label: d["label"] = label
    if c: d["c"] = c
    return d
def gt(a, **k): return S(a, True, None, True, **k)
def ge(a, **k): return S(a, False, None, True, **k)
def lt(b, **k): return S(None, True, b, True, **k)
def le(b, **k): return S(None, True, b, False, **k)
def btw(a, ao, b, bo, **k): return S(a, ao, b, bo, **k)
def inl(lo, hi, *sets, step=1, minor=1, dots=None, marks=None, hide=None):
    o = {"from": lo, "to": hi, "sets": list(sets)}
    if step != 1: o["step"] = step
    if minor != 1: o["minor"] = minor
    if dots: o["dots"] = list(dots)
    if marks: o["marks"] = [{"v": v, "t": t, **({"c": "#0F6E5C"} if "✓" in t else {})} for v, t in marks]  # a tick is green, a cross red
    if hide: o["hideLabels"] = list(hide)
    return {"inl": o}
def ints(s, lo=-1000, hi=1000):
    """the integers in a set"""
    out = []
    for k in range(lo, hi + 1):
        okA = s["a"] is None or (k > s["a"] if s["ao"] else k >= s["a"])
        okB = s["b"] is None or (k < s["b"] if s["bo"] else k <= s["b"])
        if okA and okB: out.append(k)
    return out

# ---- Unit 4: coordinate grids (the engine's own grid: xr/yr, pts, lines, polys, segs, txt) ----
def cg(xr=(-6, 6, 1), yr=(-6, 6, 1), pts=(), lines=(), polys=(), segs=(), txt=(), **k):
    g = {"xr": list(xr), "yr": list(yr)}
    if pts: g["pts"] = [dict(p) for p in pts]
    if lines: g["lines"] = [dict(l) for l in lines]
    if polys: g["polys"] = [dict(q) for q in polys]
    if segs: g["segs"] = [dict(s) for s in segs]
    if txt: g["txt"] = [dict(t) for t in txt]
    g.update(k); return g
def P(x, y, label=None, color="accent1", left=False):
    d = {"x": x, "y": y, "color": color}
    if label: d["label"] = label
    if left: d["left"] = True
    return d
def LN4(m=None, c=0, vx=None, color="accent3", dash=False, label=None, lx=None, ly=None):
    d = {"vx": vx} if vx is not None else {"m": m, "c": c}
    d["color"] = color
    if dash: d["dash"] = True
    if label: d["label"], d["lx"], d["ly"] = label, lx, ly
    return d


# ---- Year 7 Unit 1: base 10 blocks and place value counters (drawn by b10 in y7-u1.common.js) ----
def B10(n, **o): return {"b10": {"n": n, **o}}
def VAL(n): return sum(n.get(k, 0) * v for k, v in (("th", 1000), ("h", 100), ("t", 10), ("o", 1)))
def VALD(n): return round(VAL(n) / 100, 2)  # a decimal grid (B10(..., dec=True)): a flat is 1
def COLM(a, b, op="+", **o): return {"colm": {"a": str(a), "b": str(b), "op": op, **o}}
def SHIFT(num, by, **o): return {"shift": {"num": str(num), "by": by, **o}}
def REL(top, bot, arr): return {"rel": {"top": top, "bot": bot, "arr": arr}}
