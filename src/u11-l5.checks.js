// U11-L5: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 1080, label: "Angle sum (°)" }],
    [{ t: "num", v: 6, label: "Diagonals" }],
    [{ t: "num", v: 12, label: "Range" }],
    [{ t: "num", v: -2, label: "x" }, { t: "num", v: -3, label: "y" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 4, label: "Triangles" }], [{ t: "num", v: 720, label: "Angle sum (°)" }], [{ t: "num", v: 3, label: "Triangles" }]],
      yellow: [[{ t: "num", v: 1260, label: "Angle sum (°)" }], [{ t: "num", v: 270, label: "Angle (°)" }], [{ t: "num", v: 710, label: "Total (°)" }]],
      red: [[{ t: "choice", opts: ["Yes", "No: every hexagon's angles add up to 720°"], v: 1, label: "Right?" }], [{ t: "num", v: 9, label: "Triangles" }], [{ t: "num", v: 135, label: "Angle (°)" }]],
    },
    {
      green: [[{ t: "num", v: 3, label: "Interior angles" }], [{ t: "choice", opts: ["Yes: it is inside the pentagon", "No: it is outside the pentagon"], v: 0, label: "Interior?" }], [{ t: "num", v: 540, label: "Angle sum (°)" }]],
      yellow: [[{ t: "num", v: 240, label: "Angle (°)" }], [{ t: "num", v: 260, label: "Angle (°)" }], [{ t: "num", v: 300, label: "Angle (°)" }]],
      red: [[{ t: "num", v: 220, label: "Angle (°)" }], [{ t: "num", v: 270, label: "Angle (°)" }], [{ t: "choice", opts: ["Yes", "No: three reflex angles add to more than 540°"], v: 1, label: "Possible?" }]],
    },
  ],
  problem: [[{ t: "num", v: 360, label: "(a) Angle sum (°)" }, { t: "num", v: 216, label: "(b) Reflex angle (°)" }, { t: "num", v: 144, label: "(c) Outside angle (°)" }]],
  exitA: [[{ t: "num", v: 1620, label: "Angle sum (°)" }], [{ t: "num", v: 250, label: "Angle (°)" }]],
  exitB: [[{ t: "num", v: 1980, label: "Angle sum (°)" }], [{ t: "num", v: 240, label: "Angle (°)" }]],
};
