// U6-L3: how each question is checked in student mode.
// Types: yn, num (fractions like 3/8 are fine), choice, text, ratio (3 : 5; equivalent ratios accepted unless form says otherwise).
const CHECKS = {
  doNow: [
    [{ t: "ratio", v: [3, 5], form: "simplest", label: "Simplest form" }],
    [{ t: "num", v: 300, label: "Estimate" }, { t: "yn", v: false, label: "Is Sam right?" }],
    [{ t: "num", v: 2, label: "Gradient" }],
    [{ t: "num", v: 31, label: "Squares in the 10th pattern" }],
  ],
  activity: [
    // Part 1: share in a ratio
    {
      green: [
        [{ t: "num", v: 5, label: "Share 1 (£)" }, { t: "num", v: 15, label: "Share 2 (£)" }],
        [{ t: "num", v: 12, label: "Share 1" }, { t: "num", v: 18, label: "Share 2" }],
        [{ t: "num", v: 6, label: "Share 1 (£)" }, { t: "num", v: 12, label: "Share 2 (£)" }, { t: "num", v: 18, label: "Share 3 (£)" }],
      ],
      yellow: [
        [{ t: "num", v: 60, label: "Share 1 (£)" }, { t: "num", v: 24, label: "Share 2 (£)" }],
        [{ t: "num", v: 40, label: "Bea (£)" }],
        [{ t: "num", v: 30, label: "Share 1 (ml)" }, { t: "num", v: 40, label: "Share 2 (ml)" }, { t: "num", v: 50, label: "Share 3 (ml)" }],
      ],
      red: [
        [{ t: "num", v: 77, label: "Altogether" }],
        [{ t: "num", v: 12, label: "Red to add" }],
        [{ t: "num", v: 30, label: "Length (cm)" }],
      ],
    },
    // Part 2: ratio in shapes
    {
      green: [
        [{ t: "num", v: 10, label: "Share 1 (cm)" }, { t: "num", v: 35, label: "Share 2 (cm)" }],
        [{ t: "num", v: 60, label: "Share 1 (°)" }, { t: "num", v: 120, label: "Share 2 (°)" }],
        [{ t: "num", v: 30, label: "Share 1 (°)" }, { t: "num", v: 60, label: "Share 2 (°)" }, { t: "num", v: 90, label: "Share 3 (°)" }],
      ],
      yellow: [
        [{ t: "num", v: 96, label: "Largest angle (°)" }],
        [{ t: "num", v: 20, label: "Length (cm)" }, { t: "num", v: 5, label: "Width (cm)" }],
        [{ t: "num", v: 60, label: "Smallest angle (°)" }],
      ],
      red: [
        [{ t: "num", v: 100, label: "Largest angle (°)" }, { t: "yn", v: false, label: "Could it be isosceles?" }],
        [{ t: "num", v: 216, label: "Area (cm²)" }],
        [{ t: "num", v: 144, label: "Largest angle (°)" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 120, label: "Cost of the seeds (£)" }]],
  exitA: [
    [{ t: "num", v: 28, label: "Share 1 (£)" }, { t: "num", v: 35, label: "Share 2 (£)" }],
    [{ t: "num", v: 75, label: "Largest angle (°)" }],
  ],
  exitB: [
    [{ t: "num", v: 24, label: "Share 1 (£)" }, { t: "num", v: 32, label: "Share 2 (£)" }],
    [{ t: "num", v: 90, label: "Largest angle (°)" }],
  ],
};
