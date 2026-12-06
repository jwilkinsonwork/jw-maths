// U11-L6: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 250, label: "Angle (°)" }],
    [{ t: "num", v: 80, label: "Angle (°)" }],
    [{ t: "num", v: 6, label: "Range" }],
    [{ t: "num", v: 4, label: "x" }, { t: "num", v: -4, label: "y" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 6, label: "Triangles" }], [{ t: "num", v: 1080, label: "Angle sum (°)" }], [{ t: "num", v: 5, label: "Diagonals" }]],
      yellow: [[{ t: "num", v: 11, label: "Sides" }], [{ t: "num", v: 10, label: "Sides" }], [{ t: "num", v: 1980, label: "Angle sum (°)" }]],
      red: [[{ t: "choice", opts: ["Yes", "No: 1000 isn't a multiple of 180"], v: 1, label: "Possible?" }], [{ t: "num", v: 17, label: "Diagonals" }], [{ t: "num", v: 13, label: "Sides" }]],
    },
    {
      green: [[{ t: "num", v: 7, label: "Sides" }], [{ t: "num", v: 900, label: "Angle sum (°)" }], [{ t: "num", v: 900, label: "Total (°)" }]],
      yellow: [[{ t: "num", v: 198, label: "Angle (°)" }], [{ t: "num", v: 360, label: "Angle sum (°)" }], [{ t: "num", v: 900, label: "Angle sum (°)" }]],
      red: [[{ t: "num", v: 720, label: "Angle sum (°)" }], [{ t: "num", v: 1080, label: "Angle sum (°)" }], [{ t: "choice", opts: ["Yes", "No: straight angles where they meet don't count"], v: 1, label: "Right?" }]],
    },
  ],
  problem: [[{ t: "num", v: 7, label: "(a) Sides" }, { t: "num", v: 900, label: "(b) Angle sum (°)" }, { t: "num", v: 270, label: "(c) Reflex angle (°)" }]],
  exitA: [[{ t: "num", v: 11, label: "Sides" }], [{ t: "num", v: 1080, label: "Angle sum (°)" }]],
  exitB: [[{ t: "num", v: 14, label: "Sides" }], [{ t: "num", v: 1260, label: "Angle sum (°)" }]],
};
