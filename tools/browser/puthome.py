# builds the home page against the test server and makes it the test server's current home
import subprocess, json, hashlib, os, shutil
env = dict(os.environ, LIVE_URL="http://127.0.0.1:8787/exec")
subprocess.run(["python3", "/home/claude/web/build_home.py"], cwd="/home/claude/web", env=env, check=True, capture_output=True)
b = open("/home/claude/web/out_home.html", "rb").read(); v = hashlib.sha256(b).hexdigest()[:12]
open(f"/tmp/bu/dist/home-{v}.html", "wb").write(b)
m = json.load(open("/tmp/bu/dist/manifest.json")); m["files"]["home"] = dict(m["files"].get("home", {}), v=v, file=f"home-{v}.html"); json.dump(m, open("/tmp/bu/dist/manifest.json", "w"))
for f in ("bookhome", "duehome", "redohome", "fghome", "keyhome"): shutil.copy("/home/claude/web/out_home.html", f"/tmp/bu/{f}.html")
print("home", v, "| has u7-test:", "u7-test" in m["files"])
