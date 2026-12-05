// U9-L11: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 14, label: "New mean" }],
    [{ t: "num", v: 6, label: "New mean" }],
    [{ t: "num", v: 3, label: "Days" }],
    [{ t: "num", v: 5, label: "y-intercept" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 1, label: "Mode" }], [{ t: "num", v: 7, label: "Range" }], [{ t: "num", v: 3, label: "Mode" }]],
      yellow: [[{ t: "num", v: 2, label: "Median" }], [{ t: "num", v: 1.5, label: "Median" }], [{ t: "num", v: 2.1, label: "Mean" }]],
      red: [[{ t: "num", v: 6, label: "x" }], [{ t: "num", v: 7, label: "Smallest x" }], [{ t: "num", v: 5, label: "Largest k" }]],
    },
    {
      green: [[{ t: "num", v: 1, label: "Mode" }], [{ t: "num", v: 3, label: "Range" }], [{ t: "num", v: 3, label: "Median" }]],
      yellow: [[{ t: "num", v: 2, label: "Median" }], [{ t: "num", v: 1.5, label: "Median" }], [{ t: "num", v: 2.5, label: "Mean" }]],
      red: [[{ t: "num", v: 7, label: "Smallest x" }], [{ t: "num", v: 2.5, label: "New median" }], [{ t: "num", v: 4, label: "x" }]],
    },
  ],
  problem: [[{ t: "num", v: 6, label: "(a) Shop A mode" }, { t: "num", v: 7, label: "(b) Shop B median" }, { t: "choice", opts: ["Shop A", "Shop B"], v: 1, label: "(c) Bigger on average" }]],
  exitA: [[{ t: "num", v: 1, label: "Mode" }], [{ t: "num", v: 2, label: "Median" }]],
  exitB: [[{ t: "num", v: 2, label: "Mode" }], [{ t: "num", v: 3, label: "Median" }]],
};
