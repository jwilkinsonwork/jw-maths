// U6-L4: how each question is checked in student mode.
// Types: yn, num (fractions like 3/8 are fine), choice, text, ratio (3 : 5; equivalent ratios accepted unless form says otherwise).
const CHECKS = {
  doNow: [
    [{ t: "num", v: 20, label: "Share 1 (£)" }, { t: "num", v: 25, label: "Share 2 (£)" }],
    [{ t: "num", v: 20, label: "Estimate (£)" }],
    [{ t: "yn", v: true, label: "On the line?" }],
    [{ t: "text", v: ["4n+1", "1+4n"], label: "nth term" }],
  ],
  activity: [
    // Part 1: ratio as a rate
    {
      green: [
        [{ t: "num", v: 5, label: "Litres per minute" }],
        [{ t: "num", v: 120, label: "4 pencils (p)" }, { t: "num", v: 270, label: "9 pencils (p)" }],
        [{ t: "num", v: 40, label: "Miles in 1 hour" }, { t: "num", v: 200, label: "Miles in 5 hours" }],
      ],
      yellow: [
        [{ t: "num", v: 15, label: "Cost (£)" }],
        [{ t: "num", v: 8, label: "Minutes" }],
        [{ t: "choice", opts: ["Shop A", "Shop B"], v: 1, label: "Better value" }],
      ],
      red: [
        [{ t: "num", v: 13, label: "People" }],
        [{ t: "num", v: 48, label: "Euros" }, { t: "num", v: 55, label: "Pounds" }],
        [{ t: "num", v: 15, label: "ml" }, { t: "yn", v: true, label: "On the line?" }],
      ],
    },
    // Part 2: ratio on a graph
    {
      green: [
        [{ t: "num", v: 2, label: "(1, ?)" }, { t: "num", v: 4, label: "(2, ?)" }, { t: "num", v: 6, label: "(3, ?)" }],
        [{ t: "num", v: 9, label: "y" }],
        [{ t: "num", v: 4, label: "Gradient" }],
      ],
      yellow: [
        [{ t: "num", v: 15, label: "y" }],
        [{ t: "yn", v: true, label: "(12, 15)?" }, { t: "yn", v: false, label: "(16, 18)?" }],
        [{ t: "num", v: 4, label: "£ per kg" }, { t: "num", v: 20, label: "5 kg (£)" }],
      ],
      red: [
        [{ t: "choice", opts: ["Line A", "Line B"], v: 0, label: "Steeper" }],
        [{ t: "num", v: 3.5, label: "Gradient" }, { t: "num", v: 10, label: "x" }],
        [{ t: "num", v: 7, label: "2 miles (£)" }, { t: "num", v: 11, label: "4 miles (£)" }, { t: "yn", v: false, label: "Equal proportion?" }],
      ],
    },
  ],
  problem: [[{ t: "choice", opts: ["Hose A", "Hose B"], v: 0, label: "(a) Faster" }, { t: "num", v: 20, label: "(b) Minutes" }]],
  exitA: [
    [{ t: "num", v: 63, label: "Pages" }],
    [{ t: "num", v: 7 / 3, label: "Gradient" }, { t: "yn", v: true, label: "(12, 28) on the line?" }],
  ],
  exitB: [
    [{ t: "num", v: 72, label: "Litres" }],
    [{ t: "num", v: 9 / 4, label: "Gradient" }, { t: "yn", v: false, label: "(12, 26) on the line?" }],
  ],
};
