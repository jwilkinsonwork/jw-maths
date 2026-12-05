// U8-L7: how each question is checked in student mode.
const IN = ["Direct", "Inverse"];
const CHECKS = {
  doNow: [
    [{ t: "num", v: 2.5, label: "Reciprocal" }],
    [{ t: "num", v: 15, label: "y" }],
    [{ t: "num", v: 25, label: "Larger share (£)" }],
    [{ t: "num", v: 80, label: "Angle (°)" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 4, label: "y" }],
        [{ t: "num", v: 9, label: "Length (cm)" }],
        [{ t: "num", v: 24, label: "x × y" }, { t: "num", v: 3, label: "y" }],
      ],
      yellow: [
        [{ t: "num", v: 12, label: "x = 5" }, { t: "num", v: 5, label: "x = 12" }],
        [{ t: "num", v: 40, label: "Product" }, { t: "num", v: 4, label: "y" }],
        [{ t: "choice", opts: ["× 3", "÷ 3", "+ 3", "− 3"], v: 1, label: "y" }, { t: "num", v: 6, label: "y" }],
      ],
      red: [
        [{ t: "num", v: 5, label: "y" }, { t: "num", v: 8, label: "x" }],
        [{ t: "num", v: 6, label: "Length (cm)" }],
        [{ t: "num", v: 10, label: "y" }, { t: "num", v: 20, label: "x" }],
      ],
    },
    {
      green: [
        [{ t: "choice", opts: IN, v: 0, label: "Type" }, { t: "num", v: 3, label: "y ÷ x" }],
        [{ t: "choice", opts: IN, v: 1, label: "Type" }, { t: "num", v: 24, label: "x × y" }],
        [{ t: "choice", opts: IN, v: 1, label: "Type" }, { t: "num", v: 12, label: "x × y" }],
      ],
      yellow: [
        [{ t: "num", v: 18, label: "Direct" }, { t: "num", v: 8, label: "Inverse" }],
        [{ t: "choice", opts: IN, v: 1, label: "Type" }, { t: "num", v: 2, label: "y" }],
        [{ t: "choice", opts: IN, v: 0, label: "Type" }, { t: "num", v: 28, label: "y" }],
      ],
      red: [
        [{ t: "num", v: 2, label: "Inverse" }, { t: "num", v: 4.5, label: "Direct" }],
        [{ t: "choice", opts: ["Direct", "Inverse", "Neither"], v: 2, label: "Type" }, { t: "num", v: 9, label: "x × y" }],
        [{ t: "num", v: 0.5, label: "y" }, { t: "choice", opts: ["Yes", "No"], v: 1, label: "Can y be 0?" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 5, label: "(a) Pens" }, { t: "num", v: 24, label: "(b) Fence (m)" }]],
  exitA: [[{ t: "num", v: 8, label: "y" }], [{ t: "choice", opts: IN, v: 1, label: "Type" }]],
  exitB: [[{ t: "num", v: 5, label: "y" }], [{ t: "choice", opts: IN, v: 0, label: "Type" }]],
};
