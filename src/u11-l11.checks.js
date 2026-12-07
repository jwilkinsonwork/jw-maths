// U11-L11: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 140, label: "Angle (°)" }],
    [{ t: "num", v: 2520, label: "Angle sum (°)" }],
    [{ t: "num", v: 1, label: "Graphs" }],
    [{ t: "num", v: 5, label: "Prime factor" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 120, label: "Angle (°)" }], [{ t: "num", v: 90, label: "Angle (°)" }], [{ t: "num", v: 150, label: "Angle (°)" }]],
      yellow: [[{ t: "num", v: 36, label: "Angle (°)" }], [{ t: "num", v: 135, label: "Angle (°)" }], [{ t: "num", v: 30, label: "x" }]],
      red: [[{ t: "num", v: 90, label: "Angle (°)" }], [{ t: "num", v: 4, label: "Sides" }], [{ t: "num", v: 36, label: "Angle (°)" }]],
    },
    {
      green: [[{ t: "num", v: 540, label: "Total (°)" }], [{ t: "num", v: 540, label: "Total (°)" }], [{ t: "num", v: 7, label: "Sides" }]],
      yellow: [[{ t: "num", v: 10, label: "Difference (°)" }], [{ t: "num", v: 55, label: "x (°)" }], [{ t: "num", v: 30, label: "Difference (°)" }]],
      red: [[{ t: "num", v: 140, label: "Angle (°)" }], [{ t: "num", v: 8, label: "Sides" }], [{ t: "num", v: 140, label: "Angle (°)" }]],
    },
  ],
  problem: [[{ t: "num", v: 135, label: "(a) Octagon angle (°)" }, { t: "num", v: 90, label: "(b) Gap angle (°)" }, { t: "num", v: 4, label: "(c) Sides" }]],
  exitA: [[{ t: "num", v: 150, label: "Angle (°)" }], [{ t: "num", v: 10, label: "Difference (°)" }]],
  exitB: [[{ t: "num", v: 162, label: "Angle (°)" }], [{ t: "num", v: 10, label: "Difference (°)" }]],
};
