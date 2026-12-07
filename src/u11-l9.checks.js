// U11-L9: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 110, label: "Angle (°)" }],
    [{ t: "num", v: 1080, label: "Angle sum (°)" }],
    [{ t: "num", v: 2, label: "Variables" }],
    [{ t: "num", v: 32, label: "Answer" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 50, label: "a (°)" }], [{ t: "num", v: 65, label: "b (°)" }], [{ t: "num", v: 70, label: "Angle (°)" }]],
      yellow: [[{ t: "num", v: 108, label: "Angle (°)" }], [{ t: "num", v: 115, label: "Angle (°)" }], [{ t: "num", v: 36, label: "Angle (°)" }]],
      red: [[{ t: "num", v: 105, label: "Angle (°)" }], [{ t: "num", v: 75, label: "Angle (°)" }], [{ t: "num", v: 40, label: "x (°)" }]],
    },
    {
      green: [[{ t: "num", v: 360, label: "Total (°)" }], [{ t: "num", v: 285, label: "Total (°)" }], [{ t: "num", v: 75, label: "Angle (°)" }]],
      yellow: [[{ t: "num", v: 60, label: "Angle (°)" }], [{ t: "num", v: 100, label: "Angle (°)" }], [{ t: "num", v: 2160, label: "Total (°)" }]],
      red: [[{ t: "num", v: 45, label: "x (°)" }], [{ t: "num", v: 120, label: "Angle (°)" }], [{ t: "num", v: 9, label: "Sides" }]],
    },
  ],
  problem: [[{ t: "num", v: 360, label: "(a) Total turn (°)" }, { t: "num", v: 80, label: "(b) Fifth turn (°)" }, { t: "num", v: 100, label: "(c) Interior angle (°)" }]],
  exitA: [[{ t: "num", v: 65, label: "Angle (°)" }], [{ t: "num", v: 110, label: "Angle (°)" }]],
  exitB: [[{ t: "num", v: 42, label: "Angle (°)" }], [{ t: "num", v: 85, label: "Angle (°)" }]],
};
