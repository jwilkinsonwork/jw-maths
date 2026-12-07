// U12-L2: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 135, label: "Bearing (°)" }],
    [{ t: "num", v: 12, label: "Sides" }],
    [{ t: "num", v: 5, label: "Median" }],
    [{ t: "num", v: 12, label: "HCF" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 90, label: "Bearing (°)" }], [{ t: "num", v: 180, label: "Bearing (°)" }], [{ t: "num", v: 270, label: "Bearing (°)" }]],
      yellow: [[{ t: "num", v: 45, label: "Bearing (°)" }], [{ t: "num", v: 315, label: "Bearing (°)" }], [{ t: "num", v: 90, label: "Bearing (°)" }]],
      red: [[{ t: "num", v: 135, label: "Bearing (°)" }], [{ t: "choice", opts: ["More than 045°", "Less than 045°"], v: 0, label: "Answer" }], [{ t: "num", v: -1, label: "x" }]],
    },
    {
      green: [[{ t: "num", v: 45, label: "Bearing (°)" }], [{ t: "num", v: 45, label: "Bearing (°)" }], [{ t: "num", v: 180, label: "Bearing (°)" }]],
      yellow: [[{ t: "choice", opts: ["CD", "EF"], v: 0, label: "Line" }], [{ t: "num", v: 315, label: "Bearing (°)" }], [{ t: "num", v: 5, label: "x" }, { t: "num", v: 4, label: "y" }]],
      red: [[{ t: "num", v: 6, label: "y" }], [{ t: "num", v: 250, label: "Bearing (°)" }], [{ t: "num", v: 45, label: "Bearing (°)" }]],
    },
  ],
  problem: [[{ t: "num", v: 5, label: "(a) x" }, { t: "num", v: 45, label: "(b) Bearing (°)" }, { t: "num", v: 225, label: "(c) Bearing (°)" }]],
  exitA: [[{ t: "num", v: 225, label: "Bearing (°)" }], [{ t: "num", v: 230, label: "Bearing (°)" }]],
  exitB: [[{ t: "num", v: 135, label: "Bearing (°)" }], [{ t: "num", v: 290, label: "Bearing (°)" }]],
};
