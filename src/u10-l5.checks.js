// U10-L5: how each question is checked in student mode. Estimates read from a graph accept any value within about a small square.
const NEAR = (v, d, st = 0.5) => { const a = []; for (let x = v - d; x <= v + d + 1e-9; x += st) a.push(+x.toFixed(2)); return a; };
const IE = ["Interpolation", "Extrapolation"];
const CHECKS = {
  doNow: [
    [{ t: "num", v: 4, label: "Mean x" }, { t: "num", v: 7, label: "Mean y" }],
    [{ t: "num", v: 36, label: "Values" }],
    [{ t: "choice", opts: ["Discrete", "Continuous"], v: 0, label: "Type" }],
    [{ t: "num", v: 48, label: "Area (cm²)" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 18, alt: NEAR(18, 2), label: "Points" }], [{ t: "num", v: 40.5, alt: NEAR(40.5, 2.5), label: "Points" }], [{ t: "num", v: 7, alt: NEAR(7, 0.5), label: "Hours" }]],
      yellow: [[{ t: "num", v: 38, label: "y" }], [{ t: "num", v: 5, label: "x" }], [{ t: "num", v: 6, label: "Hours" }]],
      red: [[{ t: "choice", opts: ["41", "47"], v: 0, label: "Better" }], [{ t: "num", v: 5, alt: NEAR(5, 1), label: "Points per hour" }], [{ t: "num", v: 78, label: "Points" }]],
    },
    {
      green: [[{ t: "choice", opts: IE, v: 0, label: "Type" }], [{ t: "choice", opts: IE, v: 1, label: "Type" }], [{ t: "num", v: 2, alt: NEAR(2, 1), label: "Price (£1000s)" }]],
      yellow: [[{ t: "choice", opts: ["Yes: the line says so", "No: a price can't be negative"], v: 1, label: "Sensible?" }], [{ t: "num", v: 153, label: "Height (cm)" }], [{ t: "choice", opts: ["To spread the crosses out so they're easier to read", "To make the values bigger", "Because 0 is never allowed"], v: 0, label: "Why?" }]],
      red: [[{ t: "num", v: 100, alt: NEAR(100, 3), label: "Sales" }], [{ t: "choice", opts: ["Yes: just extend the line", "No: people stop growing"], v: 1, label: "Use it?" }], [{ t: "num", v: 5, label: "Median" }]],
    },
  ],
  problem: [[{ t: "num", v: 20.5, alt: NEAR(20.5, 2), label: "(a) Day 15 (cm)" }, { t: "num", v: 53, alt: NEAR(53, 3), label: "(b) Day 40 (cm)" }, { t: "choice", opts: ["Day 15", "Day 40"], v: 0, label: "(c) More reliable" }]],
  exitA: [[{ t: "num", v: 33, alt: NEAR(33, 2), label: "Points" }], [{ t: "choice", opts: IE, v: 1, label: "Type" }]],
  exitB: [[{ t: "num", v: 14, alt: NEAR(14, 1), label: "Price (£1000s)" }], [{ t: "choice", opts: IE, v: 0, label: "Type" }]],
};
