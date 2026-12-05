// U9-L12: how each question is checked in student mode.
const AV12 = ["The mean", "The median", "The mode"], TR12 = ["Walk", "Bus", "Car", "Bike"];
const CHECKS = {
  doNow: [
    [{ t: "num", v: 1, label: "Mode" }],
    [{ t: "num", v: 1.1, label: "Mean" }],
    [{ t: "num", v: 4, label: "y" }],
    [{ t: "num", v: 7, label: "y =" }],
  ],
  activity: [
    {
      green: [[{ t: "choice", opts: AV12, v: 2, label: "Average" }], [{ t: "choice", opts: ["The mean", "The median"], v: 1, label: "Average" }], [{ t: "choice", opts: TR12, v: 0, label: "Mode" }]],
      yellow: [[{ t: "num", v: 3, label: "Difference (cm)" }], [{ t: "num", v: 1, label: "How much bigger" }], [{ t: "num", v: 10, label: "Range" }]],
      red: [[{ t: "num", v: 67, label: "Mean" }], [{ t: "num", v: 5, label: "x" }], [{ t: "num", v: 151.8, label: "New mean (cm)" }]],
    },
    {
      green: [[{ t: "num", v: 10, label: "Students" }], [{ t: "choice", opts: TR12.slice(0, 3), v: 0, label: "Mode" }], [{ t: "num", v: 10, label: "Students" }]],
      yellow: [[{ t: "num", v: 1.45, label: "Mean" }], [{ t: "num", v: 155, label: "Median (cm)" }], [{ t: "num", v: 154, label: "Mean (cm)" }]],
      red: [[{ t: "num", v: 5.5, label: "Median" }], [{ t: "num", v: 9, label: "Netball" }], [{ t: "num", v: 151, label: "New mean (cm)" }]],
    },
  ],
  problem: [[{ t: "choice", opts: TR12, v: 0, label: "(a) Modal travel" }, { t: "num", v: 50, label: "(b) Percentage" }, { t: "num", v: 151, label: "(c) Mean (cm)" }]],
  exitA: [[{ t: "num", v: 5, label: "Students" }], [{ t: "num", v: 5, label: "Median" }]],
  exitB: [[{ t: "num", v: 8, label: "Students" }], [{ t: "num", v: 7, label: "Median" }]],
};
