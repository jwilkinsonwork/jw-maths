// U12-L7: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const CHECKS = {
  doNow: [
    [{ t: "num", v: 255, label: "Bearing (°)" }],
    [{ t: "num", v: 315, label: "Bearing (°)" }],
    [{ t: "num", v: 36, label: "Angle (°)" }],
    [{ t: "num", v: 0.8, label: "Fraction of a bar" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 40, label: "Angle CAB (°)" }], [{ t: "num", v: 50, label: "Angle CBA (°)" }], [{ t: "num", v: 90, label: "Angle ACB (°)" }]],
      yellow: [[{ t: "num", v: 90, label: "Angle ACB (°)" }], [{ t: "num", v: 130, label: "Angle ACB (°)" }], [{ t: "yn", v: false, label: "Do they meet?" }]],
      red: [[{ t: "num", v: 70, label: "Angle ACB (°)" }], [{ t: "num", v: 30, label: "x" }], [{ t: "num", v: 90, label: "Angle ACB (°)" }]],
    },
    {
      green: [[{ t: "num", v: 3, label: "x" }, { t: "num", v: 3, label: "y" }], [{ t: "num", v: 315, label: "Bearing (°)" }], [{ t: "num", v: 135, label: "Bearing (°)" }]],
      yellow: [[{ t: "num", v: 4, label: "x" }, { t: "num", v: 4, label: "y" }], [{ t: "num", v: 0, label: "x" }, { t: "num", v: 3, label: "y" }], [{ t: "num", v: 0, label: "x" }, { t: "num", v: 4, label: "y" }]],
      red: [[{ t: "num", v: 3, label: "x" }, { t: "num", v: 3, label: "y" }], [{ t: "num", v: 225, label: "Bearing (°)" }], [{ t: "num", v: 10, label: "x" }, { t: "num", v: 0, label: "y" }]],
    },
  ],
  problem: [[{ t: "num", v: 5, label: "(a) x" }, { t: "num", v: 5, label: "(b) y" }, { t: "num", v: 135, label: "(c) Bearing of B from the hiker (°)" }]],
  exitA: [[], []],
  exitB: [[], []],
};
