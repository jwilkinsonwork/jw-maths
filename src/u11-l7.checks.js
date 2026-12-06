// U11-L7: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 12, label: "Sides" }],
    [{ t: "num", v: 65, label: "x (°)" }],
    [{ t: "num", v: 1.3, label: "Mean" }],
    [{ t: "num", v: 32, label: "Perimeter (cm)" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 7, label: "Triangles" }], [{ t: "num", v: 1260, label: "Total (°)" }], [{ t: "num", v: 360, label: "Total (°)" }]],
      yellow: [[{ t: "num", v: 900, label: "Angle sum (°)" }], [{ t: "num", v: 8, label: "Triangles" }], [{ t: "num", v: 1620, label: "Total (°)" }]],
      red: [[{ t: "num", v: 2340, label: "Angle sum (°)" }], [{ t: "num", v: 12, label: "Sides" }], [{ t: "choice", opts: ["180n", "180n − 180", "180n − 360", "180(n − 3)"], v: 2, label: "Expression" }]],
    },
    {
      green: [[{ t: "num", v: 7, label: "Sides" }], [{ t: "num", v: 900, label: "Angle sum (°)" }], [{ t: "num", v: 10, label: "Sides" }]],
      yellow: [[{ t: "num", v: 1080, label: "Angle sum (°)" }], [{ t: "num", v: 1800, label: "Angle sum (°)" }], [{ t: "num", v: 2160, label: "Angle sum (°)" }]],
      red: [[{ t: "num", v: 3600, label: "Angle sum (°)" }], [{ t: "num", v: 10, label: "Points" }], [{ t: "choice", opts: ["180k − 360", "360k − 360", "360k", "180(k − 2)"], v: 1, label: "Expression" }]],
    },
  ],
  problem: [[{ t: "num", v: 16, label: "(a) Sides" }, { t: "num", v: 2520, label: "(b) Angle sum (°)" }, { t: "num", v: 270, label: "(c) Inner corner (°)" }]],
  exitA: [[{ t: "num", v: 1260, label: "Angle sum (°)" }], [{ t: "num", v: 2160, label: "Angle sum (°)" }]],
  exitB: [[{ t: "num", v: 1620, label: "Angle sum (°)" }], [{ t: "num", v: 2880, label: "Angle sum (°)" }]],
};
