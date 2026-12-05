// U5-L2: how each question is checked in student mode.
// Types: yn (yes/no), num (number; £ signs and commas are fine), choice, text.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 6500 }],
    [{ t: "num", v: 4, label: "Gradient" }, { t: "num", v: -3, label: "y-intercept" }],
    [{ t: "text", v: ["x>5", "5<x"], label: "Solution" }],
    [{ t: "text", v: ["3a+8b", "8b+3a"], label: "Simplified" }],
  ],
  activity: [
    // Part 1: whole numbers
    {
      green: [
        [{ t: "yn", v: false, label: "44?" }, { t: "yn", v: true, label: "45?" }, { t: "yn", v: true, label: "54?" }, { t: "yn", v: false, label: "55?" }],
        [{ t: "num", v: 250, label: "Smallest" }],
        [{ t: "num", v: 349, label: "Largest" }],
      ],
      yellow: [
        [{ t: "num", v: 85, label: "Smallest" }, { t: "num", v: 94, label: "Largest" }],
        [{ t: "num", v: 1750, label: "Smallest" }, { t: "num", v: 1849, label: "Largest" }],
        [{ t: "num", v: 6500, label: "Smallest" }, { t: "num", v: 7499, label: "Largest" }],
      ],
      red: [
        [{ t: "num", v: 495, label: "(a) Smallest" }, { t: "num", v: 504, label: "(a) Largest" }, { t: "num", v: 450, label: "(b) Smallest" }, { t: "num", v: 549, label: "(b) Largest" }],
        [{ t: "choice", opts: ["150", "250"], v: 1, label: "Wrong end" }, { t: "num", v: 249, label: "It should be" }],
        [{ t: "num", v: 145, label: "Smallest" }, { t: "num", v: 149, label: "Largest" }],
      ],
    },
    // Part 2: measurements and money
    {
      green: [
        [{ t: "num", v: 65, label: "Upper bound (cm)" }],
        [{ t: "yn", v: true, label: "64.9 cm?" }, { t: "yn", v: false, label: "65 cm?" }],
        [{ t: "num", v: 5.49, label: "Largest" }],
      ],
      yellow: [
        [{ t: "num", v: 25, label: "Lower bound (kg)" }, { t: "num", v: 35, label: "Upper bound (kg)" }],
        [{ t: "num", v: 1.5, label: "Smallest" }, { t: "num", v: 2.49, label: "Largest" }],
        [{ t: "num", v: 350, label: "___ ≤ length" }, { t: "num", v: 450, label: "length < ___" }],
      ],
      red: [
        [{ t: "num", v: 29.5, label: "___ ≤ length" }, { t: "num", v: 30.5, label: "length < ___" }],
        [{ t: "num", v: 549.99, label: "The most it could cost" }],
        [{ t: "num", v: 7, label: "Smallest total (kg)" }, { t: "yn", v: false, label: "Could it be 9 kg?" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 75, label: "(a) Narrowest doorway (cm)" }, { t: "num", v: 78.5, label: "(b) Wardrobe's upper bound (cm)" }, { t: "yn", v: false, label: "Is Jo right?" }]],
  exitA: [
    [{ t: "num", v: 595, label: "Smallest" }, { t: "num", v: 604, label: "Largest" }],
    [{ t: "num", v: 65, label: "___ ≤ length" }, { t: "num", v: 75, label: "length < ___" }],
  ],
  exitB: [
    [{ t: "num", v: 3950, label: "Smallest" }, { t: "num", v: 4049, label: "Largest" }],
    [{ t: "num", v: 15, label: "___ ≤ mass" }, { t: "num", v: 25, label: "mass < ___" }],
  ],
};
