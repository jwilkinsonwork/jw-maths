// U10-L8: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 4, label: "Goes up by" }],
    [{ t: "num", v: 4, label: "Mean x" }, { t: "num", v: 16, label: "Mean y" }],
    [{ t: "num", v: 10, label: "Degrees" }],
    [{ t: "num", v: 6, label: "Height (cm)" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 36, label: "Students" }], [{ t: "num", v: 60, label: "Students" }], [{ t: "num", v: 80, label: "Students" }]],
      yellow: [[{ t: "num", v: 18, label: "Missing" }], [{ t: "num", v: 4, label: "More" }], [{ t: "num", v: 120, label: "Students" }]],
      red: [[{ t: "num", v: 23, label: "Missing total" }], [{ t: "num", v: 30, label: "Percentage" }], [{ t: "num", v: 45, label: "Year 8 (%)" }, { t: "num", v: 15, label: "Points more" }]],
    },
    {
      green: [[{ t: "num", v: 2, label: "Students" }], [{ t: "num", v: 100, label: "Students" }], [{ t: "num", v: 36, label: "Students" }]],
      yellow: [[{ t: "num", v: 8, label: "Girls" }], [{ t: "num", v: 35, label: "Percentage" }], [{ t: "num", v: 40, label: "Percentage" }]],
      red: [[{ t: "choice", opts: ["Yes: a greater percentage too", "No: 65% of Year 9 but only 60% of Year 10"], v: 1, label: "Right?" }], [{ t: "num", v: 130, label: "People" }], [{ t: "num", v: 50, label: "Row total" }, { t: "num", v: 30, label: "Column total" }]],
    },
  ],
  problem: [[{ t: "num", v: 20, label: "(a) Year 8 zoo" }, { t: "num", v: 55, label: "(b) Museum" }, { t: "num", v: 40, label: "(c) Percentage" }]],
  exitA: [[{ t: "num", v: 18, label: "Missing" }], [{ t: "num", v: 40, label: "Percentage" }]],
  exitB: [[{ t: "num", v: 16, label: "Missing" }], [{ t: "num", v: 20, label: "Percentage" }]],
};
