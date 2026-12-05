// U9-L4: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 25, label: "Total" }],
    [{ t: "num", v: 0.75, label: "Multiplier" }],
    [{ t: "num", v: 5, label: "Speed (m/s)" }],
    [{ t: "num", v: 7, label: "Each half (cm)" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 10, label: "People" }], [{ t: "num", v: 25, label: "Percentage" }], [{ t: "num", v: 10, label: "People" }]],
      yellow: [[{ t: "num", v: 40, label: "Total" }], [{ t: "num", v: 5, label: "How many more" }], [{ t: "num", v: 12, label: "People" }]],
      red: [[{ t: "num", v: 3, label: "How many more" }], [{ t: "num", v: 15, label: "Fish" }], [{ t: "num", v: 10, label: "People" }]],
    },
    {
      green: [[{ t: "num", v: 50, label: "Percentage" }], [{ t: "choice", opts: ["Bar chart", "Pie chart"], v: 0, label: "Chart" }], [{ t: "num", v: 40, label: "Percentage" }]],
      yellow: [[{ t: "num", v: 10, label: "Car bar" }], [{ t: "num", v: 30, label: "Percentage" }], [{ t: "choice", opts: ["A", "B"], v: 0, label: "More" }, { t: "num", v: 5, label: "By" }]],
      red: [[{ t: "num", v: 12, label: "x" }], [{ t: "num", v: 7, label: "Blue bar" }], [{ t: "num", v: 3, label: "How many more" }]],
    },
  ],
  problem: [[{ t: "num", v: 30, label: "(a) Year 7" }, { t: "num", v: 30, label: "(b) Year 8" }, { t: "choice", opts: ["Yes", "No"], v: 1, label: "(c) Is Ben right?" }]],
  exitA: [[{ t: "num", v: 10, label: "People" }], [{ t: "num", v: 50, label: "Percentage" }]],
  exitB: [[{ t: "num", v: 20, label: "People" }], [{ t: "num", v: 60, label: "Percentage" }]],
};
