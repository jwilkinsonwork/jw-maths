// U4-L6: how each question is checked in student mode. Points where graphs meet are typed as a list, like (0, 0), (1, 1), in any order. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N46 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const YN46 = (v, label) => ({ t: "yn", v, label });
const SET46 = (P) => ({ t: "coords", set: P, label: "Points", ph: "e.g. (1, 2), (3, 4)" });
const CHECKS = {
  doNow: [[N46(-5, "y")], [N46(3, "Largest integer")], [N46(23, "Next term")], [N46(5, "Length")]],
  activity: [
    {
      green: [[{ t: "choice", opts: ["linear", "non-linear"], v: 1, label: "Graph" }], [YN46(true, "Straight line?")], [YN46(false, "Straight line?")], [YN46(true, "Linear?")], [N46(9, "y")]],
      yellow: [[N46(2, "y when x = −2"), N46(-2, "y when x = 0"), N46(2, "y when x = 2")], [YN46(true, "Straight line?")], [{ t: "choice", opts: ["y = 2x + 3", "y = 10 − x", "y = x² + 3", "x + y = 4"], v: 2, label: "Rule" }], [SET46([[0, 0], [1, 1]])], [YN46(false, "Straight line?")]],
      red: [[N46(6, "y")], [SET46([[-1, 1], [2, 4]])], [{ t: "choice", opts: ["(0, 1)", "(1, 3)", "(2, 5)", "(3, 8)"], v: 3, label: "Point" }], [SET46([[-2, 0], [2, 0]])], [N46(2, "a")]],
    },
    {
      green: [[N46(2, "Step")], [YN46(false, "Linear?")], [N46(14, "y")], [N46(4, "y")], [YN46(true, "Linear?")]],
      yellow: [[N46(1, "y")], [N46(1, "y")], [N46(4, "y")], [YN46(false, "Linear?")], [N46(33, "y")]],
      red: [[N46(8, "y")], [N46(-3, "y")], [N46(3, "a")], [N46(33, "y")], [N46(14, "k")]],
    },
  ],
  problem: [[YN46(true, "(a) Linear?"), N46(9, "(b) Height after 5 hours (cm)"), N46(8, "(c) Hours until it burns out")]],
  exitA: [[], []],
  exitB: [[], []],
};
