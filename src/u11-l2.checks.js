// U11-L2: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 7, label: "Diagonals" }],
    [{ t: "num", v: 25, label: "Median" }],
    [{ t: "num", v: 40, label: "Total" }],
    [{ t: "num", v: 270, label: "Degrees" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 2, label: "Interior angles" }], [{ t: "num", v: 70, label: "Angle (°)" }], [{ t: "num", v: 55, label: "Angle (°)" }]],
      yellow: [[{ t: "choice", opts: ["Yes", "No: it is outside the triangle"], v: 1, label: "Interior?" }], [{ t: "num", v: 65, label: "Base angle (°)" }], [{ t: "num", v: 280, label: "Angle (°)" }]],
      red: [[{ t: "num", v: 125, label: "Angle (°)" }], [{ t: "choice", opts: ["Yes", "No: two obtuse angles add to more than 180°"], v: 1, label: "Right?" }], [{ t: "num", v: 45, label: "Angle (°)" }]],
    },
    {
      green: [[{ t: "num", v: 4, label: "x boxes" }], [{ t: "num", v: 140, label: "Angle (°)" }], [{ t: "num", v: 35, label: "x (°)" }]],
      yellow: [[{ t: "num", v: 90, label: "Angle (°)" }], [{ t: "num", v: 50, label: "x (°)" }], [{ t: "num", v: 36, label: "Angle (°)" }]],
      red: [[{ t: "num", v: 80, label: "Angle (°)" }], [{ t: "num", v: 75, label: "Angle (°)" }], [{ t: "num", v: 120, label: "Angle (°)" }]],
    },
  ],
  problem: [[{ t: "num", v: 5, label: "(a) Boxes" }, { t: "num", v: 36, label: "(b) Bottom angle (°)" }, { t: "num", v: 108, label: "(c) Top angle (°)" }]],
  exitA: [[{ t: "num", v: 65, label: "Angle (°)" }], [{ t: "num", v: 100, label: "Angle (°)" }]],
  exitB: [[{ t: "num", v: 55, label: "Angle (°)" }], [{ t: "num", v: 105, label: "Angle (°)" }]],
};
