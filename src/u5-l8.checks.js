// U5-L8: how each question is checked in student mode.
// Types: yn (yes/no), num (number), choice, text.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 4.2, label: "Estimate" }],
    [{ t: "num", v: 400, label: "Estimate" }],
    [{ t: "num", v: 4, label: "Lattice points" }],
    [{ t: "choice", opts: ["x + 3 < 8", "x + 3 > 8"], v: 0, label: "Which is true?" }, { t: "num", v: 10, label: "2x < ___" }],
  ],
  activity: [
    // Part 1: estimating areas
    {
      green: [
        [{ t: "num", v: 8, label: "Estimate (square metres)" }],
        [{ t: "num", v: 12, label: "Estimate (square metres)" }],
        [{ t: "num", v: 15, label: "4.8 by 3.1 ≈" }, { t: "num", v: 4, label: "2.2 by 1.9 ≈" }, { t: "num", v: 19, label: "Total ≈" }],
      ],
      yellow: [
        [{ t: "num", v: 6000, label: "Estimate (square metres)" }],
        [{ t: "num", v: 13.5, label: "Estimate (square metres)" }],
        [{ t: "num", v: 26, label: "Estimate (square metres)" }],
      ],
      red: [
        [{ t: "num", v: 10000, label: "Estimate (square metres)" }, { t: "choice", opts: ["too big", "too small"], v: 0, label: "The estimate is" }],
        [{ t: "num", v: 0.3, label: "Estimate (square metres)" }],
        [{ t: "num", v: 2, label: "Estimate (tins)" }, { t: "yn", v: false, label: "Definitely enough?" }],
      ],
    },
    // Part 2: estimate to decide
    {
      green: [
        [{ t: "num", v: 3, label: "Tins" }],
        [{ t: "num", v: 200, label: "Estimate (£)" }],
        [{ t: "num", v: 4, label: "Tins" }],
      ],
      yellow: [
        [{ t: "num", v: 18, label: "Estimate of the area (square metres)" }, { t: "num", v: 5, label: "Tins" }],
        [{ t: "num", v: 40, label: "Estimate of the area (square metres)" }, { t: "num", v: 160, label: "Estimate (£)" }],
        [{ t: "num", v: 24, label: "Estimate of the area (square metres)" }, { t: "yn", v: false, label: "Is Ben right?" }],
      ],
      red: [
        [{ t: "choice", opts: ["up", "down"], v: 1, label: "Both lengths were rounded" }, { t: "yn", v: false, label: "Definitely enough?" }],
        [{ t: "num", v: 20, label: "Estimate of the area (square metres)" }, { t: "num", v: 22, label: "With 10% extra (square metres)" }, { t: "num", v: 11, label: "Packs" }],
        [{ t: "num", v: 18.75, label: "Largest possible area (square metres)" }, { t: "yn", v: false, label: "Definitely enough?" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 74, label: "Estimate of the turf area (square metres)" }, { t: "num", v: 8, label: "Rolls" }, { t: "yn", v: true, label: "Is 8 rolls likely to be enough?" }]],
  exitA: [
    [{ t: "num", v: 70, label: "Estimate (square metres)" }],
    [{ t: "num", v: 4, label: "Tins" }],
  ],
  exitB: [
    [{ t: "num", v: 90, label: "Estimate (square metres)" }],
    [{ t: "num", v: 6, label: "Packs" }],
  ],
};
