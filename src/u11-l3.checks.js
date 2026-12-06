// U11-L3: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 120, label: "Angle (°)" }],
    [{ t: "num", v: 5, label: "Goes up by" }],
    [{ t: "num", v: 12, label: "Mean" }],
    [{ t: "num", v: -3, label: "x" }, { t: "num", v: 5, label: "y" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 45, label: "Angle (°)" }], [{ t: "num", v: 45, label: "Angle (°)" }], [{ t: "num", v: 2, label: "Triangles" }]],
      yellow: [[{ t: "num", v: 85, label: "Angle (°)" }], [{ t: "num", v: 95, label: "Angle (°)" }], [{ t: "num", v: 72, label: "x (°)" }]],
      red: [[{ t: "num", v: 360, label: "Total (°)" }], [{ t: "num", v: 50, label: "Angle (°)" }], [{ t: "choice", opts: ["Yes", "No: it is only part of the angle at A"], v: 1, label: "Interior?" }]],
    },
    {
      green: [[{ t: "num", v: 130, label: "Total (°)" }], [{ t: "num", v: 50, label: "x (°)" }], [{ t: "num", v: 80, label: "Angle (°)" }]],
      yellow: [[{ t: "num", v: 60, label: "Angle (°)" }], [{ t: "num", v: 36, label: "Angle (°)" }], [{ t: "num", v: 36, label: "x (°)" }]],
      red: [[{ t: "num", v: 130, label: "Angle (°)" }], [{ t: "num", v: 30, label: "Angle (°)" }], [{ t: "num", v: 540, label: "Total (°)" }]],
    },
  ],
  problem: [[{ t: "num", v: 35, label: "(a) BAC (°)" }, { t: "num", v: 55, label: "(b) BCA (°)" }, { t: "num", v: 90, label: "(c) ABC (°)" }]],
  exitA: [[{ t: "num", v: 35, label: "Angle (°)" }], [{ t: "num", v: 35, label: "x (°)" }]],
  exitB: [[{ t: "num", v: 30, label: "Angle (°)" }], [{ t: "num", v: 28, label: "x (°)" }]],
};
