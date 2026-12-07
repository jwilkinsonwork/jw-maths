# Polygons drawn from their interior angles (from U11-L8)
import math
from common import poly

def from_angles(A, L=None, check=True):
    """Polygon with interior angles A (anticlockwise, A[i] at vertex i). Sides 0..n-3 have lengths L; the last two close the shape."""
    n = len(A); assert abs(sum(A) - (n - 2) * 180) < 1e-9, (A, sum(A))
    L = L or [1] * (n - 2)
    h = [0.0]
    for i in range(1, n): h.append(h[-1] + 180 - A[i])
    d = [(math.cos(math.radians(t)), math.sin(math.radians(t))) for t in h]
    sx = sum(L[i] * d[i][0] for i in range(n - 2)); sy = sum(L[i] * d[i][1] for i in range(n - 2))
    (a1, a2), (b1, b2) = d[n - 2], d[n - 1]; det = a1 * b2 - a2 * b1
    la = (-sx * b2 + sy * b1) / det; lb = (-a1 * sy + a2 * sx) / det
    if not (la > 0.05 and lb > 0.05):
        if check: raise AssertionError((A, la, lb))
        return None
    Ls = list(L) + [la, lb]; P = [[0.0, 0.0]]
    for i in range(n - 1): P.append([P[-1][0] + Ls[i] * d[i][0], P[-1][1] + Ls[i] * d[i][1]])
    P = [[round(x, 4), round(y, 4)] for x, y in P]
    if not simple(P):
        if check: raise AssertionError(A)
        return None
    return P
def best(A, tries=400):
    """Side lengths that make the shape as even as possible (deterministic)."""
    import random as _r
    rr = _r.Random(sum((i + 1) * a for i, a in enumerate(A))); bestL, bs = None, -1
    for k in range(tries):
        L = [1] * (len(A) - 2) if k == 0 else [round(0.6 + rr.random(), 3) for _ in range(len(A) - 2)]
        try: P = from_angles(A, L, check=False)
        except AssertionError: continue
        if P is None: continue
        sd = [math.dist(P[i], P[(i + 1) % len(P)]) for i in range(len(P))]; sc = min(sd) / max(sd)
        if sc > bs: bs, bestL = sc, L
    return bestL
def simple(P):
    n = len(P)
    def cr(o, a, b): return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    def X(p1, p2, q1, q2): return cr(p1, p2, q1) * cr(p1, p2, q2) < 0 and cr(q1, q2, p1) * cr(q1, q2, p2) < 0
    for i in range(n):
        for j in range(i + 1, n):
            if j == i + 1 or (i == 0 and j == n - 1): continue
            if X(P[i], P[(i + 1) % n], P[j], P[(j + 1) % n]): return False
    return True
def angd(A, lab=None, miss=None, L=None, right=(), r=None, **o):
    """Polygon diagram from its angles. lab: labels per vertex (default 'A°'); miss: index labelled '?'; right: indices drawn as right angles."""
    P = from_angles(A, L or best(A)); angs = []
    for i, a in enumerate(A):
        if i in right: angs.append({"at": i, "right": True}); continue
        t = "?" if i == miss else (lab[i] if lab else f"{a}°")
        if t is None: continue
        g = {"at": i, "t": t}
        if r: g["r"] = r
        angs.append(g)
    return poly(P, angs=angs, **o)
def angp(A, lab=None, miss=None, L=None, cap=None, right=()):
    d = angd(A, lab, miss, L, right)["poly"]
    if cap: d["cap"] = cap
    return d

