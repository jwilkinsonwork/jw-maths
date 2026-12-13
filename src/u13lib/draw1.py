# Circle diagrams for U13-L1 (anatomy of a circle) onwards
from common import *

O = [0, 0]
BLUE, RED, TEAL = "#3E7BFA", "#E5484D", "#0F9D8A"

def anat(parts=("radius", "diameter", "chord"), lab=None, names=True):
    """A circle centre O with some of: radius OA, diameter BC, chord DE, tangent at F, arc, sector, segment.
    lab: {part: label} written on the part (e.g. {"radius": "a"})."""
    lab = lab or {}; R = 4; pts = [P("O", O, lp=250)]; segs = []; extra = {}
    if "radius" in parts:
        A = oc(O, R, 25); pts.append(P("A", A, lp=25, lab="A" if names else "")); segs.append({"a": "O", "b": "A", "c": BLUE, "w": 1.6, "t": lab.get("radius"), "side": -1})
    if "diameter" in parts:
        B, C = oc(O, R, 120), oc(O, R, 300); pts += [P("B", B, lp=120, lab="B" if names else ""), P("C", C, lp=300, lab="C" if names else "")]
        segs.append({"a": "B", "b": "C", "c": RED, "w": 1.6, "t": lab.get("diameter"), "side": 1, "tf": 0.7})
    if "chord" in parts:
        D, E = oc(O, R, 195), oc(O, R, 255); pts += [P("D", D, lp=195, lab="D" if names else ""), P("E", E, lp=255, lab="E" if names else "")]
        segs.append({"a": "D", "b": "E", "c": TEAL, "w": 1.6, "t": lab.get("chord"), "side": 1})
    if "tangent" in parts:
        F = oc(O, R, 65); pts.append(P("F", F, lp=65, lab="F" if names else "")); t1, t2 = oc(F, 2.6, 155), oc(F, 2.6, 335)
        segs.append({"a": t1, "b": t2, "c": "#8B5CF6", "w": 1.6, "t": lab.get("tangent"), "side": -1})
    if "sector" in parts: extra.setdefault("sectors", []).append({"c": "O", "r": R, "from": 130, "to": 190, "t": lab.get("sector")})
    if "segment" in parts: extra.setdefault("csegs", []).append({"c": "O", "r": R, "from": 280, "to": 20, "t": lab.get("segment")})
    if "arc" in parts: extra.setdefault("arcs", []).append({"c": "O", "r": R, "from": 340, "to": 20, "t": lab.get("arc")})
    return circ(circles=[{"c": "O", "r": R}], pts=pts, segs=segs, pad=1.8, **extra)

def tri(theta, r=None, ab=None, at_o=None, at_a=None, names="OAB", ticks=True, R=4):
    """Circle centre O; A and B on the circle with angle AOB = theta, chord AB at the top. Labels: r (on OA), ab (on AB), at_o / at_a (angles)."""
    o, a, b = names; A, B = oc(O, R, 90 + theta / 2), oc(O, R, 90 - theta / 2)
    pts = [P(o, O, lp=270), P(a, A, lp=90 + theta / 2), P(b, B, lp=90 - theta / 2)]
    segs = [{"a": o, "b": a, "c": BLUE, "w": 1.4, "ticks": 1 if ticks else 0, "t": r, "side": 1}, {"a": o, "b": b, "c": BLUE, "w": 1.4, "ticks": 1 if ticks else 0},
            {"a": a, "b": b, "c": TEAL, "w": 1.4, "t": ab, "side": 1}]
    angs = []
    if at_o: angs.append({"at": o, "a": a, "b": b, "t": at_o, "c": RED})
    if at_a: angs.append({"at": a, "a": o, "b": b, "t": at_a})
    return circ(circles=[{"c": o, "r": R}], pts=pts, segs=segs, angs=angs, pad=1.8)

def two(r=4, lab=True, tri_=True, rh=False):
    """Two circles of radius r, each through the other's centre A, B; they cross at C (above) and D (below)."""
    A, B = [0, 0], [r, 0]; h = r * 3 ** 0.5 / 2; C, D = [r / 2, round(h, 4)], [r / 2, round(-h, 4)]
    pts = [P("A", A, lp=180), P("B", B, lp=0), P("C", C, lp=90), P("D", D, lp=270)]
    segs = [{"a": "A", "b": "B", "c": BLUE, "w": 1.3}]
    if tri_: segs += [{"a": "A", "b": "C", "c": BLUE, "w": 1.3}, {"a": "B", "b": "C", "c": BLUE, "w": 1.3}]
    if rh: segs += [{"a": "A", "b": "D", "c": BLUE, "w": 1.3}, {"a": "B", "b": "D", "c": BLUE, "w": 1.3}]
    return circ(circles=[{"c": "A", "r": r}, {"c": "B", "r": r}], pts=pts, segs=segs, pad=1.6, aspect=1.35)

def row(n, d, box=True):
    """n circles of diameter d in a row, touching, inside a rectangle that fits them exactly."""
    r = d / 2; cs = [{"c": [r + i * d, r], "r": r, "col": BLUE} for i in range(n)]
    segs = [{"a": [0, 0], "b": [n * d, 0], "c": "#23264A", "w": 1.2}, {"a": [n * d, 0], "b": [n * d, d], "c": "#23264A", "w": 1.2},
            {"a": [n * d, d], "b": [0, d], "c": "#23264A", "w": 1.2}, {"a": [0, d], "b": [0, 0], "c": "#23264A", "w": 1.2}] if box else []
    return circ(circles=cs, segs=segs, pad=1.2, aspect=min(2.4, max(1.2, n * 0.8)))
