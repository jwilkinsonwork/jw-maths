// U9-L9: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 11, label: "Goals" }],
    [{ t: "num", v: 6, label: "Mean" }],
    [{ t: "num", v: 2.4, label: "Cost (£)" }],
    [{ t: "num", v: 2, label: "y-coordinate" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 7, label: "Mode" }], [{ t: "num", v: 11, label: "Range" }], [{ t: "num", v: 6, label: "Median" }]],
      yellow: [[{ t: "num", v: 11.5, label: "Median" }], [{ t: "num", v: 10, label: "Range (°C)" }], [{ t: "num", v: 5, label: "Median" }]],
      red: [[{ t: "num", v: 12, label: "Largest" }], [{ t: "num", v: 9, label: "x" }], [{ t: "num", v: 15, label: "x" }]],
    },
    {
      green: [[{ t: "num", v: 31, label: "Outlier" }], [{ t: "num", v: 8, label: "Mean" }], [{ t: "num", v: 61, label: "Outlier" }]],
      yellow: [[{ t: "num", v: 40, label: "Mean (£1000s)" }], [{ t: "num", v: 13.5, label: "Mean" }], [{ t: "num", v: 5, label: "How much bigger" }]],
      red: [[{ t: "num", v: 32, label: "x" }], [{ t: "num", v: 22, label: "x" }], [{ t: "num", v: 8, label: "New mean" }]],
    },
  ],
  problem: [[{ t: "num", v: 12, label: "(a) Mean (£)" }, { t: "num", v: 6, label: "(b) Median (£)" }, { t: "choice", opts: ["Mean", "Median"], v: 1, label: "(c) Most typical" }]],
  exitA: [[{ t: "num", v: 6, label: "Median" }], [{ t: "num", v: 10, label: "Mean" }]],
  exitB: [[{ t: "num", v: 5, label: "Median" }], [{ t: "num", v: 11, label: "Mean" }]],
};
