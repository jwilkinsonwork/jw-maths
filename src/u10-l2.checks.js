// U10-L2: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 28, label: "Values" }],
    [{ t: "num", v: 17, label: "New mean" }],
    [{ t: "num", v: 3, label: "k" }],
    [{ t: "num", v: 40, label: "Area (cm²)" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 10, label: "Cars" }], [{ t: "num", v: 5, label: "Age (years)" }], [{ t: "num", v: 2, label: "Cars" }]],
      yellow: [[{ t: "num", v: 6, label: "Price (£1000s)" }], [{ t: "num", v: 4, label: "Cars" }], [{ t: "num", v: 9, label: "Age (years)" }]],
      red: [[{ t: "num", v: 5, label: "Mean (£1000s)" }], [{ t: "choice", opts: ["Yes: both are numbers", "No: colour isn't a number", "No: you can only plot one variable"], v: 1, label: "Scatter graph?" }], [{ t: "num", v: 6, label: "Cars" }]],
    },
    {
      green: [[{ t: "num", v: 5, label: "One square" }], [{ t: "num", v: 9, label: "Hours" }], [{ t: "num", v: 6, label: "Hours" }]],
      yellow: [[{ t: "num", v: 5, label: "Squares" }], [{ t: "choice", opts: ["A", "B", "C"], v: 1, label: "Scatter graph" }], [{ t: "num", v: 10, label: "Each square" }]],
      red: [[{ t: "num", v: 5, label: "Step (cm)" }], [{ t: "choice", opts: ["Yes: a scatter graph shows separate crosses only", "No: dots or crosses both mark the pairs"], v: 0, label: "Mistake?" }], [{ t: "choice", opts: ["A", "B", "C"], v: 1, label: "Best sentence" }]],
    },
  ],
  problem: [[{ t: "num", v: 149, label: "(a) Height (cm)" }, { t: "num", v: 156, label: "(b) Arm span (cm)" }, { t: "choice", opts: ["Yes", "No"], v: 1, label: "(c) Taller than the 165 cm arm span student?" }]],
  exitA: [[{ t: "num", v: 70, label: "Score" }], [{ t: "num", v: 13, label: "Squares" }]],
  exitB: [[{ t: "num", v: 55, label: "Ice creams" }], [{ t: "num", v: 9, label: "Squares" }]],
};
