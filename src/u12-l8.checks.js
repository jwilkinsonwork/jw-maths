// U12-L8: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const CHECKS = {
  doNow: [
    [{ t: "num", v: 80, label: "Angle (°)" }],
    [{ t: "num", v: 240, label: "Bearing (°)" }],
    [{ t: "num", v: 1080, label: "Angle sum (°)" }],
    [{ t: "num", v: 27, label: "The number" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 2, label: "How many positions?" }], [{ t: "num", v: -4, label: "x" }, { t: "num", v: 3, label: "y" }], [{ t: "num", v: 4, label: "x" }, { t: "num", v: 3, label: "y" }]],
      yellow: [[{ t: "num", v: -5, label: "x" }, { t: "num", v: 0, label: "y" }], [{ t: "num", v: 2, label: "How many positions?" }], [{ t: "num", v: 1, label: "How many positions?" }]],
      red: [[{ t: "num", v: 3, label: "x" }, { t: "num", v: -4, label: "y" }], [{ t: "num", v: 0, label: "How many positions?" }], [{ t: "num", v: 5, label: "x" }, { t: "num", v: 0, label: "y" }]],
    },
    {
      green: [[{ t: "num", v: 2, label: "How many points?" }], [{ t: "num", v: 3, label: "x" }, { t: "num", v: 4, label: "y" }], [{ t: "num", v: 3, label: "x" }, { t: "num", v: -4, label: "y" }]],
      yellow: [[{ t: "num", v: 1, label: "How many points?" }], [{ t: "num", v: 0, label: "How many points?" }], [{ t: "num", v: -4, label: "x" }, { t: "num", v: 3, label: "y" }]],
      red: [[{ t: "num", v: 3, label: "x" }, { t: "num", v: -4, label: "y" }], [{ t: "num", v: 5, label: "Distance (km)" }], [{ t: "num", v: 5, label: "x" }, { t: "num", v: 5, label: "y" }]],
    },
  ],
  problem: [[{ t: "num", v: 2, label: "(a) How many points?" }, { t: "num", v: 4, label: "(b) x" }, { t: "num", v: 3, label: "(c) y" }]],
  exitA: [[], []],
  exitB: [[], []],
};
