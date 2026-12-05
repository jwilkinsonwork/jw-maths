// L10: how each question is checked in student mode.
// Types: yn (yes/no), num (number or fraction), eq (equation of a line), choice, coords (points that satisfy a rule), text.
const CHECKS = {
  doNow: [
    [{ t: "num", v: -1 / 3, label: "Gradient" }],
    [{ t: "choice", opts: ["A", "B"], v: 0, label: "Straight line" }],
    [{ t: "yn", v: false }],
    [{ t: "num", v: -3 }],
  ],
  activity: [
    // Part 1: gradient and y-intercept
    {
      green: [
        [{ t: "num", v: 3, label: "Gradient m" }, { t: "num", v: 2, label: "y-intercept c" }],
        [{ t: "num", v: -5, label: "Gradient m" }, { t: "num", v: 1, label: "y-intercept c" }],
        [{ t: "num", v: 2, label: "Gradient m" }, { t: "num", v: -7, label: "y-intercept c" }, { t: "text", v: ["(0,-7)"], label: "Crosses the y-axis at" }],
      ],
      yellow: [
        [{ t: "num", v: -1, label: "Gradient" }, { t: "num", v: 4, label: "y-intercept" }],
        [{ t: "num", v: 1 / 2, label: "Gradient" }, { t: "num", v: -2, label: "y-intercept" }],
        [{ t: "eq", v: "y = -2x + 5", label: "Equation" }],
      ],
      red: [
        [{ t: "choice", opts: ["Yes, they are different lines", "No, they are the same line"], v: 1 }],
        [{ t: "eq", v: "y = -2x - 4", label: "Equation of L" }],
        [{ t: "coords", rule: "y = 2x - 1", min: 2, exclude: [[0, -1]], label: "Two more points" }],
      ],
    },
    // Part 2: draw from the equation
    {
      green: [
        [{ t: "text", v: ["(0,1)"], label: "Crosses at" }],
        [{ t: "text", v: ["(1,1)"], label: "You reach" }],
        [{ t: "coords", rule: "y = -x + 4", min: 2, exclude: [[0, 4]], label: "Two more points" }],
      ],
      yellow: [
        [{ t: "coords", rule: "y = 3x - 1", min: 3, label: "Three points" }],
        [{ t: "coords", rule: "y = -2x + 3", min: 3, label: "Three points" }],
        [{ t: "coords", rule: "y = 1/2x - 2", min: 3, label: "Three points" }],
      ],
      red: [
        [{ t: "choice", opts: ["Wrong y-intercept", "Used gradient −2 instead of −½", "Went up instead of down"], v: 1 }],
        [{ t: "yn", v: true }],
        [{ t: "choice", opts: ["At (0, 2): the same y-intercept", "At (2, 0): the same x-intercept", "They never meet: they are parallel"], v: 0 }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 16, label: "(a) Area of OAB" }, { t: "text", v: ["-1/4", "1/4", "-0.25", "0.25", "-¼", "¼", "m=-1/4", "m=1/4", "m=-0.25", "m=0.25"], label: "(b) m =" }]],
  exitA: [
    [{ t: "num", v: -3, label: "Gradient" }, { t: "num", v: 7, label: "y-intercept" }],
    [{ t: "num", v: 3, label: "y when x = 0" }, { t: "num", v: 1, label: "y when x = 1" }, { t: "num", v: -1, label: "y when x = 2" }],
  ],
  exitB: [
    [{ t: "num", v: -5, label: "Gradient" }, { t: "num", v: 4, label: "y-intercept" }],
    [{ t: "num", v: -1, label: "y when x = 0" }, { t: "num", v: 0, label: "y when x = 2" }, { t: "num", v: 1, label: "y when x = 4" }],
  ],
};
