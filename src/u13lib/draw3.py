# Circumference diagrams for U13-L3 onwards
import math
from common import *

BLUE, RED, TEAL, PURP = "#3E7BFA", "#E5484D", "#0F9D8A", "#8B5CF6"
def r1(x): return round(x + 1e-9, 1)
def dp1(x):
    """An answer to 1 d.p. as text, e.g. 22.0."""
    return f"{r1(x):.1f}"
def nm(v): return num(v)

def wheel(d, lab="d", marks=True):
    """A circle of diameter d resting on the ground, and its circumference unrolled along the ground: just over 3 diameters."""
    r = d / 2; C = math.pi * d
    segs = [{"a": [-0.3 * d, 0], "b": [C + 0.4 * d, 0], "c": "#23264A", "w": 1.0}, {"a": [0, 0], "b": [C, 0], "c": RED, "w": 2.6},
            {"a": [r, r - r], "b": [r, r + r], "c": BLUE, "w": 1.4, "t": lab, "side": -1, "tc": BLUE}]
    texts = []
    if marks:
        for k in (1, 2, 3):
            segs.append({"a": [k * d, -0.12 * d], "b": [k * d, 0.12 * d], "c": "#23264A", "w": 1.2})
            texts.append({"at": [k * d, -0.3 * d], "t": f"{k}d" if lab == "d" else f"{nm(k * d)}", "s": 1.0})
        texts.append({"at": [C + 0.1 * d, 0.3 * d], "t": "C", "c": RED, "s": 1.15})
    return circ(circles=[{"c": [r, r], "r": r, "col": RED, "w": 1.2}], pts=[P("s", [0, 0], lab="")], segs=segs, texts=texts, pad=1.0, aspect=2.2)

def circle_d(d=None, r=None, lab=None):
    """A circle with its diameter (or radius) drawn and labelled."""
    R = 4; O = [0, 0]
    if r is not None:
        segs = [{"a": O, "b": oc(O, R, 20), "c": BLUE, "w": 1.6, "t": lab or f"{nm(r)} cm", "side": -1, "tc": BLUE}]
    else:
        segs = [{"a": oc(O, R, 200), "b": oc(O, R, 20), "c": BLUE, "w": 1.6, "t": lab or f"{nm(d)} cm", "side": -1, "tc": BLUE, "tf": 0.3}]
    return circ(circles=[{"c": "O", "r": R}], pts=[P("O", O, lp=270)], segs=segs, pad=1.6)

def semi(d, lab_d=True, lab_c=None, r_lab=False):
    """A semicircle on its diameter (flat side down)."""
    R = 4; A, B = [-R, 0], [R, 0]
    segs = [{"a": A, "b": B, "c": BLUE, "w": 1.6, "t": (f"{nm(d / 2)} cm" if r_lab else f"{nm(d)} cm") if lab_d else None, "side": 1, "tc": BLUE, "tf": 0.75 if r_lab else 0.5}]
    if r_lab: segs.append({"a": [0, 0], "b": [R, 0], "c": BLUE, "w": 0.1})
    arcs = [{"c": [0, 0], "r": R, "from": 0, "to": 180, "col": RED, "w": 1.6, "t": lab_c, "out": -0.35}]
    return circ(sectors=[{"c": [0, 0], "r": R, "from": 0, "to": 180, "fill": "#F2B33D"}], arcs=arcs, segs=segs, pts=[P("O", [0, 0], lab="", dot=r_lab)], box=[[-R, -0.6], [R, R]], pad=1.6, aspect=1.6)

def quarter(r, lab=True, lab_c=None):
    """A quarter circle: two radii at right angles and a quarter of the circumference."""
    R = 4; O = [0, 0]
    segs = [{"a": O, "b": [R, 0], "c": BLUE, "w": 1.6, "t": f"{nm(r)} cm" if lab else None, "side": 1, "tc": BLUE}, {"a": O, "b": [0, R], "c": BLUE, "w": 1.6, "t": f"{nm(r)} cm" if lab else None, "side": -1, "tc": BLUE}]
    return circ(sectors=[{"c": O, "r": R, "from": 0, "to": 90, "fill": "#F2B33D"}], arcs=[{"c": O, "r": R, "from": 0, "to": 90, "col": RED, "w": 1.6, "t": lab_c, "out": -0.3}], segs=segs,
                pts=[P("O", O, lab="", dot=False)], angs=[{"at": O, "a": [R, 0], "b": [0, R], "right": True, "c": "#23264A"}], pad=1.8)

def sq_semi(s):
    """A square of side s with a semicircle on its top side."""
    R = 2; segs = [{"a": [-R, 0], "b": [-R, -2 * R], "w": 1.6, "c": BLUE}, {"a": [-R, -2 * R], "b": [R, -2 * R], "w": 1.6, "c": BLUE, "t": f"{nm(s)} cm", "side": 1, "tc": BLUE},
                   {"a": [R, -2 * R], "b": [R, 0], "w": 1.6, "c": BLUE}, {"a": [-R, 0], "b": [R, 0], "w": 0.8, "c": "#8A93B0", "dash": True}]
    return circ(sectors=[{"c": [0, 0], "r": R, "from": 0, "to": 180, "fill": "#F2B33D"}], arcs=[{"c": [0, 0], "r": R, "from": 0, "to": 180, "col": RED, "w": 1.6}], segs=segs,
                pts=[P("o", [0, 0], lab="", dot=False)], box=[[-R, -2 * R], [R, R]], pad=1.5, aspect=1.1)
