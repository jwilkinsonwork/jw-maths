// U11-L10: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 40, label: "Angle (°)" }],
    [{ t: "num", v: 10, label: "Sides" }],
    [{ t: "num", v: 10, label: "Crosses" }],
    [{ t: "num", v: 23, label: "Prime" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 1260, label: "Angle sum (°)" }], [{ t: "num", v: 40, label: "Angle (°)" }], [{ t: "num", v: 140, label: "Angle (°)" }]],
      yellow: [[{ t: "num", v: 150, label: "Angle (°)" }], [{ t: "num", v: 24, label: "Angle (°)" }], [{ t: "num", v: 120, label: "Mean (°)" }]],
      red: [[{ t: "num", v: 162, label: "Angle (°)" }], [{ t: "num", v: 10, label: "Sides" }], [{ t: "num", v: 12, label: "Sides" }]],
    },
    {
      green: [[{ t: "num", v: 12, label: "Sides" }], [{ t: "num", v: 150, label: "Angle (°)" }], [{ t: "num", v: 1800, label: "Total (°)" }]],
      yellow: [[{ t: "num", v: 18, label: "Sides" }], [{ t: "num", v: 15, label: "Sides" }], [{ t: "num", v: 170, label: "Angle (°)" }]],
      red: [[{ t: "choice", opts: ["Yes: 10 sides", "No: 360 ÷ 35 isn't a whole number", "Yes: 2.5 sides", "No: 145 isn't a multiple of 180"], v: 1, label: "Answer" }], [{ t: "num", v: 9, label: "Sides" }], [{ t: "num", v: 30, label: "Sides" }]],
    },
  ],
  problem: [[{ t: "num", v: 120, label: "(a) Hexagon angle (°)" }, { t: "num", v: 150, label: "(b) Dodecagon angle (°)" }, { t: "num", v: 360, label: "(c) Total (°)" }]],
  exitA: [[{ t: "num", v: 135, label: "Angle (°)" }], [{ t: "num", v: 20, label: "Sides" }]],
  exitB: [[{ t: "num", v: 144, label: "Angle (°)" }], [{ t: "num", v: 24, label: "Sides" }]],
};
