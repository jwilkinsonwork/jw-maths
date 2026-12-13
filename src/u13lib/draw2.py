# Construction diagrams for U13-L2 (circle constructions)
from common import *

BLUE, RED, TEAL, PURP = "#3E7BFA", "#E5484D", "#0F9D8A", "#8B5CF6"
def meet2(d, ra, rb):
    """A (0, 0), B (d, 0): where circle centre A radius ra meets circle centre B radius rb (upper point, lower point), or None."""
    if d >= ra + rb or d <= abs(ra - rb): return None
    x = (d * d + ra * ra - rb * rb) / (2 * d); h = (ra * ra - x * x) ** 0.5
    return [round(x, 4), round(h, 4)], [round(x, 4), round(-h, 4)]

def cons(d, ra, rb=None, join="ACBC", lab_r=True, lab_sides=False, both=False, angs=None, la=None, lb=None):
    """Circle centre A radius ra, circle centre B radius rb (default ra), AB = d. join: pairs of letters to draw, e.g. "ACBCADBD".
    lab_r: write each radius on a line from its centre; la / lb override those labels."""
    rb = rb or ra; A, B = [0, 0], [d, 0]; m = meet2(d, ra, rb); C, D = m
    pts = [P("A", A, lp=180), P("B", B, lp=0), P("C", C, lp=90)] + ([P("D", D, lp=270)] if both or "D" in join else [])
    segs = [{"a": "A", "b": "B", "c": "#23264A", "w": 1.3, "t": f"{num(d)} cm" if lab_sides else None, "side": 1}]
    for i in range(0, len(join), 2):
        a, b = join[i], join[i + 1]; L_ = {"A": ra, "B": rb}.get(a)
        t = (la if a == "A" else lb) if (lab_r and a in "AB") else None
        if t is None and lab_r and a in "AB": t = f"{num(L_)} cm"
        segs.append({"a": a, "b": b, "c": BLUE, "w": 1.5, "t": t, "side": {"AC": -1, "BC": 1, "AD": 1, "BD": -1}.get(a + b, 1), "tc": BLUE})
    return circ(circles=[{"c": "A", "r": ra, "col": PURP, "w": 0.8, "dash": True}, {"c": "B", "r": rb, "col": PURP, "w": 0.8, "dash": True}],
                pts=pts, segs=segs, angs=angs or [], pad=1.4, aspect=min(1.8, max(1.15, (d + ra + rb) / (2 * max(ra, rb)))))

def sss(c, b, a, both=False):
    """Triangle ABC with AB = c (the base), AC = b, BC = a: circle centre A radius b, circle centre B radius a."""
    return cons(c, b, a, join="ACBC", lab_sides=True, both=both)

def hexc(r=4, step=6):
    """Stepping the compasses round a circle of radius r: the first `step` marks and the hexagon so far."""
    O = [0, 0]; ps = [oc(O, r, 90 - 60 * k) for k in range(6)]
    arcs = []
    for k in range(1, step + 1):
        prev = ps[k - 1]; d = (90 - 60 * k + 60 + 180) % 360  # direction from the previous mark to this one
        dd = ((90 - 60 * (k - 1)) + (-60 - 60)) % 360
        arcs.append({"c": prev, "r": r, "from": dd - 14, "to": dd + 14, "col": PURP, "w": 1.4})
    pts = [P("O", O, lp=270)] + [P(f"p{k}", ps[k % 6], lab="") for k in range(step + 1 if step < 6 else 6)]
    segs = [{"a": ps[k], "b": ps[(k + 1) % 6], "c": BLUE, "w": 1.5} for k in range(step if step < 6 else 6)]
    return circ(circles=[{"c": "O", "r": r, "col": "#23264A"}], pts=pts, segs=segs, arcs=arcs, pad=1.5)
