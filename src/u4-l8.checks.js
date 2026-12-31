// U4-L8: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N48 = (v, label) => ({ t: "num", v, label });
const Y48 = (v, label = "Lies on it?") => ({ t: "yn", v, label });
const C48 = (opts, v, label) => ({ t: "choice", opts, v, label });
const CHECKS = {
  doNow: [[N48(4, "Gradient")], [{ t: "eq", v: "y = -2", label: "Equation" }], [N48(5, "x")], [N48(-13, "Value")]],
  activity: [
    {
      green: [[Y48(true)], [Y48(false)], [N48(7, "b")], [N48(5, "b")], [C48(["(6, 2)", "(2, 6)"], 1, "Point")]],
      yellow: [[Y48(true)], [Y48(false)], [N48(3, "a")], [N48(-3, "a")], [C48(["y = x + 2", "y = 2x − 2"], 1, "Line")]],
      red: [[N48(3, "a")], [N48(4, "k")], [N48(2, "m")], [N48(1, "c")], [Y48(true, "On both?")]],
    },
    {
      green: [[N48(3, "Gradient")], [Y48(true)], [C48(["y = 5x − 1", "y = x + 5"], 0, "Equation")], [C48(["y = 2x + 6", "y = 2x + 4"], 1, "Equation")], [Y48(true, "Its equation?")]],
      yellow: [[N48(3, "Gradient")], [C48(["y = 2x + 2", "y = 3x + 1", "y = 3x + 4"], 1, "Equation")], [Y48(false, "Its equation?")], [C48(["y = x + 1", "y = 5 − x", "y = 3 − x"], 1, "Equation")], [N48(13, "b")]],
      red: [[N48(-1, "y")], [N48(-2, "c")], [N48(-4, "m")], [{ t: "eq", v: "y = -2x + 7", label: "Equation" }], [Y48(false, "On both?")]],
    },
  ],
  problem: [[N48(3, "(a) Cost of each hour (£)"), C48(["y = 5x + 4", "y = 3x + 8", "y = 3x + 14"], 1, "(b) Equation"), Y48(true, "(c) £29?"), N48(3.5, "(d) Hours")]],
  exitA: [[], []],
  exitB: [[], []],
};
