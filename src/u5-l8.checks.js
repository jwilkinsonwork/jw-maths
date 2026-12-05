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
    // Part 2: is it definitely enough?
    {
      green: [
        [{ t: "num", v: 3, label: "Tins" }],
        [{ t: "num", v: 29.25, label: "Largest area (square metres)" }],
        [{ t: "num", v: 152.68, label: "£" }],
      ],
      yellow: [
        [{ t: "num", v: 3, label: "Tins" }],
        [{ t: "yn", v: false, label: "Definitely enough?" }],
        [{ t: "num", v: 180, alt: [200, 207, 210], label: "Estimate (£)" }, { t: "num", v: 204.75, label: "Exact cost (£)" }],
      ],
      red: [
        [{ t: "num", v: 11, label: "Packs" }],
        [{ t: "num", v: 86.25, label: "Smallest (square metres)" }, { t: "num", v: 106.25, label: "Largest (square metres)" }],
        [{ t: "choice", opts: ["one 2.5 litre tin", "two 1 litre tins", "one of each"], v: 1, label: "Cheapest" }],
      ],
    },
  ],
  problem: [[{ t: "yn", v: false, label: "Are 9 rolls definitely enough?" }, { t: "num", v: 11, label: "Rolls to be sure" }, { t: "num", v: 203.5, label: "Cost (£)" }]],
  exitA: [
    [{ t: "num", v: 70, label: "Estimate (square metres)" }],
    [{ t: "num", v: 4, label: "Tins" }],
  ],
  exitB: [
    [{ t: "num", v: 90, label: "Estimate (square metres)" }],
    [{ t: "num", v: 6, label: "Packs" }],
  ],
};
