# Copies all source and tools into the GitHub repo, checks for secrets, commits and pushes.
import shutil, fnmatch, subprocess, sys, re, os
R = "/home/claude/jw-maths"
def ign(skip):
    def f(d, names): return [n for n in names if any(fnmatch.fnmatch(n, p) for p in skip)]
    return f
LINKED = os.path.realpath("/home/claude/web") == os.path.realpath(f"{R}/src") # web IS the repo's src: nothing to copy (copying would delete it)
if not LINKED: shutil.rmtree(f"{R}/src", ignore_errors=True); shutil.copytree("/home/claude/web", f"{R}/src", ignore=ign(["out_*", "*.bak*", "*bak[0-9]*", "shots", "__pycache__", "*.png"]))
if os.path.isdir("/tmp/tests"): shutil.rmtree(f"{R}/tools", ignore_errors=True)
if os.path.isdir("/tmp/tests"): shutil.copytree("/tmp/tests", f"{R}/tools/tests", ignore=ign(["*.html", "__pycache__", "*.bak*"]))
if os.path.isdir("/tmp/bu"): shutil.copytree("/tmp/bu", f"{R}/tools/browser", ignore=ign(["*.png", "*.jpg", "*.webm", "dist", "__pycache__", "*.html", "*.bak*", "*.log"]))
if os.path.isdir("/tmp/bank"): shutil.copytree("/tmp/bank", f"{R}/tools/bank", ignore=ign(["__pycache__", "*.bak*"]))
bad = subprocess.run(["grep", "-rIlE", "--exclude=sync_github.py", "ghp_|github_pat_|BEGIN PRIVATE", f"{R}/src", f"{R}/tools"], capture_output=True, text=True).stdout.strip()
key = re.search(r'TEACHER_KEY_HERE = "([^"]*)"', open(f"{R}/src/live/Code.gs").read()).group(1)
if bad or key != "CHANGE-THIS-WORD": sys.exit(f"STOP: possible secret ({bad or 'teacher key set in Code.gs'})")
msg = sys.argv[1] if len(sys.argv) > 1 else "Update"
env = dict(os.environ, GIT_AUTHOR_NAME="J", GIT_AUTHOR_EMAIL="jeffreywilkinson.work@gmail.com", GIT_COMMITTER_NAME="J", GIT_COMMITTER_EMAIL="jeffreywilkinson.work@gmail.com")
subprocess.run(["git", "-C", R, "add", "-A"], check=True)
subprocess.run(["git", "-C", R, "commit", "-qm", msg + "\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01PcvmwdSPQmRQRzzv9B5nmg"], env=env)
r = subprocess.run(["git", "-C", R, "-c", "push.negotiate=true", "push", "origin", "main"], capture_output=True, text=True); print((r.stdout + r.stderr).strip().splitlines()[-1:])
