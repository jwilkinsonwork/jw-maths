// U12-L5: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const CHECKS = {
  doNow: [
    [{ t: "num", v: 2, label: "Distance (units)" }, { t: "num", v: 210, label: "Bearing (°)" }],
    [{ t: "num", v: 315, label: "Bearing (°)" }],
    [{ t: "num", v: 9, label: "Vertices" }],
    [{ t: "num", v: "3/5", label: "Fraction not shaded" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 40, label: "Bearing (°)" }], [{ t: "num", v: 130, label: "Bearing (°)" }], [{ t: "num", v: 250, label: "Bearing (°)" }]],
      yellow: [[{ t: "num", v: 125, label: "Angle POQ (°)" }], [{ t: "num", v: 205, label: "Bearing (°)" }], [{ t: "num", v: 330, label: "Bearing (°)" }]],
      red: [[{ t: "num", v: 90, label: "Angle between them (°)" }], [{ t: "num", v: 250, label: "Bearing (°)" }], [{ t: "num", v: 240, label: "Bearing (°)" }]],
    },
    {
      green: [[{ t: "num", v: 130, label: "Angle x (°)" }], [{ t: "num", v: 230, label: "Bearing (°)" }], [{ t: "num", v: 90, label: "Angle ABC (°)" }]],
      yellow: [[{ t: "num", v: 215, label: "Bearing (°)" }], [{ t: "num", v: 20, label: "Angle at B (°)" }], [{ t: "num", v: 60, label: "Angle ABC (°)" }]],
      red: [[{ t: "num", v: 120, label: "Bearing (°)" }], [{ t: "num", v: 110, label: "Angle of the turn (°)" }], [{ t: "num", v: 60, label: "Angle BCA (°)" }]],
    },
  ],
  problem: [[{ t: "num", v: 240, label: "(a) Bearing of S from P (°)" }, { t: "num", v: 70, label: "(b) Angle SPQ (°)" }, { t: "num", v: 50, label: "(c) Angle PQS (°)" }]],
  exitA: [[], []],
  exitB: [[], []],
};
