// U5-L6: how each question is checked in student mode.
// Types: yn (yes/no), num (number), choice, text. keep: the answer must be written like this (e.g. 0.30 to 2 s.f.).
const CHECKS = {
  doNow: [
    [{ t: "num", v: 7, label: "3rd s.f." }],
    [{ t: "num", v: 2500, label: "Smallest" }, { t: "num", v: 3499, label: "Largest" }],
    [{ t: "text", v: ["x=4"], label: "Vertical line" }, { t: "text", v: ["y=-2"], label: "Horizontal line" }],
    [{ t: "num", v: 23, label: "4x + 3 =" }, { t: "num", v: 5, label: "x =" }],
  ],
  activity: [
    // Part 1: rounding to significant figures
    {
      green: [
        [{ t: "num", v: 6000, label: "6,318 to 1 s.f." }],
        [{ t: "num", v: 0.07, label: "0.072 to 1 s.f." }],
        [{ t: "num", v: 4000, label: "3,962 to 2 s.f." }],
      ],
      yellow: [
        [{ t: "num", v: 60000, label: "1 s.f." }],
        [{ t: "num", v: 0.005, label: "1 s.f." }],
        [{ t: "num", v: 6.84, label: "3 s.f." }],
      ],
      red: [
        [{ t: "num", v: 0.3, keep: "0.30", label: "0.3048 to 2 s.f." }],
        [{ t: "num", v: 1000, label: "999 to 1 s.f." }, { t: "num", v: 1000, label: "999 to 2 s.f." }],
        [{ t: "yn", v: false, label: "0.0449?" }, { t: "yn", v: true, label: "0.0451?" }, { t: "yn", v: true, label: "0.0549?" }, { t: "yn", v: false, label: "0.055?" }],
      ],
    },
    // Part 2: bounds
    {
      green: [
        [{ t: "num", v: 250, label: "Lower bound" }, { t: "num", v: 350, label: "Upper bound" }],
        [{ t: "num", v: 0.05, label: "Half a step" }, { t: "num", v: 0.65, label: "Lower bound (m)" }],
        [{ t: "yn", v: false, label: "Does 9,500 round to 9,000?" }],
      ],
      yellow: [
        [{ t: "num", v: 35000, label: "Lower bound" }, { t: "num", v: 45000, label: "Upper bound" }],
        [{ t: "num", v: 0.075, label: "___ ≤ mass" }, { t: "num", v: 0.085, label: "mass < ___" }],
        [{ t: "num", v: 2550, label: "Smallest" }, { t: "num", v: 2649, label: "Largest" }],
      ],
      red: [
        [{ t: "num", v: 5.295, label: "Lower bound (cm)" }, { t: "num", v: 5.305, label: "Upper bound (cm)" }],
        [{ t: "yn", v: false, label: "Is Leo right?" }, { t: "num", v: 695, label: "2 s.f. lower bound" }, { t: "num", v: 705, label: "2 s.f. upper bound" }],
        [{ t: "num", v: 95, label: "Lower bound" }],
      ],
    },
  ],
  problem: [[{ t: "yn", v: false, label: "Is Kai right?" }, { t: "num", v: 35000, label: "Smallest crowd" }, { t: "num", v: 35499, label: "Largest crowd" }]],
  exitA: [
    [{ t: "num", v: 0.075, label: "2 s.f." }],
    [{ t: "num", v: 0.085, label: "Lower bound (m)" }, { t: "num", v: 0.095, label: "Upper bound (m)" }],
  ],
  exitB: [
    [{ t: "num", v: 0.0038, label: "2 s.f." }],
    [{ t: "num", v: 0.045, label: "Lower bound (m)" }, { t: "num", v: 0.055, label: "Upper bound (m)" }],
  ],
};
