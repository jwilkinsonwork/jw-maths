// U6-L1: how each question is checked in student mode.
// Types: yn, num (fractions like 3/8 are fine), choice, text, ratio (3 : 5; equivalent ratios accepted unless form says otherwise).
const CHECKS = {
  doNow: [
    [{ t: "num", v: 15, label: "Estimate (m²)" }],
    [{ t: "num", v: 8, label: "2nd significant figure" }, { t: "num", v: 0.008, label: "Its value" }],
    [{ t: "num", v: 5, label: "(2, __)" }, { t: "num", v: 8, label: "(5, __)" }, { t: "num", v: 2, label: "(−1, __)" }],
    [{ t: "text", v: ["6x+2", "2+6x"], label: "Perimeter" }],
  ],
  activity: [
    // Part 1: ratio, parts and the whole
    {
      green: [
        [{ t: "ratio", v: [3, 5], label: "red : blue" }],
        [{ t: "num", v: 8, label: "Parts in the whole" }],
        [{ t: "ratio", v: [15, 12], label: "boys : girls" }],
      ],
      yellow: [
        [{ t: "ratio", v: [100, 250], label: "sugar : flour" }],
        [{ t: "ratio", v: [18, 12], label: "walk : bus" }],
        [{ t: "ratio", v: [5, 15], label: "red : black" }, { t: "num", v: 25, label: "Percentage red (%)" }],
      ],
      red: [
        [{ t: "num", v: 7, label: "Parts in the whole" }, { t: "num", v: 4, label: "Students in one part" }],
        [{ t: "yn", v: true, label: "14?" }, { t: "yn", v: false, label: "20?" }, { t: "yn", v: true, label: "35?" }],
        [{ t: "num", v: 2 / 5, label: "Fraction that are cats" }],
      ],
    },
    // Part 2: turn a ratio into fractions
    {
      green: [
        [{ t: "num", v: 5, label: "Parts in the whole" }, { t: "num", v: 2 / 5, label: "Fraction that are red" }],
        [{ t: "num", v: 5 / 9, label: "Fraction that are blue" }],
        [{ t: "num", v: 1 / 7, label: "Fraction that is squash" }],
      ],
      yellow: [
        [{ t: "num", v: 5 / 12, label: "Fraction that are boys" }, { t: "num", v: 7 / 12, label: "Fraction that are girls" }],
        [{ t: "num", v: 3 / 8, label: "Cats as a fraction of dogs" }],
        [{ t: "ratio", v: [3, 7], label: "red : yellow" }],
      ],
      red: [
        [{ t: "num", v: 2.5, label: "Times as many" }],
        [{ t: "num", v: 1 / 2, label: "Fraction that are green" }, { t: "num", v: 4 / 5, label: "Fraction that are not red" }],
        [{ t: "num", v: 40, label: "Girls" }, { t: "num", v: 64, label: "Altogether" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 1 / 4, label: "(a) Jug A: fraction that is squash" }, { t: "num", v: 2 / 7, label: "(a) Jug B: fraction that is squash" }, { t: "choice", opts: ["Jug A", "Jug B"], v: 1, label: "(b) Stronger" }]],
  exitA: [
    [{ t: "ratio", v: [11, 6], label: "white : green" }, { t: "num", v: 17, label: "Parts in the whole" }],
    [{ t: "num", v: 2 / 11, label: "Fraction of the drink" }, { t: "num", v: 2 / 9, label: "Fraction of the water" }],
  ],
  exitB: [
    [{ t: "ratio", v: [13, 8], label: "yellow : red" }, { t: "num", v: 21, label: "Parts in the whole" }],
    [{ t: "num", v: 3 / 7, label: "Fraction of the paint" }, { t: "num", v: 3 / 4, label: "Fraction of the white" }],
  ],
};
