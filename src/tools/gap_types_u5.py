# Mind the Gap, Unit 5: the question types in each subtopic (agreed with J, 14 Dec 2026), and a classifier that reads
# each generated question and says which type it is. None = it fits no single type: it still counts for the subtopic
# and its level, but carries no type (so it isn't weighted up or down).
import re

NUM = r"-?\d[\d,]*(?:\.\d+)?"
def nums(q):  # the numbers in a question, as floats (commas and £ removed)
    return [float(x.replace(",", "")) for x in re.findall(NUM, q.replace("£", ""))]
def first(q):
    n = nums(q); return n[0] if n else None
def sigdigits(x):  # the digits from the first significant figure on: 0.02033 -> "2033", 70,813 -> "70813"
    s = x.replace(",", "").replace("£", "").lstrip("0").replace(".", "").lstrip("0"); return s

def money_1(q):
    m = re.search(r"£(\d+)\.(\d\d)", q)
    if not m or re.search(r"smallest|largest|Which two tens", q): return None
    pounds, p = int(m.group(1)), int(m.group(2))
    if p == 50 or (p > 50 and (pounds + 1) % 10 == 0): return 2
    return 1 if p > 50 else 0

def nearest_10_100_1000(q):
    us = re.findall(r"nearest (10|100|1000)\b", q)
    if len(set(us)) != 1 or re.search(r"smallest|largest|Could the real", q): return None
    u = int(us[0]); n = first(q)
    if n is None: return None
    r = int((n + u / 2) // u * u)
    if r // (10 * u) != int(n) // (10 * u): return 3  # carries into the next place: 9,960 -> 10,000
    return {10: 0, 100: 1, 1000: 2}[u]

def smallest_largest(q):
    us = set(re.findall(r"nearest (10|100|1000)\b", q))
    return {"10": 0, "100": 1, "1000": 2}[us.pop()] if len(us) == 1 else None

def range_meas_money(q):
    if re.search(r"\bDoes\b.*\bround", q): return 2
    return 1 if "£" in q else 0

def dp_carry(x, dp):  # rounding x to dp places makes the digit at that place go from 9 up (3.96 -> 4.0)
    s = x.split(".")[1] if "." in x else ""
    if len(s) <= dp: return False
    return s[dp - 1] == "9" and int(s[dp]) >= 5

def round_dp(q):
    if re.search(r"which digit is in|and then round|A number has \d decimal places", q): return None
    m = re.search(r"(\d+\.\d+)", q); d = re.search(r"(?:to |)(1|2) (?:decimal place|d\.p\.)", q)
    if not m or not d: return None
    dp = int(d.group(1))
    if dp_carry(m.group(1), dp): return 2
    return 0 if dp == 1 else 1

def range_dp(q):
    d = re.search(r"(1|2) d\.p\.", q); m = re.search(r"(\d+\.\d+)", q)
    if not d or not m: return None
    dp, v = int(d.group(1)), m.group(1)
    if "nearest whole number" in q or v.endswith("0"): return 2  # the range crosses a whole number or a tenth
    return 0 if dp == 1 else 1

def simplify(q):
    calc = q.split("estimate")[-1] if "estimate" in q.lower() else q
    if re.search(r"\d\.\d", q.replace("£", "")) or "£" in q: return 2
    if re.search(r"[+−-]\s*\d", calc): return 0
    if "×" in q: return 1
    return None

def est_check(q):
    if re.search(r"overestimate or an underestimate", q): return 1
    if re.search(r"sensible|calculator says", q): return 2
    if "÷" in q: return 0
    return None

def first_sf(q):
    if re.search(r"placeholder", q): return None
    if re.search(r"\bvalue\b|Which of these|^The first significant figure of", q): return 2
    m = re.search(r"of (" + NUM + r")|In (" + NUM + r")|^(" + NUM + r")", q)
    x = next((g for g in (m.groups() if m else []) if g), None)
    if x is None: return None
    return 1 if float(x.replace(",", "")) < 1 else 0

def later_sf(q):
    if re.search(r"\bvalue\b", q): return 2
    if re.search(r"How many significant figures|Zeros after", q): return 1
    m = re.findall(r"(\d[\d,]*\.\d+|\d[\d,]{3,}|0\.\d+)", q)
    if not m: return None
    return 1 if "0" in sigdigits(m[-1])[:3] else 0

def round_sf(q):
    if re.search(r"1 significant figure, then to 2", q): return None
    if re.search(r"(2|3) significant", q): return 2
    x = first(q); return None if x is None else (1 if x < 1 else 0)

def bounds_sf(q):
    if re.search(r"(2|3) s(?:ignificant|\.f\.)", q): return 2
    x = first(q); return None if x is None else (1 if x < 1 else 0)

def choose_method(q):
    if re.search(r"calculator (shows|says)", q): return 2
    if re.search(r"same answer as|' means|is in the ones column|is in the tens column", q): return 1
    if re.search(r"\(a\)|Which of these rounds to", q): return 0
    return None

def est_to_check(q):
    if "two ways" in q: return 2
    if re.search(r"sensible|calculator says|right\?|wrong", q): return 1
    if re.search(r"Estimate|estimate", q): return 0
    return None

def areas(q):
    if "triang" in q: return 1
    if "L-shape" in q: return 2
    return 0

def decide(q):
    if re.search(r"definitely enough|right\?|too big|too small", q): return 2
    if re.search(r"£|cost", q): return 1
    if re.search(r"how many|must you buy|How many", q): return 0
    return None

TYPES = {
    "U5-L1": [(["Rounds down", "Rounds up", "Halfway, or carries into the next £10"], money_1),
              (["Nearest 10", "Nearest 100", "Nearest 1000", "Carries into the next place (9,960 → 10,000)"], nearest_10_100_1000)],
    "U5-L2": [(["Nearest 10", "Nearest 100", "Nearest 1000"], smallest_largest),
              (["A measurement (with <)", "Money (whole pence, so a largest amount)", "Does a value fit the range?"], range_meas_money)],
    "U5-L3": [(["1 decimal place", "2 decimal places", "Carries and keeps the zero (3.96 → 4.0)"], round_dp),
              (["1 decimal place", "2 decimal places", "The range crosses a whole number or a tenth"], range_dp)],
    "U5-L4": [(["Adding and subtracting", "Multiplying", "Decimals"], simplify),
              (["Dividing", "Over or under?", "Catch a calculator mistake"], est_check)],
    "U5-L5": [(["Whole numbers", "Decimals below 1", "The value of the first significant figure"], first_sf),
              (["Find the nth significant figure", "Zeros after the first significant figure count", "The value of a later significant figure"], later_sf)],
    "U5-L6": [(["A whole number to 1 s.f.", "A small decimal to 1 s.f.", "To 2 or 3 s.f."], round_sf),
              (["A whole number, 1 s.f.", "A small decimal, 1 s.f.", "2 s.f."], bounds_sf)],
    "U5-L7": [(["One number, three methods", "Say the rounding another way", "A calculator answer in context"], choose_method),
              (["Estimate a calculation (2 or 3 numbers)", "Spot the wrong answer", "Compare two ways of estimating"], est_to_check)],
    "U5-L8": [(["Rectangle", "Triangle", "Compound shape"], areas),
              (["Buying whole items", "Estimating a cost", "Is the estimate safe?"], decide)],
}
