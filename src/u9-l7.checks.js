// U9-L7: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 42, label: "Total" }],
    [{ t: "num", v: 8, label: "How many more" }],
    [{ t: "num", v: 21, label: "y" }],
    [{ t: "num", v: 5, label: "x-coordinate" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 7, label: "New mean" }], [{ t: "num", v: 7, label: "New mean" }], [{ t: "num", v: 5, label: "New mean" }]],
      yellow: [[{ t: "num", v: 11, label: "New mean" }], [{ t: "num", v: 14, label: "New mean age" }], [{ t: "num", v: 12, label: "New mean" }]],
      red: [[{ t: "num", v: 17.5, label: "New mean" }], [{ t: "num", v: 5.2, label: "New mean" }], [{ t: "num", v: 24, label: "New mean age" }]],
    },
    {
      green: [[{ t: "num", v: 10, label: "Added" }], [{ t: "num", v: 8, label: "Removed" }], [{ t: "num", v: 8, label: "Added" }]],
      yellow: [[{ t: "num", v: 14, label: "Added" }], [{ t: "num", v: 30, label: "Mum's age" }], [{ t: "num", v: 13, label: "Mean" }]],
      red: [[{ t: "num", v: 16, label: "Each" }], [{ t: "num", v: 80, label: "Class B mean" }], [{ t: "num", v: 12, label: "x" }]],
    },
  ],
  problem: [[{ t: "num", v: 62, label: "(a) Runs needed" }, { t: "choice", opts: ["Yes", "No"], v: 1, label: "(b) Mean of 40?" }]],
  exitA: [[{ t: "num", v: 7, label: "New mean" }], [{ t: "num", v: 9, label: "Added" }]],
  exitB: [[{ t: "num", v: 6, label: "New mean" }], [{ t: "num", v: 12, label: "Added" }]],
};
