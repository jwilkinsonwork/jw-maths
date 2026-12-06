// U10-L6: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 34, label: "y" }],
    [{ t: "num", v: 13, label: "Squares" }],
    [{ t: "num", v: 35, label: "People" }],
    [{ t: "num", v: 40, label: "Area (cm²)" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 5, label: "Position" }], [{ t: "num", v: 5, label: "Median x" }], [{ t: "num", v: 25, label: "Median y" }]],
      yellow: [[{ t: "num", v: 4.5, label: "Median x" }, { t: "num", v: 6.5, label: "Median y" }], [{ t: "choice", opts: ["Yes", "No"], v: 1, label: "Right?" }], [{ t: "num", v: 4, label: "Crosses" }]],
      red: [[{ t: "num", v: 6, label: "Missing x" }], [{ t: "num", v: 35, label: "New median" }], [{ t: "num", v: 9, label: "Difference" }]],
    },
    {
      green: [[{ t: "num", v: 10, label: "Largest" }, { t: "num", v: 2, label: "Smallest" }], [{ t: "num", v: 8, label: "Range of x" }], [{ t: "num", v: 40, label: "Range of y" }]],
      yellow: [[{ t: "num", v: 75, label: "Highest" }], [{ t: "num", v: 7, label: "Lowest" }], [{ t: "num", v: 8, label: "Missing" }]],
      red: [[{ t: "choice", opts: ["A", "B"], v: 0, label: "More spread out" }], [{ t: "num", v: 55, label: "Largest" }], [{ t: "choice", opts: ["Yes: one makes the other go up", "No: sunny weather affects both"], v: 1, label: "Cause?" }]],
    },
  ],
  problem: [[{ t: "num", v: 15.5, label: "(a) Median time (s)" }, { t: "num", v: 1.8, label: "(b) Range of jumps (m)" }, { t: "num", v: 15.75, label: "(c) New median time (s)" }]],
  exitA: [[{ t: "num", v: 30, label: "Median y" }], [{ t: "num", v: 8, label: "Range of x" }]],
  exitB: [[{ t: "num", v: 25, label: "Median y" }], [{ t: "num", v: 7, label: "Range of x" }]],
};
