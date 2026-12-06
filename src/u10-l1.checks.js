// U10-L1: how each question is checked in student mode.
const UB = ["Univariate", "Bivariate"];
const CHECKS = {
  doNow: [
    [{ t: "num", v: 7, label: "How much taller (cm)" }],
    [{ t: "num", v: 7, label: "Median" }],
    [{ t: "num", v: 15, label: "y" }],
    [{ t: "num", v: 22, label: "Perimeter (cm)" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 2, label: "Values for each student" }], [{ t: "choice", opts: UB, v: 0, label: "Type of data" }], [{ t: "num", v: 2, label: "Variables" }, { t: "choice", opts: UB, v: 1, label: "Type of data" }]],
      yellow: [[{ t: "num", v: 4, label: "Variables" }], [{ t: "choice", opts: ["A", "B", "C"], v: 1, label: "Bivariate" }], [{ t: "num", v: 30, label: "Values" }]],
      red: [[{ t: "num", v: 6, label: "Pairs" }], [{ t: "choice", opts: ["Yes: there are two sets of data", "No: the values aren't connected pairs", "Yes: both sets are heights"], v: 1, label: "Is Jo right?" }], [{ t: "num", v: 10.5, label: "Marks per hour" }]],
    },
    {
      green: [[{ t: "num", v: 30, label: "Keepy-uppies" }], [{ t: "num", v: 55, label: "Minutes" }], [{ t: "choice", opts: ["Up", "Down"], v: 1, label: "Trend" }]],
      yellow: [[{ t: "num", v: 3, label: "Days" }], [{ t: "num", v: 11500, label: "Difference (£)" }], [{ t: "num", v: 18, label: "Temperature (°C)" }]],
      red: [[{ t: "num", v: 65, label: "Mean score" }], [{ t: "num", v: 3, alt: [2], label: "Hours" }], [{ t: "num", v: 13, label: "Mass (kg)" }]],
    },
  ],
  problem: [[{ t: "num", v: 100, label: "(a) Lower price (£)" }, { t: "num", v: 150, label: "(a) Higher price (£)" }, { t: "choice", opts: ["Yes", "No"], v: 1, label: "(b) Is £170 fair?" }, { t: "num", v: 125, alt: Array.from({ length: 81 }, (_, i) => 105 + i / 2), label: "(c) A fair offer (£)" }]],
  exitA: [[{ t: "choice", opts: UB, v: 1, label: "Type of data" }], [{ t: "num", v: 2, label: "Students" }]],
  exitB: [[{ t: "choice", opts: UB, v: 0, label: "Type of data" }], [{ t: "num", v: 3, label: "Cars" }]],
};
