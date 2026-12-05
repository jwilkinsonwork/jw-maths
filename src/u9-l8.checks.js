// U9-L8: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 5, label: "New mean" }],
    [{ t: "num", v: 30, label: "Percentage" }],
    [{ t: "num", v: 3, label: "Gradient" }],
    [{ t: "num", v: 12, label: "Area" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 20, label: "Total frequency" }], [{ t: "num", v: 7, label: "Frequency" }], [{ t: "num", v: 20, label: "Total frequency" }]],
      yellow: [[{ t: "num", v: 16, label: "How many" }], [{ t: "num", v: 25, label: "Percentage" }], [{ t: "num", v: 7, label: "x" }]],
      red: [[{ t: "num", v: 5, label: "a" }], [{ t: "num", v: 5, label: "x" }], [{ t: "num", v: 5, label: "Score" }]],
    },
    {
      green: [[{ t: "num", v: 10, label: "Total" }], [{ t: "num", v: 1.5, label: "Mean" }], [{ t: "num", v: 1.9, label: "Mean" }]],
      yellow: [[{ t: "num", v: 1.4, label: "Mean" }], [{ t: "num", v: 4.7, label: "Mean" }], [{ t: "num", v: 2.25, label: "Mean" }]],
      red: [[{ t: "num", v: 6, label: "x" }], [{ t: "num", v: 10, label: "x" }], [{ t: "num", v: 3, label: "y" }]],
    },
  ],
  problem: [[{ t: "num", v: 1.8, label: "(a) Class A mean" }, { t: "num", v: 2.16, label: "(b) Class B mean" }, { t: "choice", opts: ["Class A", "Class B"], v: 1, label: "(c) More per student" }]],
  exitA: [[{ t: "num", v: 10, label: "Matches" }], [{ t: "num", v: 1.2, label: "Mean" }]],
  exitB: [[{ t: "num", v: 10, label: "People" }], [{ t: "num", v: 0.9, label: "Mean" }]],
};
