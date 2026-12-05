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
Live Drive ids (folder 1khfpVL0fAqvMf2MuCj7wpGzmat7oLb7f): manifest 1t_Slh-ui7kzmcZLcMNG8nCoNV3psvgKn, home 1oxYFFUyp2Wt7bnpoEylq3uc3l-yKBOLJ,
 u7-test 1QnK1ptvDyGKfgjmavfmlc-2GjYI52FrZ, u7-l1 1IslRz-nqatAmbbdJJZAoGNtHIU_4Mqah, u7-l2 1r7vqBkdLT57Hr1QWecet6fHa-shquRYc,
 u7-l3 124O-kBusDyh32inSd3XQQf4TTeCDhV4I, u7-l4 1yDdIv2gthJbQ9AXL6H4GfbHmW_ZRv8IM, u7-l5 1bkI3jdqTAaBfKvxFWlmkVgzDpiGVTezs, u7-l6 1Pmm_emC5NKjPG0iffOLV7g5LNBId6cTp,
 u7-l7 1AX7NVRsglpKFVyEQ_fR4OLDb_vZrtsTM, u7-l8 1lT-V7BRP88-vzeGJlR5KsusTtusbv1vK
 (after publish.py, delete dist files not in the manifest)
Notes: simcheck allows 0/negative answers for u7-l3+. Explorers use .u7x-side (graph + readouts side by side). Marks are pills.
 Student marking scripts must match text without coordinates (KaTeX changes them): use 'HelpN<start>' for activity cards.
Done: ALL of Unit 7 (L1–L8) published; test bank complete (sim L1-8: 30–31 marks, no broken rules) + embed codes sent.

L4 added EXTRA_GRAPHS.ctn (container diagram: prof, fill, labels). Practice-slide graphs capped at 70vh (all U7). sim7.js has L1-4.
L5: build.py uses u7lib/mathfmt_u7.js for u7 lessons (m/s, km/h read as words); common.fix keeps 'm/s'. Never change /home/claude/mathfmt.js (it would change U5/U6 bytes).
Mock servers: cd /tmp/bu; setsid nohup python3 mock.py & ghserve.py &; python3 seed.py
