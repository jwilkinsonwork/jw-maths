// U9-L5: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 10, label: "People" }],
    [{ t: "choice", opts: ["Discrete", "Continuous"], v: 0, label: "Type" }],
    [{ t: "num", v: 4, label: "Cost (£)" }],
    [{ t: "choice", opts: ["The x-axis", "The y-axis"], v: 1, label: "Axis" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 7, label: "Mean" }], [{ t: "num", v: 6, label: "Mean" }], [{ t: "num", v: 4, label: "Height" }]],
      yellow: [[{ t: "num", v: 6, label: "Each pays (£)" }], [{ t: "num", v: 2, label: "Mean" }], [{ t: "num", v: 16, label: "Mean" }]],
      red: [[{ t: "num", v: 3, label: "Cubes" }], [{ t: "num", v: 10, label: "Each bag" }], [{ t: "num", v: 24, label: "Mean" }]],
    },
    {
      green: [[{ t: "num", v: 30, label: "Total" }], [{ t: "num", v: 8, label: "Third" }], [{ t: "num", v: 6, label: "Height" }]],
      yellow: [[{ t: "num", v: 15, label: "Fourth" }], [{ t: "num", v: 160, label: "Height (cm)" }], [{ t: "num", v: 16, label: "Fourth" }]],
      red: [[{ t: "num", v: 5, label: "x" }], [{ t: "num", v: 6, label: "x" }], [{ t: "num", v: 20, label: "Fifth" }]],
    },
  ],
  problem: [[{ t: "num", v: 10, label: "(a) Game 5 score" }, { t: "choice", opts: ["Yes", "No"], v: 0, label: "(b) Can she win?" }]],
  exitA: [[{ t: "num", v: 6, label: "Mean" }], [{ t: "num", v: 3, label: "Fourth" }]],
  exitB: [[{ t: "num", v: 8, label: "Mean" }], [{ t: "num", v: 8, label: "Fourth" }]],
};
