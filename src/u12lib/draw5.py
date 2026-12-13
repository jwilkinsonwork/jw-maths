# Bearing diagrams shared by U12-L5 onwards: star (lines from A), par (A and B with parallel north lines), meet (where two bearing rays cross)
from common import *

O = [0, 0]
def gapmid(dirs):
    """The middle of the widest gap between the given directions (bearings): where a label fits."""
    d = sorted(x % 360 for x in dirs); best, at = -1, 0
    for i, a in enumerate(d):
        b = d[(i + 1) % len(d)] + (360 if i == len(d) - 1 else 0); g = b - a
        if g > best: best, at = g, (a + g / 2) % 360
    return round(at)
def star(rays, bears_=(), angs_=(), r=2.4):
    """Lines from A to named points on given bearings. rays [(name, bearing)]; bears_ [(name, label, radius)]; angs_ [(from, to, label)] clockwise from → to."""
    bb = dict(rays); dirof = lambda n: 0 if n == "N" else bb[n]
    mids = [dirof(n) / 2 for n, _, _ in bears_] + [dirof(f) + ((dirof(t) - dirof(f)) % 360) / 2 for f, t, _ in angs_]  # where the arc labels go: keep A's own label away
    pts = [P("A", O, north=True, lp=gapmid([0] + [b for _, b in rays] + mids))] + [P(n, go(O, b, r), lp=b) for n, b in rays]
    return bear(pts=pts, lines=[{"a": "A", "b": n} for n, _ in rays],
                bears=[{"at": "A", "to": n, "t": t, "r": rr or 0.9} for n, t, rr in bears_],
                angs=[{"at": "A", "from": f, "to": t, "t": lab, **({"r": 2.7} if bears_ else {})} for f, t, lab in angs_], nl=1.25)
def par(b, x="x", d=3.0, lab=None, C=None, abc=None, back=None, names="ABC"):
    """A and B with their (parallel) north lines and the line AB on bearing b. x: the co-interior angle at B. C = (bearing of C from B, length, label or None): the next leg.
    abc: label for angle ABC. back: label for the bearing of A from B (arc at B)."""
    a, bn, cn = names; Bp = go(O, b, d); dirsB = [0, (b + 180) % 360] + ([C[0], C[0] / 2] if C else []) + ([((b + 180) % 360) / 2] if back else [])
    pts = [P(a, O, north=True, lp=gapmid([0, b])), P(bn, Bp, north=True, lp=gapmid(dirsB))]
    lines = [{"a": a, "b": bn, "arrow": True, "c": "#3E7BFA", "w": 1.5}]
    brs = [{"at": a, "to": bn, "t": lab or b3(b)}]
    angs = []
    if x: angs.append({"at": bn, "from": a, "to": "N", "t": x} if b < 180 else {"at": bn, "from": "N", "to": a, "t": x})
    if back: brs.append({"at": bn, "to": a, "t": back, "r": 0.75})
    if C:
        cb, cd, clab = C; pts.append(P(cn, go(Bp, cb, cd), lp=cb)); lines.append({"a": bn, "b": cn, "arrow": True, "c": "#3E7BFA", "w": 1.5})
        if clab: brs.append({"at": bn, "to": cn, "t": clab, "r": 0.9})
        if abc:
            bb = (b + 180) % 360; cw = (bb - cb) % 360  # clockwise from C round to A
            angs.append({"at": bn, "from": cn, "to": a, "t": abc} if cw <= 180 else {"at": bn, "from": a, "to": cn, "t": abc})
    return bear(pts=pts, lines=lines, bears=brs, angs=angs, nl=1.25, **({"pad": 3.4} if back else {}))
def meet(p, b1, q, b2):
    """Where the ray from p on bearing b1 meets the ray from q on bearing b2."""
    u, v = brg(b1), brg(b2); det = u[0] * (-v[1]) - u[1] * (-v[0])
    t = ((q[0] - p[0]) * (-v[1]) - (q[1] - p[1]) * (-v[0])) / det
    return [round(p[0] + u[0] * t, 4), round(p[1] + u[1] * t, 4)]

