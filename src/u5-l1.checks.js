// U5-L1: how each question is checked in student mode.
// Types: yn (yes/no), num (number; £ signs and commas are fine), choice, text.
const CHECKS = {
  doNow: [
    [{ t: "yn", v: true }],
    [{ t: "choice", opts: ["Parallel", "Perpendicular", "Neither"], v: 1 }],
    [{ t: "text", v: ["x<8", "8>x"], label: "Solution" }],
    [{ t: "num", v: 14 }],
  ],
  activity: [
    // Part 1: money to the nearest £1
    {
      green: [
        [{ t: "choice", opts: ["£5", "£6"], v: 1, label: "Nearer to" }],
        [{ t: "choice", opts: ["Below halfway", "Past halfway"], v: 0, label: "£7.35 is" }, { t: "num", v: 7, label: "To the nearest £1" }],
        [{ t: "num", v: 13, label: "To the nearest £1" }],
      ],
      yellow: [
        [{ t: "num", v: 8, label: "£" }],
        [{ t: "num", v: 25, label: "£" }],
        [{ t: "num", v: 40, label: "£" }],
      ],
      red: [
        [{ t: "num", v: 6, label: "£6.05 to the nearest £1" }],
        [{ t: "num", v: 4.5, label: "Smallest price" }, { t: "num", v: 5.49, label: "Largest price" }],
        [{ t: "num", v: 30, label: "Between" }, { t: "num", v: 40, label: "and" }, { t: "num", v: 40, label: "37 to the nearest 10" }],
      ],
    },
    // Part 2: integers to the nearest 10, 100 and 1000
    {
      green: [
        [{ t: "num", v: 60 }],
        [{ t: "num", v: 500 }],
        [{ t: "num", v: 4000 }],
      ],
      yellow: [
        [{ t: "num", v: 850 }],
        [{ t: "num", v: 10000 }],
        [{ t: "num", v: 50000 }],
      ],
      red: [
        [{ t: "num", v: 4550, label: "Nearest 10" }, { t: "num", v: 4600, label: "Nearest 100" }, { t: "num", v: 5000, label: "Nearest 1000" }],
        [{ t: "num", v: 250, label: "Smallest" }, { t: "num", v: 254, label: "Largest" }],
        [{ t: "yn", v: false, label: "1,400?" }, { t: "yn", v: true, label: "2,499?" }, { t: "yn", v: false, label: "2,500?" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 650, label: "(a) Ali's total (kg)" }, { t: "num", v: 500, label: "(a) Sam's total (kg)" }, { t: "yn", v: false, label: "(b) Can all five go in?" }]],
  exitA: [
    [{ t: "num", v: 6, label: "£6.47 →" }, { t: "num", v: 13, label: "£12.50 →" }],
    [{ t: "num", v: 5760, label: "Nearest 10" }, { t: "num", v: 5800, label: "Nearest 100" }, { t: "num", v: 6000, label: "Nearest 1000" }],
  ],
  exitB: [
    [{ t: "num", v: 9, label: "£9.38 →" }, { t: "num", v: 25, label: "£24.50 →" }],
    [{ t: "num", v: 3850, label: "Nearest 10" }, { t: "num", v: 3800, label: "Nearest 100" }, { t: "num", v: 4000, label: "Nearest 1000" }],
  ],
};
