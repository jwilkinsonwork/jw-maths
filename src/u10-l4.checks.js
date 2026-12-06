// U10-L4: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "choice", opts: ["Positive", "Negative", "None"], v: 1, label: "Correlation" }],
    [{ t: "num", v: 600, label: "Total (cm)" }],
    [{ t: "num", v: 1.2, label: "Multiplier" }],
    [{ t: "num", v: 4, label: "Width (cm)" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 5, label: "Above" }, { t: "num", v: 4, label: "Below" }], [{ t: "num", v: 5, label: "Mean of x" }], [{ t: "num", v: 5, label: "Mean x" }, { t: "num", v: 10, label: "Mean y" }]],
      yellow: [[{ t: "choice", opts: ["A", "B"], v: 1, label: "Better line" }], [{ t: "num", v: 2, label: "y" }], [{ t: "choice", opts: ["A", "B", "C"], v: 2, label: "True" }]],
      red: [[{ t: "choice", opts: ["The crosses are not balanced: too many above", "It should go through every cross", "Lines of best fit can't start at (0, 0)"], v: 0, label: "Why?" }], [{ t: "num", v: 60, label: "y" }], [{ t: "choice", opts: ["The one the crosses are closer to", "The one that starts at (0, 0)", "The steeper one"], v: 0, label: "How?" }]],
    },
    {
      green: [[{ t: "choice", opts: ["Uphill", "Downhill"], v: 1, label: "Direction" }], [{ t: "choice", opts: ["Positive", "Negative", "None"], v: 1, label: "Correlation" }], [{ t: "num", v: 8, label: "Total" }]],
      yellow: [[{ t: "choice", opts: ["Yes", "No"], v: 1, label: "Draw one?" }], [{ t: "num", v: 11, label: "Line B total" }, { t: "choice", opts: ["Line A", "Line B", "Equally well"], v: 1, label: "Better fit" }], [{ t: "choice", opts: ["Strong positive", "Weak positive", "Strong negative", "Weak negative"], v: 2, label: "Correlation" }]],
      red: [[{ t: "num", v: 20, label: "y at x = 0" }], [{ t: "choice", opts: ["Yes: it goes up", "No: each new distance is 0", "Yes: it goes down"], v: 1, label: "Change?" }], [{ t: "num", v: 19, label: "y" }]],
    },
  ],
  problem: [[{ t: "choice", opts: ["Line A", "Line B"], v: 1, label: "(a) Better line" }, { t: "num", v: 4, label: "(b) Crosses above B" }, { t: "num", v: 28, alt: [27, 27.5, 28.5, 29], label: "(c) Points after 5 hours" }]],
  exitA: [[{ t: "num", v: 4, label: "Above" }], [{ t: "num", v: 7, label: "Total" }]],
  exitB: [[{ t: "num", v: 5, label: "Above" }], [{ t: "num", v: 9, label: "Total" }]],
};
