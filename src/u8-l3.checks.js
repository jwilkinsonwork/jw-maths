// U8-L3: how each question is checked in student mode.
const CK_DO = ["A straight line through (0, 0)", "A straight line through (0, 5)", "A curve through (0, 0)"];
const CHECKS = {
  doNow: [
    [{ t: "num", v: 45, label: "Euros" }],
    [{ t: "num", v: 15, label: "km/h" }],
    [{ t: "num", v: 8000, label: "Estimate" }],
    [{ t: "num", v: 3, label: "Lines" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 12, label: "y" }],
        [{ t: "num", v: 6, label: "y ÷ x" }, { t: "choice", opts: ["Yes", "No"], v: 0, label: "Direct proportion?" }],
        [{ t: "choice", opts: CK_DO, v: 0, label: "Direct proportion" }],
      ],
      yellow: [
        [{ t: "num", v: 30, label: "y" }, { t: "num", v: 9, label: "x" }],
        [{ t: "num", v: 21, label: "y" }],
        [{ t: "choice", opts: ["Yes", "No"], v: 1, label: "Direct proportion?" }, { t: "num", v: 2, label: "Per mile (£)" }],
      ],
      red: [
        [{ t: "choice", opts: ["A", "B"], v: 0, label: "Bigger" }, { t: "num", v: 1, label: "By" }],
        [{ t: "choice", opts: ["Yes", "No"], v: 0, label: "On the line?" }, { t: "num", v: 21, label: "y" }],
        [{ t: "choice", opts: ["P", "Q"], v: 0, label: "Direct proportion" }, { t: "num", v: 25, label: "y" }],
      ],
    },
    {
      green: [
        [{ t: "num", v: 40, label: "Km" }],
        [{ t: "num", v: 48, label: "Km" }],
        [{ t: "num", v: 30, label: "Euros" }],
      ],
      yellow: [
        [{ t: "num", v: 36, label: "Euros" }, { t: "num", v: 40, label: "Pounds" }],
        [{ t: "num", v: 400, label: "Km" }],
        [{ t: "choice", opts: ["30 miles", "45 km"], v: 0, label: "Further" }, { t: "num", v: 48, label: "km" }],
      ],
      red: [
        [{ t: "num", v: 75, label: "Cost (£)" }, { t: "num", v: 80, label: "Litres" }],
        [{ t: "num", v: 24000, label: "Metres" }],
        [{ t: "choice", opts: ["Yes", "No"], v: 1, label: "Direct proportion?" }, { t: "num", v: 122, label: "°F" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 45, label: "(a) Cost (£)" }, { t: "num", v: 50, label: "(b) Litres" }]],
  exitA: [[{ t: "num", v: 42, label: "y" }], [{ t: "num", v: 72, label: "km" }]],
  exitB: [[{ t: "num", v: 63, label: "y" }], [{ t: "num", v: 56, label: "km" }]],
};
