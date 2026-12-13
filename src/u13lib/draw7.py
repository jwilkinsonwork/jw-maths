# Compound shapes with sectors for U13-L7 onwards (uses the outline builder from draw4)
import math
from common import *
from draw4 import outline, cm, rsemi, corners

BLUE, RED, INK, GREY, GOLD, TEAL = "#3E7BFA", "#E5484D", "#23264A", "#8A93B0", "#F2B33D", "#0F9D8A"

def sqcut(s, r=None):
    """An s cm square with a quarter circle of radius r (default s) cut from its top right corner."""
    r = r or s; pc = [("L", (0, 0), (s, 0), cm(s))]
    if r < s: pc.append(("L", (s, 0), (s, s - r), None))
    pc.append(("A", (s, s), r, 270, 180, None))
    if r < s: pc.append(("L", (s - r, s), (0, s), None))
    pc.append(("L", (0, s), (0, 0), cm(s)))
    return outline(pc, [((s, s - r), (s, s), cm(r), 1)] if r < s else [], aspect=1.1)

def tri_semi(a, b, c):
    """A right-angled triangle with legs a (across) and b (up), and a semicircle on its hypotenuse c, bulging outwards."""
    phi = math.degrees(math.atan2(b, a))
    pc = [("L", (0, 0), (a, 0), cm(a)), ("A", (a / 2, b / 2), c / 2, -phi, 180 - phi, None), ("L", (0, b), (0, 0), cm(b))]
    return outline(pc, [((a, 0), (0, b), cm(c), 1)], aspect=1.5)

def leaf(s):
    """An s cm square with quarter circles of radius s drawn from two opposite corners; the leaf where they overlap is shaded."""
    n = 24
    arc1 = [[round(s * math.cos(math.radians(90 * i / n)), 4), round(s * math.sin(math.radians(90 * i / n)), 4)] for i in range(n + 1)]
    arc2 = [[round(s + s * math.cos(math.radians(180 + 90 * i / n)), 4), round(s + s * math.sin(math.radians(180 + 90 * i / n)), 4)] for i in range(1, n)]
    sq = [[0, 0], [s, 0], [s, s], [0, s]]
    segs = [{"a": sq[i], "b": sq[(i + 1) % 4], "c": INK, "w": 1.4, "t": cm(s) if i == 0 else None, "side": 1} for i in range(4)]
    return circ(polys=[{"p": arc1 + arc2, "fill": GOLD}], arcs=[{"c": [0, 0], "r": s, "from": 0, "to": 90, "col": RED, "w": 1.8}, {"c": [s, s], "r": s, "from": 180, "to": 270, "col": RED, "w": 1.8}],
                segs=segs, pts=[P("o", [0, 0], lab="", dot=False)], box=[[0, 0], [s, s]], pad=2.2, aspect=1.4)
