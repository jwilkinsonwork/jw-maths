// U5-L4: how each question is checked in student mode.
// Types: yn (yes/no), num (number; keep: exact written form; alt: other acceptable answers), choice, text.
const OU = ["Overestimate", "Underestimate"];
const CHECKS = {
  doNow: [
    [{ t: "num", v: 5, keep: "5.0", label: "To 1 d.p." }],
    [{ t: "yn", v: true, label: "On the line?" }],
    [{ t: "text", v: ["x>4", "4<x"], label: "Solution" }],
    [{ t: "text", v: ["3(2x+5)", "3(5+2x)", "(2x+5)3", "(2x+5)×3"], label: "Factorised" }],
  ],
  activity: [
    // Part 1: rounding to simplify
    {
      green: [
        [{ t: "num", v: 400, label: "387 rounds to" }, { t: "num", v: 400, label: "412 rounds to" }, { t: "num", v: 800, label: "Estimate" }],
        [{ t: "num", v: 1500, label: "Estimate" }],
        [{ t: "num", v: 4, label: "3.8 rounds to" }, { t: "num", v: 6, label: "6.2 rounds to" }, { t: "num", v: 24, label: "Estimate" }],
      ],
      yellow: [
        [{ t: "num", v: 5000, label: "Estimate" }],
        [{ t: "num", v: 1400, label: "Estimate" }],
        [{ t: "num", v: 48, label: "Estimate" }],
      ],
      red: [
        [{ t: "num", v: 15000, label: "Estimate" }],
        [{ t: "num", v: 40, label: "Estimate" }],
        [{ t: "num", v: 120, label: "Estimate (£)" }],
      ],
    },
    // Part 2: estimate, then check
    {
      green: [
        [{ t: "num", v: 20, label: "Estimate" }],
        [{ t: "choice", opts: OU, v: 0, label: "1,500 is an" }],
        [{ t: "choice", opts: OU, v: 1, label: "800 is an" }],
      ],
      yellow: [
        [{ t: "num", v: 40, label: "Estimate" }],
        [{ t: "num", v: 1500, label: "Estimate" }, { t: "num", v: 1484, label: "Exact (calculator)" }, { t: "choice", opts: OU, v: 0, label: "Your estimate is an" }],
        [{ t: "num", v: 36, label: "Estimate" }, { t: "num", v: 37.72, label: "Exact (calculator)" }],
      ],
      red: [
        [{ t: "num", v: 240, label: "Estimate" }],
        [{ t: "yn", v: false, label: "Is 60.32 sensible?" }, { t: "num", v: 6, keep: "6.0", label: "Right answer to 1 d.p." }],
        [{ t: "num", v: 1316, label: "Exact (calculator)" }, { t: "choice", opts: ["Ben", "Mia"], v: 1, label: "Closer estimate" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 30, label: "(a) Pizzas" }, { t: "num", v: 240, label: "(b) Estimated cost (£)" }, { t: "yn", v: true, label: "Is the budget enough?" }, { t: "num", v: 235.5, label: "(c) Exact cost (£)" }]],
  exitA: [
    [{ t: "num", v: 3000, label: "Estimate" }],
    [{ t: "num", v: 20, label: "Estimate" }, { t: "choice", opts: OU, v: 0, label: "Your estimate is an" }],
  ],
  exitB: [
    [{ t: "num", v: 320, label: "Estimate" }],
    [{ t: "num", v: 40, label: "Estimate" }, { t: "choice", opts: OU, v: 1, label: "Your estimate is an" }],
  ],
};
