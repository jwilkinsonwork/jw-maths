// U12-L4: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const CHECKS = {
  doNow: [
    [{ t: "num", v: 8, label: "Distance (units)" }],
    [{ t: "num", v: 70, label: "Angle CAB (°)" }],
    [{ t: "num", v: 12, label: "Students" }],
    [{ t: "num", v: 360, label: "LCM" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 3, label: "Distance (units)" }, { t: "num", v: 90, label: "Bearing (°)" }], [{ t: "num", v: 2, label: "Distance (units)" }, { t: "num", v: 30, label: "Bearing (°)" }], [{ t: "num", v: 7, label: "Distance (units)" }]],
      yellow: [[{ t: "num", v: 8, label: "Distance (units)" }], [{ t: "num", v: 210, label: "Bearing (°)" }], [{ t: "num", v: 6, label: "Distance (units)" }]],
      red: [[{ t: "num", v: 330, label: "Bearing (°)" }], [{ t: "num", v: 2, label: "Distance (units)" }], [{ t: "num", v: 30, label: "Bearing (°)" }]],
    },
    {
      green: [[{ t: "num", v: 210, label: "Bearing (°)" }], [{ t: "num", v: 270, label: "Bearing (°)" }], [{ t: "num", v: 7, label: "Distance (units)" }]],
      yellow: [[{ t: "num", v: 150, label: "Bearing (°)" }], [{ t: "num", v: 5, label: "Distance (units)" }, { t: "num", v: 90, label: "Bearing (°)" }], [{ t: "num", v: 3, label: "Distance (units)" }, { t: "num", v: 30, label: "Bearing (°)" }]],
      red: [[{ t: "num", v: 4, label: "Distance (units)" }, { t: "num", v: 330, label: "Bearing (°)" }], [{ t: "num", v: 0, label: "Distance (units)" }], [{ t: "num", v: 330, label: "Bearing (°)" }]],
    },
  ],
  problem: [[{ t: "num", v: 7, label: "(a) Distance (units)" }, { t: "num", v: 2, label: "(b) First leg back: distance (units)" }, { t: "num", v: 150, label: "(b) First leg back: bearing (°)" }, { t: "num", v: 270, label: "(c) Last leg back: bearing (°)" }]],
  exitA: [[], []],
  exitB: [[], []],
};
