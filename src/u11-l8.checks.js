// U11-L8: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 1800, label: "Angle sum (°)" }],
    [{ t: "num", v: 5, label: "Triangles" }],
    [{ t: "num", v: 153, label: "Mean (cm)" }],
    [{ t: "num", v: 36, label: "Area (cm²)" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 720, label: "Angle sum (°)" }], [{ t: "num", v: 600, label: "Total (°)" }], [{ t: "num", v: 120, label: "Angle (°)" }]],
      yellow: [[{ t: "num", v: 118, label: "Angle (°)" }], [{ t: "num", v: 260, label: "Angle (°)" }], [{ t: "num", v: 120, label: "Angle (°)" }]],
      red: [[{ t: "num", v: 115, label: "Angle (°)" }], [{ t: "num", v: 100, label: "Angle (°)" }], [{ t: "num", v: 140, label: "Angle (°)" }]],
    },
    {
      green: [[{ t: "num", v: 220, label: "Total (°)" }], [{ t: "num", v: 4, label: "Number of x's" }], [{ t: "num", v: 70, label: "x (°)" }]],
      yellow: [[{ t: "num", v: 140, label: "Angle (°)" }], [{ t: "num", v: 95, label: "Angle (°)" }], [{ t: "num", v: 50, label: "x (°)" }]],
      red: [[{ t: "num", v: 10, label: "Difference (°)" }], [{ t: "num", v: 60, label: "x (°)" }], [{ t: "num", v: 160, label: "Angle (°)" }]],
    },
  ],
  problem: [[{ t: "num", v: 360, label: "(a) Total (°)" }, { t: "num", v: 110, label: "(b) x (°)" }, { t: "num", v: 125, label: "(c) Largest angle (°)" }]],
  exitA: [[{ t: "num", v: 110, label: "Angle (°)" }], [{ t: "num", v: 60, label: "x (°)" }]],
  exitB: [[{ t: "num", v: 120, label: "Angle (°)" }], [{ t: "num", v: 40, label: "x (°)" }]],
};
