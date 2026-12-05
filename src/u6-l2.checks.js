// U6-L2: how each question is checked in student mode.
// Types: yn, num (fractions like 3/8 are fine), choice, text, ratio (3 : 5; equivalent ratios accepted unless form says otherwise).
const CHECKS = {
  doNow: [
    [{ t: "num", v: 3 / 10, label: "Fraction that are red" }],
    [{ t: "num", v: 7000, label: "7,482 to 1 s.f." }, { t: "num", v: 0.04, label: "0.0386 to 1 s.f." }],
    [{ t: "choice", opts: ["A", "B"], v: 0, label: "Straight line" }],
    [{ t: "text", v: ["x>5", "4x>20", "5<x"], label: "Inequality" }],
  ],
  activity: [
    // Part 1: simplify ratios
    {
      green: [
        [{ t: "ratio", v: [3, 5], form: "simplest", label: "Simplest form" }],
        [{ t: "ratio", v: [3, 4], form: "simplest", label: "Simplest form" }],
        [{ t: "ratio", v: [3, 2, 5], form: "simplest", label: "Simplest form" }],
      ],
      yellow: [
        [{ t: "ratio", v: [3, 4], form: "simplest", label: "Simplest form" }],
        [{ t: "ratio", v: [2, 5], form: "simplest", label: "Simplest form" }],
        [{ t: "ratio", v: [3, 2, 5], form: "simplest", label: "Simplest form" }],
      ],
      red: [
        [{ t: "choice", opts: ["Jo", "Ali"], v: 0, label: "Who is right?" }],
        [{ t: "ratio", v: [3, 8], form: "simplest", label: "Simplest form" }],
        [{ t: "num", v: 21, label: "Second part" }],
      ],
    },
    // Part 2: equivalent ratios
    {
      green: [
        [{ t: "num", v: 6, label: "4 : ?" }, { t: "num", v: 9, label: "6 : ?" }],
        [{ t: "num", v: 20, label: "Blue counters" }],
        [{ t: "num", v: 120, label: "Flour (g)" }],
      ],
      yellow: [
        [{ t: "num", v: 15, label: "Girls" }],
        [{ t: "num", v: 81, label: "Missing part" }],
        [{ t: "yn", v: true, label: "Equivalent?" }, { t: "ratio", v: [5, 8], form: "simplest", label: "Simplest form" }],
      ],
      red: [
        [{ t: "choice", opts: ["Paint A", "Paint B"], v: 1, label: "Darker" }],
        [{ t: "num", v: 750, label: "Pasta (g)" }],
        [{ t: "num", v: 18, label: "Red counters" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 12, label: "(a) Most people" }, { t: "num", v: 900, label: "(b) Milk (ml)" }]],
  exitA: [
    [{ t: "ratio", v: [2, 3], form: "simplest", label: "Simplest form" }],
    [{ t: "num", v: 16, label: "Red counters" }],
  ],
  exitB: [
    [{ t: "ratio", v: [4, 5], form: "simplest", label: "Simplest form" }],
    [{ t: "num", v: 15, label: "Red counters" }],
  ],
};
