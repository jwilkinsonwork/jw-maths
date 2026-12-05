# test data: two classes working through U5-L4 and U5-L5, with results like the lessons record
import json, random, time, urllib.request
random.seed(7)
def post(d): return json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8787/exec", data=json.dumps(d).encode(), headers={"Content-Type": "text/plain"})))
C = {"8X2": ["Nia Cole", "Amir Khan", "Zoë Brown", "Leo Grant", "Maya Patel", "Sam Okafor", "Ruby Walsh", "Theo Price", "Isla Ahmed", "Kai Murphy"],
     "8Y1": ["Ana De Souza", "Ben Hughes", "Chloe Ward", "Dev Shah", "Ella Reid", "Finn Doyle", "Grace Lee", "Harry Moss", "Ivy Clarke"]}
post({"t": "classes", "key": "owl", "classes": C})
U5 = "Year 8 · Accuracy and estimation"
LES = {"U5-L4": ("Estimation", ["Estimate a calculation by rounding to 1 s.f.", "Decide if an estimate is an overestimate"]), "U5-L5": ("Significant figures", ["Find the first significant figure", "Find later significant figures"])}
now = int(time.time() * 1000); D = 86400000
books = []
for ci, (c, names) in enumerate(C.items()):
    for i, n in enumerate(names):
        nm = n.split()[-1] + ", " + " ".join(n.split()[:-1])
        ab = 0.45 + 0.5 * random.random() - (0.12 if ci else 0)  # ability
        for li, (lid, (title, los)) in enumerate(LES.items()):
            if lid == "U5-L4" and random.random() < 0.06: continue
            hard = 0.1 * li
            L = []
            for k, h in enumerate(los):
                tried = random.randint(5, 9); first = sum(random.random() < ab - hard * k for _ in range(tried)); later = int((tried - first) * 0.7); L.append({"n": k + 1, "head": h, "tried": tried, "first": first, "later": later, "not": tried - first - later, "shown": random.randint(0, 2) if ab < 0.6 else 0, "help": random.randint(0, 1), "look": []})
            ex = []
            for k in range(2):
                r = 1 if random.random() < ab + 0.05 - hard * k else (2 if random.random() < 0.4 else 3); conf = 3 if (r == 1 and random.random() < 0.7) or (r == 3 and random.random() < 0.35) else random.choice([1, 2]); ex.append({"lo": k + 1, "res": r, "conf": conf})
            dn = [{"topic": t, "when": w, "res": 1 if random.random() < p else random.choice([2, 3])} for t, w, p in [("U5 L3", "YESTERDAY", ab + .15), ("U5 L1", "LAST WEEK", ab + .05), ("U4", "LAST MONTH", ab - .1), ("Y7", "LAST YEAR", ab - .2)]]
            tiers = [{t: {"n": 3, "tried": tr, "first": max(0, min(tr, round(tr * (ab - d)))), "later": 0, "not": 0} for t, tr, d in [("green", 3, -.2), ("yellow", 3 if ab > .4 else 2, 0), ("red", (3 if ab > .7 else 1 if ab > .5 else 0), .15)]} for _ in los]
            mc = []
            for k in range(2):
                for kind, q, wrong in [("mc", "What is the first significant figure of 0.0582?", ("B", "Zeros at the start are never significant")), ("hinge", "What is the first significant figure of 0.0906, and which column is it in?", ("C", "Zeros at the start aren't significant"))]:
                    ok = random.random() < ab
                    mc.append({"lo": k + 1, "kind": kind, "n": 1, "q": q if lid == "U5-L5" else "Which is the best estimate of 48 × 21?", "ans": "A", "first": "A" if ok else wrong[0], "last": "A", "ok": ok, "why": "" if ok else (wrong[1] if lid == "U5-L5" else "Rounded only one of the numbers")})
            at = now - (12 - 6 * li) * D - i * 60000
            st = {"v": 2, "los": L, "exit": ex, "dn": dn, "fb": random.randint(0, 3), "tiers": tiers, "mc": mc, "exitB": [{"lo": e["lo"], "res": 1 if random.random() < .6 else 3, "conf": 2} for e in ex if e["res"] != 1], "time": {"from": at - 50 * 60000, "to": at - random.randint(8, 20) * 60000, "answers": 40}, "ext": {"tried": random.randint(0, 12), "correct": 3, "best": 2}, "help": 0, "pads": random.randint(1, 6)}
            handed = random.random() < 0.88
            score = sum(o["first"] for o in L)
            books.append({"row": [at, "U5", "Accuracy and estimation", c, nm, lid, title, "F%d" % len(books), ("" if handed else "In progress · ") + f"Score {score}/{sum(o['tried'] for o in L)}"], "html": f"<p>{title}</p>", "stats": st})
post({"t": "seed", "books": books})
post({"t": "groups", "key": "owl", "rows": [{"cls": "8X2", "name": "Khan, Amir", "groups": ["PP"]}, {"cls": "8X2", "name": "Grant, Leo", "groups": ["PP", "SEND"]}, {"cls": "8X2", "name": "Murphy, Kai", "groups": ["EAL"]}, {"cls": "8Y1", "name": "Doyle, Finn", "groups": ["PP"]}, {"cls": "8Y1", "name": "Moss, Harry", "groups": ["PP", "SEND"]}, {"cls": "8Y1", "name": "Shah, Dev", "groups": ["EAL"]}]})
cur = [{"id": f"U5-L{k}", "title": t, "unit": U5, "url": f"https://sites.google.com/example/u5-l{k}", "bq": "auto"} for k, t in [(1, "Rounding using a number line"), (2, "What might the rounded number have been?"), (3, "Rounding to decimal places"), (4, "Estimation"), (5, "Significant figures"), (6, "Rounding to one significant figure")]]
post({"t": "links", "key": "owl", "links": cur})
print("seeded", len(books), "lesson records")
