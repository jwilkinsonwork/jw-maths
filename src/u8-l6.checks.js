// U8-L6: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 7.5, label: "Cost (£)" }],
    [{ t: "num", v: 12, label: "Weeks" }],
    [{ t: "num", v: 20, label: "Missing number" }],
    [{ t: "choice", opts: ["Square", "Rectangle", "Rhombus", "Kite"], v: 0, label: "Quadrilateral" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 6.5, label: "Constant" }],
        [{ t: "num", v: 2.5, label: "Scale factor" }],
        [{ t: "num", v: 2.5, label: "Scale factor" }, { t: "num", v: 15, label: "y" }],
      ],
      yellow: [
        [{ t: "num", v: 2.5, label: "Constant" }, { t: "num", v: 17.5, label: "7 m (£)" }],
        [{ t: "num", v: 0.75, label: "Scale factor" }, { t: "num", v: 15, label: "New y" }],
        [{ t: "num", v: 90, label: "cm" }],
      ],
      red: [
        [{ t: "num", v: 60, label: "Euros" }, { t: "num", v: 66, label: "Dollars" }],
        [{ t: "num", v: 1.6, label: "k" }, { t: "num", v: 12, label: "y" }],
        [{ t: "num", v: 1.2, label: "2.5 kg bag (£ per kg)" }, { t: "num", v: 1.15, label: "4 kg bag (£ per kg)" }, { t: "choice", opts: ["2.5 kg bag", "4 kg bag"], v: 1, label: "Better value" }],
      ],
    },
    {
      green: [
        [{ t: "num", v: 0.4, label: "Reciprocal" }],
        [{ t: "num", v: 1.25, label: "Reciprocal" }],
        [{ t: "num", v: 0.625, label: "Multiply by" }],
      ],
      yellow: [
        [{ t: "num", v: 25, label: "Miles" }],
        [{ t: "num", v: 0.8, label: "Multiply by" }, { t: "num", v: 48, label: "Pounds" }],
        [{ t: "num", v: 15, label: "x" }],
      ],
      red: [
        [{ t: "num", v: 0.4, label: "x = ? × y" }, { t: "num", v: 14, label: "x" }],
        [{ t: "choice", opts: ["Ali", "Sam", "Both", "Neither"], v: 2, label: "Who is right" }, { t: "num", v: 36, label: "Pounds" }],
        [{ t: "num", v: 20, label: "Pounds" }, { t: "num", v: 25, label: "Dollars" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 250, label: "(a) Euros" }, { t: "num", v: 48, label: "(b) Pounds" }]],
  exitA: [[{ t: "num", v: 4.5, label: "Cost per kg (£)" }], [{ t: "num", v: 0.4, label: "Reciprocal" }]],
  exitB: [[{ t: "num", v: 1.75, label: "Cost per metre (£)" }], [{ t: "num", v: 20, label: "Miles" }]],
};
