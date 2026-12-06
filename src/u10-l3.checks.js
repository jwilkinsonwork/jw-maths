// U10-L3: how each question is checked in student mode.
const PNN = ["Positive", "Negative", "None"];
const CHECKS = {
  doNow: [
    [{ t: "num", v: 2, label: "One square" }],
    [{ t: "num", v: 1, label: "Mode (pets)" }],
    [{ t: "num", v: 60, label: "Speed (km/h)" }],
    [{ t: "num", v: 30, label: "Area (cm²)" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 2, label: "Graphs" }], [{ t: "choice", opts: ["Up", "Down", "Neither"], v: 1, label: "Crosses" }], [{ t: "choice", opts: PNN, v: 1, label: "Correlation" }]],
      yellow: [[{ t: "choice", opts: PNN, v: 1, label: "Correlation" }], [{ t: "num", v: 2, label: "Graphs" }], [{ t: "choice", opts: ["A", "B", "C"], v: 0, label: "Best sentence" }]],
      red: [[{ t: "choice", opts: ["None: shoe size doesn't affect maths test score", "Positive: both go up", "Negative: one goes up, one down"], v: 0, label: "Correlation" }], [{ t: "choice", opts: ["Yes: positive correlation means higher", "No: it's a tendency, not a rule"], v: 1, label: "Must they?" }], [{ t: "choice", opts: ["A", "D"], v: 0, label: "Closer" }]],
    },
    {
      green: [[{ t: "num", v: 3, label: "Graphs" }], [{ t: "choice", opts: ["Close to a line", "Spread out"], v: 1, label: "Crosses" }], [{ t: "choice", opts: ["Strong", "Weak"], v: 1, label: "Strength" }]],
      yellow: [[{ t: "num", v: 5, label: "x value" }], [{ t: "choice", opts: ["A", "B", "C"], v: 1, label: "Description" }], [{ t: "choice", opts: ["A", "B", "C", "D", "E", "F"], v: 1, label: "Graph" }]],
      red: [[{ t: "choice", opts: ["Yes: strong means every pair fits", "No: strong means close to a line, not that every pair fits"], v: 1, label: "Right?" }], [{ t: "choice", opts: ["A weak positive correlation", "A strong negative correlation"], v: 1, label: "Closer link" }], [{ t: "num", v: 14, alt: [13, 13.5, 14.5, 15], label: "y" }]],
    },
  ],
  problem: [[{ t: "choice", opts: ["Strong positive", "Weak positive", "Strong negative"], v: 0, label: "(a) Correlation" }, { t: "num", v: 24, label: "(b) Temperature (°C)" }, { t: "choice", opts: ["Yes", "No"], v: 1, label: "(c) Use that day?" }]],
  exitA: [[{ t: "choice", opts: PNN, v: 1, label: "Correlation" }], [{ t: "choice", opts: ["Strong", "Weak"], v: 0, label: "Strength" }]],
  exitB: [[{ t: "choice", opts: PNN, v: 0, label: "Correlation" }], [{ t: "choice", opts: ["Strong", "Weak"], v: 1, label: "Strength" }]],
};
