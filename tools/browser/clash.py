import re, sys
lj = open(sys.argv[1]).read(); base = open("/home/claude/web/lesson.html").read() + open("/home/claude/web/u5.common.js").read() + open("/home/claude/tools/core.js").read()
names = set(re.findall(r"^(?:const|let|function)\s+([A-Za-z_$][\w$]*)", lj, re.M)) | set(n for grp in re.findall(r"^const \{([^}]*)\}", lj, re.M) for n in re.findall(r":\s*(\w+)", grp))
for n in sorted(names):
    if re.search(r"(?:^|[\s;{(])(?:const|let|var|function)\s+" + re.escape(n) + r"\b", base) or re.search(r"(?:^|[;\s])(?:const|let|var)\s*\{[^}]*\b" + re.escape(n) + r"\b[^}]*\}\s*=", base):
        print("clash:", n)
