// U8-L9: how each question is checked in student mode.
const DI = ["Direct", "Inverse"], DIN3 = ["Direct", "Inverse", "Neither"];
const CHECKS = {
  doNow: [
    [{ t: "num", v: 12, label: "Days" }],
    [{ t: "num", v: 5.6, label: "Cost (£)" }],
    [{ t: "num", v: 90, label: "Cost (£)" }],
    [{ t: "num", v: 14, label: "Diameter (cm)" }],
  ],
  activity: [
    {
      green: [
        [{ t: "choice", opts: DI, v: 1, label: "Type" }, { t: "num", v: 100, label: "x × y" }],
        [{ t: "choice", opts: DI, v: 0, label: "Type" }, { t: "num", v: 1.5, label: "y ÷ x" }],
        [{ t: "choice", opts: DI, v: 0, label: "Type" }, { t: "num", v: 2.5, label: "Constant" }],
      ],
      yellow: [
        [{ t: "choice", opts: DI, v: 1, label: "Type" }, { t: "num", v: 240, label: "Speed × time" }],
        [{ t: "choice", opts: DI, v: 0, label: "Type" }, { t: "num", v: 1.5, label: "Constant" }],
        [{ t: "choice", opts: DIN3, v: 2, label: "Type" }, { t: "num", v: 11, label: "y" }],
      ],
      red: [
        [{ t: "choice", opts: DIN3, v: 1, label: "Type" }, { t: "num", v: 32, label: "Constant" }],
        [{ t: "choice", opts: DIN3, v: 0, label: "Type" }, { t: "num", v: 6, label: "Constant" }],
        [{ t: "choice", opts: DIN3, v: 2, label: "Type" }, { t: "num", v: 3, label: "y" }],
      ],
    },
    {
      green: [
        [{ t: "num", v: 17.5, label: "y" }],
        [{ t: "num", v: 15, label: "x" }],
        [{ t: "num", v: 17.5, label: "y" }, { t: "num", v: 8, label: "x" }],
      ],
      yellow: [
        [{ t: "num", v: 45, label: "y" }, { t: "num", v: 6, label: "x" }],
        [{ t: "num", v: 12, label: "y" }, { t: "num", v: 8, label: "x" }],
        [{ t: "num", v: 7, label: "Cost (£)" }],
      ],
      red: [
        [{ t: "num", v: 12, label: "y when x = 5" }, { t: "num", v: 15, label: "x when y = 4" }, { t: "num", v: 5, label: "y when x = 12" }],
        [{ t: "num", v: 6, label: "Hours" }, { t: "num", v: 12, label: "Pumps" }],
        [{ t: "choice", opts: DI, v: 1, label: "Type" }, { t: "num", v: 8, label: "y" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 23, label: "(a) Each pays (£)" }, { t: "num", v: 50, label: "(b) Students" }]],
  exitA: [[{ t: "choice", opts: DI, v: 1, label: "Type" }, { t: "num", v: 48, label: "Constant" }], [{ t: "num", v: 25, label: "y" }]],
  exitB: [[{ t: "choice", opts: DI, v: 0, label: "Type" }, { t: "num", v: 1.5, label: "Constant" }], [{ t: "num", v: 9, label: "y" }]],
};
