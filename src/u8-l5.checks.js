// U8-L5: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 7, label: "Gradient" }],
    [{ t: "num", v: 63, label: "y" }],
    [{ t: "num", v: 0.375, label: "Fraction red" }],
    [{ t: "num", v: 1, label: "Pairs" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 0.8, label: "Cost of 1 (£)" }],
        [{ t: "num", v: 5.6, label: "Cost (£)" }],
        [{ t: "num", v: 1.5, label: "Cost of 1 (£)" }, { t: "num", v: 10.5, label: "Cost of 7 (£)" }],
      ],
      yellow: [
        [{ t: "num", v: 3.6, label: "Cost (£)" }],
        [{ t: "num", v: 450, label: "Flour (g)" }],
        [{ t: "choice", opts: ["A", "B"], v: 1, label: "Better value" }, { t: "num", v: 0.65, label: "One can (£)" }],
      ],
      red: [
        [{ t: "num", v: 5.25, label: "3 m (£)" }, { t: "num", v: 20, label: "Metres" }],
        [{ t: "num", v: 125, label: "km" }],
        [{ t: "num", v: 750, label: "Water (ml)" }, { t: "num", v: 1050, label: "Drink (ml)" }],
      ],
    },
    {
      green: [
        [{ t: "num", v: 1.75, label: "Multiplier" }],
        [{ t: "num", v: 10.5, label: "Answer (£)" }],
        [{ t: "num", v: 1.5, label: "Scale factor" }],
      ],
      yellow: [
        [{ t: "num", v: 1.5, label: "Scale factor" }, { t: "num", v: 15, label: "Cost (£)" }],
        [{ t: "num", v: 4 / 3, alt: [1.33, 1.333], label: "Constant" }, { t: "num", v: 16, label: "Cost (£)" }],
        [{ t: "num", v: 0.4, label: "y = ? × x" }],
      ],
      red: [
        [{ t: "num", v: 5 / 3, alt: [1.67, 1.667], label: "Scale factor" }, { t: "num", v: 37.5, label: "Cost (£)" }],
        [{ t: "num", v: 24, label: "x" }],
        [{ t: "num", v: 0.4, label: "b to a" }, { t: "num", v: 14, label: "a" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 1750, label: "(a) Mince (g)" }, { t: "num", v: 4, label: "(b) Packs" }]],
  exitA: [[{ t: "num", v: 6.4, label: "Cost (£)" }], [{ t: "num", v: 2.5, label: "Scale factor" }]],
  exitB: [[{ t: "num", v: 15, label: "Cost (£)" }], [{ t: "num", v: 1.5, label: "Scale factor" }]],
};
