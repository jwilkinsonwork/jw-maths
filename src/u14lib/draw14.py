# Unit 14 solid builders (mirror the JS in u14.common.js: same vertex order and face windings, anticlockwise seen from outside)
import math
from common import *

def _area2(p): return sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))) / 2

def cuboid(l, w, h, labs=True, unit="cm", **o):
    """A cuboid: length l along the front, width w going back, height h. Vertices 0–3 bottom (0 front left), 4–7 top."""
    v = [[0, 0, 0], [l, 0, 0], [l, w, 0], [0, w, 0], [0, 0, h], [l, 0, h], [l, w, h], [0, w, h]]
    f = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]
    d = {"v": v, "f": f}
    if labs is True: d["el2"] = [{"e": [0, 1], "t": f"{num(l)} {unit}"}, {"e": [1, 2], "t": f"{num(w)} {unit}"}, {"e": [1, 5], "t": f"{num(h)} {unit}"}]
    elif labs: d["el2"] = labs
    d.update(o); return solid(**d)

def prism(poly, L, labs=None, **o):
    """A prism: cross-section poly in the x–z plane (x across, z up), length L going back. Faces: 0 front end, 1 back end, then side i on edge i → i + 1."""
    if _area2(poly) < 0: poly = poly[::-1]
    n = len(poly); v = [[x, 0, z] for x, z in poly] + [[x, L, z] for x, z in poly]
    f = [list(range(n)), list(range(n, 2 * n))[::-1]] + [[i, i + n, (i + 1) % n + n, (i + 1) % n] for i in range(n)]
    d = {"v": [[round(a, 5) for a in p] for p in v], "f": f}
    if labs: d["el2"] = labs
    d.update(o); return solid(**d)

def pyramid(base, apex, labs=None, **o):
    """A pyramid: base polygon in the ground plane, apex [x, y, z]. Face 0 is the base."""
    if _area2(base) < 0: base = base[::-1]
    n = len(base); v = [[x, y, 0] for x, y in base] + [apex]
    f = [list(range(n))[::-1]] + [[i, (i + 1) % n, n] for i in range(n)]
    d = {"v": [[round(a, 5) for a in p] for p in v], "f": f}
    if labs: d["el2"] = labs
    d.update(o); return solid(**d)

def regpoly(n, r, rot=0.0):
    return [[round(r * math.cos(rot + 2 * math.pi * i / n), 5), round(r * math.sin(rot + 2 * math.pi * i / n), 5)] for i in range(n)]

def nprism(n, r=2.0, L=4.0, **o):
    """A prism whose cross-section is a regular n-gon, flat side down."""
    return prism(regpoly(n, r, -math.pi / 2 - math.pi / n), L, **o)

def npyramid(n, r=2.0, h=3.5, **o):
    """A pyramid on a regular n-gon base."""
    return pyramid(regpoly(n, r, math.pi / n if n % 2 == 0 else math.pi / 2), [0, 0, h], **o)

def cylinder(r, h, rl=None, hl=None, **o):
    return solid(cyl={"r": r, "h": h}, **({"rl": rl} if rl else {}), **({"hl": hl} if hl else {}), **o)
