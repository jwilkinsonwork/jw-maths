// U12-L3: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 225, label: "Bearing (°)" }],
    [{ t: "num", v: 162, label: "Angle (°)" }],
    [{ t: "choice", opts: ["Hot, sunny weather causes both", "Eating ice cream causes sunburn", "Sunburn makes people buy ice cream", "It is just chance"], v: 0, label: "Reason" }],
    [{ t: "num", v: 24, label: "LCM" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 60, label: "Bearing (°)" }], [{ t: "num", v: 3, label: "Distance" }], [{ t: "num", v: 210, label: "Bearing (°)" }]],
      yellow: [[{ t: "num", v: 300, label: "Bearing (°)" }], [{ t: "num", v: 45, label: "Bearing (°)" }], [{ t: "num", v: 105, label: "Bearing (°)" }]],
      red: [[{ t: "num", v: 220, label: "Bearing (°)" }], [{ t: "num", v: 10, label: "Distance" }], [{ t: "num", v: 156, label: "Bearing (°)" }]],
    },
    {
      green: [[{ t: "num", v: 270, label: "Bearing (°)" }], [{ t: "num", v: 2, label: "Corners" }], [{ t: "choice", opts: ["Square", "Kite", "Rhombus", "Rectangle"], v: 1, label: "Shape" }]],
      yellow: [[{ t: "num", v: 270, label: "Bearing (°)" }], [{ t: "num", v: 330, label: "Bearing (°)" }], [{ t: "choice", opts: ["Square", "Rectangle", "Rhombus", "Kite"], v: 2, label: "Shape" }]],
      red: [[{ t: "num", v: 270, label: "Bearing (°)" }], [{ t: "num", v: 2, label: "Distance" }], [{ t: "choice", opts: ["Square", "Equilateral triangle", "Isosceles triangle", "Kite"], v: 1, label: "Shape" }]],
    },
  ],
  problem: [[{ t: "num", v: 220, label: "(a) Bearing (°)" }, { t: "num", v: 12, label: "(b) Distance (km)" }, { t: "num", v: 90, label: "(c) Angle (°)" }]],
  exitA: [[{ t: "num", v: 120, label: "Bearing (°)" }], [{ t: "num", v: 270, label: "Bearing (°)" }]],
  exitB: [[{ t: "num", v: 300, label: "Bearing (°)" }], [{ t: "num", v: 330, label: "Bearing (°)" }]],
};
