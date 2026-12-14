import re
import os
# stand-in for the Apps Script web app, for testing only
import json, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs
LIVE = {}; KEY = "owl"; HANDINS = []
CLASSES = []; BOOKS = []
REV = []; MON = {}; MV = {}; GBALL = {}; SAVES = {}; DRAFTS = {}
REVS = []
TAGS = []
MT = {}
RTDB = {}
LINKS = []
ERRORS = []
AUTH_OFF = {"on": False}
UTESTS = []; UVOIDS = []; OFFT = []; VISITS = []; VTH = {}
def visit(c, n, what, lesson="", mins=None):
    if what in ("Came back", "Opened lesson"):
        k = (what, c, nk(n), lesson); now = time.time()
        if VTH.get(k, 0) > now: return
        VTH[k] = now + 1200
    VISITS.append({"at": int(time.time() * 1000), "cls": c, "name": n, "what": what, "lesson": lesson, "mins": None if mins is None else max(0, round(mins))})
ADMINS = []; SETTINGS = {"parentOn": False, "bqDays": 7, "pmark": "box", "hours": {str(d): ["08:30", "15:30"] for d in range(1, 6)}}; STUCK = []; EXTRA = {}; BQ = []; NOTES = []; REPLIES = []; BQINK = {}; NOTEINK = {}
import uuid
import hashlib
ACCOUNTS = []; OWNER = {"user": ""}; OWNERS = {}
def cu(u): return "".join(c for c in str(u or "").strip().lower() if c.isalnum() or c in "._-")[:30]
def hk(salt, key): return hashlib.sha256((salt + "|" + key).encode()).hexdigest()
def who(q, login=False):
    key, user = str(q.get("key") or ""), cu(q.get("user"))
    if not key: return None
    if key == KEY:
        if not user or user == OWNER["user"]: return {"role": "owner", "user": OWNER["user"], "name": "Owner"}
        if not OWNER["user"] and login: OWNER["user"] = user; return {"role": "owner", "user": user, "name": "Owner"}
        return None
    a = next((x for x in ACCOUNTS if x["u"] == user), None)
    return {"role": a["role"], "user": a["u"], "name": a["name"], "mc": bool(a.get("mc"))} if a and hk(a["s"], key) == a["h"] else None
RESETS = {}; SRESETS = {}; REDO = []; RELEARNLOG = []
SETS = []; RULES = {}; HOLS = []; EXCUSED = []; MARKS = {}; QF = []; SKIPPED = set()
def rule_of(c):
    r = RULES.get(c.upper(), {}); return {"level": r.get("level", 1), "due": r.get("due", "monday"), "thr": r.get("thr", 60), "ask": int(r.get("ask", 0) or 0), "dnMode": r.get("dnMode", "spaced"), "dnThr": int(r.get("dnThr", 30)), "relearnPush": r.get("relearnPush", True)}
def next_monday(ms):
    import datetime
    d = datetime.datetime.utcfromtimestamp(ms / 1000).date(); add = 7 - d.weekday()
    for _ in range(30):
        day = (d + datetime.timedelta(days=add)).isoformat()
        if not any(h["from"] <= day <= h["to"] for h in HOLS): break
        add += 7
    m = d + datetime.timedelta(days=add); return int(datetime.datetime(m.year, m.month, m.day, 8, tzinfo=datetime.timezone.utc).timestamp() * 1000)
AUTOLAST = {}
def redo_of(c, n): return [r for r in REDO if r["cls"] == c.upper() and nk(r["name"]) == nk(n)]
def kok(k): return len(k) >= 8 and re.search("[a-zA-Z]", k) and re.search("[0-9]", k)
MAIL = {"from": "", "name": "JW Maths", "replyTo": ""}
def mail_route(): return "owner" if not MAIL["from"] or MAIL["from"] == "owner@gmail.com" else ("alias" if MAIL["from"] == "j.w@school.org.uk" else "fallback")
def code_rows(w): return [dict(r, email=EXTRA.get(r["cls"] + "|" + nk(r["name"]), {}).get("email", "")) for r in CLASSES if may_edit(w, r["cls"])]
def may_edit(w, c): return bool(w) and (w["role"] == "owner" or (w["role"] == "teacher" and OWNERS.get((c or "").upper()) == w["user"]))
def may_see(w, c): return bool(w) and (w["role"] != "teacher" or OWNERS.get((c or "").upper()) == w["user"])
def role(k): return "owner" if k == KEY else ""
def ekey(c, n): return (c or "").upper() + "|" + nk(n)
def parent_ok(q):
    e = EXTRA.get(ekey(q.get("cls"), q.get("name"))); return bool(q.get("pcode")) and SETTINGS["parentOn"] and bool(e) and e.get("pcode") == (q.get("pcode") or "").strip().lower()
def can(q):
    if q.get("key") == KEY: return True
    return any(r["cls"] == (q.get("cls") or "").upper() and nk(r["name"]) == nk(q.get("name")) and r["code"] == (q.get("code") or "").strip().lower() for r in CLASSES) if q.get("code") else False
def can_view(q): return can(q) or may_see(who(q), q.get("cls")) or parent_ok(q)
def mine_of(c, n): return lambda r: r["cls"] == (c or "").upper() and nk(r["name"]) == nk(n)
def rt_arr(v):  # like the real database: a node whose keys are 0, 1, 2… comes back as a list
    if isinstance(v, dict):
        v = {k: rt_arr(x) for k, x in v.items()}
        if v and all(k.isdigit() for k in v) and max(int(k) for k in v) < 2 * len(v):
            out = [None] * (max(int(k) for k in v) + 1)
            for k, x in v.items(): out[int(k)] = x
            return out
    return v
def rt_dict(v):
    if isinstance(v, list): return {str(i): rt_dict(x) for i, x in enumerate(v) if x is not None}
    if isinstance(v, dict): return {k: rt_dict(x) for k, x in v.items()}
    return v
def rt_get(path): return rt_arr(rt_get0(path))
def rt_get0(path):
    node = RTDB
    for k in [x for x in path.split("/") if x]:
        if not isinstance(node, dict) or k not in node: return None
        node = node[k]
    return node
def rt_set(path, v):
    ks = [x for x in path.split("/") if x]; node = RTDB
    for k in ks[:-1]:
        if not isinstance(node.get(k), dict): node[k] = {}
        node = node[k]
    if v is None: node.pop(ks[-1], None)
    else: node[ks[-1]] = rt_dict(v)
def rt_prune(d):
    if not isinstance(d, dict): return d
    for k in list(d):
        d[k] = rt_prune(d[k])
        if d[k] is None or d[k] == {}: d.pop(k)
    return d

def flip(n):
    n = " ".join(str(n or "").replace(" ,", ",").split())
    if not n or "," in n: return ", ".join(x.strip() for x in n.split(",", 1)) if n else n
    w = n.split(" ")
    return n if len(w) < 2 else w[-1] + ", " + " ".join(w[:-1])
def nk(n): return flip(n).lower()

MARKED = []; PADS = {}; FBS = {}; ANS = {}; REV = {}; BRD = {}; GBS = {}; GB = {}
now_ms = lambda: int(time.time()*1000)

def compact_of(st):
    qs = (st or {}).get("qs") or []; q = {}; sec = {}; f = tot = n = nn = 0
    for x in qs:
        if not x or not x.get("k"): continue
        q[x["k"]] = [x.get("r") or 0, x.get("n") or 0, -1 if x.get("g") is None else x.get("g")]
        s = sec.setdefault(x.get("s"), {"f": 0, "t": 0, "q": 0, "a": 0, "b": 0}); s["q"] += 1
        if x.get("r"):
            tot += 1; s["t"] += 1
            if x["r"] == 1: f += 1; s["f"] += 1
        if x.get("n"): n += x["n"]; nn += 1
        if x.get("t0"): s["a"] = min(s["a"], x["t0"]) if s["a"] else x["t0"]; s["b"] = max(s["b"], x.get("t1") or x["t0"])
    out = {k: {"f": v["f"], "t": v["t"], "q": v["q"], "m": max(1, round((v["b"] - v["a"]) / 60000)) if v["a"] and v["b"] else None} for k, v in sec.items()}
    tm = (st or {}).get("time"); tm = max(1, round((tm["to"] - tm["from"]) / 60000)) if tm and tm.get("to") else None
    return {"rf": f, "tot": tot, "tq": round(n / nn, 1) if nn else None, "min": tm, "sec": out, "q": q}
def med(a):
    v = sorted(x for x in a if x is not None)
    if not v: return None
    m = len(v) // 2; return v[m] if len(v) % 2 else (v[m - 1] + v[m]) / 2
def latest_results():
    lat = {}
    for b in BOOKS:
        r = b["row"]
        if str(r[8]).startswith("In progress") or not b.get("stats"): continue
        k = (r[3], nk(r[4]), r[5])
        if k not in lat or r[0] > lat[k][0]: lat[k] = (r[0], r[3], r[4], r[5], compact_of(b["stats"]))
    return [{"at": v[0], "cls": v[1], "name": v[2], "lesson": v[3], "d": v[4]} for v in lat.values()]
def class_stats(c, lesson):
    rs = [x for x in latest_results() if x["cls"] == c and x["lesson"] == lesson]
    if not rs: return None
    sec = {}; q = {}
    for x in rs:
        for k, v in x["d"]["sec"].items():
            s = sec.setdefault(k, {"f": [], "m": [], "q": 0}); s["f"].append(v["f"]); s["q"] = max(s["q"], v["q"])
            if v["m"]: s["m"].append(v["m"])
        for k, v in x["d"]["q"].items():
            if not v[0]: continue
            o = q.setdefault(k, [0, 0]); o[1] += 1
            if v[0] == 1: o[0] += 1
    return {"n": len(rs), "rf": med([100 * x["d"]["rf"] / x["d"]["tot"] if x["d"]["tot"] else None for x in rs]), "min": med([x["d"]["min"] for x in rs]), "tq": med([x["d"]["tq"] for x in rs]),
            "sec": {k: {"f": round(sum(v["f"]) / len(v["f"]), 1), "m": med(v["m"]), "q": v["q"]} for k, v in sec.items()}, "q": {k: round(100 * v[0] / v[1]) for k, v in q.items()}}
def history_of(c, n):
    return sorted([{"lesson": x["lesson"], "at": x["at"], "pct": round(100 * x["d"]["rf"] / x["d"]["tot"]) if x["d"]["tot"] else None} for x in latest_results() if x["cls"] == c and nk(x["name"]) == nk(n)], key=lambda x: x["at"])
def roster_for(w):
    out = []; byc = {}
    for x in CLASSES: byc.setdefault(x["cls"], []).append(x["name"])
    res = latest_results()
    for c in sorted(byc):
        if not may_see(w, c): continue
        ow = OWNERS.get(c) or OWNER["user"]
        st = []
        for n in sorted(byc[c]):
            h = {}
            for b in BOOKS:
                r = b["row"]
                if r[3] == c and nk(r[4]) == nk(n) and not str(r[8]).startswith("In progress"): h[r[5]] = max(h.get(r[5], 0), r[0])
            p = {x["lesson"]: (round(100 * x["d"]["rf"] / x["d"]["tot"]) if x["d"]["tot"] else None) for x in res if x["cls"] == c and nk(x["name"]) == nk(n)}
            mine = [x for x in QF if x["cls"] == c and nk(x["name"]) == nk(n)]
            st.append({"name": n, "h": h, "p": p, "need": len([x for x in mine if x["kind"] == "fixans" and x.get("status") == "waiting"]), "wait": len([x for x in mine if x["kind"] == "fix" and x.get("status") == "open"])})
        acc = {a["u"]: a.get("name") or a["u"] for a in ACCOUNTS}
        out.append({"cls": c, "owner": ow, "ownerName": "Owner" if ow == OWNER["user"] else acc.get(ow, ow), "mine": ow == w["user"] or (w["role"] == "owner" and not OWNERS.get(c)), "students": st})
    return out


DNS = {}; DNMODE = {}; DNLOG = []
_DNB = None
def dn_bank():
    global _DNB
    if _DNB is None: _DNB = json.load(open("/home/claude/web/recap_bank.json"))
    return _DNB
def dn_make(cls, L, mode):
    mode = mode or DNMODE.get(cls, "spaced"); qs = [None] * 4
    if mode != "spaced":
        B = dn_bank(); picks = [("U12-L1", "a0-red-0", "mistake"), ("U11-L5", "a1-red-2", "tag"), ("U11-L10", "a0-yellow-1", "mistake"), ("U12-L2", "a1-yellow-0", "mistake")]
        slot = ["LAST LESSON", "LAST WEEK", "LAST MONTH", "LAST YEAR"]; why = {"tag": "MISCONCEPTION", "mistake": "OUR MISTAKES"}
        for n, (LL, k, w) in enumerate(picks[:3] if mode == "mix" else picks):
            v = B[LL]["i"][k]["v"][0]
            qs[n] = {"src": LL + "|" + k, "why": w, "tag": (slot[n] if mode == "mix" else why[w]) + " · " + LL.replace("-", " ") + " " + B[LL]["t"], "q": v["q"], "a": v["a"], "parts": v["p"], "graph": v.get("g"), "line": v.get("line")}
    DNS[(cls, L)] = {"mode": mode, "made": now_ms(), "qs": qs}; return DNS[(cls, L)]
class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def mast(self, f, a):  # the real Code.gs mastery code (tools/tests mastsrv.js on port 8788)
        import urllib.request
        try:
            rq = urllib.request.Request("http://127.0.0.1:8788/", data=json.dumps({"f": f, "a": a}).encode(), headers={"Content-Type": "application/json"})
            return json.loads(urllib.request.urlopen(rq, timeout=10).read())
        except Exception as e: return {"ok": False, "error": "mastery bridge: " + str(e)}
    def send(self, o):
        b = json.dumps(o).encode(); self.send_response(200); self.send_header("Content-Type","application/json"); self.send_header("Access-Control-Allow-Origin","*"); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        q = {k: v[0] for k, v in parse_qs(urlparse(self.path).query).items()}
        if os.environ.get("SCRIPT_DELAY") and urlparse(self.path).path.endswith("/exec"): import time as _t; _t.sleep(float(os.environ["SCRIPT_DELAY"]))  # tests: as slow as the real Google script
        if urlparse(self.path).path.startswith("/page/"):  # test pages, served over http like Google Sites
            b = open("/tmp/bu/" + os.path.basename(urlparse(self.path).path), "rb").read(); self.send_response(200); self.send_header("Content-Type", "text/html; charset=utf-8"); self.end_headers(); self.wfile.write(b); return
        if urlparse(self.path).path.endswith("/rt"): return self.send({"v": rt_get(q.get("path", ""))})
        if q.get("t") in ("mastery", "masteryclass") and not os.environ.get("OLD"):
            w = who(q) if q.get("key") else None
            if q.get("key") and not w: return self.send({"ok": False, "error": "key"})
            a = dict(q); a["role"] = w["role"] if w else ""
            if not w: a.pop("key", None)
            return self.send(self.mast("masteryGet" if q["t"] == "mastery" else "masteryClass", a))
        if q.get("t") in ("gap", "gapclass"):
            w = who(q) if q.get("key") else None
            if q.get("key") and not w: return self.send({"ok": False, "error": "key"})
            a = dict(q); a["role"] = w["role"] if w else ""
            if not w: a.pop("key", None)
            return self.send(self.mast("gapGet" if q["t"] == "gap" else "gapClass", a))
        if q.get("t") == "__mdays": return self.send(self.mast("__days", {"days": float(q.get("days", 0))}))
        if q.get("t") == "__mreset": return self.send(self.mast("__reset", {}))
        if os.environ.get("OLD") and q.get("t") in ("shelf", "codes", "check", "classes", "mybooks", "book"): return self.send({"ok": True, "hello": "JW Maths live class is running."})
        if q.get("t") == "live":
            if q.get("key") != KEY: return self.send({"ok": False, "error": "key"})
            return self.send({"ok": True, "now": int(time.time()*1000), "students": LIVE.get(q.get("lesson"), {})})
        if q.get("t") == "ack":
            if q.get("key") != KEY: return self.send({"ok": False, "error": "key"})
            m = LIVE.get(q.get("lesson"), {}); 
            if q.get("id") in m: m[q["id"]]["ack"] = int(time.time()*1000)
            return self.send({"ok": True})
        if q.get("t") == "nps":
            if q.get("key") != KEY: return self.send({"ok": False, "error": "key"})
            st = LIVE.get(q.get("lesson"), {}).get(q.get("id"), {}); qs = list((st.get("np") or {}).keys())
            return self.send({"ok": True, "pads": {k: PADS[(q["lesson"], q["id"], k)] for k in qs if (q["lesson"], q["id"], k) in PADS}, "fbs": {k: FBS[(q["lesson"], q["id"], k)] for k in qs if (q["lesson"], q["id"], k) in FBS}})
        if q.get("t") == "fbget":
            st = LIVE.get(q.get("lesson"), {}).get(q.get("id"), {})
            return self.send({"ok": True, "fb": FBS.get((q.get("lesson"), q.get("id"), q.get("q"))), "until": (st.get("wt") or {}).get(q.get("q"), 0), "now": now_ms()})
        if q.get("t") == "ans":
            if q.get("key") != KEY: return self.send({"ok": False, "error": "key"})
            return self.send({"ok": True, "ans": ANS.get((q.get("lesson"), q.get("id")), {})})
        if q.get("t") == "load":
            ok = any(r["cls"] == (q.get("cls") or "").upper() and nk(r["name"]) == nk(q.get("name")) and r["code"] == (q.get("code") or "").strip().lower() for r in CLASSES)
            if not ok: return self.send({"ok": False, "error": "code"})
            rd = [{"id": r["id"], "at": r["at"], "parts": r["parts"], "note": r["note"], "labels": r.get("labels") or {}} for r in redo_of(q.get("cls") or "", q.get("name")) if r["lesson"] == q.get("lesson") and r["status"] == "open"]
            c = (q.get("cls") or "").upper(); L = (q.get("lesson") or "").upper(); st = next((x for x in SETS if x["cls"] == c and x["lesson"] == L), None); lv = EXTRA.get(c + "|" + nk(q.get("name")), {}).get("level")
            need = {"set": bool(st), "due": st["due"] if st else 0, "level": rule_of(c)["level"] if lv is None else lv, "thr": rule_of(c)["thr"], "pm": SETTINGS.get("pmark", "box"), "excused": (c + "|" + nk(q.get("name")) + "|" + L) in EXCUSED}
            return self.send({"ok": True, "sv": SAVES.get((q.get("lesson"), c + "|" + nk(q.get("name")))), "redo": rd, "need": need})
        if q.get("t") == "drafts": return self.send({"n": sum(DRAFTS.values())})
        if q.get("t") == "mv":
            if q.get("key") != KEY: return self.send({"ok": False, "error": "key"})
            return self.send({"ok": True, "mv": MV.get((q.get("lesson"), q.get("id"))), "now": int(time.time()*1000)})
        if q.get("t") == "pad":
            if q.get("key") != KEY: return self.send({"ok": False, "error": "key"})
            k = (q.get("lesson"), q.get("id"), q.get("q")); return self.send({"ok": True, "pad": PADS.get(k), "fb": FBS.get(k)})
        if q.get("t") == "gb":
            L2, b = q.get("lesson"), q.get("b"); T = bool(q.get("key"))
            if T and q["key"] != KEY: return self.send({"ok": False, "error": "key"})
            ses = GBS.get((L2, b))
            if not ses or not ses["on"]: return self.send({"ok": True, "on": 0})
            me = "" if T else (q.get("cls","").upper() + "|" + q.get("name",""))
            if not T and me not in ses["mem"]: return self.send({"ok": True, "on": 0})
            names = ["t", "o"] + ["c:"+i for i in ses["mem"]]
            if T:
                for i in ses["mem"]: names += ["s:"+i, "p:"+i]
            else:
                names.append("p:"+me); names += (["s:"+i for i in ses["mem"]] if ses["mode"] == "collab" else ["s:"+me])
            since = float(q.get("since") or 0); Lr = {}
            for n in names:
                v = GB.get((L2, b, n))
                if not v: continue
                at = int(v[1 if v[0] == "w" else 0:v.index("|")])
                if at > since: Lr[n] = v
            res = {"ok": True, "on": 1, "mode": ses["mode"], "n": len(ses["mem"]), "me": me, "now": now_ms(), "L": Lr, "bg": ses.get("bg", ""), "title": ses.get("title", ""), "nom": ses.get("nom", []) if T else (1 if me in ses.get("nom", []) else 0)}
            if T:
                m = LIVE.get(L2, {}); res["mem"] = [{"id": i, "name": m.get(i, {}).get("name", i.split("|")[1]), "cls": m.get(i, {}).get("cls", i.split("|")[0]), "here": m.get(i, {}).get("int") == b} for i in ses["mem"]]
            return self.send(res)
        if q.get("t") == "wall":
            if q.get("key") != KEY: return self.send({"ok": False, "error": "key"})
            m = LIVE.get(q.get("lesson"), {}); cls = (q.get("cls") or "").upper(); out = []
            for i, st in m.items():
                if st.get("npl") and (not cls or st.get("cls") == cls):
                    out.append({"id": i, "name": st.get("name"), "cls": st.get("cls"), "q": st["npl"]["k"], "at": st["npl"].get("at", 0), "pad": PADS.get((q.get("lesson"), i, st["npl"]["k"]))})
            return self.send({"ok": True, "now": now_ms(), "pads": out})
        if q.get("t") == "watch":
            if q.get("key") != KEY: return self.send({"ok": False, "error": "key"})
            st = LIVE.get(q.get("lesson"), {}).get(q.get("id"))
            until = 0 if q.get("stop") else now_ms() + 25000
            if st is not None:
                w = st.setdefault("wt", {})
                if until: w[q["q"]] = until
                else: w.pop(q["q"], None)
            return self.send({"ok": True, "until": until})
        if q.get("t") == "classes":
            o = {}
            for r in CLASSES: o.setdefault(r["cls"], []).append(r["name"])
            return self.send({"ok": True, "classes": {k: sorted(v) for k, v in o.items()}})
        if q.get("t") == "codes":
            w = who(q)
            if not w or w["role"] == "leader": return self.send({"ok": False, "error": "key"})
            return self.send({"ok": True, "rows": code_rows(w)})
        def can(q):
            if q.get("key") == KEY: return True
            return any(r["cls"] == (q.get("cls") or "").upper() and nk(r["name"]) == nk(q.get("name")) and r["code"] == (q.get("code") or "").strip().lower() for r in CLASSES) if q.get("code") else False
        if q.get("t") == "links": return self.send({"ok": True, "links": LINKS})
        if q.get("t") == "pages" and os.path.exists("/tmp/bu/nopages"): return self.send({"ok": True, "hello": "old script"})
        if q.get("t") == "pages":
            try: man = json.load(open("/tmp/bu/dist/manifest.json")); return self.send({"ok": True, "pages": {k: v["v"] for k, v in man["files"].items()}})
            except Exception: return self.send({"ok": False, "pages": {}})
        if q.get("t") in ("lessonv", "lessonsrc"):  # the pages the loaders fetch (the real script reads them from the jw-maths repo)
            try: man = json.load(open("/tmp/bu/dist/manifest.json"))
            except Exception: man = None
            x = man and man["files"].get(q.get("id", ""))
            if q["t"] == "lessonv": return self.send({"ok": True, "v": x["v"], "built": man.get("built")} if x else {"ok": False, "error": "id"})
            b = open("/tmp/bu/dist/" + x["file"], "rb").read() if x else b""
            if os.path.exists("/tmp/bu/busy"):  # pretend the script is overloaded: an error page for the next N requests
                n = int(open("/tmp/bu/busy").read() or 0)
                if n > 0: open("/tmp/bu/busy", "w").write(str(n - 1)); b = b"<!DOCTYPE html><html><body>Service invoked too many times</body></html>"
            self.send_response(200); self.send_header("Content-Type", "text/plain; charset=utf-8"); self.send_header("Access-Control-Allow-Origin", "*"); self.end_headers(); self.wfile.write(b); return
        if q.get("t") == "errors":
            if (who(q) or {}).get("role") != "owner": return self.send({"ok": False, "error": "key"})
            return self.send({"ok": True, "rows": ERRORS[-1000:]})
        if q.get("t") == "auth" and AUTH_OFF["on"]:  # like the real site: the sign-in page never answers
            b = b"<!DOCTYPE html><html><body>nothing</body></html>"; self.send_response(200); self.send_header("Content-Type", "text/html"); self.end_headers(); self.wfile.write(b); return
        if q.get("t") == "auth":  # the same page the real script makes
            op = q.get("op") if q.get("op") in ("read", "set", "out", "staff", "staffout") else "read"; rid = "".join(c for c in q.get("rid", "") if c.isalnum() or c == "_")[:24]; st = None; sf = None
            if op == "set" and q.get("code") and can({k: q.get(k) for k in ("cls","name","code")}):
                st = {"cls": q["cls"].upper(), "name": q["name"], "code": q["code"].strip(), "at": now_ms(), "until": min(int(float(q.get("until") or 0)), now_ms() + 86400000)}
            if op == "staff":
                w = who({"user": q.get("user"), "key": q.get("key")})
                if w: sf = {"user": w["user"], "key": q.get("key"), "role": w["role"], "name": w["name"], "at": now_ms(), "until": min(int(float(q.get("until") or 0)), now_ms() + 86400000)}
            J = lambda x: json.dumps(x).replace("<", "\\u003c")
            html = ('<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><script>(function () {' +
              'var K = "jw-signin", op = ' + J(op) + ', set = ' + J(st) + ', staff = ' + J(sf) + ', m = { jwSignin: 1, rid: ' + J(rid) + ', op: op, s: null, out: 0, staff: null, ok: true };' +
              'try { var v = JSON.parse(localStorage.getItem(K) || "{}") || {};' +
              ' if (op === "out") { v.s = null; v.out = Date.now(); } else if (op === "set") { if (set) v.s = set; else m.bad = 1; }' +
              ' else if (op === "staffout") v.staff = null; else if (op === "staff") { if (staff) v.staff = staff; else m.bad = 1; }' +
              ' if (v.s && !(v.s.until > Date.now())) v.s = null; if (v.staff && !(v.staff.until > Date.now())) v.staff = null;' +
              ' localStorage.setItem(K, JSON.stringify(v)); m.s = v.s || null; m.out = v.out || 0; m.staff = v.staff || null; } catch (e) { m.ok = false; }' +
              'var w = window; for (var i = 0; i < 10 && w !== w.parent; i++) { w = w.parent; try { w.postMessage(m, "*"); } catch (e) {} }' +
              '})();</script></body></html>')
            b = html.encode(); self.send_response(200); self.send_header("Content-Type", "text/html; charset=utf-8"); self.end_headers(); self.wfile.write(b); return
        if q.get("t") == "check": return self.send({"ok": bool(q.get("code")) and can({k: q.get(k) for k in ("cls","name","code")})})
        if q.get("t") == "whoami":
            w = who(q, True); return self.send(dict(ok=True, **w) if w else {"ok": False, "error": "key"})
        if q.get("t") == "settings": return self.send({"ok": True, "settings": SETTINGS})
        if q.get("t") == "visits":
            w = who(q)
            if not w: return self.send({"ok": False, "error": "key"})
            return self.send({"ok": True, "rows": [r for r in VISITS if may_see(w, r["cls"])], "settings": SETTINGS, "holidays": HOLS})
        if q.get("t") == "offtab":
            w = who(q)
            if not w: return self.send({"ok": False, "error": "key"})
            return self.send({"ok": True, "on": bool(SETTINGS.get("offtab")), "rows": [r for r in OFFT if may_see(w, r["cls"])]})
        if q.get("t") == "utests":
            w = who(q)
            if not w: return self.send({"ok": False, "error": "key"})
            return self.send({"ok": True, "rows": [{k: v for k, v in t.items() if k != "items"} for t in UTESTS if may_see(w, t["cls"])], "voids": [v for v in UVOIDS if may_see(w, v["cls"])]})
        if q.get("t") == "utest":
            t = next((x for x in UTESTS if x["id"] == q.get("id")), None)
            if not t: return self.send({"ok": False, "error": "id"})
            return self.send({"ok": True, "items": t["items"]})
        if q.get("t") == "__parent":
            SETTINGS["parentOn"] = True; EXTRA.setdefault(ekey(q.get("cls"), q.get("name")), {})["pcode"] = "pp1234"; return self.send({"ok": True})
        if q.get("t") == "mine":
            if not can_view(q): return self.send({"ok": False, "error": "code"})
            c, n = q["cls"].upper(), q["name"]; me = mine_of(c, n); parent = not can(q) and parent_ok(q)
            if not parent and not q.get("key") and q.get("ev") in ("in", "back"): visit(c, n, "Signed in" if q["ev"] == "in" else "Came back")
            reps = [r for r in REPLIES if me(r)]; notes = []
            for x in NOTES:
                if x["cls"] == c and (not x["name"] or nk(x["name"]) == nk(n)):
                    r = next((y for y in reps if y["id"] == x["id"]), None)
                    notes.append({"id": x["id"], "at": x["at"], "text": x["text"], "ask": x["ask"], "lesson": x.get("lesson", ""), "ink": bool(x.get("file")), "all": not x["name"], "reply": r["text"] if r else "", "replyAt": r["at"] if r else 0, "seen": r["seen"] if r else 0})
            if not parent and not q.get("key"):
                for x in notes:
                    if not x["seen"]:
                        r = next((y for y in REPLIES if y["id"] == x["id"] and me(y)), None)
                        if r: r["seen"] = now_ms()
                        else: REPLIES.append({"id": x["id"], "cls": c, "name": n, "text": "", "at": 0, "seen": now_ms()})
            bq = [dict({k: b[k] for k in ("id", "at", "lesson", "attempt", "qid", "q", "ans", "status", "fb", "markedAt")}, model="" if b["status"] == "waiting" else b["model"]) for b in BQ if me(b)]
            done = {}
            for b in BOOKS:
                rw = b["row"]
                if rw[3] != c: continue
                dd = done.setdefault(rw[5], {"at": rw[0], "who": set()}); dd["at"] = min(dd["at"], rw[0]); dd["who"].add(nk(rw[4]))
            cl = {l: {"at": v["at"], "n": len(v["who"])} for l, v in done.items() if len(v["who"]) >= 2}
            lv = EXTRA.get(c + "|" + nk(n), {}).get("level")
            due = {"level": rule_of(c)["level"] if lv is None else lv, "thr": rule_of(c)["thr"], "sets": [{"lesson": x["lesson"], "title": x["title"], "at": x["at"], "due": x["due"]} for x in SETS if x["cls"] == c and (c + "|" + nk(n) + "|" + x["lesson"]) not in EXCUSED]}
            rest = any(str(g).lower() == "rest breaks" for g in EXTRA.get(ekey(c, n), {}).get("groups", []))
            mst = [] if os.environ.get("OLD") else (self.mast("__rows", {"cls": c, "name": n}).get("rows") or [])
            return self.send({"ok": True, "mastery": mst, "rev": [r for r in REVS if r["cls"] == c and r["name"].lower() == n.lower()], "rest": rest, "due": due, "redo": [r for r in redo_of(c, n) if r["status"] in ("open", "done")], "parent": parent, "rows": [b["row"] for b in BOOKS if b["row"][3] == c and nk(b["row"][4]) == nk(n)], "stats": {b["row"][7]: json.dumps(b.get("stats")) for b in BOOKS if b["row"][3] == c and nk(b["row"][4]) == nk(n) and b.get("stats")}, "notes": notes, "bq": bq, "tests": [{k: t.get(k) for k in ("unit", "at", "score", "max", "inTime", "secs", "dg")} for t in UTESTS if t["cls"] == c and nk(t["name"]) == nk(n)], "links": LINKS, "settings": SETTINGS, "classLessons": cl, "qf": [dict(x, ink="1" if x.get("ink") else "") for x in QF if x["cls"] == c and nk(x["name"]) == nk(n) and x["kind"] != "ok"]})
        if q.get("t") == "staff":
            w = who(q)
            if not w: return self.send({"ok": False, "error": "key"})
            o = {}
            for x in CLASSES:
                if may_see(w, x["cls"]): o.setdefault(x["cls"], []).append(x["name"])
            see = lambda x: may_see(w, x["cls"])
            res = {"ok": True, "role": w["role"], "name": w["name"], "user": w["user"], "mustChange": bool(w.get("mc")), "classes": {k: sorted(v) for k, v in o.items()}, "settings": SETTINGS, "links": LINKS, "bq": [b for b in BQ if see(b)], "notes": [n for n in NOTES if see(n)], "replies": [r for r in REPLIES if see(r)], "groups": {k: v["groups"] for k, v in EXTRA.items() if may_see(w, k.split("|")[0])}, "stuck": [x for x in STUCK if see(x)], "qf": [dict(x, ink=x["ink"] if (x["kind"] == "fixans" and x["status"] == "waiting") else "") for x in QF if see(x)]}
            if w["role"] != "leader": res["pcodes"] = {k: v["pcode"] for k, v in EXTRA.items() if v.get("pcode") and may_edit(w, k.split("|")[0])}
            if w["role"] == "owner": res["mail"] = dict(MAIL, me="owner@gmail.com")
            if w["role"] == "owner": res["accounts"] = [{"user": a["u"], "name": a["name"], "role": a["role"], "at": 1, "email": a.get("e", ""), "mc": a.get("mc", 0)} for a in ACCOUNTS]; res["owners"] = OWNERS; res["allClasses"] = sorted({x["cls"] for x in CLASSES})
            return self.send(res)
        if q.get("t") == "noteink":
            x = next((y for y in NOTES if y["id"] == q.get("id")), None)
            if not x or not x.get("file"): return self.send({"ok": False, "error": "id"})
            mine = x["cls"] == (q.get("cls") or "").upper() and (not x["name"] or nk(x["name"]) == nk(q.get("name"))) and can_view({"cls": q.get("cls"), "name": q.get("name"), "code": q.get("code"), "pcode": q.get("pcode")})
            if not may_see(who(q), x["cls"]) and not mine: return self.send({"ok": False, "error": "code"})
            return self.send({"ok": True, "ink": NOTEINK[x["file"]]})
        if q.get("t") == "bqink":
            b = next((x for x in BQ if x["id"] == q.get("id")), None)
            if not b: return self.send({"ok": False, "error": "id"})
            if not may_see(who(q), b["cls"]) and not can_view({"cls": b["cls"], "name": b["name"], "code": q.get("code"), "pcode": q.get("pcode")}): return self.send({"ok": False, "error": "code"})
            return self.send({"ok": True, "data": BQINK[b["id"]]})
        if q.get("t") == "analysis":
            w = who(q)
            if not w: return self.send({"ok": False, "error": "key"})
            best = {}
            for b in BOOKS:
                r = b["row"]; draft = str(r[8]).startswith("In progress"); k = (r[3], nk(r[4]), r[5]); cur = best.get(k)
                if not cur or (cur["draft"] and not draft) or (cur["draft"] == draft and r[0] > cur["at"]): best[k] = {"draft": draft, "at": r[0], "b": b}
            ch = []
            for k, v in best.items():
                if not may_see(w, k[0]): continue
                r = v["b"]["row"]; st = json.loads(json.dumps(v["b"].get("stats"))) if v["b"].get("stats") else None
                if st:
                    for key in ("los", "exit", "dn"):
                        for o2 in st.get(key) or []: o2.pop("look", None)
                    if isinstance(st.get("fb"), list): st["fb"] = len(st["fb"])
                ch.append({"cls": r[3], "name": r[4], "unit": r[1], "unitTitle": r[2], "lesson": r[5], "title": r[6], "at": v["at"], "handed": not v["draft"], "summary": r[8], "stats": st})
            o = {}
            for x in CLASSES:
                if may_see(w, x["cls"]): o.setdefault(x["cls"], []).append(x["name"])
            see = lambda x: may_see(w, x["cls"])
            return self.send({"ok": True, "at": now_ms(), "classes": {k: sorted(v) for k, v in o.items()}, "groups": {k: v["groups"] for k, v in EXTRA.items() if may_see(w, k.split("|")[0])}, "links": LINKS, "chapters": ch, "settings": SETTINGS, "holidays": HOLS,
                "rev": [r for r in REVS if see(r)], "tags": [dict(x) for x in TAGS if see(x)], "bq": [{k: b[k] for k in ("cls", "name", "lesson", "attempt", "status", "at", "markedAt", "auto")} for b in BQ if see(b)], "notes": [{"cls": x["cls"], "name": x["name"], "at": x["at"], "ask": x["ask"]} for x in NOTES if see(x)], "replies": [{"cls": x["cls"], "name": x["name"], "at": x["at"], "answered": bool(x["text"])} for x in REPLIES if see(x)]})
        if q.get("t") == "roster":
            w = who(q)
            if not w: return self.send({"ok": False, "error": "key"})
            return self.send({"ok": True, "role": w["role"], "user": w["user"], "classes": roster_for(w)})
        if q.get("t") == "shelf":
            w = who(q)
            if not w: return self.send({"ok": False, "error": "key"})
            return self.send({"ok": True, "rows": [b["row"] for b in BOOKS if may_see(w, b["row"][3])]})
        if q.get("t") == "mybooks":
            if not can_view(q): return self.send({"ok": False, "error": "code"})
            return self.send({"ok": True, "rows": [b["row"] for b in BOOKS if b["row"][3] == q["cls"].upper() and nk(b["row"][4]) == nk(q["name"])]})
        if q.get("t") == "outstanding":
            w = who(q)
            if not w: return self.send({"ok": False, "error": "key"})
            cl = {}
            for r in CLASSES:
                if may_see(w, r["cls"]): cl.setdefault(r["cls"], []).append(r["name"])
            sets = [x for x in SETS if x["cls"] in cl]; have = {(x["cls"], x["lesson"]) for x in sets}
            byL = {}
            for b in BOOKS:
                r = b["row"]
                if str(r[8]).startswith("In progress") or r[3] not in cl: continue
                d = byL.setdefault((r[3], str(r[5]).upper()), {}); n = nk(r[4]); d[n] = min(d.get(n, r[0]), r[0])
            for (c, L), d in byL.items():
                half = len(cl[c]) // 2 + 1; ts = sorted(d.values())
                if (c, L) in have or (c + "|" + L) in SKIPPED or len(ts) < half: continue
                sets.append({"id": "t:" + c + "|" + L, "at": ts[half - 1], "cls": c, "lesson": L, "title": "", "unit": "", "due": next_monday(ts[half - 1]), "by": "most of the class handed in", "auto": "handed"})
            want = {(x["cls"], x["lesson"]) for x in sets}
            latest = {}; hand = {}
            for b in BOOKS:
                r = b["row"]
                if (r[3], str(r[5]).upper()) not in want: continue
                k = (r[3], nk(r[4]), str(r[5]).upper()); dr = str(r[8]).startswith("In progress")
                if k not in latest or r[0] > latest[k]["row"][0]: latest[k] = b
                if not dr: h = hand.setdefault(k, [0, 0]); h[0] += 1; h[1] = max(h[1], r[0])
            def rq(st):
                if not st: return []
                if st.get("req"): return st["req"]
                return [[x["k"], 1 if x["r"] else 0, 1 if x["r"] in (1, 2) else 0 if x["r"] == 3 else -1, "s" if x["k"].startswith("tp-") else "a"] for x in st.get("qs", []) if re.match(r"^(cc\d|a\d|tp-|exA)", x["k"])]
            work = [{"cls": b["row"][3], "name": b["row"][4], "lesson": str(b["row"][5]).upper(), "at": b["row"][0], "handed": hand.get(k, [0, 0])[0], "handedAt": hand.get(k, [0, 0])[1], "v": (b.get("stats") or {}).get("v", 0), "req": rq(b.get("stats"))} for k, b in latest.items()]
            studs = {c: [{"name": n, "level": EXTRA.get(c + "|" + nk(n), {}).get("level")} for n in sorted(ns)] for c, ns in cl.items()}
            mk = {}
            for k, v in MARKS.items():
                if k.split("|")[0] in cl: mk[k] = v
            rdo = [{"cls": r["cls"], "name": r["name"], "lesson": str(r["lesson"]).upper(), "at": r["at"], "parts": r["parts"], "auto": 1 if str(r.get("by", "")).startswith("auto") else 0} for r in REDO if r["status"] == "open" and r["cls"] in cl]
            return self.send({"dn": {c: {"reteach": [{"src": "U11-L10|a0-yellow-1", "title": "Interior and exterior angles of regular polygons", "label": "L.O.1 yellow Q2", "pct": 55, "shown": 3}] if c == "8X2" else [], "active": 3, "secured": 2, "done": 1} for c in cl}, "ok": True, "now": now_ms(), "autoLast": AUTOLAST.get("x"), "redo": rdo, "canEdit": [c for c in cl if may_edit(w, c)], "rules": {c: rule_of(c) for c in cl}, "holidays": HOLS, "sets": sets, "students": studs, "work": work, "excused": [e for e in EXCUSED if e.split("|")[0] in cl], "marks": mk, "links": [{"id": l.get("id"), "title": l.get("title", ""), "unit": l.get("unit", ""), "url": l.get("url", "")} for l in LINKS]})
        if q.get("t") == "qview":
            w = who(q); c = (q.get("cls") or "").upper(); key = q.get("q"); les = q.get("lesson")
            if not may_see(w, c): return self.send({"ok": False, "error": "key"})
            rows = []
            for r in sorted([r for r in CLASSES if r["cls"] == c], key=lambda r: r["name"]):
                sv = SAVES.get((les, c + "|" + nk(r["name"])))
                try: st = json.loads(sv["st"]) if sv and sv.get("st") else {}
                except Exception: st = {}
                b = st.get(key) or None; npd = st.get("np") or {}; fb = st.get("npFb") or {}
                rows.append({"name": r["name"], "level": EXTRA.get(c + "|" + nk(r["name"]), {}).get("level"), "excused": (c + "|" + nk(r["name"]) + "|" + les.upper()) in EXCUSED, "at": sv.get("at", 0) if sv else 0, "q": b, "cur": st.get(key + "~" + str(b["ver"])) if b and b.get("ver") else None, "twin": st.get(key + "~t"), "np": npd.get(key), "npt": npd.get(key + "~t"), "fb": fb.get(key), "fbt": fb.get(key + "~t"), "set": st.get("npSet"), "mark": MARKS.get(c + "|" + nk(r["name"]) + "|" + les.upper(), {}).get(key)})
            return self.send({"ok": True, "rule": rule_of(c), "rows": rows, "canEdit": may_edit(w, c)})
        if q.get("t") == "chapterv":
            b = next((x for x in BOOKS if x["row"][7] == q.get("id")), None)
            if not b: return self.send({"ok": False, "error": "id"})
            return self.send({"ok": True, "html": b["html"]})
        if q.get("t") == "tags":
            w = who(q)
            if not w: return self.send({"ok": False, "error": "key"})
            L = (q.get("lesson") or "").upper(); k = q.get("q") or ""
            return self.send({"ok": True, "tags": [dict(x, name=x["name"] if may_edit(w, x["cls"]) else "") for x in TAGS if x["lesson"] == L and (not k or x["k"] == k)]})
        if q.get("t") == "rldump": return self.send({"ok": True, "log": RELEARNLOG, "redo": REDO, "qf": [x for x in QF if x["kind"] in ("relearn", "redo")]})
        if q.get("t") == "dnlog": return self.send({"ok": True, "log": DNLOG, "def": DNMODE})
        if q.get("t") == "dnset":
            cls = (q.get("cls") or "").upper(); L = (q.get("lesson") or "").upper()
            x = DNS.get((cls, L)) or dn_make(cls, L, "")
            return self.send(dict({"ok": True, "cls": cls, "def": DNMODE.get(cls, "spaced")}, **x))
        if q.get("t") == "mtget":
            if q.get("code") and not can_view(q): return self.send({"ok": False, "error": "code"})
            return self.send({"ok": True, "tags": [x for x in TAGS if x["cls"] == (q.get("cls") or "").upper() and nk(x["name"]) == nk(q.get("name")) and x["lesson"] == (q.get("lesson") or "").upper()]})
        if q.get("t") == "qfb":
            if not can_view(q): return self.send({"ok": False, "error": "code"})
            return self.send({"ok": True, "fb": [{"id": x["id"], "k": x["k"], "at": x["at"], "text": x["text"], "ink": x["ink"]} for x in QF if x["cls"] == (q.get("cls") or "").upper() and nk(x["name"]) == nk(q.get("name")) and x["lesson"] == (q.get("lesson") or "").upper() and x["kind"] == "fb"]})
        if q.get("t") == "book":
            if not can_view(q): return self.send({"ok": False, "error": "key" if q.get("key") else "code"})
            rows = [b for b in BOOKS if b["row"][1] == q.get("unit") and b["row"][3] == (q.get("cls") or "").upper() and nk(b["row"][4]) == nk(q.get("name"))]
            by = {}
            for b in rows:
                k = b["row"][5]; e = by.setdefault(k, {"n": 0, "at": [], "b": None}); e["n"] += 1; e["at"].append(b["row"][0])
                if not e["b"] or b["row"][0] > e["b"]["row"][0]: e["b"] = b
            import re as _re
            num = lambda l: int((_re.search(r"(\d+)\D*$", l) or [0, 0])[1]) if _re.search(r"(\d+)\D*$", l) else 0
            vers = lambda k: [{"id": b["row"][7], "at": b["row"][0], "summary": b["row"][8], "draft": False, "stats": b.get("stats")} for b in sorted([x for x in rows if x["row"][5] == k], key=lambda x: x["row"][0])]
            ch = [{"lesson": k, "title": e["b"]["row"][6], "at": e["b"]["row"][0], "times": sorted(e["at"]), "summary": e["b"]["row"][8], "html": e["b"]["html"], "stats": e["b"].get("stats"), "id": e["b"]["row"][7], "versions": vers(k), "qf": [x for x in QF if x["cls"] == (q.get("cls") or "").upper() and nk(x["name"]) == nk(q.get("name")) and x["lesson"] == k.upper() and x["kind"] in ("fb", "fix", "redo", "ok", "fixans", "fixmark", "reply", "replyseen", "redoans")]} for k, e in sorted(by.items(), key=lambda kv: num(kv[0]))]
            if who(q):
                for c_ in ch: c_["cs"] = class_stats((q.get("cls") or "").upper(), c_["lesson"])
            return self.send({"ok": True, "unit": q.get("unit"), "unitTitle": rows[0]["row"][2] if rows else "", "cls": (q.get("cls") or "").upper(), "name": q.get("name"), "chapters": ch, "redo": [r for r in redo_of(q.get("cls") or "", q.get("name")) if r["status"] != "replaced"], "canSet": may_edit(who(q), q.get("cls")), "hist": history_of((q.get("cls") or "").upper(), q.get("name")) if who(q) else []})
        if q.get("t") == "dump": return self.send({"live": LIVE, "handins": HANDINS, "marked": MARKED})
        self.send({"ok": True})
    def rt_post(self, d):
        p = d.get("path", ""); v = d.get("v")
        if p.startswith("t/") and v != KEY: return self.send({"denied": 1})
        if d.get("op") == "update":
            for k, x in (v or {}).items(): rt_set(p + "/" + k, x)
        else: rt_set(p, v)
        rt_prune(RTDB); return self.send({"ok": 1})
    def do_POST(self):
        d = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
        if urlparse(self.path).path.endswith("/rt"): return self.rt_post(d)
        if os.environ.get("SCRIPT_DELAY") and urlparse(self.path).path.endswith("/exec"): import time as _t; _t.sleep(float(os.environ["SCRIPT_DELAY"]))
        if d.get("t") in ("mjudge", "mcheck", "mbackfill", "mrebuild"):
            w = who(d) if d.get("key") else None
            if d["t"] != "mcheck" and not w: return self.send({"ok": False, "error": "key"})
            a = dict(d); a["role"] = w["role"] if w else ""
            if not w: a.pop("key", None)
            return self.send(self.mast({"mjudge": "masteryJudge", "mcheck": "masteryCheck", "mbackfill": "masteryBackfill", "mrebuild": "masteryRebuild"}[d["t"]], a))
        if d.get("t") in ("gapans", "gaprm", "gaptarget", "gapthr"):
            w = who(d) if d.get("key") else None
            if d["t"] in ("gaptarget", "gapthr") and not w: return self.send({"ok": False, "error": "key"})
            a = dict(d); a["role"] = w["role"] if w else ""
            if not w: a.pop("key", None)
            return self.send(self.mast({"gapans": "gapAnswer", "gaprm": "gapRemove", "gaptarget": "gapSetTarget", "gapthr": "gapSetThr"}[d["t"]], a))
        if d.get("t") == "rev" and not d.get("key"): self.mast("revSave", d)
        if d.get("t") == "utest": self.mast("utSubmit", d)
        if d.get("t") == "relearn": self.mast("relearnSave", d)
        if d.get("t") == "handin" and isinstance(d.get("chapter"), dict): self.mast("__handin", {"cls": d.get("cls"), "name": d.get("name"), "lesson": d.get("lesson"), "stats": d["chapter"].get("stats") or {}})
        if d.get("t") == "handin" and isinstance(d.get("chapter"), dict): self.mast("__gaphandin", {"cls": d.get("cls"), "name": d.get("name"), "lesson": d.get("lesson"), "stats": d["chapter"].get("stats") or {}})
        if d.get("t") in ("beat", "bye"):
            import datetime as _dt
            def school_at(ms):
                t = _dt.datetime.fromtimestamp(ms / 1000); h = SETTINGS.get("hours", {}).get(str(t.isoweekday()))
                if t.isoweekday() > 5 or not h or len(h) != 2: return False
                hm = t.strftime("%H:%M"); day = t.strftime("%Y-%m-%d")
                return h[0] <= hm < h[1] and not any(x["from"] <= day <= x.get("to", x["from"]) for x in HOLS)
            offok = [int(e.get("t0", 0)) for e in (d.get("off") or [])]
            if d.get("off") and SETTINGS.get("offtab") and any(x["cls"] == d["cls"].upper() and nk(x["name"]) == nk(d["name"]) and x["code"] == d.get("code") for x in CLASSES):
                for e in d["off"]:
                    if e.get("k") in ("tab", "lid", "win") and school_at(e["t0"]): OFFT.append({"at": e["t0"], "cls": d["cls"].upper(), "name": d["name"], "lesson": d["lesson"], "sec": e.get("sec", ""), "k": e["k"], "secs": round((e["t1"] - e["t0"]) / 1000), "q": e.get("q", ""), "nw": bool(e.get("nw"))})
            offon = bool(SETTINGS.get("offtab")) and school_at(time.time() * 1000)
            m = LIVE.setdefault(d["lesson"], {}); i = d["cls"].upper() + "|" + d["name"]; now = int(time.time()*1000)
            if d["t"] == "bye":
                if i in m:
                    if not m[i].get("left"): visit(d["cls"].upper(), d["name"], "Closed lesson", d["lesson"], (now - m[i].get("st", m[i]["at"])) / 60000)
                    m[i]["left"] = now
            else:
                was = m.get(i, {}); fresh = not was.get("at") or was.get("left") or now - was["at"] > 20 * 60000
                if fresh: visit(d["cls"].upper(), d["name"], "Opened lesson", d["lesson"])
                m[i] = {"st": now if fresh else was.get("st", was.get("at")), **{k: d.get(k) for k in ("name","vis","focus","idle","sec","bu","r","w","help","np","vq","vqt","ty","npo")}, "cls": d["cls"].upper(), "at": now, "left": 0, "ack": was.get("ack", 0), "fbi": was.get("fbi", {}), "wt": was.get("wt", {}), "npl": d.get("npl") or was.get("npl"), "mc": d.get("mc") or {}, "wd": d.get("wd") or {}, "int": was.get("int", 0)}
                if d.get("ans") is not None: ANS[(d["lesson"], i)] = d["ans"]
                gb = GBALL.get(d["lesson"]); s2 = GBS.get((d["lesson"], gb)) if gb else None
                if s2 and s2["on"]:
                    if i not in s2["mem"] and i not in s2.get("out", []): s2["mem"].append(i)
                    if i in s2["mem"] and not m[i].get("int"): m[i]["int"] = gb
            wt = {k: v for k, v in (m.get(i, {}).get("wt") or {}).items() if v > now}
            rv = REV.get(d["lesson"], {}); rev = {q: v["at"] for q, v in rv.items() if not v["cls"] or v["cls"] == d["cls"].upper()}
            dnx = DNS.get((d["cls"].upper(), d["lesson"].upper())); return self.send({"dnv": dnx["made"] if dnx else 0, "ok": True, "mt": MT.get((d["lesson"].upper(), i.upper().split("|")[0] + "|" + d["name"]), 0), "offon": offon, "offok": offok, "ack": m.get(i, {}).get("ack", 0), "fb": m.get(i, {}).get("fbi", {}), "wt": wt, "rev": rev, "int": m.get(i, {}).get("int", 0), "mon": {"on": 1 if MON.get(d["lesson"], {}).get("until", 0) > now else 0, "me": 1 if MON.get(d["lesson"], {}).get("until", 0) > now and MON.get(d["lesson"], {}).get("focus") == i else 0}, "now": now})
        if d.get("t") == "mon":
            if d.get("key") != KEY: return self.send({"ok": False, "error": "key"})
            MON[d["lesson"]] = {"until": int(time.time()*1000) + 40000 if d.get("on") else 0, "focus": d.get("focus") or ""}; return self.send({"ok": True})
        if d.get("t") == "mv":
            i = d["cls"].upper() + "|" + d["name"]; mo = MON.get(d["lesson"], {})
            if mo.get("focus") != i: return self.send({"ok": True, "stop": 1})
            MV[(d["lesson"], i)] = {"v": d.get("v"), "st": d.get("st"), "at": int(time.time()*1000)}; return self.send({"ok": True})
        if d.get("t") == "gb":
            if d.get("key") != KEY: return self.send({"ok": False, "error": "key"})
            L2, b = d["lesson"], d["b"]; m = LIVE.get(L2, {}); ids = d.get("ids") or []
            ses = GBS.get((L2, b))
            if d.get("op") == "start":
                ses = GBS[(L2, b)] = {"mode": "collab" if d.get("mode") == "collab" else "copy", "mem": [], "on": 1, "bg": str(d.get("bg") or ""), "title": d.get("title") or "", "nom": [], "out": [], "all": 1 if d.get("all") else 0}
                if d.get("all"): GBALL[L2] = b
            if not ses: return self.send({"ok": False, "error": "no board"})
            if d.get("op") in ("start", "add"):
                for i in ids:
                    if i not in m: continue
                    if i not in ses["mem"]: ses["mem"].append(i)
                    m[i]["int"] = b
            if d.get("op") == "remove":
                for i in ids:
                    ses["mem"] = [x for x in ses["mem"] if x != i]
                    if i in m and m[i].get("int") == b: m[i]["int"] = 0
            if d.get("op") == "mode": ses["mode"] = "collab" if d.get("mode") == "collab" else "copy"
            if d.get("op") == "nom":
                for i in ids:
                    ses["nom"] = [x for x in ses["nom"] if x != i]
                    if d.get("on") and i in ses["mem"]: ses["nom"].append(i)
            if d.get("op") == "end":
                ses["on"] = 0
                if GBALL.get(L2) == b: GBALL.pop(L2)
                for i in ses["mem"]:
                    if i in m and m[i].get("int") == b: m[i]["int"] = 0
            if d.get("op") == "wipe":
                for i in ids:
                    if i in ses["mem"]: GB[(L2, b, "s:"+i)] = "w%d|[]" % now_ms()
            return self.send({"ok": True, "mode": ses["mode"], "mem": ses["mem"], "nom": ses.get("nom", [])})
        if d.get("t") == "gbw":
            L2, b, data = d["lesson"], d["b"], d.get("data", "")
            if len(data) > 95000: return self.send({"ok": False, "error": "big"})
            ses = GBS.get((L2, b))
            if not ses or not ses["on"]: return self.send({"ok": False, "error": "ended"})
            if d.get("key"):
                if d["key"] != KEY: return self.send({"ok": False, "error": "key"})
                w = d.get("who", ""); n = w if w in ("t", "o") or (w.startswith("p:") and w[2:] in ses["mem"]) else ""
            else:
                me = d["cls"].upper() + "|" + d["name"]
                if me not in ses["mem"]: return self.send({"ok": False, "error": "ended"})
                n = ("c:" + me) if d.get("who") == "c" and me in ses.get("nom", []) else ("s:" + me)
            if not n: return self.send({"ok": False})
            at = now_ms(); GB[(L2, b, n)] = "%d|%s" % (at, data); return self.send({"ok": True, "at": str(at)})
        if d.get("t") == "reveal":
            if d.get("key") != KEY: return self.send({"ok": False, "error": "key"})
            rv = REV.setdefault(d["lesson"], {})
            if d.get("on"): rv[d["q"]] = {"at": now_ms(), "cls": (d.get("cls") or "").upper()}
            else: rv.pop(d["q"], None)
            return self.send({"ok": True})
        if d.get("t") == "np":
            PADS[(d["lesson"], d["cls"].upper() + "|" + d["name"], d["q"])] = {"label": d.get("label"), "data": d.get("data")}; return self.send({"ok": True})
        if d.get("t") == "fb":
            if d.get("key") != KEY: return self.send({"ok": False, "error": "key"})
            fb = dict(d["fb"]); fb["at"] = int(time.time()*1000); fb["final"] = 1 if d.get("final") else 0; FBS[(d["lesson"], d["id"], d["q"])] = fb
            st = LIVE.get(d["lesson"], {}).get(d["id"]); 
            if st is not None:
                st.setdefault("fbi", {})[d["q"]] = fb["at"]; w = st.setdefault("wt", {})
                if d.get("final"): w.pop(d["q"], None)
                else: w[d["q"]] = now_ms() + 25000
                if d.get("final") and st.get("help") and d.get("label") and st["help"].get("q") == d["label"][:80]: st["ack"] = now_ms()
            return self.send({"ok": True})
        if d.get("t") == "marked":
            MARKED.append({k: d.get(k) for k in ("lesson","name","cls","q","label","marks","words")} | {"imgLen": len(d.get("img",""))}); return self.send({"ok": True})
        if d.get("t") in ("save", "draft"):
            ok = any(r["cls"] == (d.get("cls") or "").upper() and nk(r["name"]) == nk(d.get("name")) and r["code"] == (d.get("code") or "").strip().lower() for r in CLASSES)
            if not ok: return self.send({"ok": False, "error": "code"})
            k = (d["lesson"], d["cls"].upper() + "|" + nk(d["name"]))
            if d["t"] == "save": SAVES[k] = {"at": d.get("at"), "st": d.get("st"), "wb": d.get("wb")}
            else:
                DRAFTS[k] = DRAFTS.get(k, 0) + 1; ch = d.get("chapter") or {}
                if ch.get("html"):
                    BOOKS[:] = [b for b in BOOKS if not (str(b["row"][8]).startswith("In progress") and b["row"][3] == d["cls"].upper() and nk(b["row"][4]) == nk(d["name"]) and b["row"][5] == d["lesson"])]
                    BOOKS.append({"row": [now_ms(), ch.get("unit"), ch.get("unitTitle"), d["cls"].upper(), " ".join(d["name"].split()), d["lesson"], ch.get("title"), "DRAFT%d" % len(BOOKS), "In progress · " + ch.get("summary", "")], "html": ch["html"], "stats": ch.get("stats")})
            return self.send({"ok": True})
        if d.get("t") == "rename":
            to, tc = flip(d.get("to")), (d.get("toCls") or d["cls"]).upper(); w = who(d)
            if not may_edit(w, d["cls"]) or not may_edit(w, tc): return self.send({"ok": False, "error": "key"})
            if any(r["cls"] == tc and nk(r["name"]) == nk(to) and not (r["cls"] == d["cls"] and nk(r["name"]) == nk(d["name"])) for r in CLASSES): return self.send({"ok": False, "error": "taken"})
            for r in CLASSES:
                if r["cls"] == d["cls"] and nk(r["name"]) == nk(d["name"]):
                    for b in BOOKS:
                        if b["row"][3] == r["cls"] and nk(b["row"][4]) == nk(r["name"]): b["row"][3], b["row"][4] = tc, to
                    r["cls"], r["name"] = tc, to
            return self.send({"ok": True, "rows": [x for x in CLASSES if may_edit(w, x["cls"])]})
        if d.get("t") == "authoff": AUTH_OFF["on"] = bool(d.get("on")); return self.send({"ok": True})
        if d.get("t") == "err":
            ERRORS.append({"at": now_ms(), "where": str(d.get("where", ""))[:40], "v": str(d.get("v", ""))[:20], "msg": str(d.get("msg", ""))[:300], "detail": str(d.get("detail", ""))[:1200], "who": str(d.get("who", ""))[:60], "ua": str(d.get("ua", ""))[:200]}); return self.send({"ok": True})
        if d.get("t") == "errclear":
            if (who(d) or {}).get("role") != "owner": return self.send({"ok": False, "error": "key"})
            ERRORS.clear(); return self.send({"ok": True})
        if d.get("t") == "refresh":
            if (who(d) or {}).get("role") != "owner": return self.send({"ok": False, "error": "key"})
            return self.send({"ok": True, "manifest": json.load(open("/tmp/bu/dist/manifest.json"))})
        if d.get("t") == "loadsetup":
            if (who(d) or {}).get("role") != "owner": return self.send({"ok": False, "error": "key"})
            CLASSES[:] = [x for x in CLASSES if x["cls"] != "ZZLOAD"]; st = [{"cls": "ZZLOAD", "name": "Student%02d, Test" % i, "code": "zz-%d" % i} for i in range(1, int(d.get("n") or 30) + 1)]
            CLASSES.extend(st); return self.send({"ok": True, "students": st})
        if d.get("t") == "loadclean":
            if (who(d) or {}).get("role") != "owner": return self.send({"ok": False, "error": "key"})
            CLASSES[:] = [x for x in CLASSES if x["cls"] != "ZZLOAD"]; BOOKS[:] = [b for b in BOOKS if b["row"][3] != "ZZLOAD"]; return self.send({"ok": True, "folders": 3})
        if d.get("t") == "seed":  # tests only: lessons already handed in, with their results
            for b in d.get("books", []): BOOKS.append(b)
            for t in d.get("utests", []): UTESTS.append(t)
            return self.send({"ok": True})
        if d.get("t") == "accounts":
            if (who(d) or {}).get("role") != "owner": return self.send({"ok": False, "error": "key"})
            old = {a["u"]: a for a in ACCOUNTS}; seen = set(); new = []
            for a in d.get("accounts", []):
                u, key = cu(a.get("user")), str(a.get("key") or "").strip(); was = old.get(u)
                if not u or u == OWNER["user"] or u in seen: return self.send({"ok": False, "error": "user", "user": u or "(empty)"})
                seen.add(u)
                if not was and not key: return self.send({"ok": False, "error": "newkey", "user": u})
                if key and (not kok(key) or key == KEY): return self.send({"ok": False, "error": "keyshort", "user": u})
                salt = uuid.uuid4().hex if key else was["s"]
                new.append({"u": u, "name": (a.get("name") or u)[:60], "role": "teacher" if a.get("role") == "teacher" else "leader", "s": salt, "h": hk(salt, key) if key else was["h"], "e": (a.get("email") or "").lower(), "mc": 1 if key else (was or {}).get("mc", 0), "at": 1})
            ACCOUNTS[:] = new
            for c in list(OWNERS):
                if not any(x["u"] == OWNERS[c] and x["role"] == "teacher" for x in new): del OWNERS[c]
            for c, u in (d.get("owners") or {}).items():
                u = cu(u)
                if not u or u == OWNER["user"]: OWNERS.pop(c.upper(), None)
                elif any(x["u"] == u and x["role"] == "teacher" for x in new): OWNERS[c.upper()] = u
            return self.send({"ok": True, "accounts": [{"user": a["u"], "name": a["name"], "role": a["role"], "at": 1, "email": a.get("e", ""), "mc": a.get("mc", 0)} for a in new], "owners": OWNERS})
        if d.get("t") == "stuck":
            if not can(d): return self.send({"ok": False, "error": "code"})
            c = (d.get("cls") or "").upper(); hit = [x for x in STUCK if x["cls"] == c and nk(x["name"]) == nk(d.get("name")) and x["lesson"] == d.get("lesson") and x["k"] == d.get("k") and x["status"] == "open"]
            if hit: hit[0]["n"] = max(hit[0]["n"], int(d.get("n") or 0)); hit[0]["at"] = int(time.time() * 1000); return self.send({"ok": True, "id": hit[0]["id"]})
            STUCK.append({"id": "s%d" % (len(STUCK) + 1), "at": int(time.time() * 1000), "cls": c, "name": d.get("name"), "lesson": d.get("lesson"), "q": d.get("q", ""), "n": int(d.get("n") or 0), "status": "open", "seen": 0, "k": d.get("k")})
            return self.send({"ok": True, "id": STUCK[-1]["id"]})
        if d.get("t") == "qact":
            w = who(d); c = (d.get("cls") or "").upper()
            if not may_edit(w, c): return self.send({"ok": False, "error": "key"})
            kind = d.get("kind"); i = uuid.uuid4().hex[:12]; k = re.sub(r"[^\w~-]", "", str(d.get("k") or ""))[:60]; L = (d.get("lesson") or "").upper()
            if kind == "done":
                for kk in (d.get("keys") or []): QF.append({"at": int(time.time() * 1000), "cls": c, "name": d.get("name"), "lesson": L, "ch": "", "k": re.sub(r"[^\w~-]", "", str(kk))[:60], "kind": "done", "text": "", "ink": "", "by": "owner", "id": uuid.uuid4().hex[:12], "status": "", "q": "", "a": ""})
                return self.send({"ok": True, "qf": [x for x in QF if x["cls"] == c and nk(x["name"]) == nk(d.get("name")) and x["lesson"] == L]})
            if kind == "replyseen":
                for x in QF:
                    if x["id"] == d.get("of") and x["kind"] == "reply": x["status"] = "seen"
            if kind in ("skipok", "skipno"):
                for x in QF:
                    if x["id"] == d.get("of") and x["kind"] == "skip": x["status"] = "allowed" if kind == "skipok" else "refused"
            if kind == "fixmark":
                was_redo = False
                for x in QF:
                    if x["id"] == d.get("of") and x["kind"] in ("fix", "redo"): x["status"] = "done" if d.get("right") else "open"; was_redo = was_redo or x["kind"] == "redo"
                    if x["id"] == d.get("ans") and x["kind"] in ("fixans", "redoans"): x["status"] = "marked"
                if was_redo and d.get("right"):
                    for r in REDO:
                        if r["cls"] == c and nk(r["name"]) == nk(d.get("name")) and r["lesson"] == L and r["status"] == "open" and ("q:" + k) in r["parts"]:
                            r["parts"] = [p_ for p_ in r["parts"] if p_ != "q:" + k]
                            if not r["parts"]: r["status"] = "done"; r["done"] = now_ms()
            QF.append({"at": now_ms(), "cls": c, "name": d.get("name"), "lesson": L, "ch": str(d.get("ch") or d.get("of") or ""), "k": k, "kind": kind, "text": d.get("text", ""), "ink": d.get("ink", ""), "by": w["user"], "id": i, "status": "open" if kind == "fix" else (("right" if d.get("right") else "wrong") if kind == "fixmark" else ""), "q": d.get("q", ""), "a": d.get("a", "")})
            if kind == "redo" and d.get("from"):
                for x in QF:
                    if x["id"] == d.get("from") and x["kind"] == "fix": x["status"] = "relearn"
                    if d.get("ans") and x["id"] == d.get("ans") and x["kind"] == "fixans": x["status"] = "marked"
            if kind == "redo":
                op = next((r for r in redo_of(c, d.get("name")) if r["lesson"] == L and r["status"] == "open"), None)
                parts = (op["parts"] if op and "all" not in op["parts"] else []) + ["q:" + k]
                if op: op["status"] = "replaced"
                REDO.append({"id": uuid.uuid4().hex[:12], "at": now_ms(), "cls": c, "name": d.get("name"), "lesson": L, "title": d.get("title", ""), "parts": ["all"] if (op and "all" in op["parts"]) else list(dict.fromkeys(parts)), "note": "Have another go at this question. Your working and my feedback are on your notepad.", "status": "open", "done": 0, "labels": dict((op or {}).get("labels") or {}, **{"q:" + k: d.get("label", k), "_push": "1" if rule_of(c)["relearnPush"] else "0"})})
            return self.send({"ok": True, "id": i, "qf": [x for x in QF if x["cls"] == c and nk(x["name"]) == nk(d.get("name")) and x["lesson"] == L]})
        if d.get("t") == "_redo": REDO.append(d["row"]); QF.extend(d.get("qf") or []); return self.send({"ok": True})
        if d.get("t") == "relearn":
            c = (d.get("cls") or "").upper(); L = (d.get("lesson") or "").upper(); k = d.get("k", ""); st = "stuck" if d.get("status") == "stuck" else "done"
            QF.append({"id": uuid.uuid4().hex[:12], "at": now_ms(), "cls": c, "name": d.get("name"), "lesson": L, "ch": "", "k": k, "kind": "relearn", "text": d.get("text", ""), "status": st, "q": d.get("q", ""), "a": d.get("a", ""), "ink": ""})
            RELEARNLOG.append(d)
            if st == "done":
                for x in QF:
                    if x["kind"] == "redo" and x["cls"] == c and nk(x["name"]) == nk(d.get("name")) and x["lesson"] == L and x["k"].split("~")[0] == k.split("~")[0]: x["status"] = "done"
                for r in REDO:
                    if r["cls"] == c and nk(r["name"]) == nk(d.get("name")) and r["lesson"] == L and r["status"] == "open" and "q:" + k in r["parts"]:
                        r["parts"] = [p for p in r["parts"] if p != "q:" + k]
                        if not r["parts"]: r["status"] = "done"
            return self.send({"ok": True})
        if d.get("t") == "qreply":
            if not can(d): return self.send({"ok": False, "error": "code"})
            c = (d.get("cls") or "").upper(); kind = d.get("kind"); of = str(d.get("of") or ""); L = (d.get("lesson") or "").upper(); k = re.sub(r"[^\w~-]", "", str(d.get("k") or ""))[:60]
            if kind not in ("reply", "redoans") or not (d.get("text") or d.get("ink")): return self.send({"ok": False, "error": "empty"})
            q = d.get("q") or d.get("where") or ""; a = ""
            if kind == "redoans":
                src = next((x for x in QF if x["id"] == of and x["kind"] == "redo" and x["cls"] == c and nk(x["name"]) == nk(d.get("name"))), None)
                if not src: return self.send({"ok": False, "error": "id"})
                src["status"] = "answered"; q = src.get("q") or q; a = src.get("a") or ""
            i = uuid.uuid4().hex[:12]; QF.append({"at": now_ms(), "cls": c, "name": d.get("name"), "lesson": L, "ch": of, "k": k, "kind": kind, "text": d.get("text", ""), "ink": d.get("ink", ""), "by": d.get("name"), "id": i, "status": "waiting" if kind == "redoans" else "new", "q": q, "a": a})
            return self.send({"ok": True, "id": i})
        if d.get("t") == "skipask":
            if not can(d): return self.send({"ok": False, "error": "code"})
            c = (d.get("cls") or "").upper(); ch = re.sub(r"[^\w~-]", "", str(d.get("id") or ""))[:80]
            had = next((x for x in QF if x["kind"] == "skip" and x["ch"] == ch and x["cls"] == c and nk(x["name"]) == nk(d.get("name")) and x["status"] == "asked"), None)
            if had: return self.send({"ok": True, "id": had["id"], "already": True})
            i = uuid.uuid4().hex[:12]; QF.append({"at": now_ms(), "cls": c, "name": d.get("name"), "lesson": (d.get("lesson") or "").upper(), "ch": ch, "k": "", "kind": "skip", "text": d.get("gave", ""), "ink": "", "by": d.get("name"), "id": i, "status": "asked", "q": d.get("q", ""), "a": d.get("a", "")})
            return self.send({"ok": True, "id": i})
        if d.get("t") == "fixans":
            if not can(d): return self.send({"ok": False, "error": "code"})
            c = (d.get("cls") or "").upper(); f = next((x for x in QF if x["id"] == d.get("of") and x["kind"] == "fix" and x["cls"] == c and nk(x["name"]) == nk(d.get("name"))), None)
            if not f: return self.send({"ok": False, "error": "id"})
            f["status"] = "answered"; i = uuid.uuid4().hex[:12]
            QF.append({"at": now_ms(), "cls": c, "name": d.get("name"), "lesson": f["lesson"], "ch": f["id"], "k": f["k"], "kind": "fixans", "text": d.get("text", ""), "ink": d.get("ink", ""), "by": d.get("name"), "id": i, "status": "waiting", "q": f["q"], "a": f["a"]})
            return self.send({"ok": True, "id": i})
        if d.get("t") == "mkstray":  # tests only: a hand-in from before practice was always listed: its practice working under "Other working", titled by its key, with no question
            from bs4 import BeautifulSoup
            for bk in BOOKS:
                so = BeautifulSoup(bk.get("html") or "", "html.parser"); el = so.find(attrs={"data-k": "tp-bronze-0"})
                if not el: continue
                for at in ("data-k", "data-q", "data-a"): del el[at]
                ps = el.find_all("p", recursive=False); ps[0].clear(); bb = so.new_tag("b"); bb.string = "tp-bronze-0"; ps[0].append(bb)
                for x in ps[1:]: x.decompose()
                for x in el.find_all(["table", "ul"], recursive=False): x.decompose()
                for x in el.find_all("div", recursive=False):
                    if not x.find("img"): x.decompose()
                h = so.new_tag("h3"); h.string = "Other working"; par = el.parent; el.extract(); par.append(h); par.append(el)
                bk["html"] = str(so)
            return self.send({"ok": True})
        if d.get("t") == "striphk":  # tests only: make the hand-ins look like ones made before the question markers
            for bk in BOOKS: bk["html"] = re.sub(r' data-(k|q|a)="[^"]*"', "", bk.get("html") or "").replace("Practice questions", "Other working")
            return self.send({"ok": True})
        if d.get("t") == "stuckseen":
            w = who(d)
            if not w: return self.send({"ok": False, "error": "key"})
            for x in STUCK:
                if x["id"] in (d.get("ids") or [d.get("id")]) and may_see(w, x["cls"]): x["status"] = "seen"; x["seen"] = int(time.time() * 1000)
            return self.send({"ok": True})
        if d.get("t") == "settings":
            if (who(d) or {}).get("role") != "owner": return self.send({"ok": False, "error": "key"})
            if "parentOn" in d: SETTINGS["parentOn"] = bool(d["parentOn"])
            if "bqDays" in d: SETTINGS["bqDays"] = max(0, min(60, int(d["bqDays"] or 0)))
            if "pmark" in d: SETTINGS["pmark"] = "self" if d["pmark"] == "self" else "box"
            if "hours" in d: SETTINGS["hours"] = {str(k): v for k, v in (d["hours"] or {}).items()}
            if "offtab" in d: SETTINGS["offtab"] = bool(d["offtab"])
            return self.send({"ok": True, "settings": SETTINGS})
        if d.get("t") == "groups":
            w = who(d)
            if not w or w["role"] == "leader": return self.send({"ok": False, "error": "key"})
            for r in [x for x in d.get("rows", []) if may_edit(w, x["cls"])]:
                e = EXTRA.setdefault(ekey(r["cls"], r["name"]), {"groups": [], "pcode": ""}); g = r.get("groups"); e["groups"] = [x.strip() for x in (g if isinstance(g, list) else str(g).split(",")) if x.strip()][:8]
            return self.send({"ok": True})
        if d.get("t") == "parentcodes":
            w = who(d)
            if not w or w["role"] == "leader": return self.send({"ok": False, "error": "key"})
            i = 0
            for r in [x for x in CLASSES if may_edit(w, x["cls"])]:
                e = EXTRA.setdefault(ekey(r["cls"], r["name"]), {"groups": [], "pcode": ""}); one = d.get("cls") and d["cls"].upper() == r["cls"] and nk(d.get("name")) == nk(r["name"])
                if not e["pcode"] or one: i += 1; e["pcode"] = "p-fox-%d" % (20 + i + len(EXTRA))
            return self.send({"ok": True})
        if d.get("t") == "bqsubmit":
            if not can(d) or d.get("key"): return self.send({"ok": False, "error": "code"})
            c, n, L2 = d["cls"].upper(), d["name"], d["lesson"]
            if len(str(d.get("ink", ""))) < 20: return self.send({"ok": False, "error": "ink"})
            mine = [b for b in BQ if mine_of(c, n)(b) and b["lesson"] == L2]
            if any(b["status"] in ("waiting", "correct") for b in mine): return self.send({"ok": False, "error": "done"})
            try: nn = float(d.get("n")); aa = float(str(d.get("ans", "")).replace(",", "")); auto = "matches" if abs(aa - nn) < 1e-9 else "doesn't match"
            except Exception: auto = "check by hand"
            i = uuid.uuid4().hex[:13]; BQ.append({"id": i, "at": now_ms(), "cls": c, "name": n, "lesson": L2, "attempt": len(mine) + 1, "qid": d.get("qid", ""), "q": d.get("q", ""), "model": d.get("model", ""), "ans": d.get("ans", ""), "auto": auto, "status": "waiting", "fb": "", "markedAt": 0})
            BQINK[i] = {"ink": d["ink"], "fb": ""}; return self.send({"ok": True, "id": i, "attempt": len(mine) + 1})
        if d.get("t") == "utvoid":
            c = (d.get("cls") or "").upper(); n = d.get("name") or ""
            if not any(x["cls"] == c and nk(x["name"]) == nk(n) and x["code"] == d.get("code") for x in CLASSES): return self.send({"ok": False, "error": "code"})
            if any(v["cls"] == c and nk(v["name"]) == nk(n) and v["unit"] == d.get("unit") and v["started"] == d.get("started") for v in UVOIDS): return self.send({"ok": True, "dup": True})
            UVOIDS.append({"id": uuid.uuid4().hex[:13], "at": now_ms(), "cls": c, "name": n, "unit": d.get("unit"), "unitName": d.get("unitName", ""), "why": d.get("why", ""), "reached": d.get("reached", 0), "answered": d.get("answered", 0), "of": d.get("of", 0), "secs": d.get("secs", 0), "started": d.get("started", 0)})
            return self.send({"ok": True})
        if d.get("t") == "utest":
            c = (d.get("cls") or "").upper(); n = d.get("name") or ""
            if not any(x["cls"] == c and nk(x["name"]) == nk(n) and x["code"] == d.get("code") for x in CLASSES): return self.send({"ok": False, "error": "code"})
            att = sum(1 for t in UTESTS if t["cls"] == c and nk(t["name"]) == nk(n) and t["unit"] == d.get("unit")) + 1
            UTESTS.append({"id": uuid.uuid4().hex[:13], "at": now_ms(), "cls": c, "name": n, "unit": d.get("unit"), "unitName": d.get("unitName", ""), "attempt": att, "score": d.get("score", 0), "max": d.get("max", 0), "inTime": d.get("inTime", 0), "secs": d.get("secs", 0), "calc": bool(d.get("calc")), "items": d.get("items", []), "dg": d.get("dg", [])})
            return self.send({"ok": True, "attempt": att})
        if d.get("t") == "bqmark":
            b = next((x for x in BQ if x["id"] == d.get("id")), None)
            if not b: return self.send({"ok": False, "error": "id"})
            if not may_edit(who(d), b["cls"]): return self.send({"ok": False, "error": "key"})
            b["status"] = "correct" if d.get("ok") else "try again"; b["fb"] = d.get("fb", ""); b["markedAt"] = now_ms()
            if d.get("fbInk"): BQINK[b["id"]]["fb"] = d["fbInk"]
            return self.send({"ok": True})
        if d.get("t") == "note":
            if not may_edit(who(d), d.get("cls")): return self.send({"ok": False, "error": "key"})
            ink = str(d.get("ink") or "")
            if (not str(d.get("text", "")).strip() and len(ink) < 20) or not d.get("cls"): return self.send({"ok": False, "error": "empty"})
            f = ("INK" + uuid.uuid4().hex[:6]) if len(ink) >= 20 else ""
            if f: NOTEINK[f] = ink
            for n in (d.get("names") or [""]): NOTES.append({"id": uuid.uuid4().hex[:13], "at": now_ms(), "cls": d["cls"].upper(), "name": n, "text": str(d.get("text", "")).strip(), "ask": bool(d.get("ask")), "lesson": d.get("lesson", ""), "file": f})
            return self.send({"ok": True})
        if d.get("t") == "notedel":
            w = who(d)
            NOTES[:] = [x for x in NOTES if not (x["id"] == d.get("id") and may_edit(w, x["cls"]))]; return self.send({"ok": True})
        if d.get("t") == "rev":
            if d.get("key"): return self.send({"ok": False, "error": "code"})
            c, n = (d.get("cls") or "").upper(), d.get("name") or ""
            for r in REVS:
                if r["cls"] == c and r["name"].lower() == n.lower() and r["lesson"] == d.get("lesson") and r["k"] == d.get("k"): r.update(at=now_ms(), st="got" if d.get("st") == "got" else "not"); break
            else: REVS.append({"at": now_ms(), "cls": c, "name": n, "unit": d.get("unit", ""), "lesson": d.get("lesson"), "k": d.get("k"), "st": "got" if d.get("st") == "got" else "not"})
            return self.send({"ok": True})
        if d.get("t") == "notereply":
            if not can(d) or d.get("key"): return self.send({"ok": False, "error": "code"})
            c, n = d["cls"].upper(), d["name"]
            if not any(x["id"] == d.get("id") and x["cls"] == c and (not x["name"] or nk(x["name"]) == nk(n)) for x in NOTES): return self.send({"ok": False, "error": "id"})
            r = next((y for y in REPLIES if y["id"] == d["id"] and mine_of(c, n)(y)), None)
            if r: r["text"], r["at"] = d["text"].strip(), now_ms()
            else: REPLIES.append({"id": d["id"], "cls": c, "name": n, "text": d["text"].strip(), "at": now_ms(), "seen": now_ms()})
            return self.send({"ok": True})
        if d.get("t") == "links":
            if (who(d) or {}).get("role") != "owner": return self.send({"ok": False, "error": "key"})
            LINKS[:] = [{"id": str(r.get("id",""))[:12], "title": str(r.get("title",""))[:80], "unit": str(r.get("unit",""))[:80], "url": r.get("url","") if str(r.get("url","")).startswith(("https://", "http://localhost")) else "", "bq": r.get("bq") if r.get("bq") in ("auto", "now", "off") else "auto", "year": str(r.get("year", ""))[:4], "classes": ", ".join(x.upper() for x in str(r.get("classes", "")).replace(",", " ").split()), "at": r.get("at") or now_ms(), **({"hide": 1} if r.get("hide") else {})} for r in d.get("links", []) if r.get("id")]
            if os.environ.get("OLDLINKS"):
                for r in LINKS: r.pop("hide", None)
                return self.send({"ok": True, "links": LINKS})
            return self.send({"ok": True, "links": LINKS, "hides": True})
        if d.get("t") == "emails":
            w = who(d)
            if not w or w["role"] == "leader": return self.send({"ok": False, "error": "key"})
            bad = []
            for r in d.get("rows", []):
                k = r["cls"].upper() + "|" + nk(r["name"]); em = (r.get("email") or "").strip().lower()
                if not may_edit(w, r["cls"]): continue
                if em and not re.match(r"^[^\s@]+@[^\s@]+\.[a-z]{2,}$", em): bad.append(r["name"]); continue
                EXTRA.setdefault(k, {"groups": [], "pcode": ""})["email"] = em
            return self.send({"ok": True, "bad": bad, "rows": code_rows(w)})
        if d.get("t") == "tag":
            w = who(d)
            if not w: return self.send({"ok": False, "error": "key"})
            L = (d.get("lesson") or "").upper(); k = d.get("q") or ""; ps = [x for x in (d.get("pupils") or []) if x.get("name") and may_edit(w, x.get("cls"))]
            if not L or not k or not d.get("tag"): return self.send({"ok": False, "error": "empty"})
            if not ps: return self.send({"ok": False, "error": "pupils"})
            for x in ps:
                TAGS.append({"id": uuid.uuid4().hex[:12], "at": now_ms(), "lesson": L, "k": k, "ans": d.get("ans", ""), "tag": d["tag"], "why": d.get("why", ""), "cls": x["cls"].upper(), "name": x["name"], "st": "open"})
                MT[(L, x["cls"].upper() + "|" + x["name"])] = now_ms()
                if d.get("redo"): REDO.append({"id": uuid.uuid4().hex[:12], "at": now_ms(), "cls": x["cls"].upper(), "name": x["name"], "lesson": d["lesson"], "title": d.get("title", ""), "parts": ["q:" + k], "note": "Your teacher's feedback: " + d["tag"], "status": "open", "done": 0, "labels": {}})
            return self.send({"ok": True, "n": len(ps)})
        if d.get("t") == "dnretaught": DNLOG.append(("retaught", d.get("cls"), d.get("src"))); return self.send({"ok": True})
        if d.get("t") == "dnmode":
            w = who(d)
            if not may_edit(w, d.get("cls")): return self.send({"ok": False, "error": "key"})
            cls = d["cls"].upper(); x = dn_make(cls, d["lesson"].upper(), d.get("mode") or ""); DNLOG.append(("mode", cls, x["mode"]))
            return self.send(dict({"ok": True, "cls": cls, "def": DNMODE.get(cls, "spaced")}, **x))
        if d.get("t") == "mtdone":
            if d.get("src"): DNLOG.append(("mtdone", d.get("name"), d.get("src")))
            for x in TAGS:
                if x["id"] == d.get("id") and x["cls"] == (d.get("cls") or "").upper() and nk(x["name"]) == nk(d.get("name")): x["st"] = "done"
            return self.send({"ok": True})
        if d.get("t") == "redo":
            w = who(d)
            if not may_edit(w, d.get("cls")): return self.send({"ok": False, "error": "key"})
            for r in redo_of(d["cls"], d["name"]):
                if r["lesson"] == d["lesson"] and r["status"] == "open": r["status"] = "replaced"
            ps = [p for p in d.get("parts", []) if re.match(r"^(all|donow|p\d+|practice|exit|ext|q:[\w~-]{1,40})$", p)] or ["all"]
            if "all" in ps: ps = ["all"]
            REDO.append({"id": uuid.uuid4().hex[:12], "at": now_ms(), "cls": d["cls"].upper(), "name": d["name"], "lesson": d["lesson"], "title": d.get("title", ""), "parts": ps, "note": d.get("note", ""), "status": "open", "done": 0, "labels": {k: v for k, v in (d.get("labels") or {}).items() if k in ps}})
            return self.send({"ok": True, "redo": redo_of(d["cls"], d["name"])})
        if d.get("t") in ("setlesson", "unsetlesson", "setdue", "classrule", "level", "holidays", "excuse", "qmark"):
            w = who(d); t = d["t"]
            if t == "holidays":
                if not w or w["role"] != "owner": return self.send({"ok": False, "error": "key"})
                HOLS[:] = [h for h in d.get("list", []) if h.get("from")]; return self.send({"ok": True, "list": HOLS})
            if t in ("unsetlesson", "setdue") and str(d.get("id", "")).startswith("t:"):
                c, L = str(d["id"])[2:].split("|", 1)
                if not may_edit(w, c): return self.send({"ok": False, "error": "key"})
                if t == "unsetlesson": SKIPPED.add(c + "|" + L); return self.send({"ok": True})
                at = int(d.get("at") or now_ms()); due = next_monday(at) if d.get("due") == "monday" else int(d.get("due") or 0)
                x = {"id": uuid.uuid4().hex[:12], "at": at, "cls": c, "lesson": L, "title": "", "unit": "", "due": due, "by": w["user"]}; SETS.append(x); return self.send({"ok": True, "due": due, "set": x})
            if t in ("unsetlesson", "setdue"):
                x = next((r for r in SETS if r["id"] == d.get("id")), None)
                if not x or not may_edit(w, x["cls"]): return self.send({"ok": False, "error": "key"})
                if t == "unsetlesson": SETS.remove(x); return self.send({"ok": True})
                x["due"] = next_monday(x["at"]) if d.get("due") == "monday" else int(d.get("due") or 0); return self.send({"ok": True, "due": x["due"]})
            c = (d.get("cls") or "").upper()
            if not may_edit(w, c): return self.send({"ok": False, "error": "key"})
            if t == "setlesson":
                have = next((r for r in SETS if r["cls"] == c and r["lesson"] == d["lesson"].upper()), None)
                if have: return self.send({"ok": True, "set": have, "already": True})
                at = now_ms() - int(d.get("ago", 0)); due = int(d.get("due") or 0) or (0 if rule_of(c)["due"] == "none" else next_monday(at))
                x = {"id": uuid.uuid4().hex[:12], "at": at, "cls": c, "lesson": d["lesson"].upper(), "title": d.get("title", ""), "unit": d.get("unit", ""), "due": due, "by": w["user"]}; SETS.append(x); return self.send({"ok": True, "set": x})
            if t == "classrule":
                r = rule_of(c)
                for f in ("level", "due", "thr", "ask", "dnMode", "dnThr", "relearnPush"):
                    if f in d: r[f] = d[f]
                if "dnMode" in d: DNMODE[c] = d["dnMode"]
                RULES[c] = r; return self.send({"ok": True, "rule": r})
            if t == "level":
                for n in (d.get("names") or [d.get("name")]):
                    EXTRA.setdefault(c + "|" + nk(n), {"groups": []})["level"] = None if d.get("level") in ("", None) else int(d["level"])
                return self.send({"ok": True})
            if t == "excuse":
                k = c + "|" + nk(d["name"]) + "|" + d["lesson"].upper()
                if k in EXCUSED: EXCUSED.remove(k)
                if d.get("on"): EXCUSED.append(k)
                return self.send({"ok": True})
            if t == "qmark":
                for m in d.get("marks", []):
                    k = c + "|" + nk(m["name"]) + "|" + d["lesson"].upper()
                    if m.get("v") in (0, 1): MARKS.setdefault(k, {})[d["q"]] = m["v"]
                    else: MARKS.get(k, {}).pop(d["q"], None)
                return self.send({"ok": True})
        if d.get("t") == "autoask":
            import urllib.request as _u
            w = who(d); c = (d.get("cls") or "").upper()
            if not may_edit(w, c): return self.send({"ok": False, "error": "key"})
            o = json.loads(_u.urlopen("http://127.0.0.1:8787/exec?t=outstanding&key=" + str(d.get("key"))).read())
            base = [(r"^dn\d+$", 0), (r"^kwmatch$", 0), (r"^cc\d+$", 0), (r"^exA\d+$", 0)]
            G, Y, R, B, S, A = r"^a\d+-green-", r"^a\d+-yellow-", r"^a(\d+)-red-", r"^tp-bronze-", r"^tp-silver-", r"^tp-gold-"
            RU = [base, base + [(G, 0), (B, 0)], base + [(G, 0), (Y, 0), (R, 1), (B, 0), (S, 0), (A, 1)], base + [(Y, 0), (R, 0), (S, 0), (A, 0)]]
            def catreq(req, lv):
                out = []
                for rx, one in RU[lv]:
                    g = [x for x in req if re.match(rx, x[0])]
                    if not g: continue
                    if not one: out += g
                    else:
                        by = {}
                        for x in g: m_ = re.match(rx, x[0]); by.setdefault(m_.group(1) if m_.groups() else "", []).append(x)
                        for p_ in by.values(): dn = [x for x in p_ if x[1]]; out += dn if dn else p_[:1]
                return out
            days = rule_of(c)["ask"] if d.get("days") is None else int(d["days"]); n = 0; who_ = []
            for st in o["sets"]:
                if st["cls"] != c or now_ms() - st["at"] < days * 864e5: continue
                for s_ in o["students"][c]:
                    k = c + "|" + nk(s_["name"]) + "|" + st["lesson"]
                    if k in EXCUSED or any(r["cls"] == c and nk(r["name"]) == nk(s_["name"]) and str(r["lesson"]).upper() == st["lesson"] and r["status"] == "open" for r in REDO): continue
                    lv = s_["level"] if s_["level"] is not None else rule_of(c)["level"]
                    wk = next((x for x in o["work"] if x["cls"] == c and nk(x["name"]) == nk(s_["name"]) and x["lesson"] == st["lesson"]), None)
                    mk = MARKS.get(k, {}); all0 = (wk or {}).get("req") or []
                    req = catreq([[q[0], 1, mk[q[0]], "t"] if mk.get(q[0]) in (0, 1) else q for q in all0], lv)
                    started = any(q[1] for q in all0); miss = [q[0] for q in req if not q[1]]
                    if not started or miss:
                        if any(r["cls"] == c and nk(r["name"]) == nk(s_["name"]) and str(r["lesson"]).upper() == st["lesson"] and r.get("by") == "auto" for r in REDO): continue
                    if started and not miss:
                        wr = [q[0] for q in req if q[1] and q[2] == 0]; rt = len([q for q in req if q[1] and q[2] == 1])
                        if wr and not any(r["cls"] == c and nk(r["name"]) == nk(s_["name"]) and str(r["lesson"]).upper() == st["lesson"] and r.get("by") == "auto:wrong" for r in REDO) and round(100 * rt / (rt + len(wr))) < rule_of(c)["thr"]:
                            REDO.append({"id": uuid.uuid4().hex[:12], "at": now_ms(), "cls": c, "name": s_["name"], "lesson": st["lesson"], "title": "", "parts": ["q:" + q for q in wr], "note": "Please have another go at these. They weren't right yet.", "status": "open", "done": 0, "labels": {}, "by": "auto:wrong"}); n += 1; who_.append({"cls": c, "name": s_["name"], "lesson": st["lesson"], "parts": len(wr), "wrong": 1})
                        continue
                    parts = ["q:" + q for q in miss] if started else ["all"]
                    REDO.append({"id": uuid.uuid4().hex[:12], "at": now_ms(), "cls": c, "name": s_["name"], "lesson": st["lesson"], "title": "", "parts": parts, "note": "Please finish these. They're what you still need to do in this lesson." if started else "Please do this lesson. It's set for your class and it isn't started yet.", "status": "open", "done": 0, "labels": {}, "by": "auto"})
                    n += 1; who_.append({"cls": c, "name": s_["name"], "lesson": st["lesson"], "parts": len(parts)})
            AUTOLAST["x"] = {"at": now_ms(), "n": n}
            return self.send({"ok": True, "n": n, "who": who_})
        if d.get("t") == "redomany":
            import urllib.request as _u
            n = 0
            for x in d.get("items", [])[:60]:
                b = dict(x); b.update({"t": "redo", "key": d.get("key"), "user": d.get("user")})
                r = json.loads(_u.urlopen(_u.Request("http://127.0.0.1:8787/exec", json.dumps(b).encode(), {"Content-Type": "text/plain"})).read())
                n += 1 if r.get("ok") else 0
            return self.send({"ok": True, "n": n})
        if d.get("t") == "redocancel":
            r = next((x for x in REDO if x["id"] == d.get("id")), None)
            if not r or not may_edit(who(d), r["cls"]): return self.send({"ok": False, "error": "key"})
            r["status"] = "cancelled"; return self.send({"ok": True, "redo": redo_of(r["cls"], r["name"])})
        if d.get("t") == "mykey":
            w = who(d)
            if not w: return self.send({"ok": False, "error": "key"})
            if w["role"] == "owner": return self.send({"ok": False, "error": "owner"})
            k = d.get("newKey") or ""
            if not kok(k): return self.send({"ok": False, "error": "weak"})
            if k == d.get("key"): return self.send({"ok": False, "error": "same"})
            a = next(x for x in ACCOUNTS if x["u"] == w["user"]); a["s"] = uuid.uuid4().hex; a["h"] = hk(a["s"], k); a["mc"] = 0
            return self.send({"ok": True, "user": a["u"]})
        if d.get("t") == "sforgot":
            u = cu(d.get("user")); a = next((x for x in ACCOUNTS if x["u"] == u), None)
            if a and a.get("e"): SRESETS[u] = {"t": "654321", "n": 0}; print("STAFF RESET", a["e"], flush=True)
            return self.send({"ok": True})
        if d.get("t") == "sreset":
            u = cu(d.get("user")); r = SRESETS.get(u)
            if not r: return self.send({"ok": False, "error": "expired"})
            if d.get("token") != r["t"]:
                r["n"] += 1
                if r["n"] >= 5: SRESETS.pop(u); return self.send({"ok": False, "error": "expired"})
                return self.send({"ok": False, "error": "wrong", "left": 5 - r["n"]})
            k = d.get("newKey") or ""
            if not kok(k): return self.send({"ok": False, "error": "weak"})
            a = next(x for x in ACCOUNTS if x["u"] == u); a["s"] = uuid.uuid4().hex; a["h"] = hk(a["s"], k); a["mc"] = 0; SRESETS.pop(u)
            return self.send({"ok": True, "user": u})
        if d.get("t") == "mail":
            if (who(d) or {}).get("role") != "owner": return self.send({"ok": False, "error": "key"})
            MAIL.update({"from": (d.get("from") or "").lower(), "replyTo": (d.get("replyTo") or "").lower(), "name": d.get("name") or "JW Maths"})
            return self.send({"ok": True, "mail": dict(MAIL, me="owner@gmail.com"), "route": mail_route()})
        if d.get("t") == "mailtest":
            if (who(d) or {}).get("role") != "owner": return self.send({"ok": False, "error": "key"})
            return self.send({"ok": True, "to": MAIL["from"] or "owner@gmail.com", "route": mail_route()})
        if d.get("t") == "forgot":
            k = d["cls"].upper() + "|" + nk(d["name"]); e = EXTRA.get(k, {})
            if not e.get("email"): return self.send({"ok": False, "error": "noemail"})
            RESETS[k] = {"t": "123456", "n": 0}; print("RESET EMAIL", e["email"], "123456", flush=True)
            return self.send({"ok": True, "to": e["email"][0] + "•••@" + e["email"].split("@")[1]})
        if d.get("t") == "reset":
            k = d["cls"].upper() + "|" + nk(d["name"]); r = RESETS.get(k)
            if not r: return self.send({"ok": False, "error": "expired"})
            if d.get("token") != r["t"]:
                r["n"] += 1
                if r["n"] >= 5: RESETS.pop(k); return self.send({"ok": False, "error": "expired"})
                return self.send({"ok": False, "error": "wrong", "left": 5 - r["n"]})
            code = "k" + uuid.uuid4().hex[:9]
            for x in CLASSES:
                if x["cls"] == d["cls"].upper() and nk(x["name"]) == nk(d["name"]): x["code"] = code
            RESETS.pop(k); return self.send({"ok": True, "code": code})
        if d.get("t") == "newcodes":
            w = who(d)
            if not may_edit(w, d.get("cls")): return self.send({"ok": False, "error": "key"})
            for r in CLASSES:
                if r["cls"] == d["cls"].upper(): r["code"] = "n" + uuid.uuid4().hex[:9]
            return self.send({"ok": True, "rows": code_rows(w)})
        if d.get("t") == "setcode":
            w = who(d)
            if not may_edit(w, d.get("cls")): return self.send({"ok": False, "error": "key"})
            code = (d.get("code") or "").strip().lower() or "new-%d" % (len(CLASSES) * 7 + 3)
            if any(r["code"] == code and not (r["cls"] == d["cls"] and r["name"] == d["name"]) for r in CLASSES): return self.send({"ok": False, "error": "taken"})
            for r in CLASSES:
                if r["cls"] == d["cls"] and r["name"] == d["name"]: r["code"] = code
            return self.send({"ok": True, "code": code, "rows": code_rows(w)})
        if d.get("t") == "classes":
            w = who(d)
            if not w or w["role"] == "leader": return self.send({"ok": False, "error": "key"})
            mine = {c.upper() for c in (d.get("classes") or {})}
            if w["role"] == "teacher":
                clash = [c for c in mine if (OWNERS.get(c) and OWNERS[c] != w["user"]) or (not OWNERS.get(c) and any(r["cls"] == c for r in CLASSES))]
                if clash: return self.send({"ok": False, "error": "taken", "classes": clash})
            old = {r["cls"] + "|" + nk(r["name"]): r for r in CLASSES}; new = [r for r in CLASSES if w["role"] == "teacher" and not may_edit(w, r["cls"])]
            for c, names in (d.get("classes") or {}).items():
                for n in names:
                    n = flip(n)
                    if not n: continue
                    k = c.upper() + "|" + nk(n)
                    if any(r["cls"] + "|" + nk(r["name"]) == k for r in new): continue
                    was = old.get(k)
                    if was and was["name"] != n:
                        for b in BOOKS:
                            if b["row"][3] == c.upper() and nk(b["row"][4]) == nk(n): b["row"][4] = n
                    new.append({"cls": c.upper(), "name": n, "code": was["code"] if was else f"owl-{10 + len(CLASSES) + len(new)}"})
            CLASSES[:] = new
            if w["role"] == "teacher":
                for c in mine: OWNERS[c] = w["user"]
            for c in [c for c in OWNERS if not any(x["cls"] == c for x in CLASSES)]: del OWNERS[c]
            allnames = [(c.upper(), flip(n)) for c, ns in (d.get("classes") or {}).items() for n in ns]
            return self.send({"ok": True, "linked": [{"name": n, "cls": c, "from": "8X2"} for c, n in allnames if nk(n) != nk("Sam Lee")][:2], "check": [{"name": n, "cls": c, "options": ["8X2", "8Y1"]} for c, n in allnames if nk(n) == nk("Sam Lee")], "rows": [x for x in CLASSES if may_edit(w, x["cls"])]})
        if d.get("t") == "sidlink": DNLOG.append(("sidlink", d.get("cls"), d.get("name"), d.get("fromCls"), d.get("fresh"))); return self.send({"ok": True, "id": "sx"})
        if d.get("t") == "handin":
            ch = d.get("chapter")
            okc = any(r["cls"] == d["cls"].upper() and nk(r["name"]) == nk(d["name"]) and r["code"] == (d.get("code") or "").strip().lower() for r in CLASSES)
            if ch and ch.get("html") and okc: BOOKS.append({"row": [now_ms(), ch.get("unit"), ch.get("unitTitle"), d["cls"].upper(), " ".join(d["name"].split()), d["lesson"], ch.get("title"), "FILE%d" % len(BOOKS), ch.get("summary", "")], "html": ch["html"], "stats": ch.get("stats")})
            if okc:
                for r in redo_of(d["cls"], d["name"]):
                    if r["lesson"] == d["lesson"] and r["status"] == "open": r["status"] = "done"; r["done"] = now_ms()
            HANDINS.append({k: d.get(k) for k in ("lesson","name","cls","score")} | {"htmlLen": len(d.get("html",""))}); open('/tmp/bu/handin_last.html','w').write(d.get('html',''))
            return self.send({"ok": True, "url": "https://drive.google.com/file/d/TEST/view"})
        self.send({"ok": False})
    def do_OPTIONS(self):
        self.send_response(204); self.send_header("Access-Control-Allow-Origin","*"); self.send_header("Access-Control-Allow-Headers","Content-Type"); self.end_headers()
ThreadingHTTPServer(("0.0.0.0", 8787), H).serve_forever()
