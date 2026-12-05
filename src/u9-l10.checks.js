// U9-L10: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 5, label: "Median" }],
    [{ t: "num", v: 30, label: "Total (£)" }],
    [{ t: "num", v: 15, label: "y" }],
    [{ t: "num", v: 2, label: "Diagonals" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 17, label: "New mean" }], [{ t: "num", v: 9, label: "New range" }], [{ t: "num", v: 16, label: "New median" }]],
      yellow: [[{ t: "num", v: 12, label: "New range" }], [{ t: "num", v: 6.5, label: "New median" }], [{ t: "num", v: 5, label: "New mean" }]],
      red: [[{ t: "num", v: 26, label: "New mean" }], [{ t: "num", v: 6, label: "New mean" }], [{ t: "num", v: 25, label: "New mean" }]],
    },
    {
      green: [[{ t: "num", v: 8, label: "Number" }], [{ t: "num", v: 9, label: "New median" }], [{ t: "num", v: 7, label: "Number" }]],
      yellow: [[{ t: "num", v: 11, label: "Largest" }], [{ t: "num", v: 10, label: "Largest" }], [{ t: "num", v: 10, label: "Fifth" }]],
      red: [[{ t: "num", v: 9, label: "Fourth" }], [{ t: "num", v: 12, label: "Largest" }], [{ t: "num", v: 8, label: "Each" }]],
    },
  ],
  problem: [[{ t: "num", v: 44, label: "(a) New mean" }, { t: "num", v: 16, label: "(b) New range" }, { t: "num", v: 46, label: "(c) Sixth speed" }]],
  exitA: [[{ t: "num", v: 13, label: "New mean" }], [{ t: "num", v: 5, label: "Number" }]],
  exitB: [[{ t: "num", v: 14, label: "New range" }], [{ t: "num", v: 8, label: "Number" }]],
};
