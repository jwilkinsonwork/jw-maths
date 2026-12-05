// U8-L10: how each question is checked in student mode.
const FORMS = ["y = kx", "xy = k"], TY3 = ["Direct", "Inverse", "Neither"], TY2 = ["Direct", "Inverse"];
const CHECKS = {
  doNow: [
    [{ t: "num", v: 10, label: "y" }],
    [{ t: "num", v: 0.8, label: "Reciprocal" }],
    [{ t: "num", v: 11, label: "Cost (£)" }],
    [{ t: "num", v: 70, label: "Angle (°)" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 2.5, label: "k" }],
        [{ t: "num", v: 48, label: "k" }],
        [{ t: "choice", opts: FORMS, v: 1, label: "Equation" }, { t: "num", v: 30, label: "k" }],
      ],
      yellow: [
        [{ t: "num", v: 3.5, label: "k" }, { t: "num", v: 10.5, label: "y" }],
        [{ t: "num", v: 45, label: "k" }, { t: "num", v: 3, label: "y" }],
        [{ t: "choice", opts: FORMS, v: 0, label: "Equation" }, { t: "num", v: 2.5, label: "k" }],
      ],
      red: [
        [{ t: "num", v: 30, label: "k" }, { t: "num", v: 3, label: "y" }],
        [{ t: "num", v: 1.4, label: "k" }, { t: "num", v: 7, label: "q" }],
        [{ t: "num", v: 4, label: "A" }],
      ],
    },
    {
      green: [
        [{ t: "choice", opts: TY3, v: 0, label: "Type" }, { t: "num", v: 9, label: "y" }],
        [{ t: "choice", opts: TY3, v: 1, label: "Type" }, { t: "num", v: 4, label: "y" }],
        [{ t: "choice", opts: TY2, v: 1, label: "Type" }, { t: "num", v: 18, label: "k" }],
      ],
      yellow: [
        [{ t: "choice", opts: TY3, v: 2, label: "Type" }, { t: "num", v: 10, label: "y" }],
        [{ t: "num", v: 2.4, label: "k" }, { t: "num", v: 24, label: "y" }],
        [{ t: "num", v: 16, label: "x" }],
      ],
      red: [
        [{ t: "num", v: 24, label: "x" }],
        [{ t: "num", v: 2, label: "How many" }],
        [{ t: "num", v: 1.5, label: "k" }, { t: "num", v: 10, label: "a" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 1200, label: "(a) k" }, { t: "num", v: 50, label: "(b) Turns a minute" }]],
  exitA: [[{ t: "num", v: 1.5, label: "k" }], [{ t: "num", v: 2.5, label: "y" }]],
  exitB: [[{ t: "num", v: 30, label: "k" }], [{ t: "num", v: 12, label: "x" }]],
};
