// U11-L4: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 40, label: "x (°)" }],
    [{ t: "num", v: 40, label: "Percentage" }],
    [{ t: "num", v: 2.3, label: "Mean" }],
    [{ t: "num", v: 3, label: "How many" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 6, label: "Triangles" }], [{ t: "num", v: 60, label: "Angle (°)" }], [{ t: "num", v: 2, label: "Angles" }]],
      yellow: [[{ t: "num", v: 120, label: "Angle (°)" }], [{ t: "num", v: 360, label: "Total (°)" }], [{ t: "num", v: 150, label: "Angle (°)" }]],
      red: [[{ t: "num", v: 100, label: "Angle (°)" }], [{ t: "num", v: 720, label: "Total (°)" }], [{ t: "num", v: 120, label: "Angle (°)" }]],
    },
    {
      green: [[{ t: "num", v: 5, label: "Triangles" }], [{ t: "num", v: 720, label: "Angle sum (°)" }], [{ t: "num", v: 180, label: "Increase (°)" }]],
      yellow: [[{ t: "num", v: 900, label: "Angle sum (°)" }], [{ t: "num", v: 8, label: "Triangles" }], [{ t: "num", v: 11, label: "Sides" }]],
      red: [[{ t: "num", v: 8, label: "Triangles" }], [{ t: "num", v: 1080, label: "Angle sum (°)" }], [{ t: "choice", opts: ["Yes", "No: it's (n − 2) × 180, so 360° less"], v: 1, label: "Right?" }]],
    },
  ],
  problem: [[{ t: "num", v: 4, label: "(a) Sides" }, { t: "num", v: 120, label: "(b) Largest angle (°)" }, { t: "num", v: 360, label: "(c) Total (°)" }]],
  exitA: [[{ t: "num", v: 120, label: "Angle (°)" }], [{ t: "num", v: 900, label: "Angle sum (°)" }]],
  exitB: [[{ t: "num", v: 150, label: "Angle (°)" }], [{ t: "num", v: 1260, label: "Angle sum (°)" }]],
};
