// U4-L5: how each question is checked in student mode. Tables are a number for each x; points are typed like (3, 4); a rule is typed like y = x + 4. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N45 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const YN45 = (v, label) => ({ t: "yn", v, label });
const PT45 = (rule, both, label = "Point") => ({ t: "coords", rule, both, label, ph: "(x, y)" });
const CHECKS = {
  doNow: [[N45(9, "How many")], [N45(5, "Smallest integer")], [N45(-10, "Value")], [PT45("x = -3", "y = 2", "Coordinates")]],
  activity: [
    {
      green: [[N45(7, "y")], [N45(-6, "y")], [N45(3, "y when x = 0"), N45(4, "y when x = 1"), N45(5, "y when x = 2")], [YN45(true, "Fits?")], [N45(3, "y")]],
      yellow: [[N45(-3, "y when x = −1"), N45(-1, "y when x = 0"), N45(3, "y when x = 2")], [N45(6, "y")], [{ t: "coords", rule: "y = x + 5", min: 2, label: "Coordinates" }], [YN45(true, "Fits?")], [N45(7, "x")]],
      red: [[N45(-8, "y")], [N45(-4, "x")], [N45(3, "a")], [N45(-3, "b")], [{ t: "choice", opts: ["(−1, 4)", "(2, 1)", "(4, −2)", "(0, 3)"], v: 2, label: "Point" }]],
    },
    {
      green: [[{ t: "choice", opts: ["y = x − 1", "y = x + 1", "y = 2x", "x + y = 1"], v: 1, label: "Rule" }], [YN45(true, "On the line?")], [N45(8, "a")], [{ t: "choice", opts: ["y = x + 3", "y = 3x", "y = x + 2", "x + y = 3"], v: 1, label: "Rule" }], [PT45("x = 0", "y = 3")]],
      yellow: [[{ t: "choice", opts: ["y = x − 2", "y = 2x + 1", "y = 2x − 1", "y = 3x"], v: 2, label: "Rule" }], [N45(8, "a")], [PT45("y = 0", "x = 4")], [{ t: "coords", rule: "y = 3x - 2", min: 2, label: "Points" }], []],
      red: [[PT45("y = x + 1", "y = 2x - 2")], [PT45("y = 0", "x = -3")], [N45(-1, "c")], [{ t: "eq", v: "y = x + 4", label: "Rule" }], [YN45(true, "On both?")]],
    },
  ],
  problem: [[N45(3, "(a) Cost for 0 miles (£)"), N45(5, "(a) 1 mile"), N45(7, "(a) 2 miles"), N45(9, "(a) 3 miles"), N45(11, "(a) 4 miles"), { t: "eq", v: "y = 2x + 3", label: "(b) Rule" }, N45(6, "(d) Miles for £15")]],
  exitA: [[], []],
  exitB: [[], []],
};
