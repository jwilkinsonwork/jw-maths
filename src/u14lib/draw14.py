# Unit 14 solid builders (mirror the JS in u14.common.js: same vertex order and face windings, anticlockwise seen from outside)
import math
from common import *

def _area2(p): return sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))) / 2

def cuboid(l, w, h, labs=True, unit="cm", **o):
    """A cuboid: length l along the front, width w going back, height h. Vertices 0–3 bottom (0 front left), 4–7 top."""
    v = [[0, 0, 0], [l, 0, 0], [l, w, 0], [0, w, 0], [0, 0, h], [l, 0, h], [l, w, h], [0, w, h]]
    f = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]
    d = {"v": v, "f": f}
    if labs is True: d["el2"] = [{"e": [0, 1], "t": f"{num(l)} {unit}"}, {"e": [1, 2], "t": f"{num(w)} {unit}"}, {"e": [0, 4], "t": f"{num(h)} {unit}"}]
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

# ---------- nets ----------
def sqnet(cells, labs=None, hl=None, **o):
    d = {"cells": [list(c) for c in cells]}
    if labs: d["labs"] = labs
    if hl: d["hl"] = hl
    d.update(o); return {"net": d}
def _rot(p, a, d, t):
    import math
    v = [p[i] - a[i] for i in range(3)]; c, s = math.cos(t), math.sin(t)
    cr = [d[1] * v[2] - d[2] * v[1], d[2] * v[0] - d[0] * v[2], d[0] * v[1] - d[1] * v[0]]; dt = sum(d[i] * v[i] for i in range(3))
    return [a[i] + v[i] * c + cr[i] * s + d[i] * dt * (1 - c) for i in range(3)]
def sqfold(cells, root=0):
    """Fold a net of unit squares (cells [[col, row]], row down) like NETFOLD3/SQNET3. Returns (faces3d, edges3d):
    faces3d[i] = the 4 folded corners of cell i; corners in flat order (c,r),(c+1,r),(c+1,r+1),(c,r+1) (row-down coordinates)."""
    import math
    at = {tuple(c): i for i, c in enumerate(cells)}; par = [None] * len(cells); hinge = [None] * len(cells); par[root] = -1; q = [root]
    while q:
        i = q.pop(0); cx, cy = cells[i]
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            j = at.get((cx + dx, cy + dy))
            if j is None or par[j] is not None: continue
            par[j] = i
            hinge[j] = [[cx + 1, -cy], [cx + 1, -cy + 1]] if dx == 1 else [[cx, -cy], [cx, -cy + 1]] if dx == -1 else [[cx, -cy], [cx + 1, -cy]] if dy == 1 else [[cx, -cy + 1], [cx + 1, -cy + 1]]
            q.append(j)
    rots = []
    for j, (c, r) in enumerate(cells):
        if par[j] == -1: rots.append(None); continue
        a = [hinge[j][0][0], hinge[j][0][1], 0]; b = [hinge[j][1][0], hinge[j][1][1], 0]; L = math.dist(a, b); d = [(b[k] - a[k]) / L for k in range(3)]
        cen = [c + 0.5, -r + 0.5, 0]
        v = [cen[k] - a[k] for k in range(3)]; vz = d[0] * v[1] - d[1] * v[0]
        rots.append((a, d, math.pi / 2 * (1 if vz >= 0 else -1)))
    out = []
    for j, (c, r) in enumerate(cells):
        pts = []
        for (x, y) in ((c, r), (c + 1, r), (c + 1, r + 1), (c, r + 1)):
            p = [x, -y + 1, 0]
            k = j
            while k >= 0 and rots[k]:
                p = _rot(p, *rots[k]); k = par[k]
            pts.append([round(t, 6) for t in p])
        out.append(pts)
    return out
def sqinfo(cells, root=0):
    """centres, opposite pairs, whether it closes into a cube"""
    F = sqfold(cells, root); C = [tuple(round(sum(p[k] for p in f) / 4, 3) for k in range(3)) for f in F]
    ok = len(set(C)) == 6 and len(cells) == 6
    opp = {i: j for i in range(len(C)) for j in range(len(C)) if i != j and abs(math.dist(C[i], C[j]) - 1) < 1e-6} if ok else {}
    return {"ok": ok, "opp": opp, "F": F}
def sqedge3(F, i, e):
    """3-D endpoints of edge e of cell i: e = 0 top (row r), 1 right, 2 bottom, 3 left"""
    a, b = F[i][e], F[i][(e + 1) % 4]; return tuple(sorted([tuple(round(t, 4) for t in a), tuple(round(t, 4) for t in b)]))
def sqmeet(cells, i, e, root=0):
    """the (cell, edge) that edge e of cell i joins when folded (excluding itself)"""
    F = sqfold(cells, root); E = sqedge3(F, i, e)
    return [(j, k) for j in range(len(cells)) for k in range(4) if (j, k) != (i, k if j == i else -9) and (j, k) != (i, e) and sqedge3(F, j, k) == E]
def nets(items, gap=1.2, **o):
    """several nets side by side: items [(cells, caption)], each shifted right; captions above"""
    faces, caps, x = [], [], 0
    for cells, cap in items:
        mx = min(c for c, r in cells); my = min(r for c, r in cells); w = max(c for c, r in cells) - mx + 1
        for c, r in cells:
            c2, r2 = c - mx + x, r - my + 1
            faces.append({"p": [[c2, r2], [c2 + 1, r2], [c2 + 1, r2 + 1], [c2, r2 + 1]]})
        caps.append({"at": [x + w / 2, 0.3], "t": cap}); x += w + gap
    d = {"faces": faces, "caps": caps}; d.update(o); return {"net": d}
def cubnet_rects(l, w, h, lid="back"):
    """mirror of CUBNET3: faces 0 base, 1 back, 2 front, 3 left, 4 right, 5 lid; row-down rects [x0, y0, x1, y1]"""
    R = [[h, h, h + l, h + w], [h, 0, h + l, h], [h, h + w, h + l, 2 * h + w], [0, h, h, h + w], [h + l, h, 2 * h + l, h + w],
         {"back": [h, -w, h + l, 0], "front": [h, 2 * h + w, h + l, 2 * h + 2 * w], "left": [-l, h, 0, h + w], "right": [2 * h + l, h, 2 * h + 2 * l, h + w]}[lid]]
    mx = min(r[0] for r in R); my = min(r[1] for r in R)
    return [[a - mx, b - my, c - mx, d - my] for a, b, c, d in R]
def cubnet(l, w, h, lid="back", labs=None, dims=True, unit="cm", grid=False, hl=None, rects=None, **o):
    """flat net of an l × w × h cuboid with its three dimensions labelled once each (on outside edges)"""
    R = rects or cubnet_rects(l, w, h, lid)
    faces = [{"p": [[a, b], [c, b], [c, d], [a, d]]} for a, b, c, d in R]
    d = {"faces": faces}
    u = (lambda v: f"{_n(v)} {unit}") if unit else (lambda v: _n(v))
    if dims:
        F, B, L_ = R[2], R[1], R[3]   # front: length along its bottom edge; height up its left side; left face: width on its left edge
        d["dims"] = [{"a": [F[0], F[3]], "b": [F[2], F[3]], "t": u(l)}, {"a": [F[2], F[1]], "b": [F[2], F[3]], "t": u(h)}, {"a": [L_[0], L_[1]], "b": [L_[0], L_[3]], "t": u(w)}]
        if lid == "front": d["dims"][0] = {"a": [B[0], B[1]], "b": [B[2], B[1]], "t": u(l)}
        if lid == "left": d["dims"][2] = {"a": [R[4][2], R[4][1]], "b": [R[4][2], R[4][3]], "t": u(w)}
    if labs: d["labs"] = labs
    if hl: d["hl"] = hl
    if grid: d.update(grid=True, fop=0.72)
    d.update(o); return {"net": d}
def _n(v): return int(v) if float(v).is_integer() else v
def frustum(b, t, h, **o):
    """a square-based frustum: bottom side b, top side t, height h (vertex order as cuboid)"""
    d = (b - t) / 2
    v = [[0, 0, 0], [b, 0, 0], [b, b, 0], [0, b, 0], [d, d, h], [d + t, d, h], [d + t, d + t, h], [d, d + t, h]]
    f = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]
    dd = {"v": v, "f": f}; dd.update(o); return solid(**dd)
def prism_slice(poly, y, **st):
    """the slice of a prism (cross-section poly in x–z) at distance y along it, as an 'extra' polygon"""
    return dict({"p": [[x, y, z] for x, z in poly], "fill": "#E5484D", "op": 0.6}, **st)
def _ccw(poly): return poly if _area2(poly) > 0 else poly[::-1]
def prismnet_faces(poly, L, a=0, ends=None):
    """mirror of PRISMNET3: flat faces (row-down) of a prism's net. rects 0..n-1 then the two ends"""
    poly = _ccw(poly); n = len(poly)
    side = lambda i: math.dist(poly[i], poly[(i + 1) % n]); X = [0]
    for i in range(n): X.append(X[i] + side(i))
    F = [[[X[i], 0], [X[i + 1], 0], [X[i + 1], L], [X[i], L]] for i in range(n)]
    for j, where in (ends or [[a, "top"], [a, "bottom"]]):
        p0, p1 = poly[j], poly[(j + 1) % n]; d = side(j); e = [(p1[0] - p0[0]) / d, (p1[1] - p0[1]) / d]; nn = [-e[1], e[0]]
        uv = [[(q[0] - p0[0]) * e[0] + (q[1] - p0[1]) * e[1], (q[0] - p0[0]) * nn[0] + (q[1] - p0[1]) * nn[1]] for q in poly]
        F.append([[X[j] + u, L + v] for u, v in uv] if where == "top" else [[X[j] + u, -v] for u, v in uv][::-1])
    return [{"p": [[round(x, 4), round(-y, 4)] for x, y in f]} for f in F]
def pyrnet_faces(base, h, c=None):
    """mirror of PYRNET3: base then triangle i on side i → i + 1 (row-down)"""
    base = _ccw(base); n = len(base); c = c or [sum(p[0] for p in base) / n, sum(p[1] for p in base) / n]; F = [[list(p) for p in base]]
    for i in range(n):
        p, q = base[i], base[(i + 1) % n]; d = math.dist(p, q); e = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; out = [e[1], -e[0]]
        t = (c[0] - p[0]) * e[0] + (c[1] - p[1]) * e[1]; f = [p[0] + e[0] * t, p[1] + e[1] * t]; dist = math.dist(c, f); sl = math.hypot(h, dist)
        F.append([p, [f[0] + out[0] * sl, f[1] + out[1] * sl], q])
    return [{"p": [[round(x, 4), round(-y, 4)] for x, y in f]} for f in F]
def prismnet(poly, L, a=0, ends=None, labs=None, **o):
    d = {"faces": prismnet_faces(poly, L, a, ends)}
    if labs: d["labs"] = labs
    d.update(o); return {"net": d}
def pyrnet(base, h, labs=None, **o):
    d = {"faces": pyrnet_faces(base, h)}
    if labs: d["labs"] = labs
    d.update(o); return {"net": d}
def cylnet(r, h, labs=True, unit="cm", circ=None, rlab=None, **o):
    """flat net of a cylinder: a rectangle 2πr by h, with the two circles touching its top and bottom edges near the left"""
    C = 2 * math.pi * r; cx = r + 0.2 * r
    circ_pts = lambda cy: [[round(cx + r * math.cos(2 * math.pi * k / 48), 4), round(cy + r * math.sin(2 * math.pi * k / 48), 4)] for k in range(48)]
    F = [{"p": [[0, 0], [C, 0], [C, h], [0, h]]}, {"p": circ_pts(-r)}, {"p": circ_pts(h + r)}]
    d = {"faces": F, "fc": {1: "#9DBDFC", 2: "#9DBDFC"}}
    if labs:
        d["dims"] = [{"a": [0, 0], "b": [0, h], "t": f"{num(h)} {unit}"}]; d["labs"] = [circ or f"2πr = {num(round(C, 1))} {unit}", "", ""]
        d["em"] = [{"a": [cx, -r], "b": [cx + r, -r], "t": rlab or f"{num(r)} {unit}", "c": "#E5484D", "side": -1}]
    d.update(o); return {"net": d}
def _vox_faces(cells):
    """exposed faces of unit cubes at integer cells (x, y, z), wound anticlockwise from outside"""
    S = set(map(tuple, cells)); v = []; f = []
    dirs = [((1, 0, 0), [(1, 0, 0), (1, 1, 0), (1, 1, 1), (1, 0, 1)]), ((-1, 0, 0), [(0, 0, 0), (0, 0, 1), (0, 1, 1), (0, 1, 0)]),
            ((0, 1, 0), [(0, 1, 0), (0, 1, 1), (1, 1, 1), (1, 1, 0)]), ((0, -1, 0), [(0, 0, 0), (1, 0, 0), (1, 0, 1), (0, 0, 1)]),
            ((0, 0, 1), [(0, 0, 1), (1, 0, 1), (1, 1, 1), (0, 1, 1)]), ((0, 0, -1), [(0, 0, 0), (0, 1, 0), (1, 1, 0), (1, 0, 0)])]
    for (x, y, z) in sorted(S):
        for d, quad in dirs:
            if (x + d[0], y + d[1], z + d[2]) in S: continue
            f.append([len(v) + k for k in range(4)]); v.extend([[x + a, y + b, z + c] for a, b, c in quad])
    return v, f
def hmap_cells(H):
    """H[row][col] heights: col along x, row going back along y"""
    return [(x, y, z) for y, row in enumerate(H) for x, hgt in enumerate(row) for z in range(hgt)]
def voxels(cells=None, H=None, **o):
    cells = cells if cells is not None else hmap_cells(H); v, f = _vox_faces(cells)
    d = {"v": v, "f": f, "paint": True, "glass": False, "col": "#F2B33D"}; d.update(o); return solid(**d)
