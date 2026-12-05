// U8-L1: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 12, label: "Displacement (m)" }],
    [{ t: "num", v: 54, label: "km/h" }],
    [{ t: "num", v: 3, label: "Significant figures" }],
    [{ t: "num", v: 6, label: "Order" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 400, label: "Flour (g)" }, { t: "num", v: 6, label: "Eggs" }],
        [{ t: "num", v: 15, label: "Cost (£)" }],
        [{ t: "choice", opts: ["Yes", "No"], v: 1, label: "Same strength?" }],
      ],
      yellow: [
        [{ t: "num", v: 450, label: "Sugar (g)" }, { t: "num", v: 18, label: "Apples" }],
        [{ t: "num", v: 60, label: "Cost (£)" }, { t: "num", v: 24, label: "Length (m)" }],
        [{ t: "choice", opts: ["40 : 60", "30 : 40", "25 : 35"], v: 0, label: "Same colour" }],
      ],
      red: [
        [{ t: "num", v: 14, label: "Yellow (ml)" }],
        [{ t: "num", v: 150, label: "2 people (g)" }, { t: "num", v: 750, label: "10 people (g)" }],
        [{ t: "ratio", v: [9, 11], form: "simplest", label: "Boys : girls" }],
      ],
    },
    {
      green: [
        [{ t: "num", v: 9, label: "Pay ÷ hours" }],
        [{ t: "num", v: 63, label: "y" }],
        [{ t: "num", v: 4, label: "Constant" }],
      ],
      yellow: [
        [{ t: "choice", opts: ["Yes", "No"], v: 1, label: "Directly proportional?" }],
        [{ t: "num", v: 7, label: "Constant" }, { t: "num", v: 84, label: "y when x = 12" }],
        [{ t: "num", v: 2, label: "Per kg (£)" }, { t: "num", v: 22, label: "11 kg (£)" }],
      ],
      red: [
        [{ t: "num", v: 13, label: "x" }],
        [{ t: "num", v: 63, label: "Missing y" }, { t: "num", v: 14, label: "Missing x" }],
        [{ t: "choice", opts: ["Perimeter only", "Area only", "Both"], v: 0, label: "Directly proportional" }, { t: "num", v: 36, label: "Side 6 (cm²)" }, { t: "num", v: 144, label: "Side 12 (cm²)" }],
      ],
    },
  ],
  problem: [[{ t: "choice", opts: ["Gym A", "Gym B"], v: 0, label: "(a) Directly proportional" }, { t: "num", v: 10, label: "(b) Visits" }]],
  exitA: [[{ t: "num", v: 8, label: "Eggs" }], [{ t: "num", v: 8, label: "Constant" }]],
  exitB: [[{ t: "num", v: 15, label: "Eggs" }], [{ t: "num", v: 9, label: "Constant" }]],
};
