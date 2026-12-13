# Area-of-circle diagrams for U13-L5 onwards
# Shaded regions with holes are one polygon: the outside anticlockwise, then each hole clockwise (joined by zero-width slits).
import math
from common import *

BLUE, RED, INK, GREY, GOLD = "#3E7BFA", "#E5484D", "#23264A", "#8A93B0", "#F2B33D"
def r1(x): return round(x + 1e-9, 1)
def dp1(x): return f"{r1(x):.1f}"
def cm(v): return f"{num(v)} cm"
def _c(c, r, n=72, cw=False):
    pts = [[round(c[0] + r * math.cos(2 * math.pi * i / n), 4), round(c[1] + r * math.sin(2 * math.pi * i / n), 4)] for i in range(n)]
    return pts[::-1] if cw else pts
def holes(outer, inner_list):
    """One polygon: outer (anticlockwise) with each hole (clockwise) joined back to the outer start."""
    p = list(outer) + [outer[0]]
    for h in inner_list: p += list(h) + [h[0], outer[0]]
    return p

def circle_r(r=None, d=None, lab=None):
    """A shaded circle with its radius (or diameter) marked."""
    R = 4; O = [0, 0]
    s = ({"a": O, "b": oc(O, R, 30), "c": BLUE, "w": 1.6, "t": lab or cm(r), "side": -1, "tc": BLUE} if r is not None else
         {"a": oc(O, R, 210), "b": oc(O, R, 30), "c": BLUE, "w": 1.6, "t": lab or cm(d), "side": -1, "tc": BLUE, "tf": 0.3})
    return circ(polys=[{"p": _c(O, R), "fill": GOLD}], circles=[{"c": O, "r": R, "w": 1.4}], pts=[P("O", O, lp=250)], segs=[s], pad=1.6)

def rsq(lab_r="r", lab_sq="r²"):
    """A circle with a square drawn on its radius: the area of the square is r²."""
    R = 4; O = [0, 0]
    return circ(polys=[{"p": _c(O, R), "fill": GOLD, "op": 0.3}, {"p": [[0, 0], [R, 0], [R, R], [0, R]], "fill": BLUE, "op": 0.35}], circles=[{"c": O, "r": R, "w": 1.4}],
                segs=[{"a": O, "b": [R, 0], "c": BLUE, "w": 1.6, "t": lab_r, "side": 1, "tc": BLUE}, {"a": [R, 0], "b": [R, R], "c": BLUE, "w": 1.2}, {"a": [R, R], "b": [0, R], "c": BLUE, "w": 1.2}, {"a": [0, R], "b": O, "c": BLUE, "w": 1.2}],
                texts=[{"at": [R / 2, R / 2], "t": lab_sq, "s": 1.1, "c": BLUE}], pts=[P("O", O, lp=225)], box=[[-R, -R], [R, R]], pad=1.4)

def slices(n=16, lab=True):
    """A circle cut into n slices and laid out alternately: nearly a rectangle r tall and πr wide."""
    r = 4; th = 360 / n; c = 2 * r * math.sin(math.pi / n); h = r * math.cos(math.pi / n); secs = []
    for i in range(n):
        k = i // 2
        if i % 2 == 0: apex, mid = [round(k * c + c / 2, 4), round(h, 4)], -90
        else: apex, mid = [round((k + 1) * c, 4), 0], 90
        secs.append({"c": apex, "r": r, "from": mid - th / 2, "to": mid + th / 2, "fill": BLUE if i % 2 else GOLD, "op": 0.55})
    W = (n / 2) * c + c / 2
    segs = []
    if lab: segs = [{"a": [0, -r * 0.35], "b": [W, -r * 0.35], "c": RED, "w": 1.2, "t": "πr (half the circumference)", "side": 1, "tc": RED},
                    {"a": [W + 0.5, 0], "b": [W + 0.5, h], "c": BLUE, "w": 1.2, "t": "r", "side": 1, "tc": BLUE}]
    return circ(sectors=secs, segs=segs, pts=[P("o", [0, 0], lab="", dot=False)], box=[[0, min(-r * 0.35, h - r) - 0.4], [W + 0.8, r + 0.2]], pad=1.4, aspect=2.0)

def ring(R, r, lab=True, by_d=False):
    """Two circles with the same centre; the ring between them is shaded."""
    O = [0, 0]; k = 4 / R; Ro, ri = 4, r * k
    segs = []
    if lab:
        segs = [{"a": O, "b": oc(O, Ro, 30), "c": BLUE, "w": 1.5, "t": cm(2 * R if by_d else R), "side": -1, "tc": BLUE, "tf": 0.75},
                {"a": O, "b": oc(O, ri, 160), "c": RED, "w": 1.5, "t": cm(2 * r if by_d else r), "side": 1, "tc": RED}]
    return circ(polys=[{"p": holes(_c(O, Ro), [_c(O, ri, cw=True)]), "fill": GOLD}], circles=[{"c": O, "r": Ro, "w": 1.4}, {"c": O, "r": ri, "w": 1.2}],
                segs=segs, pts=[P("O", O, lab="", dot=True)], box=[[-Ro, -Ro], [Ro, Ro]], pad=1.4)

def sq_circle(s, lab=True):
    """A circle that fits exactly inside a square: the corners outside the circle are shaded."""
    h = 4; sq = [[-h, -h], [h, -h], [h, h], [-h, h]]
    segs = [{"a": sq[i], "b": sq[(i + 1) % 4], "c": INK, "w": 1.4, "t": cm(s) if lab and i == 0 else None, "side": 1} for i in range(4)]
    return circ(polys=[{"p": holes(sq, [_c([0, 0], h, cw=True)]), "fill": GOLD}], circles=[{"c": [0, 0], "r": h, "w": 1.4}], segs=segs,
                pts=[P("O", [0, 0], lab="", dot=False)], box=[[-h, -h], [h, h]], pad=1.6)

def twoin(R, lab=True):
    """Two equal circles side by side inside a big circle, touching it: the area outside the small circles is shaded."""
    O = [0, 0]; Ro = 4; a, b = [-2, 0], [2, 0]
    segs = [{"a": O, "b": oc(O, Ro, 60), "c": BLUE, "w": 1.5, "t": cm(R) if lab else None, "side": -1, "tc": BLUE}]
    return circ(polys=[{"p": holes(_c(O, Ro), [_c(a, 2, cw=True), _c(b, 2, cw=True)]), "fill": GOLD}], circles=[{"c": O, "r": Ro, "w": 1.4}, {"c": a, "r": 2, "w": 1.2}, {"c": b, "r": 2, "w": 1.2}],
                segs=segs, pts=[P("O", O, lab="", dot=True)], box=[[-Ro, -Ro], [Ro, Ro]], pad=1.4)

def rect_two(r, lab=True):
    """Two circles of radius r side by side in a 4r by 2r rectangle, touching each other and the sides."""
    W, H = 8, 4; rc = 2; rect = [[0, 0], [W, 0], [W, H], [0, H]]
    segs = [{"a": rect[i], "b": rect[(i + 1) % 4], "c": INK, "w": 1.4, "t": (cm(4 * r) if i == 0 else cm(2 * r) if i == 1 else None) if lab else None, "side": 1} for i in range(4)]
    return circ(polys=[{"p": holes(rect, [_c([2, 2], rc, cw=True), _c([6, 2], rc, cw=True)]), "fill": GOLD}], circles=[{"c": [2, 2], "r": rc, "w": 1.2}, {"c": [6, 2], "r": rc, "w": 1.2}],
                segs=segs, pts=[P("o", [0, 0], lab="", dot=False)], box=[[0, 0], [W, H]], pad=2.4, aspect=1.6)

def target(radii=(2, 4, 6)):
    """A target: a red centre and two rings."""
    O = [0, 0]; k = 4 / radii[-1]; rs = [x * k for x in radii]
    polys = [{"p": holes(_c(O, rs[2]), [_c(O, rs[1], cw=True)]), "fill": BLUE, "op": 0.45}, {"p": holes(_c(O, rs[1]), [_c(O, rs[0], cw=True)]), "fill": "#C9CEDA", "op": 0.35},
             {"p": _c(O, rs[0]), "fill": RED, "op": 0.6}]
    segs = [{"a": O, "b": oc(O, rs[i], a), "c": INK, "w": 1.2, "t": cm(radii[i]), "side": s, "tf": 0.8} for i, a, s in ((0, 90, 1), (1, 210, -1), (2, 330, -1))]
    return circ(polys=polys, circles=[{"c": O, "r": x, "w": 1.2} for x in rs], segs=segs, pts=[P("O", O, lab="", dot=True)], box=[[-4, -4], [4, 4]], pad=1.4)
