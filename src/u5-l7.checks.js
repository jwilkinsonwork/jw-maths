// U5-L7: how each question is checked in student mode.
// Types: yn (yes/no), num (number), choice, text. keep: the answer must be written like this.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 0.047, label: "2 s.f." }],
    [{ t: "num", v: 3.48, label: "2 d.p." }],
    [{ t: "yn", v: true, label: "Is x > 2?" }, { t: "yn", v: false, label: "Is y < 4?" }, { t: "yn", v: false, label: "In the region?" }],
    [{ t: "yn", v: false, label: "Could x be 6?" }, { t: "num", v: 8, label: "Smallest whole number" }],
  ],
  activity: [
    // Part 1: choosing a rounding method
    {
      green: [
        [{ t: "num", v: 50, label: "Nearest 10" }],
        [{ t: "num", v: 47.4, label: "1 d.p." }],
        [{ t: "num", v: 47, label: "2 s.f." }],
      ],
      yellow: [
        [{ t: "num", v: 600, label: "(a) Nearest 100" }, { t: "num", v: 609.45, label: "(b) 2 d.p." }],
        [{ t: "num", v: 0.1, label: "(a) 1 d.p." }, { t: "num", v: 0.0826, label: "(b) 3 s.f." }],
        [{ t: "num", v: 18.5, label: "3 s.f. (cm)" }],
      ],
      red: [
        [{ t: "choice", opts: ["nearest 100", "nearest 1000", "nearest 10,000"], v: 1, label: "The same as the" }],
        [{ t: "choice", opts: ["3.46", "3.52", "3.56", "3.449"], v: 1, label: "The number" }],
        [{ t: "num", v: 150, label: "Estimate" }, { t: "yn", v: true, label: "Is 155.82 sensible?" }],
      ],
    },
    // Part 2: estimating to check
    {
      green: [
        [{ t: "num", v: 40, label: "38.2 rounds to" }, { t: "num", v: 5, label: "4.9 rounds to" }, { t: "num", v: 200, label: "Estimate" }],
        [{ t: "num", v: 18, label: "Estimate" }],
        [{ t: "yn", v: false, label: "Is 19.8 sensible?" }],
      ],
      yellow: [
        [{ t: "num", v: 60, label: "Estimate" }],
        [{ t: "num", v: 300, label: "Estimate" }],
        [{ t: "num", v: 20, label: "Estimate" }, { t: "num", v: 20.72, label: "Calculator (2 d.p.)" }],
      ],
      red: [
        [{ t: "num", v: 400, label: "Estimate" }, { t: "num", v: 420.4, label: "Right answer (1 d.p.)" }],
        [{ t: "num", v: 0.02, label: "(a) 1 s.f. estimate" }, { t: "num", v: 0, label: "(b) 1 d.p. estimate" }, { t: "choice", opts: ["1 s.f.", "1 d.p."], v: 0, label: "The useful way" }],
        [{ t: "num", v: 70, label: "Estimate (cm²)" }, { t: "yn", v: false, label: "Is Ava right?" }],
      ],
    },
  ],
  problem: [[{ t: "yn", v: false, label: "Is £28.90 sensible?" }, { t: "num", v: 23.2, label: "Exact total (£)" }, { t: "choice", opts: ["2 extra notebooks", "2 extra pens", "an extra calculator"], v: 0, label: "What went wrong?" }]],
  exitA: [
    [{ t: "num", v: 0.03, label: "(a) 2 d.p." }, { t: "num", v: 0.031, label: "(b) 2 s.f." }],
    [{ t: "num", v: 12, label: "Estimate" }, { t: "yn", v: true, label: "Is 12.73 sensible?" }],
  ],
  exitB: [
    [{ t: "num", v: 0.07, label: "(a) 2 d.p." }, { t: "num", v: 0.073, label: "(b) 2 s.f." }],
    [{ t: "num", v: 8, label: "Estimate" }, { t: "yn", v: false, label: "Is 82.45 sensible?" }],
  ],
};
