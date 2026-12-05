# Unit 7 build state (for continuity)
Workflow per lesson: make_u7lN.py (content) → u7-lN.lesson.js → u7-lN.checks.js → node /tmp/tests/chkshape.js + simcheck.js →
NO_FIREBASE build → /tmp/bu/tu6.py u7-lN (screens in /tmp/shots/u7-lN) → marking test (LIVE_URL mock build, /tmp/bu/tu7sN.py) →
make_tests.py u7 <all lessons> → test_rules (OVR rules + STEPS2/GENS2) → sim7.js → make_bank → publish.py (add to PAGES) →
Drive upload (space names) + manifest + trash old → web/sync_github.py → build_loader.py embed code → SendUserFile.
Do Now pointers: L3: U7 L2 / U6 L3 Sharing in a ratio / U4 L11 Equation of a line (3) / Y7 U7 L3 Partitioning angles
 L4: U7 L3 / U6 L4 Equal proportion / U4 L12 Shared coordinates / Y7 U7 L4 Finding unknown angles
 L5: U7 L4 / U7 L1 / U5 L1 Rounding using a number line / Y7 U7 L5 Exploring intersections
 L6: U7 L5 / U7 L2 / U5 L2 What might the rounded number have been? / Y7 U7 L6 Intersection angles
 L7: U7 L6 / U7 L3 / U5 L3 Rounding to decimal places / Y7 U7 L7 Alternate angles
 L8: U7 L7 / U7 L4 / U5 L4 Estimation / Y7 U7 L8 Corresponding angles
Live Drive ids (folder 1khfpVL0fAqvMf2MuCj7wpGzmat7oLb7f): manifest 1GJVyA3fObMQJz7SFafMmSxnvm38Q5g6X, home 1_Ab08dzf1e0v026IaA5cWtLy9TsgWOFL,
 u7-test 11s4ytlAVEq0dTG5XIsfj9zeilbm_alXQ, u7-l1 1Hk8yrMlVR9F93YOFs01Br04SPVZUvKG3, u7-l2 12nMOSfeInBO3Bh4WFiB3X37IaZtcGWIn,
 u7-l3 1ts_wOO4L7PUW6Vs2eJXOee19H9iOk3ZU, u7-l4 1KqqblTdneFH6_pKc1LsBewWyH6-45X6K, u7-l5 1P1xxqc-EZ5V1nryNut1515BDNmePfUCr, u7-l6 1meaVjMK5Ly2XEqtG3ofj2SNc5VnkgYtc,
 u7-l7 1-oa6AWT5FMWj7UiN6-eQu8Pdmo-CzC_7
 (after publish.py, delete dist files not in the manifest)
Notes: simcheck allows 0/negative answers for u7-l3+. Explorers use .u7x-side (graph + readouts side by side). Marks are pills.
 Student marking scripts must match text without coordinates (KaTeX changes them): use 'HelpN<start>' for activity cards.
Done: L1–L7 published + embed codes sent.

L4 added EXTRA_GRAPHS.ctn (container diagram: prof, fill, labels). Practice-slide graphs capped at 70vh (all U7). sim7.js has L1-4.
L5: build.py uses u7lib/mathfmt_u7.js for u7 lessons (m/s, km/h read as words); common.fix keeps 'm/s'. Never change /home/claude/mathfmt.js (it would change U5/U6 bytes).
Mock servers: cd /tmp/bu; setsid nohup python3 mock.py & ghserve.py &; python3 seed.py
