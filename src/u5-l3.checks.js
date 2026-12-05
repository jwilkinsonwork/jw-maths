// U5-L3: how each question is checked in student mode.
// Types: yn (yes/no), num (number; keep: the exact written form, e.g. 13.0), choice, text.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 650, label: "Smallest" }, { t: "num", v: 749, label: "Largest" }],
    [{ t: "num", v: 0, label: "Gradient of y = 6" }, { t: "choice", opts: ["horizontal", "vertical"], v: 1, label: "x = 2 is" }],
    [{ t: "text", v: ["x<5", "5>x"], label: "What you know about x" }],
    [{ t: "text", v: ["6x-15", "-15+6x"], label: "Expanded" }],
  ],
  activity: [
    // Part 1: rounding to decimal places
    {
      green: [
        [{ t: "num", v: 2, label: "1st decimal place" }, { t: "num", v: 7, label: "2nd decimal place" }],
        [{ t: "num", v: 4.4, label: "To 1 d.p." }],
        [{ t: "num", v: 7.12, label: "To 2 d.p." }],
      ],
      yellow: [
        [{ t: "num", v: 9.6, label: "To 1 d.p." }],
        [{ t: "num", v: 0.39, label: "To 2 d.p." }],
        [{ t: "num", v: 13, keep: "13.0", label: "To 1 d.p. (show 1 decimal place)" }],
      ],
      red: [
        [{ t: "num", v: 3.5, label: "To 1 d.p." }, { t: "num", v: 3.46, label: "To 2 d.p." }],
        [{ t: "yn", v: false, label: "Is Ali right?" }, { t: "num", v: 5.6, label: "The correct answer" }],
        [{ t: "num", v: 4.27, label: "The number" }],
      ],
    },
    // Part 2: the range before rounding
    {
      green: [
        [{ t: "num", v: 5.15, label: "Lower bound" }],
        [{ t: "num", v: 5.25, label: "Upper bound" }],
        [{ t: "yn", v: true, label: "5.24?" }, { t: "yn", v: false, label: "5.25?" }],
      ],
      yellow: [
        [{ t: "num", v: 8.55, label: "Lower bound (cm)" }, { t: "num", v: 8.65, label: "Upper bound (cm)" }],
        [{ t: "num", v: 2.365, label: "Lower bound (kg)" }, { t: "num", v: 2.375, label: "Upper bound (kg)" }],
        [{ t: "num", v: 10.35, label: "___ ≤ time" }, { t: "num", v: 10.45, label: "time < ___" }],
      ],
      red: [
        [{ t: "num", v: 2.95, label: "___ ≤ length" }, { t: "num", v: 3.05, label: "length < ___" }],
        [{ t: "yn", v: false, label: "Is Jo right?" }, { t: "num", v: 6.485, label: "Upper bound" }],
        [{ t: "num", v: 4.5, label: "___ ≤ x" }, { t: "num", v: 4.55, label: "x < ___" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 12.25, label: "(a) Asha's lower bound (s)" }, { t: "num", v: 12.275, label: "(b) Beth's upper bound (s)" }, { t: "yn", v: false, label: "Is Beth right?" }]],
  exitA: [
    [{ t: "num", v: 7.9, label: "To 1 d.p." }, { t: "num", v: 7.87, label: "To 2 d.p." }],
    [{ t: "num", v: 5.35, label: "___ ≤ length" }, { t: "num", v: 5.45, label: "length < ___" }],
  ],
  exitB: [
    [{ t: "num", v: 3.1, label: "To 1 d.p." }, { t: "num", v: 3.15, label: "To 2 d.p." }],
    [{ t: "num", v: 0.615, label: "___ ≤ mass" }, { t: "num", v: 0.625, label: "mass < ___" }],
  ],
};
