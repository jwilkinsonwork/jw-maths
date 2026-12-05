// U8-L2: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 63, label: "y" }],
    [{ t: "num", v: 22, label: "km/h" }],
    [{ t: "num", v: 0.08, label: "Rounded" }],
    [{ t: "num", v: 5, label: "Lines" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 12, label: "Constant" }],
        [{ t: "num", v: 2, label: "Scale factor" }],
        [{ t: "choice", opts: ["The constant of proportionality", "The scale factor"], v: 0, label: "Multiplier" }],
      ],
      yellow: [
        [{ t: "num", v: 4, label: "To row 2" }, { t: "num", v: 5, label: "To row 3" }, { t: "num", v: 7, label: "Constant" }],
        [{ t: "num", v: 108, label: "12 tickets (£)" }, { t: "num", v: 99, label: "11 tickets (£)" }],
        [{ t: "num", v: 216, label: "18 boxes" }, { t: "num", v: 60, label: "5 boxes" }],
      ],
      red: [
        [{ t: "num", v: 4, label: "Scale factor" }, { t: "num", v: 7, label: "Constant" }, { t: "num", v: 84, label: "Missing y" }, { t: "num", v: 15, label: "Missing x" }],
        [{ t: "num", v: 39, label: "Cost (£)" }, { t: "num", v: 25, label: "Notebooks" }],
        [{ t: "num", v: 12, label: "y in row 1" }, { t: "num", v: 18, label: "x in row 2" }, { t: "num", v: 72, label: "y in row 2" }],
      ],
    },
    {
      green: [
        [{ t: "num", v: 60, label: "Inches" }],
        [{ t: "num", v: 15, label: "Euros" }],
        [{ t: "num", v: 105, label: "Cost (£)" }],
      ],
      yellow: [
        [{ t: "num", v: 48, label: "Pints" }, { t: "num", v: 5, label: "Gallons" }],
        [{ t: "num", v: 25, label: "Euros" }, { t: "num", v: 28, label: "Pounds" }],
        [{ t: "num", v: 30, label: "20 kg (£)" }, { t: "num", v: 3, label: "2 kg (£)" }],
      ],
      red: [
        [{ t: "num", v: 35, label: "km" }, { t: "num", v: 12, label: "cm" }],
        [{ t: "num", v: 25, label: "kg" }, { t: "choice", opts: ["Over", "Not over"], v: 0, label: "Limit" }],
        [{ t: "num", v: 15, label: "Eggs needed" }, { t: "num", v: 3, label: "More eggs" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 75, label: "(a) Pounds" }, { t: "num", v: 18, label: "(b) Euros" }]],
  exitA: [[{ t: "num", v: 3, label: "Scale factor" }], [{ t: "num", v: 96, label: "Inches" }]],
  exitB: [[{ t: "num", v: 5, label: "Scale factor" }], [{ t: "num", v: 63, label: "Days" }]],
};
