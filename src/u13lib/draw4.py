# Compound-shape diagrams for U13-L4 onwards (perimeter of compound shapes)
# A shape is a list of pieces in order round the outside (anticlockwise, maths coordinates):
#   ("L", a, b, label)             a straight edge from a to b; its label sits outside the shape
#   ("A", c, r, a0, a1, label)     an arc of the circle centre c, radius r, from angle a0 to a1 (degrees; a1 < a0 = clockwise)
# joins: inside edges, drawn dashed: (a, b, label). The fill is the outline with arcs sampled.
import math
from common import *

BLUE, RED, INK, GREY = "#3E7BFA", "#E5484D", "#23264A", "#8A93B0"
def r1(x): return round(x + 1e-9, 1)
def dp1(x): return f"{r1(x):.1f}"
def cm(v): return f"{num(v)} cm"
def _pt(c, r, d): return [round(c[0] + r * math.cos(math.radians(d)), 4), round(c[1] + r * math.sin(math.radians(d)), 4)]

def outline(pieces, joins=(), extra=(), pad=2.5, aspect=1.3, fill="#F2B33D"):
    poly, segs, arcs = [], [], []
    for p in pieces:
        if p[0] == "L":
            _, a, b, t = p; poly.append(list(a))
            s = {"a": list(a), "b": list(b), "c": INK, "w": 1.6, "side": 1}
            if t: s.update({"t": t, "tc": RED if t == "?" else INK})
            segs.append(s)
        else:
            _, c, r, a0, a1, t = p[:6]; n = max(8, int(abs(a1 - a0) / 6))
            poly += [_pt(c, r, a0 + (a1 - a0) * i / n) for i in range(n)]
            lo, hi = (a0, a1) if a1 > a0 else (a1, a0)
            a = {"c": list(c), "r": r, "from": lo, "to": hi, "col": RED, "w": 1.8}
            if t: a.update({"t": t, "out": p[6] if len(p) > 6 else 0.16})
            arcs.append(a)
    for j in joins:
        a, b = j[0], j[1]; s = {"a": list(a), "b": list(b), "c": GREY, "w": 0.9, "dash": True}
        if len(j) > 2 and j[2]: s.update({"t": j[2], "side": j[3] if len(j) > 3 else -1, "tc": INK})
        segs.append(s)
    for e in extra: segs.append(e)
    xs, ys = [p[0] for p in poly], [p[1] for p in poly]
    return circ(polys=[{"p": poly, "fill": fill}], arcs=arcs, segs=segs, pts=[P("o", poly[0], lab="", dot=False)],
                box=[[min(xs), min(ys)], [max(xs), max(ys)]], pad=pad, aspect=aspect)

def lsh(W, H, a, b, labs=None, split=False, semi_top=False):
    """An L-shape: W wide, H tall, the top edge a, the right edge b (the top right corner is cut away)."""
    pts = [(0, 0), (W, 0), (W, b), (a, b), (a, H), (0, H)]
    labs = labs or [cm(W), cm(b), "?", "?", cm(a), cm(H)]
    pc = []
    for i in range(6):
        A, B = pts[i], pts[(i + 1) % 6]
        if semi_top and i == 4: pc.append(("A", (a / 2, H), a / 2, 0, 180, None))
        else: pc.append(("L", A, B, labs[i]))
    joins = [((a, 0), (a, b))] if split else []
    if semi_top: joins.append(((a, H), (0, H), labs[4], 1))
    return outline(pc, joins, aspect=1.25 if W >= H else 1.0)

def house(w, h, s, labs=None):
    """A rectangle w by h with an isosceles triangle (sloping sides s) on its top edge."""
    ht = math.sqrt(s * s - (w / 2) ** 2)
    pts = [(0, 0), (w, 0), (w, h), (w / 2, round(h + ht, 4)), (0, h)]
    labs = labs or [cm(w), cm(h), cm(s), cm(s), cm(h)]
    return outline([("L", pts[i], pts[(i + 1) % 5], labs[i]) for i in range(5)], [((0, h), (w, h))], aspect=1.0)

def tee(W, h1, w2, h2, labs=None):
    """A T-shape: a W by h1 bar with a w2 by h2 stem centred on top."""
    x0 = (W - w2) / 2
    pts = [(0, 0), (W, 0), (W, h1), (x0 + w2, h1), (x0 + w2, h1 + h2), (x0, h1 + h2), (x0, h1), (0, h1)]
    labs = labs or [cm(W), cm(h1), "?", cm(h2), cm(w2), None, "?", None]
    return outline([("L", pts[i], pts[(i + 1) % 8], labs[i]) for i in range(8)], [((x0, h1), (x0 + w2, h1))], aspect=1.25)

def rsemi(L, w, ends=1, labs=None, lab_c=None):
    """A rectangle L by w (lying flat) with a semicircle on its right end (ends=2: on both ends)."""
    labs = labs or [cm(L), None, None, None]
    pc = [("L", (0, 0), (L, 0), labs[0]), ("A", (L, w / 2), w / 2, -90, 90, lab_c, 0.12), ("L", (L, w), (0, w), labs[2])]
    joins = [((L, 0), (L, w), cm(w), -1)]
    if ends == 2: pc.append(("A", (0, w / 2), w / 2, 90, 270, None)); joins.append(((0, w), (0, 0)))
    else: pc.append(("L", (0, w), (0, 0), labs[3]))
    return outline(pc, joins, aspect=1.6)

def window(w, h):
    """A rectangle w wide and h tall with a semicircle on top."""
    pc = [("L", (0, 0), (w, 0), cm(w)), ("L", (w, 0), (w, h), cm(h)), ("A", (w / 2, h), w / 2, 0, 180, None), ("L", (0, h), (0, 0), None)]
    return outline(pc, [((w, h), (0, h))], aspect=0.95)

def rcut(W, H, d, labs=None):
    """A rectangle W by H with a semicircle of diameter d cut from the middle of its top edge."""
    x1, x2 = (W - d) / 2, (W + d) / 2
    labs = labs or [cm(W), cm(H), None, None, None]
    pc = [("L", (0, 0), (W, 0), labs[0]), ("L", (W, 0), (W, H), labs[1])]
    if d < W: pc.append(("L", (W, H), (x2, H), labs[2]))
    pc.append(("A", (W / 2, H), d / 2, 0, -180, None))
    if d < W: pc.append(("L", (x1, H), (0, H), labs[3]))
    pc.append(("L", (0, H), (0, 0), labs[4]))
    return outline(pc, [((x2, H), (x1, H), cm(d), 1)], aspect=1.3)

def sqq(s):
    """A square of side s with a quarter circle of radius s joined to its right side."""
    pc = [("L", (0, 0), (s, 0), cm(s)), ("L", (s, 0), (2 * s, 0), cm(s)), ("A", (s, 0), s, 0, 90, None), ("L", (s, s), (0, s), None), ("L", (0, s), (0, 0), cm(s))]
    return outline(pc, [((s, 0), (s, s))], aspect=1.5)

def corners(W, H, r):
    """A W by H rectangle with a quarter circle of radius r cut from each corner."""
    pc = [("L", (r, 0), (W - r, 0), None), ("A", (W, 0), r, 180, 90, None), ("L", (W, r), (W, H - r), None), ("A", (W, H), r, 270, 180, None),
          ("L", (W - r, H), (r, H), None), ("A", (0, H), r, 360, 270, None), ("L", (0, H - r), (0, r), None), ("A", (0, 0), r, 90, 0, None)]
    return outline(pc, [((0, 0), (W, 0), cm(W), 1), ((W, 0), (W, H), cm(H), 1)], aspect=1.4)
