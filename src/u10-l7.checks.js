// U10-L7: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 5, label: "Median x" }],
    [{ t: "choice", opts: ["Positive", "Negative", "None"], v: 1, label: "Type" }],
    [{ t: "num", v: 10, label: "More girls" }],
    [{ t: "num", v: 35, label: "Area (cm²)" }],
  ],
  activity: [
    {
      green: [[{ t: "choice", opts: ["Uphill", "Downhill"], v: 0, label: "Direction" }], [{ t: "choice", opts: ["Positive", "Negative", "None"], v: 0, label: "Type" }], [{ t: "num", v: 2, label: "Hundreds" }]],
      yellow: [[{ t: "num", v: 5, label: "Goes down by" }], [{ t: "choice", opts: ["Positive", "Negative", "None"], v: 0, label: "Type" }], [{ t: "num", v: 2, label: "Times" }]],
      red: [[{ t: "num", v: 20, label: "Falls by" }], [{ t: "num", v: 100, label: "Fewer" }], [{ t: "choice", opts: ["Every time one goes up, the other goes down", "As one goes up, the other tends to go down", "One causes the other"], v: 1, label: "Must be true" }]],
    },
    {
      green: [[{ t: "choice", opts: ["Positive", "Negative", "None"], v: 0, label: "Type" }], [{ t: "choice", opts: ["Yes: taller children read better", "No: getting older affects both"], v: 1, label: "Cause?" }], [{ t: "num", v: 11, label: "Reading age" }]],
      yellow: [[{ t: "choice", opts: ["Swimming lessons", "Hot weather", "The price of ice cream"], v: 1, label: "Third variable" }], [{ t: "choice", opts: ["A", "B"], v: 0, label: "More likely causal" }], [{ t: "num", v: 1, label: "Children" }]],
      red: [[{ t: "num", v: 3, label: "Years" }], [{ t: "num", v: 5, label: "Marks" }], [{ t: "choice", opts: ["Chocolate makes people clever", "Richer countries have more of both", "Winning prizes makes people eat chocolate"], v: 1, label: "Best explanation" }]],
    },
  ],
  problem: [[{ t: "num", v: 5, label: "(a) More cold drinks per 10 ice creams" }, { t: "num", v: 90, label: "(b) Cold drinks" }, { t: "choice", opts: ["Yes: ice creams make people thirsty", "No: hot weather makes people buy both"], v: 1, label: "(c) Is she right?" }]],
  exitA: [[{ t: "num", v: 5, label: "Goes up by" }], [{ t: "choice", opts: ["Yes", "No: hot weather affects both"], v: 1, label: "Cause?" }]],
  exitB: [[{ t: "num", v: 6, label: "Goes up by" }], [{ t: "choice", opts: ["Yes", "No: getting older affects both"], v: 1, label: "Cause?" }]],
};
