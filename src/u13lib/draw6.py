# Sector diagrams for U13-L6 onwards
import math
from common import *

BLUE, RED, INK, GREY, GOLD, TEAL = "#3E7BFA", "#E5484D", "#23264A", "#8A93B0", "#F2B33D", "#0F9D8A"
def r1(x): return round(x + 1e-9, 1)
def cm(v): return f"{num(v)} cm"
def _arc(c, r, a0, a1, n=None):
    n = n or max(8, int(abs(a1 - a0) / 5))
    return [[round(c[0] + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), 4), round(c[1] + r * math.sin(math.radians(a0 + (a1 - a0) * i / n)), 4)] for i in range(n + 1)]

def sector(r, th, start=0, lab_r=True, lab_t=True, cut=False, t_lab=None):
    """A sector of angle th (degrees) from the direction 'start', in a circle of radius r (drawn with radius 4).
    cut=True: the sector is removed and the rest of the circle (the major sector) is shaded."""
    R = 4; O = [0, 0]; a, b = oc(O, R, start), oc(O, R, start + th)
    shade = [{"c": O, "r": R, "from": start + th, "to": start + 360, "fill": GOLD}] if cut else [{"c": O, "r": R, "from": start, "to": start + th, "fill": GOLD}]
    arcs = [{"c": O, "r": R, "from": start + th, "to": start + 360, "col": INK, "w": 1.4}] if cut else [{"c": O, "r": R, "from": start, "to": start + th, "col": RED, "w": 1.8}]
    circles = [] if cut else [{"c": O, "r": R, "col": "#C9CEDA", "w": 1.0, "dash": True}]
    if cut: arcs.append({"c": O, "r": R, "from": start, "to": start + th, "col": "#C9CEDA", "w": 1.0})
    segs = [{"a": O, "b": a, "c": BLUE, "w": 1.6, "t": cm(r) if lab_r else None, "side": 1, "tc": BLUE}, {"a": O, "b": b, "c": BLUE, "w": 1.6}]
    angs = [{"at": O, "a": a, "b": b, "t": t_lab or (f"{num(th)}°" if lab_t else None), "c": TEAL}] if th < 180 else []
    texts = [] if th < 180 else ([{"at": oc(O, 1.3, start + th / 2), "t": t_lab or f"{num(th)}°", "c": TEAL}] if lab_t else [])
    return circ(circles=circles, sectors=shade, arcs=arcs, segs=segs, angs=angs, texts=texts, pts=[P("O", O, lab="", dot=True)], box=[[-R, -R], [R, R]], pad=1.5)

def pizza(n=8, eaten=3):
    """A circle cut into n equal slices; the first 'eaten' slices are grey."""
    R = 4; O = [0, 0]; th = 360 / n
    secs = [{"c": O, "r": R, "from": 90 + i * th, "to": 90 + (i + 1) * th, "fill": "#C9CEDA" if i < eaten else GOLD, "op": 0.6 if i < eaten else 0.45} for i in range(n)]
    segs = [{"a": O, "b": oc(O, R, 90 + i * th), "c": INK, "w": 1.0} for i in range(n)]
    return circ(sectors=secs, circles=[{"c": O, "r": R, "w": 1.4}], segs=segs, pts=[P("O", O, lab="", dot=True)], box=[[-R, -R], [R, R]], pad=1.3)

def ring_sector(Ro, ri, th, start=0):
    """The part of a th° sector of radius Ro outside a th° sector of radius ri (same centre)."""
    k = 4 / Ro; R, r = 4, ri * k; O = [0, 0]
    poly = _arc(O, R, start, start + th) + _arc(O, r, start + th, start)
    segs = [{"a": O, "b": oc(O, R, start), "c": GREY, "w": 1.0, "dash": True, "t": cm(Ro), "side": 1, "tc": INK}, {"a": O, "b": oc(O, r, start + th), "c": GREY, "w": 1.0, "dash": True, "t": cm(ri), "side": -1, "tc": INK},
            {"a": oc(O, r, start), "b": oc(O, R, start), "c": INK, "w": 1.4}, {"a": oc(O, r, start + th), "b": oc(O, R, start + th), "c": INK, "w": 1.4}]
    return circ(polys=[{"p": poly, "fill": GOLD}], arcs=[{"c": O, "r": R, "from": start, "to": start + th, "col": RED, "w": 1.6}, {"c": O, "r": r, "from": start, "to": start + th, "col": RED, "w": 1.4}],
                segs=segs, angs=[{"at": O, "a": oc(O, R, start), "b": oc(O, R, start + th), "t": f"{num(th)}°", "c": TEAL, "r": 1.2}], pts=[P("O", O, lab="", dot=True)],
                box=[[min(0, *[p[0] for p in poly]), min(0, *[p[1] for p in poly])], [max(p[0] for p in poly), max(p[1] for p in poly)]], pad=1.8)
