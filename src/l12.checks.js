// L12: how each question is checked in student mode.
// Types: yn (yes/no), num (number or fraction), eq (equation of a line, any form), choice, coords, text.
const REG = (a, b) => [`${a} only`, `${b} only`, "The middle (both)", "Outside (neither)"];
const CHECKS = {
  doNow: [
    [{ t: "eq", v: "y = -5", label: "Equation" }],
    [{ t: "yn", v: true }],
    [{ t: "text", v: ["x<4", "4>x"], label: "Solution" }],
    [{ t: "num", v: 6 }],
  ],
  activity: [
    // Part 1: check points
    {
      green: [
        [{ t: "yn", v: true }],
        [{ t: "yn", v: true }],
        [{ t: "yn", v: false }],
      ],
      yellow: [
        [{ t: "yn", v: false }],
        [{ t: "yn", v: true }],
        [{ t: "num", v: 2, label: "y when x = 0" }, { t: "num", v: 5, label: "x when y = 0" }],
      ],
      red: [
        [{ t: "yn", v: true, label: "Is A on the line?" }, { t: "yn", v: false, label: "Is B on the line?" }],
        [{ t: "num", v: 3, label: "k =" }],
        [{ t: "coords", rule: "x + y = 5", min: 1, label: "A point on both lines", both: "y = x + 1" }],
      ],
    },
    // Part 2: shared points
    {
      green: [
        [{ t: "choice", opts: REG("y = x + 3", "x + y = 9"), v: 2 }],
        [{ t: "choice", opts: REG("y = x + 3", "x + y = 9"), v: 0 }],
        [{ t: "yn", v: false, label: "Can any point go in the middle?" }],
      ],
      yellow: [
        [{ t: "choice", opts: REG("y = 2x − 1", "2x + y = 7"), v: 2, label: "(2, 3)" }, { t: "choice", opts: REG("y = 2x − 1", "2x + y = 7"), v: 1, label: "(0, 7)" }, { t: "choice", opts: REG("y = 2x − 1", "2x + y = 7"), v: 0, label: "(1, 1)" }],
        [{ t: "choice", opts: ["Yes: they cross somewhere", "No: they're parallel (same gradient)", "No: they're perpendicular"], v: 1 }],
        [{ t: "text", v: ["(0,4)"], label: "Crosses the y-axis at" }, { t: "text", v: ["(6,0)"], label: "Crosses the x-axis at" }],
      ],
      red: [
        [{ t: "text", v: ["(2,4)"], label: "Shared point" }],
        [{ t: "lines2", label: "Shares only (0, 3)", base: "y = x + 3", mode: "only", pt: [0, 3] }, { t: "lines2", label: "Shares no points", base: "y = x + 3", mode: "none" }],
        [{ t: "choice", opts: ["They are parallel", "They are the same line", "They are perpendicular"], v: 1 }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 3, label: "(a) Same cost at this many miles" }, { t: "choice", opts: ["Speedy Cabs", "City Cars"], v: 1, label: "(b) For 6 miles, use" }]],
  exitA: [
    [{ t: "yn", v: true, label: "(−2, 7) on y = 3 − 2x?" }, { t: "yn", v: false, label: "(4, 1) on 2x + 5y = 11?" }],
    [{ t: "choice", opts: ["Same gradient: the lines are parallel", "Same y-intercept", "The lines are perpendicular"], v: 0, label: "Why empty?" }, { t: "text", v: ["(3,0)"], label: "Crosses the x-axis at" }],
  ],
  exitB: [
    [{ t: "yn", v: true, label: "(−3, 9) on y = 3 − 2x?" }, { t: "yn", v: false, label: "(2, 3) on 3x + 4y = 15?" }],
    [{ t: "choice", opts: ["Same gradient: the lines are parallel", "Same y-intercept", "The lines are perpendicular"], v: 0, label: "Why empty?" }, { t: "text", v: ["(4,0)"], label: "Crosses the x-axis at" }],
  ],
};
