# Builds the pages the loaders fetch (each lesson from U5-L5 on, and the home page) and puts them in dist/ with a manifest.
# Real run: publishes into the jw-maths repo, which the live class script reads. Test run: DIST=/tmp/bu/dist LIVE_URL=... python3 publish.py
import hashlib, json, os, subprocess, sys, datetime, glob, re
W = '/home/claude/web/'
PAGES = ['u1-l1', 'u1-l2', 'u1-l3', 'u1-l4', 'u1-l5', 'u1-l6', 'u1-l7', 'u1-l8', 'u2-l1', 'u2-l2', 'u2-l3', 'u2-l4', 'u2-l5', 'u2-l6', 'u2-l7', 'u2-l8', 'u3-l1', 'u3-l2', 'u3-l3', 'u3-l4', 'u3-l5', 'u3-l6', 'u3-l7', 'u3-l8', 'u4-l1', 'u4-l2', 'u4-l3', 'u4-l4', 'u4-l5', 'u4-l6', 'u4-l7', 'u4-l8', 'u4-l9', 'u4-l10', 'u4-l11', 'u4-l12', 'u5-l1', 'u5-l2', 'u5-l3', 'u5-l4', 'u5-l5', 'u5-l6', 'u5-l7', 'u5-l8', 'u6-l1', 'u6-l2', 'u6-l3', 'u6-l4', 'u7-l1', 'u7-l2', 'u7-l3', 'u7-l4', 'u7-l5', 'u7-l6', 'u7-l7', 'u7-l8', 'u8-l1', 'u8-l2', 'u8-l3', 'u8-l4', 'u8-l5', 'u8-l6', 'u8-l7', 'u8-l8', 'u8-l9', 'u8-l10', 'u8-l11', 'u8-l12', 'u9-l1', 'u9-l2', 'u9-l3', 'u9-l4', 'u9-l5', 'u9-l6', 'u9-l7', 'u9-l8', 'u9-l9', 'u9-l10', 'u9-l11', 'u9-l12', 'u10-l1', 'u10-l2', 'u10-l3', 'u10-l4', 'u10-l5', 'u10-l6', 'u10-l7', 'u10-l8', 'u11-l1', 'u11-l2', 'u11-l3', 'u11-l4', 'u11-l5', 'u11-l6', 'u11-l7', 'u11-l8', 'u11-l9', 'u11-l10', 'u11-l11', 'u11-l12', 'u12-l1', 'u12-l2', 'u12-l3', 'u12-l4', 'u12-l5', 'u12-l6', 'u12-l7', 'u12-l8', 'u13-l1', 'u13-l2', 'u13-l3', 'u13-l4', 'u13-l5', 'u13-l6', 'u13-l7', 'u13-l8', 'u14-l1', 'u14-l2', 'u14-l3', 'u14-l4', 'u14-l5', 'u14-l6', 'u14-l7', 'u14-l8', 'u14-l9', 'u14-l10', 'u14-l11', 'u14-l12', 'y7-u1-l1', 'y7-u1-l2', 'y7-u1-l3', 'y7-u1-l4']       # lessons the loaders and the home page fetch; add each new lesson here
TESTS = ['u1-test', 'u2-test', 'u3-test', 'u4-test', 'u5-test', 'u6-test', 'u7-test', 'u8-test', 'u9-test', 'u10-test', 'u11-test', 'u12-test', 'u13-test', 'u14-test', 'y7-u1-test']  # each unit's test questions (made by make_tests.py into out_<unit>-test.html)
GAPS = ['u5-gap']  # Mind the Gap question banks (tools/make_gap.py, then tools/gap_bank.py, make out_<unit>-gap.html)
DIST = os.environ.get('DIST') or '/home/claude/jw-maths/dist/'
os.makedirs(DIST, exist_ok=True)
env = dict(os.environ)
man_path = DIST + 'manifest.json'
man = json.load(open(man_path)) if os.path.exists(man_path) else {'files': {}}
for pid in PAGES + TESTS + GAPS + ['home']:
    if pid in TESTS or pid in GAPS: src = W + f'out_{pid}.html'
    elif pid == 'home': subprocess.run([sys.executable, W + 'build_home.py'], check=True, env=env, capture_output=True); src = W + 'out_home.html'
    else: subprocess.run([sys.executable, W + 'build.py', pid], check=True, env=env, capture_output=True); src = W + f'out_{pid}.html'
    html = open(src, 'rb').read()
    v = hashlib.sha256(re.sub(rb'(const BUILD = |built = )"[^"]*"', b'', html)).hexdigest()[:12]  # the build time alone isn't a change
    name = f'{pid}-{v}.html'
    open(DIST + name, 'wb').write(html)
    old = man['files'].get(pid)
    man['files'][pid] = {'v': v, 'file': name, 'size': len(html)}
    # keep the current and the previous version only
    keep = {name} | ({old['file']} if old else set())
    for f in glob.glob(DIST + f'{pid}-*.html'):
        if os.path.basename(f) not in keep: os.remove(f)
    print(pid, v, len(html), 'bytes', '(changed)' if not old or old['v'] != v else '(same)')
# the Do Now recap bank (tools/recap_bank.py makes recap_bank.json from the built lessons: run it again when lessons' questions change).
# Not a page: Code.gs reads it from Drive as "recap <v>.json", so it isn't in files (which are copied to Firebase Hosting).
if os.path.exists(W + 'recap_bank.json'):
    rb = open(W + 'recap_bank.json', 'rb').read(); rv = hashlib.sha256(rb).hexdigest()[:12]; rname = f'recap-{rv}.json'
    open(DIST + rname, 'wb').write(rb); old = man.get('recap')
    for f in glob.glob(DIST + 'recap-*.json'):
        if os.path.basename(f) not in ({rname} | ({old['file']} if old else set())): os.remove(f)
    man['recap'] = {'v': rv, 'file': rname, 'size': len(rb)}; print('recap', rv, len(rb), 'bytes', '(changed)' if not old or old['v'] != rv else '(same)')
man['built'] = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M UTC')
json.dump(man, open(man_path, 'w'), indent=1)

# The GitHub copy of the site (https://jwilkinsonwork.github.io/jw-maths/): the same home page, reading its lessons and tests
# from this repository's dist/ folder instead of Firebase. Only on a real run, not a test run.
if not os.environ.get('DIST'):
    GH_SITE = 'https://jwilkinsonwork.github.io/jw-maths/'
    subprocess.run([sys.executable, W + 'build_home.py'], check=True, env=dict(env, PAGES_URL=GH_SITE + 'dist/'), capture_output=True)
    open('/home/claude/jw-maths/index.html', 'wb').write(open(W + 'out_home.html', 'rb').read())
    print('GitHub site home page: index.html')
