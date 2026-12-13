# Puts freshly built pages (built against the local mock) into /tmp/bu/dist, so the loaders get them: python3 mkdist.py home u5-l1 u5-l2 u5-test
import json, sys, hashlib, shutil
m = json.load(open("/tmp/bu/dist/manifest.json"))
for k in sys.argv[1:]:
    src = f"/home/claude/web/out_{k}.html"; b = open(src, "rb").read(); v = hashlib.sha256(b).hexdigest()[:12]
    open(f"/tmp/bu/dist/{k}-{v}.html", "wb").write(b); m["files"][k] = {"v": v, "file": f"{k}-{v}.html", "size": len(b)}; print(k, v, len(b))
json.dump(m, open("/tmp/bu/dist/manifest.json", "w"))
