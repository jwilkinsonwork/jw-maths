// U12-L6: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const CHECKS = {
  doNow: [
    [{ t: "num", v: 120, label: "Bearing (°)" }],
    [{ t: "num", v: 45, label: "Bearing (°)" }],
    [{ t: "num", v: 57, label: "Angle (°)" }],
    [{ t: "num", v: 750, label: "Millilitres" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 120, label: "Angle x (°)" }], [{ t: "num", v: 240, label: "Bearing (°)" }], [{ t: "num", v: 180, label: "Difference (°)" }]],
      yellow: [[{ t: "num", v: 265, label: "Bearing (°)" }], [{ t: "num", v: 165, label: "Bearing (°)" }], [{ t: "yn", v: false, label: "A pair?" }]],
      red: [[{ t: "num", v: 60, label: "Smaller bearing (°)" }, { t: "num", v: 240, label: "Larger bearing (°)" }], [{ t: "num", v: 270, label: "Bearing (°)" }], [{ t: "num", v: 90, label: "x" }]],
    },
    {
      green: [[{ t: "num", v: 220, label: "Bearing (°)" }], [{ t: "num", v: 70, label: "x" }], [{ t: "num", v: 60, label: "x" }]],
      yellow: [[{ t: "num", v: 150, label: "x" }], [{ t: "num", v: 80, label: "Smaller bearing (°)" }], [{ t: "num", v: 95, label: "x" }]],
      red: [[{ t: "num", v: 60, label: "x" }], [{ t: "num", v: 60, label: "Smaller bearing (°)" }, { t: "num", v: 240, label: "Larger bearing (°)" }], [{ t: "num", v: 230, label: "Bearing (°)" }]],
    },
  ],
  problem: [[{ t: "num", v: 100, label: "(a) x" }, { t: "num", v: 310, label: "(b) Bearing of B from C (°)" }, { t: "num", v: 130, label: "(c) Bearing of C from B (°)" }]],
  exitA: [[], []],
  exitB: [[], []],
};
