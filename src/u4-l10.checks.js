// U4-L10: how each question is checked in student mode. m and c are typed as numbers (fractions like 1/2 count); points like (1, 3); equations like y = 4x + 1. "Draw" questions on their own are drawn with the Draw it button and self-checked. (Practice and exit tickets are written.)
const N410 = (v, label) => ({ t: "num", v, label });
const MC410 = (m, c) => [N410(m, "m"), N410(c, "c")];
const PT410 = (x, y, label = "Point") => ({ t: "coords", rule: `x = ${x}`, both: `y = ${y}`, label, ph: "(x, y)" });
const ON410 = (rule) => ({ t: "coords", rule, min: 3, label: "Points" });
const EQ410 = (v) => ({ t: "eq", v, label: "Equation" });
const C410 = (opts, v, label) => ({ t: "choice", opts, v, label });
const CHECKS = {
  doNow: [[N410(-1 / 3, "Gradient")], [C410(["(0, 1), (1, 3), (2, 5)", "(0, 1), (1, 2), (2, 4)"], 0, "Straight line")], [{ t: "yn", v: false, label: "Satisfies it?" }], [N410(-3, "Value")]],
  activity: [
    {
      green: [MC410(3, 2), MC410(-5, 1), [PT410(0, -7)], [EQ410("y = 4x + 1")], [C410(["y = 3x + 1", "y = x + 3"], 1, "Line")]],
      yellow: [MC410(-1, 4), MC410(0.5, -2), [EQ410("y = -2x + 5")], MC410(2, -3), [C410(["y = 2x + 5", "y = 5x + 2"], 0, "Line")]],
      red: [[{ t: "yn", v: false, label: "Is he right?" }], [EQ410("y = -2x - 4")], [N410(3, "y")], [EQ410("y = 3x + 2")], [N410(4, "Gradient")]],
    },
    {
      green: [[PT410(0, 1)], [PT410(1, 1)], [PT410(1, 3)], [N410(1, "y")], []],
      yellow: [[ON410("y = 3x - 1")], [ON410("y = -2x + 3")], [ON410("y = 0.5x - 2")], [C410(["(0, 2) and (1, 1)", "(0, 2) and (1, 3)"], 0, "Points")], MC410(0.5, -1)],
      red: [[N410(-2, "Gradient")], [{ t: "yn", v: true, label: "Passes through it?" }], [PT410(0, 2)], [PT410(3, 1)], [N410(-2, "m")]],
    },
  ],
  problem: [[N410(16, "(a) Area of OAB"), N410(-0.25, "(b) m")]],
  exitA: [[], []],
  exitB: [[], []],
};
