# Bearing diagrams for U12-L7 (two bearings meeting) and U12-L8 (bearings and loci)
from common import *
from draw5 import O, gapmid, meet

BLUE = "#3E7BFA"
def tri_angs(A, B, C, la=None, lb=None, lc=None):
    """Interior angle arcs at A, B and C of triangle ABC (each less than 180°), labels la, lb, lc (None: no arc)."""
    P_ = {"A": A, "B": B, "C": C}; out = []
    for at, lab, (p, q) in (("A", la, ("B", "C")), ("B", lb, ("C", "A")), ("C", lc, ("A", "B"))):
        if lab is None: continue
        d1, d2 = brgof(P_[at], P_[p]), brgof(P_[at], P_[q])
        f, t = (p, q) if (d2 - d1) % 360 <= 180 else (q, p)
        out.append({"at": at, "from": f, "to": t, "t": lab, "c": "#0F9D8A", "r": 1.3})
    return out

def cross(a, b, d=6, la=None, lb=None, tri=None, bears_=True):
    """B is due east of A (d apart). The line from A on bearing a and the line from B on bearing b meet at C.
    tri = (labA, labB, labC): angles inside triangle ABC."""
    A, B = [0, 0], [d, 0]; C = meet(A, a, B, b)
    midA = [a / 2] if bears_ else []; midB = [b / 2] if bears_ else []
    pts = [P("A", A, north=True, lp=gapmid([0, 90, a] + midA)), P("B", B, north=True, lp=gapmid([0, 270, b] + midB)),
           P("C", C, lp=round(brgof([d / 2, 0], C)))]
    lines = [{"a": "A", "b": "B", "c": "#8A93B0", "w": 1}, {"a": "A", "b": "C", "arrow": True, "c": BLUE, "w": 1.5}, {"a": "B", "b": "C", "arrow": True, "c": BLUE, "w": 1.5}]
    brs = [{"at": "A", "to": "C", "t": la or b3(a)}, {"at": "B", "to": "C", "t": lb or b3(b), "r": 0.8}] if bears_ else []
    angs = tri_angs(A, B, C, *tri) if tri else []
    return bear(pts=pts, lines=lines, bears=brs, angs=angs, nl=1.6, pad=3.2)

def lab(n, p): return f"{n} ({fmt(p[0])}, {fmt(p[1])})"
def fmt(v): v = round(v, 4); return str(int(v)).replace("-", "−") if v == int(v) else str(v).replace("-", "−")

def box_of(ps, m=1):
    xs = [p[0] for p in ps]; ys = [p[1] for p in ps]
    return min(xs) - m, max(xs) + m, min(ys) - m, max(ys) + m

def gridx(A, B, a, b, showC=True, extra=(), lines=True):
    """A and B on a square grid; lines from A on bearing a and from B on bearing b, meeting at C."""
    C = meet(A, a, B, b); x0, x1, y0, y1 = box_of([A, B, C] + [p for _, p in extra])
    pts = [P("A", A, lab=lab("A", A), lp=gapmid([a, (a + 180) % 360, 0])), P("B", B, lab=lab("B", B), lp=gapmid([b, 0]))]
    if showC: pts.append(P("C", C, lp=round(brgof([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], C)) if C != A and C != B else 45))
    for n, p in extra: pts.append(P(n, p, lab=lab(n, p)))
    ln = [{"a": "A", "b": C, "c": BLUE, "w": 1.5, "arrow": True}, {"a": "B", "b": C, "c": BLUE, "w": 1.5, "arrow": True}] if lines else []
    tx = [{"at": go(A, a + 22, 1.5), "t": b3(a), "c": "#E5484D", "s": 0.7}, {"at": go(B, b - 22, 1.5), "t": b3(b), "c": "#E5484D", "s": 0.7}] if lines else []
    return bear(grid={"kind": "sq", "x0": x0, "x1": x1, "y0": y0, "y1": y1, "axes": True}, pts=pts, lines=ln, texts=tx,
                aspect=max(1.0, min(1.6, (x1 - x0) / max(1, y1 - y0))), pad=1.6)

# ---------- loci ----------
def hits(c, r, p, b):
    """Where the ray from p on bearing b (0, 90, 180, 270) meets the circle centre c, radius r. Returns the crossing points in order along the ray."""
    v = [round(x) for x in brg(b)]; out = []
    # p + t v, t > 0: |p + t v − c|² = r²
    dx, dy = p[0] - c[0], p[1] - c[1]; B_ = 2 * (dx * v[0] + dy * v[1]); C_ = dx * dx + dy * dy - r * r; D = B_ * B_ - 4 * C_
    if D < -1e-9: return []
    s = max(0, D) ** 0.5
    for t in sorted({round((-B_ - s) / 2, 6), round((-B_ + s) / 2, 6)}):
        if t > 1e-9: out.append([round(p[0] + v[0] * t, 4), round(p[1] + v[1] * t, 4)])
    return out

def locus(circles=(), rays=(), pts_=(), dots=(), box=None, lp=None, region=None):
    """circles [(name, centre, r)], rays [(name, from point, bearing, length)], pts_ [(name, at)] extra points, dots [points] (crossings, no label).
    The centres and the ray starts are labelled with their coordinates."""
    ps = []; seen = set(); lp = lp or {}
    def add(n, p, cl=True):
        if n in seen: return
        seen.add(n); ps.append(P(n, p, lab=lab(n, p) if cl else n, lp=lp.get(n, 225)))
    for n, c, r in circles: add(n, c)
    for n, p, b, L in rays: add(n, p)
    for n, p in pts_: add(n, p)
    allp = [c for _, c, _ in circles] + [[c[0] + s * r, c[1] + t * r] for _, c, r in circles for s, t in ((1, 1), (-1, -1))] + [p for _, p, _, _ in rays] + [p for _, p in pts_] + list(dots)
    for _, p, b, Ln in rays: allp.append(go(p, b, Ln))
    x0, x1, y0, y1 = box or box_of(allp, 1)
    spec = dict(grid={"kind": "sq", "x0": x0, "x1": x1, "y0": y0, "y1": y1, "axes": True}, pts=ps,
                circles=[{"c": n, "r": r, "col": "#8B5CF6"} for n, _, r in circles],
                rays=[{"at": n, "b": b, "len": Ln, "c": BLUE} for n, _, b, Ln in rays],
                aspect=max(1.0, min(1.6, (x1 - x0) / max(1, y1 - y0))), pad=1.6)
    if dots: spec["pts"] = ps + [P(f"x{i}", d, lab="") for i, d in enumerate(dots)]
    if region: spec.update(region)
    return bear(**spec)
