# Running-track (stadium) diagrams for U13-L8
import math
from common import *
from draw5 import holes

BLUE, RED, INK, GREY, GOLD, TEAL, GREEN = "#3E7BFA", "#E5484D", "#23264A", "#8A93B0", "#F2B33D", "#0F9D8A", "#7FBF6A"

def _stad(L, r, n=36):
    """The boundary of a track (straights L, bends of radius r), anticlockwise from the bottom left."""
    p = [[0, -r], [L, -r]]
    p += [[round(L + r * math.cos(math.radians(-90 + 180 * i / n)), 4), round(r * math.sin(math.radians(-90 + 180 * i / n)), 4)] for i in range(1, n)]
    p += [[L, r], [0, r]]
    p += [[round(r * math.cos(math.radians(90 + 180 * i / n)), 4), round(r * math.sin(math.radians(90 + 180 * i / n)), 4)] for i in range(1, n)]
    return p

def stadium(L, d, lanes=0, w=1, shade="inside", unit="m", lab=True, lab_w=False):
    """A track: straights L, inner bends of diameter d, and 'lanes' lanes of width w outside it.
    shade: "inside" (the grass), "lanes" (all the lanes), "lane1" (the first lane) or "none". Lanes are drawn wider than to scale so they can be seen."""
    r = d / 2; dw = max(w, r * 0.13) if lanes else 0
    radii = [r + k * dw for k in range(lanes + 1)]
    polys = []
    if shade == "inside": polys.append({"p": _stad(L, r), "fill": GREEN, "op": 0.45})
    elif shade == "lanes" and lanes: polys.append({"p": holes(_stad(L, radii[-1]), [_stad(L, r)[::-1]]), "fill": GOLD})
    elif shade == "lane1" and lanes: polys.append({"p": holes(_stad(L, radii[1]), [_stad(L, r)[::-1]]), "fill": GOLD})
    if lanes and shade != "lanes": polys.append({"p": holes(_stad(L, radii[-1]), [_stad(L, r)[::-1]]), "fill": RED, "op": 0.12})
    segs, arcs = [], []
    for k, rr in enumerate(radii):
        c = INK if k in (0, lanes) else GREY; wd = 1.5 if k in (0, lanes) else 0.9
        segs += [{"a": [0, -rr], "b": [L, -rr], "c": c, "w": wd}, {"a": [L, rr], "b": [0, rr], "c": c, "w": wd}]
        arcs += [{"c": [L, 0], "r": rr, "from": -90, "to": 90, "col": c, "w": wd}, {"c": [0, 0], "r": rr, "from": 90, "to": 270, "col": c, "w": wd}]
    texts = []
    if lab:
        segs.append({"a": [L, -r], "b": [L, r], "c": BLUE, "w": 1.0, "dash": True, "t": f"{num(d)} {unit}", "side": 1, "tc": BLUE})
        texts.append({"at": [L / 2, -r + 0.22 * r], "t": f"{num(L)} {unit}", "c": INK, "s": 0.9})
    if lab_w and lanes: texts.append({"at": [L / 2, radii[-1] + 0.16 * r], "t": f"lanes {num(w)} {unit} wide", "c": RED, "s": 0.8})
    R = radii[-1]
    return circ(polys=polys, segs=segs, arcs=arcs, texts=texts, pts=[P("o", [0, 0], lab="", dot=False)], box=[[-R, -R], [L + R, R + (0.25 * r if lab_w and lanes else 0)]], pad=1.2, aspect=2.0)
