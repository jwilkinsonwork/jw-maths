// U12-L1: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 60, label: "Angle (°)" }],
    [{ t: "num", v: 75, label: "Angle (°)" }],
    [{ t: "num", v: 12, label: "y" }],
    [{ t: "num", v: 12, label: "HCF" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 90, label: "Bearing (°)" }], [{ t: "num", v: 225, label: "Bearing (°)" }], [{ t: "num", v: 270, label: "Bearing (°)" }]],
      yellow: [[{ t: "num", v: 75, label: "Bearing (°)" }], [{ t: "num", v: 112.5, label: "Bearing (°)" }], [{ t: "num", v: 210, label: "Bearing (°)" }]],
      red: [[{ t: "num", v: 60, label: "Angle (°)" }], [{ t: "choice", opts: ["SE", "SW", "NW", "W"], v: 1, label: "Compass point" }], [{ t: "num", v: 30, label: "Bearing (°)" }]],
    },
    {
      green: [[{ t: "num", v: 90, label: "Bearing (°)" }], [{ t: "num", v: 150, label: "Bearing (°)" }], [{ t: "num", v: 60, label: "Angle (°)" }]],
      yellow: [[{ t: "num", v: 45, label: "Bearing (°)" }], [{ t: "num", v: 135, label: "Bearing (°)" }], [{ t: "num", v: 30, label: "Bearing (°)" }]],
      red: [[{ t: "num", v: 10, label: "Sides" }], [{ t: "num", v: 80, label: "Bearing (°)" }], [{ t: "num", v: 5, label: "Sides" }]],
    },
  ],
  problem: [[{ t: "num", v: 125, label: "(a) Bearing (°)" }, { t: "num", v: 305, label: "(b) Bearing (°)" }, { t: "num", v: 35, label: "(c) Bearing (°)" }]],
  exitA: [[{ t: "num", v: 135, label: "Bearing (°)" }], [{ t: "num", v: 90, label: "Bearing (°)" }]],
  exitB: [[{ t: "num", v: 315, label: "Bearing (°)" }], [{ t: "num", v: 120, label: "Bearing (°)" }]],
};
