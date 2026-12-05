// U7-L1: how each question is checked in student mode.
// Types: yn, num (fractions like 3/8 are fine), choice, text.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 42, label: "Litres in 7 minutes" }],
    [{ t: "num", v: 5 / 9, label: "Fraction that are girls" }],
    [{ t: "yn", v: true, label: "Parallel?" }],
    [{ t: "choice", opts: ["Acute", "Obtuse", "Reflex"], v: 2, label: "Type of angle" }],
  ],
  activity: [
    // Part 1: draw a graph from a rate
    {
      green: [
        [0, 1, 2, 3].map((x) => ({ t: "num", v: 5 + x, label: `${x} mile${x === 1 ? "" : "s"} (£)` })),
        [{ t: "num", v: 18, label: "1 min (litres)" }, { t: "num", v: 26, label: "2 min (litres)" }, { t: "num", v: 34, label: "3 min (litres)" }],
        [{ t: "num", v: 19, label: "Cost (£)" }],
      ],
      yellow: [
        [{ t: "num", v: 115, label: "Cost (£)" }],
        [{ t: "choice", opts: ["(4, 200)", "(200, 4)", "(4, 50)"], v: 0, label: "On the graph" }],
        [{ t: "text", v: ["h=3w+6", "h=6+3w"], label: "Formula" }],
      ],
      red: [
        [{ t: "num", v: 8, label: "Days" }],
        [{ t: "num", v: 15, label: "Fixed charge (£)" }, { t: "num", v: 10, label: "Rate (£ per hour)" }],
        [{ t: "num", v: 5, label: "Hours" }],
      ],
    },
    // Part 2: interpret and compare linear graphs
    {
      green: [
        [{ t: "num", v: 8, label: "Starting value" }],
        [{ t: "num", v: 5, label: "Up for every 1 across" }],
        [{ t: "num", v: 38, label: "y" }],
      ],
      yellow: [
        [{ t: "num", v: 12, label: "Fixed charge (£)" }, { t: "num", v: 7, label: "£ per hour" }],
        [{ t: "num", v: 10, label: "Hours" }],
        [{ t: "choice", opts: ["Plan A", "Plan B"], v: 0, label: "Cheaper" }],
      ],
      red: [
        [{ t: "num", v: 5, label: "Hours" }],
        [{ t: "num", v: 100, label: "Minutes" }],
        [{ t: "num", v: 10, label: "Hours" }],
      ],
    },
  ],
  problem: [[{ t: "choice", opts: ["Tariff A", "Tariff B"], v: 0, label: "(a) Tariff" }, { t: "num", v: 2, label: "(b) Saving (£)" }]],
  exitA: [[{ t: "num", v: 25, label: "Cost (£)" }], [{ t: "num", v: 5, label: "£ per hour" }]],
  exitB: [[{ t: "num", v: 22, label: "Cost (£)" }], [{ t: "num", v: 7, label: "£ per hour" }]],
};
