// U4-L2: how each question is checked in student mode. Equations are typed like x = 3; coordinates as (x, y). (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const SYM42 = ["<", "≤", ">", "≥"];
const EQ42 = (v, label = "Equation") => ({ t: "eq", v, label });
const PT42 = (x, y, label = "Point") => ({ t: "coords", rule: `x = ${x}`, both: `y = ${y}`, label, ph: "(x, y)" });
const N42 = (v, label) => ({ t: "num", v, label });
const YN42 = (v) => ({ t: "yn", v, label: "On the line?" });
const CHECKS = {
  doNow: [[PT42(4, -3)], [{ t: "choice", opts: SYM42, v: 2, label: "n" }, N42(5, "number")], [N42(8, "x")], [N42(8, "Length")]],
  activity: [
    {
      green: [[EQ42("x = 4")], [EQ42("y = 2")], [EQ42("x = -3")], [EQ42("y = -4")], [{ t: "choice", opts: ["horizontal", "vertical"], v: 0, label: "Line D" }]],
      yellow: [[EQ42("x = -2")], [EQ42("y = -5")], [{ t: "coords", rule: "y = 7", min: 2, label: "Two points" }], [N42(2, "How many")], [EQ42("x = 4")]],
      red: [[EQ42("y = 1")], [N42(4, "a")], [EQ42("y = -3")], [EQ42("x = 4")], [N42(7, "How many")]],
    },
    {
      green: [[PT42(3, 5)], [PT42(4, -2)], [YN42(false)], [YN42(true)], [{ t: "choice", opts: ["y = 1", "x = −4", "y = −4"], v: 1, label: "Line" }]],
      yellow: [[PT42(-1, -6)], [N42(16, "Area")], [N42(20, "Perimeter")], [EQ42("y = -3")], [EQ42("x = 3", "Vertical"), EQ42("y = -3", "Horizontal")]],
      red: [[N42(4, "k")], [EQ42("y = 3")], [EQ42("x = 3", "Vertical"), EQ42("y = 2", "Horizontal")], [N42(13, "Distance")], [EQ42("x = 2"), PT42(2, 0, "Crosses the x-axis")]],
    },
  ],
  problem: [[PT42(-2, -1, "(a) Bottom left"), PT42(6, -1, "(a) Bottom right"), PT42(6, 4, "(a) Top right"), PT42(-2, 4, "(a) Top left"), N42(40, "(b) Area"), N42(16, "(c) Below the path"), N42(24, "(c) Above the path")]],
  exitA: [[], []],
  exitB: [[], []],
};
