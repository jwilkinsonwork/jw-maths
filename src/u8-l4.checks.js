// U8-L4: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 75, label: "y" }],
    [{ t: "num", v: 13, label: "Displacement (m)" }],
    [{ t: "num", v: 2.35, label: "Shortest (m)" }],
    [{ t: "num", v: 68, label: "Angle (°)" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 3, label: "Gradient" }],
        [{ t: "num", v: 30, label: "y" }],
        [{ t: "choice", opts: ["y = 4x", "y = x + 4", "x = 4y"], v: 0, label: "Equation" }],
      ],
      yellow: [
        [{ t: "num", v: 8, label: "Gradient" }, { t: "num", v: 56, label: "y" }],
        [{ t: "num", v: 7.5, label: "Litres a minute" }, { t: "num", v: 75, label: "Litres" }],
        [{ t: "choice", opts: ["A", "B"], v: 0, label: "Steeper" }, { t: "num", v: 5, label: "Gradient" }],
      ],
      red: [
        [{ t: "choice", opts: ["Yes", "No"], v: 1, label: "On the line?" }, { t: "num", v: 18, label: "x" }],
        [{ t: "num", v: 8, label: "Distance apart" }],
        [{ t: "num", v: 30, label: "y" }],
      ],
    },
    {
      green: [
        [{ t: "num", v: 10, label: "Euros" }],
        [{ t: "num", v: 12, label: "Pounds" }],
        [{ t: "num", v: 0.25, label: "Reciprocal" }],
      ],
      yellow: [
        [{ t: "num", v: 0.4, label: "x = ? × y" }, { t: "num", v: 12, label: "x" }],
        [{ t: "num", v: 4, label: "x to y" }, { t: "num", v: 0.25, label: "y to x" }],
        [{ t: "num", v: 0.4, label: "Multiply by" }, { t: "num", v: 12, label: "Inches" }],
      ],
      red: [
        [{ t: "num", v: 1.6, label: "Miles to km" }, { t: "num", v: 0.625, label: "Km to miles" }, { t: "num", v: 62.5, label: "Miles" }],
        [{ t: "num", v: 2 / 3, alt: [0.67, 0.667], label: "Gradient" }],
        [{ t: "num", v: 4 / 3, alt: [1.33, 1.333], label: "b to a" }, { t: "num", v: 32, label: "a" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 15, label: "(a) Gradient" }, { t: "num", v: 4, label: "(b) Hours" }]],
  exitA: [[{ t: "num", v: 7, label: "Gradient" }], [{ t: "num", v: 0.2, label: "Constant" }]],
  exitB: [[{ t: "num", v: 4, label: "Gradient" }], [{ t: "num", v: 0.125, label: "Constant" }]],
};
