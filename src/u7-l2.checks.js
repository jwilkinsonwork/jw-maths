// U7-L2: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 23, label: "Cost (£)" }],
    [{ t: "ratio", v: [2, 5], form: "simplest", label: "Simplest form" }],
    [{ t: "text", v: ["y=4x-3", "y=-3+4x"], label: "Equation" }],
    [{ t: "num", v: 140, label: "Angle (°)" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 30, label: "Litres" }],
        [{ t: "num", v: 38, label: "Litres" }],
        [{ t: "num", v: 8, label: "150 minutes (£)" }, { t: "num", v: 14, label: "260 minutes (£)" }],
      ],
      yellow: [
        [{ t: "num", v: 60, label: "(4, ?)" }, { t: "num", v: 90, label: "(10, ?)" }],
        [{ t: "num", v: 8, label: "Cost (£)" }],
        [{ t: "num", v: 19, label: "Height (cm)" }],
      ],
      red: [
        [{ t: "num", v: 15, label: "Minutes" }],
        [{ t: "num", v: 200, label: "Minutes" }],
        [{ t: "num", v: 7, label: "Minutes" }, { t: "choice", opts: ["The first section", "The second section"], v: 1, label: "Steeper" }],
      ],
    },
    {
      green: [
        [{ t: "num", v: 25, label: "Litres" }],
        [{ t: "num", v: 50, label: "Litres added" }],
        [{ t: "num", v: 10, label: "Litres per minute" }],
      ],
      yellow: [
        [{ t: "num", v: 12, label: "Section 1 (litres/min)" }, { t: "num", v: 4, label: "Section 2 (litres/min)" }],
        [{ t: "num", v: 9, label: "Runs out (hours)" }, { t: "num", v: 60, label: "Left after 5 hours (%)" }],
        [{ t: "num", v: 2, label: "Weeks" }],
      ],
      red: [
        [{ t: "num", v: 7, label: "Minutes" }],
        [{ t: "choice", opts: ["The first", "The second"], v: 1, label: "Faster" }, { t: "num", v: 2.5, label: "By (litres/min)" }],
        [{ t: "num", v: 300, label: "Slope starts (minutes)" }, { t: "num", v: 20, label: "Cost (£)" }],
      ],
    },
  ],
  problem: [[{ t: "choice", opts: ["Ella", "Ben"], v: 1, label: "(a) First to £150" }, { t: "num", v: 2, label: "(b) Weeks earlier" }]],
  exitA: [[{ t: "num", v: 52, label: "Litres" }], [{ t: "num", v: 6, label: "Rate" }]],
  exitB: [[{ t: "num", v: 54, label: "Litres" }], [{ t: "num", v: 5, label: "Rate" }]],
};
