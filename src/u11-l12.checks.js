// U11-L12: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 150, label: "Angle (°)" }],
    [{ t: "num", v: 80, label: "Angle (°)" }],
    [{ t: "num", v: 6, label: "Mean" }],
    [{ t: "num", v: 31, label: "Number" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 110, label: "Angle (°)" }], [{ t: "num", v: 30, label: "Angle (°)" }], [{ t: "num", v: 50, label: "Angle (°)" }]],
      yellow: [[{ t: "num", v: 80, label: "Angle (°)" }], [{ t: "num", v: 58, label: "Angle (°)" }], [{ t: "choice", opts: ["At X", "At Y", "At Z", "Between X and Z"], v: 1, label: "Answer" }]],
      red: [[{ t: "num", v: 85, label: "Angle (°)" }], [{ t: "num", v: 155, label: "Total (°)" }], [{ t: "num", v: 60, label: "Angle (°)" }]],
    },
    {
      green: [[{ t: "num", v: 120, label: "Angle (°)" }], [{ t: "num", v: 60, label: "Angle (°)" }], [{ t: "num", v: 60, label: "Angle (°)" }]],
      yellow: [[{ t: "num", v: 108, label: "Angle (°)" }], [{ t: "num", v: 45, label: "Angle (°)" }], [{ t: "num", v: 54, label: "Angle (°)" }]],
      red: [[{ t: "num", v: 60, label: "Angle (°)" }], [{ t: "num", v: 72, label: "Angle (°)" }], [{ t: "num", v: 15, label: "Sides" }]],
    },
  ],
  problem: [[{ t: "num", v: 108, label: "(a) ∠ABC (°)" }, { t: "num", v: 36, label: "(b) ∠BAC (°)" }, { t: "num", v: 108, label: "(c) ∠AXB (°)" }]],
  exitA: [[{ t: "num", v: 45, label: "Angle (°)" }], [{ t: "num", v: 45, label: "Angle (°)" }]],
  exitB: [[{ t: "num", v: 45, label: "Angle (°)" }], [{ t: "num", v: 36, label: "Angle (°)" }]],
};
