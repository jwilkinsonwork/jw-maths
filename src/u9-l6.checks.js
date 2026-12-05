// U9-L6: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 9, label: "Mean" }],
    [{ t: "num", v: 23, label: "Frequency" }],
    [{ t: "num", v: 20, label: "Length (cm)" }],
    [{ t: "num", v: 7, label: "Length" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 20, label: "Total (kg)" }], [{ t: "num", v: 12, label: "Total (£)" }], [{ t: "num", v: 35, label: "Total" }]],
      yellow: [[{ t: "num", v: 3, label: "How many more" }], [{ t: "num", v: 22, label: "The other two" }], [{ t: "num", v: 730, label: "Total (cm)" }]],
      red: [[{ t: "num", v: 15, label: "Mean (£)" }], [{ t: "num", v: 17, label: "Mean" }], [{ t: "num", v: 15, label: "Mean" }]],
    },
    {
      green: [[{ t: "num", v: 2.5, label: "Mean" }], [{ t: "num", v: 1.6, label: "Mean" }], [{ t: "num", v: 1.5, label: "Mean" }]],
      yellow: [[{ t: "choice", opts: ["A", "B", "C"], v: 1, label: "Set" }], [{ t: "num", v: 8, label: "Mean" }], [{ t: "num", v: 12, label: "Children" }]],
      red: [[{ t: "num", v: 12, label: "Biggest" }], [{ t: "num", v: 10, label: "Total" }], [{ t: "num", v: 5, label: "Fifth" }]],
    },
  ],
  problem: [[{ t: "num", v: 6.4, label: "(a) Amy's mean" }, { t: "num", v: 6.4, label: "(b) Ben's mean" }, { t: "choice", opts: ["Amy", "Ben"], v: 0, label: "(c) More consistent" }]],
  exitA: [[{ t: "num", v: 12, label: "Total (£)" }], [{ t: "num", v: 2.75, label: "Mean" }]],
  exitB: [[{ t: "num", v: 20, label: "Total (kg)" }], [{ t: "num", v: 2.25, label: "Mean" }]],
};
