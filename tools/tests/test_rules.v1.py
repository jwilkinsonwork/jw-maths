# Turns the raw lesson question bank into the unit test bank.
# Every question type gets a ruling: dropped (and why), or kept with its marks and how they're given:
#   one   - one answer box, all or nothing, worth m marks
#   last  - the boxes before the last were method steps (hints): only the final answer is asked, all or nothing
#   each  - the question asks for several answers: each box right or wrong on its own, worth its weight (default 1)
#   all   - several boxes, but the marks only come when every box is right (guessable boxes)
#   dep   - "Is X right? Justify": the Yes/No (box d) only scores when every justification box is right
# Then adds the "Is X right?" questions written here, whose justification is never a number in the question.
import json, random, re, sys, csv
from fractions import Fraction

R = []  # (lesson, level letter or '*', slot prefix, action, marks or extra, options)
def rule(lid, lv, pre, act, m=None, **o): R.append((lid, lv, pre, act, m, o))
D = lambda lid, lv, pre, why: rule(lid, lv, pre, "drop", why=why)
HINT, YN, CHO, CALC = "the question gives part of the method away", "yes/no boxes on their own", "a two- or three-option choice that can be guessed", "needs a calculator answer and a decision we can't justify without one"

# ---- L1 rounding to the nearest £1, 10, 100, 1000
for s in ("0-green-0", "0-green-1", "0-green-2", "1-green-0", "1-green-1", "1-green-2"): D("U5-L1", "e", s, HINT)
rule("U5-L1", "*", "x-Round", "one", 1)
rule("U5-L1", "m", "0-yellow", "one", 1); rule("U5-L1", "m", "1-yellow-0", "one", 1); rule("U5-L1", "m", "1-yellow-1", "one", 2, why="the rounding carries into a new column"); rule("U5-L1", "m", "1-yellow-2", "one", 1)
rule("U5-L1", "h", "0-red-0", "one", 1); rule("U5-L1", "h", "0-red-1", "each"); D("U5-L1", "h", "0-red-2", HINT)
rule("U5-L1", "h", "1-red-0", "each"); rule("U5-L1", "h", "1-red-1", "each"); D("U5-L1", "h", "1-red-2", YN)
# ---- L2 smallest and largest before rounding
for s, w in (("0-green-0", YN), ("0-green-1", HINT), ("0-green-2", HINT), ("1-green-0", HINT), ("1-green-1", YN), ("1-green-2", HINT)): D("U5-L2", "e", s, w)
rule("U5-L2", "e", "x-", "one", 1)
rule("U5-L2", "m", "0-yellow", "each"); rule("U5-L2", "m", "1-yellow", "each"); rule("U5-L2", "m", "x-", "one", 1)
rule("U5-L2", "h", "0-red-0", "each"); rule("U5-L2", "h", "0-red-1", "dep", d=0); rule("U5-L2", "h", "0-red-2", "each")
rule("U5-L2", "h", "1-red-0", "each"); rule("U5-L2", "h", "1-red-1", "one", 1); D("U5-L2", "h", "1-red-2", YN)
rule("U5-L2", "h", "x-A length", "one", 1); rule("U5-L2", "h", "x-Something costs # to the nearest #. What is the least", "one", 1)
rule("U5-L2", "h", "x-Something costs # to the nearest #. What is the most", "one", 2, why="the most it could cost is in pence (…99)"); rule("U5-L2", "h", "x-A whole number rounds to # to the nearest # and", "one", 2, why="two conditions")
# ---- L3 decimal places
rule("U5-L3", "e", "0-green-0", "each"); D("U5-L3", "e", "0-green-1", HINT); D("U5-L3", "e", "0-green-2", HINT); D("U5-L3", "e", "1-green-0", HINT)
rule("U5-L3", "e", "1-green-1", "one", 1); D("U5-L3", "e", "1-green-2", YN); rule("U5-L3", "e", "x-", "one", 1)
rule("U5-L3", "m", "0-yellow-0", "one", 1); rule("U5-L3", "m", "0-yellow-1", "one", 1); rule("U5-L3", "m", "0-yellow-2", "one", 2, label={0: "To 1 d.p."}, why="rounds up into the ones and keeps the zero")
rule("U5-L3", "m", "1-yellow", "each"); rule("U5-L3", "m", "x-Round # to # decimal place.", "one", 1); rule("U5-L3", "m", "x-Round # to # decimal places.", "one", 2, why="carries and keeps zeros")
rule("U5-L3", "m", "x-", "one", 1)
rule("U5-L3", "h", "0-red-0", "each"); rule("U5-L3", "h", "0-red-1", "dep", d=0); rule("U5-L3", "h", "0-red-2", "one", 2, why="two conditions")
rule("U5-L3", "h", "1-red-0", "each"); D("U5-L3", "h", "1-red-1", "the justification (the upper bound) is the number in the question, so it could be copied"); rule("U5-L3", "h", "1-red-2", "each")
rule("U5-L3", "h", "x-x is", "one", 2, why="two conditions"); rule("U5-L3", "h", "x-Round", "one", 2, why="carries and keeps zeros"); rule("U5-L3", "h", "x-", "one", 1)
# ---- L4 estimation
rule("U5-L4", "e", "0-green-0", "last", 2); D("U5-L4", "e", "0-green-1", HINT); rule("U5-L4", "e", "0-green-2", "last", 2); D("U5-L4", "e", "1-green-0", HINT)
D("U5-L4", "e", "1-green-1", CHO); D("U5-L4", "e", "1-green-2", HINT); rule("U5-L4", "e", "x-", "one", 2)
rule("U5-L4", "m", "0-yellow", "one", 2); rule("U5-L4", "m", "1-yellow-0", "one", 2); D("U5-L4", "m", "1-yellow-1", CALC); rule("U5-L4", "m", "1-yellow-2", "each", calc=True); rule("U5-L4", "m", "x-", "one", 2)
rule("U5-L4", "h", "0-red", "one", 2); rule("U5-L4", "h", "1-red-0", "one", 3, why="three numbers to round, then multiply and divide")
D("U5-L4", "h", "1-red-1", "the right answer needs a calculator (replaced by an 'Is it sensible?' question with an estimate)"); D("U5-L4", "h", "1-red-2", CHO)
rule("U5-L4", "h", "x-Estimate # × # ÷ #.", "one", 3, why="three numbers to round, then multiply and divide"); rule("U5-L4", "h", "x-", "one", 2)
# ---- L5 significant figures
for s in ("0-green-0", "0-green-1", "0-green-2", "1-green-0", "1-green-1", "1-green-2"): D("U5-L5", "e", s, HINT)
rule("U5-L5", "e", "x-", "one", 1)
rule("U5-L5", "m", "0-yellow-0", "all", 2, why="the column is a three-option choice, so it only counts with the figure"); rule("U5-L5", "m", "0-yellow-1", "all", 2, why="the column is a three-option choice, so it only counts with the figure")
rule("U5-L5", "m", "0-yellow-2", "one", 1); rule("U5-L5", "m", "1-yellow", "each"); rule("U5-L5", "m", "x-", "one", 1)
rule("U5-L5", "h", "0-red-0", "one", 1); rule("U5-L5", "h", "0-red-1", "one", 1); D("U5-L5", "h", "0-red-2", YN); rule("U5-L5", "h", "1-red-0", "one", 1)
rule("U5-L5", "h", "1-red-1", "one", 2, why="find the figure, then its value"); rule("U5-L5", "h", "1-red-2", "one", 1)
rule("U5-L5", "h", "x-What is the value of the #st", "one", 1); rule("U5-L5", "h", "x-What is the value", "one", 2, why="find the figure, then its value"); rule("U5-L5", "h", "x-How many", "one", 1)
# ---- L6 rounding to significant figures
for s, w in (("0-green-0", HINT), ("0-green-1", HINT), ("0-green-2", HINT), ("1-green-0", HINT), ("1-green-1", HINT), ("1-green-2", YN)): D("U5-L6", "e", s, w)
rule("U5-L6", "e", "x-", "one", 1)
rule("U5-L6", "m", "0-yellow-0", "one", 1); rule("U5-L6", "m", "0-yellow-1", "one", 1); rule("U5-L6", "m", "0-yellow-2", "one", 2, why="carries and keeps the zero")
rule("U5-L6", "m", "1-yellow", "each"); rule("U5-L6", "m", "x-", "one", 1)
rule("U5-L6", "h", "0-red-0", "one", 1, q=[(r", and why\?", "?")]); rule("U5-L6", "h", "0-red-1", "each"); D("U5-L6", "h", "0-red-2", YN)
rule("U5-L6", "h", "1-red-0", "each"); rule("U5-L6", "h", "1-red-1", "dep", d=0); D("U5-L6", "h", "1-red-2", HINT)
rule("U5-L6", "h", "x-A crowd", "one", 2, why="bounds to 2 s.f."); rule("U5-L6", "h", "x-", "one", 1)
# ---- L7 estimating to check
for s, w in (("0-green-0", HINT), ("0-green-1", HINT), ("0-green-2", HINT), ("1-green-1", HINT), ("1-green-2", YN)): D("U5-L7", "e", s, w)
rule("U5-L7", "e", "1-green-0", "last", 2); rule("U5-L7", "e", "x-", "one", 1)
rule("U5-L7", "m", "0-yellow-0", "each"); rule("U5-L7", "m", "0-yellow-1", "each"); rule("U5-L7", "m", "0-yellow-2", "one", 1)
rule("U5-L7", "m", "1-yellow-0", "one", 3, why="three numbers to round, then multiply and divide"); rule("U5-L7", "m", "1-yellow-1", "one", 2); rule("U5-L7", "m", "1-yellow-2", "each", calc=True); rule("U5-L7", "m", "x-", "one", 2)
D("U5-L7", "h", "0-red-0", CHO); rule("U5-L7", "h", "0-red-1", "one", 2, why="two conditions, four options"); rule("U5-L7", "h", "0-red-2", "dep", d=1)
rule("U5-L7", "h", "1-red-0", "each", calc=True); rule("U5-L7", "h", "1-red-1", "dep", d=2); rule("U5-L7", "h", "1-red-2", "dep", d=1)
rule("U5-L7", "h", "x-Estimate # × # ÷ #.", "one", 3, why="three numbers to round, then multiply and divide"); rule("U5-L7", "h", "x-", "one", 2)
# ---- L8 problems
for s in ("0-green-0", "0-green-1", "0-green-2", "1-green-1"): D("U5-L8", "e", s, HINT)
rule("U5-L8", "e", "1-green-0", "one", 1); rule("U5-L8", "e", "1-green-2", "one", 1); rule("U5-L8", "e", "x-", "one", 2)
rule("U5-L8", "m", "0-yellow-0", "one", 2); rule("U5-L8", "m", "0-yellow-1", "one", 3, why="round, multiply, halve"); rule("U5-L8", "m", "0-yellow-2", "one", 3, why="two areas, then add")
rule("U5-L8", "m", "1-yellow-0", "one", 3, why="area, divide, round up"); D("U5-L8", "m", "1-yellow-1", YN); rule("U5-L8", "m", "1-yellow-2", "each", calc=True)
rule("U5-L8", "m", "x-", "one", 3, why="several steps")
rule("U5-L8", "h", "0-red-0", "dep", d=1); rule("U5-L8", "h", "0-red-1", "one", 2); rule("U5-L8", "h", "0-red-2", "dep", d=1)
rule("U5-L8", "h", "1-red-0", "one", 3, why="area, 10% extra, divide, round up"); rule("U5-L8", "h", "1-red-1", "each", w=[2, 2], why="each: two bounds, then multiply"); D("U5-L8", "h", "1-red-2", CHO)
rule("U5-L8", "h", "x-", "one", 3, why="several steps")

def ruling(lid, lv, s):
    for r in R:
        if r[0] == lid and r[1] in ("*", lv[0]) and s.startswith(r[2]): return r
    raise SystemExit(f"no rule for {lid} {lv} {s}")

NUM = re.compile(r"\d[\d,]*(?:\.\d+)?")
def nums_in(q): return {float(x.replace(",", "")) for x in NUM.findall(q)}
def copyable(q, parts, d):  # a justification number that's already in the question could just be copied
    there = nums_in(q); return any(p["t"] == "num" and any(abs(p["v"] - x) < 1e-9 for x in there) for i, p in enumerate(parts) if i != d)

def apply(lid, lv, q, r):
    act, m, o = r[3], r[4], r[5]; q = dict(q); p = [dict(x) for x in q["p"]]
    for a, b in o.get("q", []): q["q"] = re.sub(a, b, q["q"])
    for i, l in o.get("label", {}).items(): p[i]["l"] = l
    if act == "last": p = p[-1:]; act = "one"
    if act == "one": assert len(p) == 1, (lid, q["s"]); q.update(p=p, mk="all", m=m)
    elif act == "all": q.update(p=p, mk="all", m=m)
    elif act == "each": w = o.get("w") or [1] * len(p); q.update(p=p, mk="each", pw=w, m=sum(w))
    elif act == "dep":
        d = o["d"]; q.update(p=p, mk="dep", d=d, m=len(p))  # 1 per justification box, +1 for the decision
        if copyable(q["q"], p, d): return None
    if o.get("calc"): q["calc"] = True
    for x in q["p"]:
        if x["t"] == "yn" and q["mk"] != "dep": raise SystemExit(f"yes/no left in {lid} {q['s']}")
    return q

# ---------------- "Is X right? Justify" questions written for the test ----------------
rng = random.Random(20261204)
def f(n, dp=None):
    if dp is not None: s = f"{n:,.{dp}f}"
    else: s = f"{n:,}" if isinstance(n, int) or float(n).is_integer() else f"{n:,}".rstrip("0")
    if dp is None and isinstance(n, float) and n.is_integer(): s = f"{int(n):,}"
    return s
NAMES = ["Leo", "Mia", "Ava", "Ben", "Zara", "Sam", "Isla", "Kai", "Amir", "Ruby", "Tom", "Noor"]
def sf1(x):  # round to 1 significant figure
    from math import floor, log10
    if x == 0: return 0
    e = floor(log10(abs(x))); v = round(x / 10 ** e) * 10 ** e; return round(v, max(0, -e))
def J(slot, lo, q, yes, lab, v, a, h, k=None, extra=None):
    who = next((n for n in NAMES if q.startswith(n) or f" {n} " in q or f"{n}'s" in q), "it")
    p = [{"t": "yn", "v": yes, "l": f"Is {who} right?"}, {"t": "num", "v": v, "l": lab}]
    if k: p[1]["k"] = k
    if extra: p[1].update(extra)
    return {"s": slot, "lo": lo, "q": q, "p": p, "a": a, "h": h, "mk": "dep", "d": 0, "m": 2, "j": 1}
NAMES_G = {"Leo": "m", "Mia": "f", "Ava": "f", "Ben": "m", "Zara": "f", "Sam": "m", "Isla": "f", "Kai": "m", "Amir": "m", "Ruby": "f", "Tom": "m", "Noor": "f"}

def gen_L1():
    n = rng.choice(NAMES); u = rng.choice([10, 100, 1000]); R_ = rng.randint(2, 9) * u * rng.choice([1, 1, 10]) if u < 1000 else rng.randint(2, 30) * u
    big = R_ + u // 2 - 1; yes = rng.random() < 0.5; c = R_ + u // 2 if yes else R_ + u // 2 - rng.choice([u // 5, 2 * u // 5])
    q = f"{n} says every whole number that rounds to {f(R_)} to the nearest {f(u)} is less than {f(c)}. Is {n} right? Give the largest whole number that rounds to {f(R_)} to the nearest {f(u)}."
    return J("j-L1-largest", 2, q, yes, "Largest whole number", big, f"The largest is {f(big)} ({f(R_ + u // 2)} would round up). {f(big)} {'is' if big < c else 'is not'} less than {f(c)}, so {n} is {'right' if yes else 'wrong'}.", f"Half of {f(u)} is {f(u // 2)}. Numbers from {f(R_ - u // 2)} up to {f(big)} round to {f(R_)}.")
def gen_L1b():
    n = rng.choice(NAMES); y = rng.randint(5, 60); yes = rng.random() < 0.5
    x = round(y - 0.5 + rng.randint(0, 99) / 100, 2) if yes else round(y - 0.5 - rng.randint(1, 30) / 100, 2)
    q = f"{n} says £{x:.2f} rounds to £{y} to the nearest £1. Is {n} right? Give the smallest amount that rounds to £{y} to the nearest £1."
    return J("j-L1-money", 1, q, yes, "Smallest amount (£)", y - 0.5, f"The smallest is £{y - 0.5:.2f}. £{x:.2f} is {'at least' if yes else 'less than'} that, so {n} is {'right' if yes else 'wrong'}.", f"Halfway between £{y - 1} and £{y} is £{y - 0.5:.2f}: from there up it rounds to £{y}.")
def gen_L2():
    n = rng.choice(NAMES); u = rng.choice([10, 10, 100]); thing, unit = rng.choice([("A length", "cm"), ("A mass", "kg"), ("A distance", "m")])
    L = rng.randint(3, 40) * u; lo, hi = L - u // 2, L + u // 2; yes = rng.random() < 0.5
    c = rng.choice([v for v in range(lo + 1, hi) if v != L]) if yes else rng.choice([lo - rng.randint(1, u // 2), hi, hi + rng.randint(1, u // 2)])
    ask_lower = (c >= L) if yes else (c >= hi)
    b, nm = (lo, "lower") if ask_lower else (hi, "upper")
    q = f"{thing} is {f(L)} {unit}, to the nearest {f(u)} {unit}. {n} says it could really be {f(c)} {unit}. Is {n} right? Give the {nm} bound."
    return J("j-L2-bound", 2, q, yes, f"{nm.capitalize()} bound ({unit})", b, f"The bounds are {f(lo)} {unit} and {f(hi)} {unit}: {f(lo)} ≤ x < {f(hi)}. {f(c)} {'is' if yes else 'is not'} in that range, so {n} is {'right' if yes else 'wrong'}.", f"Half of {f(u)} is {f(u // 2)}: go {f(u // 2)} down and {f(u // 2)} up from {f(L)}.")
def gen_L3():
    n = rng.choice(NAMES); dp = rng.choice([1, 1, 2]); st = 10 ** -dp; x = round(rng.randint(10, 999) * st + (rng.randint(1, 9) if dp == 1 else 0), dp)
    lo, hi = round(x - st / 2, dp + 1), round(x + st / 2, dp + 1); yes = rng.random() < 0.5
    if yes: c = round(rng.choice([lo + st / 10 * k for k in range(1, 10)]), dp + 1)
    else: c = rng.choice([hi, round(hi + st / 10, dp + 1), round(lo - st / 10, dp + 1)])
    if yes: b, nm = ((lo, "lower") if c >= x else (hi, "upper"))
    else: b, nm = ((lo, "lower") if c >= hi else (hi, "upper"))
    if abs(c - b) < 1e-9 or abs(c - x) < 1e-9: return None
    q = f"x = {x:.{dp}f}, to {dp} d.p. {n} says x could be {c:.{dp + 1}f}. Is {n} right? Give the {nm} bound for x."
    return J("j-L3-bound", 2, q, yes, f"{nm.capitalize()} bound", b, f"{lo:.{dp + 1}f} ≤ x < {hi:.{dp + 1}f}. {c:.{dp + 1}f} {'is' if yes else 'is not'} in that range, so {n} is {'right' if yes else 'wrong'}.", f"Half a step at {dp} d.p. is {st / 2:.{dp + 1}f}: go that far down and up from {x:.{dp}f}.")
def gen_L4():
    n = rng.choice(NAMES); up = rng.random() < 0.5
    def pick(up):
        while True:
            t = rng.randint(2, 9) * 10; d = rng.randint(1, 4); v = t - d if up else t + d
            if 11 <= v <= 99: return v, t
    (a, ra), (b, rb) = pick(up), pick(up); est = ra * rb; claim_over = rng.random() < 0.5; yes = claim_over == up
    q = f"{n} rounds both numbers to 1 significant figure to estimate {a} × {b}. {n} says the estimate is an {'overestimate' if claim_over else 'underestimate'}. Is {n} right? Give {n}'s estimate."
    return J("j-L4-overunder", 2, q, yes, "Estimate", est, f"{a} ≈ {ra} and {b} ≈ {rb}, so the estimate is {f(est)}. Both numbers were rounded {'up' if up else 'down'}, so it's an {'overestimate' if up else 'underestimate'}: {n} is {'right' if yes else 'wrong'}.", "Round each number to 1 s.f. If both go up, the estimate is too big; if both go down, too small.")
def gen_L4b():
    n = rng.choice(NAMES); a = round(rng.randint(21, 98) / 10, 1); b = rng.randint(12, 89); ex = round(a * b, 2); yes = rng.random() < 0.5
    shown = ex if yes else round(ex / rng.choice([10, 100]), 4) if rng.random() < 0.6 else round(ex * 10, 2)
    est = sf1(a) * sf1(b); est = int(est) if float(est).is_integer() else est
    q = f"{n}'s calculator says {a} × {b} = {f(shown)}. Is that sensible? Estimate {a} × {b}."
    p = J("j-L4-sensible", 2, q, yes, "Estimate", est, f"{a} ≈ {f(sf1(a))} and {b} ≈ {f(sf1(b))}, so about {f(est)}. {f(shown)} is {'close to' if yes else 'nowhere near'} that, so it is {'sensible' if yes else 'not sensible'}.", "Round each number to 1 s.f. and multiply, then compare.")
    p["p"][0]["l"] = "Is it sensible?"; return p
def gen_L5():
    n = rng.choice(NAMES); e = rng.randint(2, 5); digits = [rng.randint(1, 9), rng.randint(0, 9), rng.randint(1, 9)]
    x = sum(dd * 10 ** -(e + i) for i, dd in enumerate(digits)); s = f"{x:.{e + 2}f}"
    cols = {1: "tenths", 2: "hundredths", 3: "thousandths", 4: "ten thousandths", 5: "hundred thousandths"}
    yes = rng.random() < 0.5; claim = e if yes else rng.choice([c for c in (e - 1, e + 1) if c in cols])
    val = round(digits[0] * 10 ** -e, e)
    q = f"{n} says the first significant figure of {s} is in the {cols[claim]} column. Is {n} right? Give the value of the first significant figure."
    return J("j-L5-column", 1, q, yes, "Value", val, f"Skip the zeros: the first significant figure is {digits[0]}, in the {cols[e]} column, so its value is {val:.{e}f}. {n} is {'right' if yes else 'wrong'}.", "Skip the zeros at the start. Count the places after the decimal point to the first digit that isn't zero.", k=f"{val:.{e}f}")
def gen_L6():
    n = rng.choice(NAMES); e = rng.choice([2, 3]); R_ = rng.randint(2, 9) * 10 ** e; h = 10 ** e // 2; lo, hi = R_ - h, R_ + h; yes = rng.random() < 0.5
    c = rng.choice([v for v in range(lo + 1, hi, max(1, h // 5)) if v != R_]) if yes else rng.choice([hi, hi + h // 5, lo - h // 5])
    b, nm = (lo, "lower") if (c >= R_ if yes else c >= hi) else (hi, "upper")
    if c == b: return None
    q = f"A number is {f(R_)} to 1 significant figure. {n} says the number could have been {f(c)}. Is {n} right? Give the {nm} bound."
    return J("j-L6-bound", 2, q, yes, f"{nm.capitalize()} bound", b, f"To 1 s.f., {f(R_)} was rounded to the nearest {f(10 ** e)}, so {f(lo)} ≤ x < {f(hi)}. {f(c)} {'is' if yes else 'is not'} in that range, so {n} is {'right' if yes else 'wrong'}.", f"The first significant figure is in the {['', '', 'hundreds', 'thousands'][e]} column, so the step is {f(10 ** e)}. Half of it is {f(h)}.")
def gen_L7():
    n = rng.choice(NAMES)
    while True:
        a = round(rng.randint(15, 95) / 10, 1); b = rng.randint(21, 89); c = round(rng.randint(11, 49) / 10, 1)
        ra, rb, rc = sf1(a), sf1(b), sf1(c); est = ra * rb / rc
        if abs(est - round(est)) < 1e-9: est = int(round(est)); break
    ex = round(a * b / c, 2); yes = rng.random() < 0.5; shown = ex if yes else round(ex * rng.choice([10, 100]), 2) if rng.random() < 0.5 else round(ex / 10, 3)
    q = f"{n}'s calculator says {a} × {b} ÷ {c} = {f(shown)}. Is that sensible? Round each number to 1 significant figure and estimate."
    p = J("j-L7-sensible", 2, q, yes, "Estimate", est, f"{f(ra)} × {f(rb)} ÷ {f(rc)} = {f(est)}. {f(shown)} is {'close to' if yes else 'nowhere near'} that, so it is {'sensible' if yes else 'not sensible'}.", "Round each number to 1 s.f., then work it out.")
    p["p"][0]["l"] = "Is it sensible?"; return p
def gen_L8():
    n = rng.choice(NAMES); l = rng.randint(3, 12); w = rng.choice([2.5, 3.5, 4.5, 1.5]); area = l * w; c = rng.choice([4, 5, 6]); yes = rng.random() < 0.5
    need = -(-Fraction(area).limit_denominator() // c); k = int(need) if yes else int(need) - 1
    if k < 1: return None
    q = f"A floor is {l} metres by {w} metres. One pack of tiles covers {c} square metres. {n} says {k} pack{'' if k == 1 else 's'} will be enough. Is {n} right? Work out the area of the floor."
    return J("j-L8-packs", 1, q, yes, "Area (square metres)", area, f"{l} × {w} = {f(area)} square metres. {k} pack{'' if k == 1 else 's'} cover{'s' if k == 1 else ''} {k * c} square metres, which is {'enough' if yes else 'not enough'}: {n} is {'right' if yes else 'wrong'}.", "Find the area, then see how much the packs cover.")
GENS = {"U5-L1": [(gen_L1, "medium"), (gen_L1b, "medium")], "U5-L2": [(gen_L2, "medium")], "U5-L3": [(gen_L3, "hard")], "U5-L4": [(gen_L4, "medium"), (gen_L4b, "hard")],
        "U5-L5": [(gen_L5, "hard")], "U5-L6": [(gen_L6, "hard")], "U5-L7": [(gen_L7, "hard")], "U5-L8": [(gen_L8, "medium")]}

def build(raw):
    out = {"unit": raw["unit"], "lessons": {}}; table = []
    for lid, B in raw["lessons"].items():
        L = {k: B[k] for k in ("id", "title", "objectives")}
        for lv in ("easy", "medium", "hard"):
            L[lv] = []; seen = {}
            for q in B[lv]:
                r = ruling(lid, lv, q["s"]); t = apply(lid, lv, q, r) if r[3] != "drop" else None
                if t: L[lv].append(t)
                if q["s"] not in seen: seen[q["s"]] = (q, r, t)
            for s, (q, r, t) in seen.items():
                table.append([lid, lv, q["q"], " · ".join(x["l"] or "answer" for x in q["p"]),
                              "Not used" if r[3] == "drop" else {"one": "One answer", "last": "Final answer only", "all": "All boxes right", "each": "Each answer", "dep": "Is it right? + justify"}[r[3]],
                              "" if r[3] == "drop" else (t or apply(lid, lv, dict(q, q="0"), r) or {}).get("m", ""), r[5].get("why", "") + (" (calculator tests only)" if r[5].get("calc") else "")])
        for g, lv in GENS.get(lid, []):
            items, tries = [], 0
            while len(items) < 30 and tries < 3000:
                tries += 1; x = g()
                if not x or any(x["q"] == y["q"] for y in items): continue
                if copyable(x["q"], x["p"], 0): continue
                items.append(x)
            yes = sum(1 for x in items if x["p"][0]["v"]); assert 8 <= yes <= 22, (lid, g.__name__, yes)
            L[lv] += items; ex = items[0]
            table.append([lid, lv, ex["q"], "Is it right? (Yes/No) · " + ex["p"][1]["l"], "Is it right? + justify", 2, f"new question; {yes} of {len(items)} have the answer Yes"])
        out["lessons"][lid] = L
    return out, table

if __name__ == "__main__":
    raw = json.load(open(sys.argv[1])); bank, table = build(raw)
    js = json.dumps(bank, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    open(sys.argv[2], "w").write(f'<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>{bank["unit"].upper()} unit test questions</title></head><body><script>const BUILD = "test bank";</script><script type="application/json" id="bank">{js}</script></body></html>')
    with open(sys.argv[3], "w", newline="") as fh: w = csv.writer(fh); w.writerow(["Lesson", "Level", "Example question", "Answer boxes", "How it's marked", "Marks", "Why / notes"]); w.writerows(table)
    for lid, L in bank["lessons"].items(): print(lid, {lv: (len(L[lv]), len({q["s"] for q in L[lv]}), sorted({q["m"] for q in L[lv]})) for lv in ("easy", "medium", "hard")})
    print("size", len(js))
