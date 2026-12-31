// U4-L11: how each question is checked in student mode. Equations are typed like y = 3 or x = −2 (any equivalent form counts); points like (4, −1); amounts as numbers. (Practice and exit tickets are written.)
const N411 = (v, label) => ({ t: "num", v, label });
const EQ411 = (v, label = "Equation") => ({ t: "eq", v, label });
const PT411 = (x, y, label = "Point") => ({ t: "coords", rule: `x = ${x}`, both: `y = ${y}`, label, ph: "(x, y)" });
const C411 = (opts, v, label) => ({ t: "choice", opts, v, label });
const CHECKS = {
  doNow: [[N411(-2, "m"), N411(5, "c")], [N411(4, "Gradient")], [N411(5, "Smallest integer")], [N411(-6, "Value")]],
  activity: [
    {
      green: [[EQ411("y = 3")], [EQ411("x = -1")], [N411(0, "Gradient")], [C411(["horizontal", "vertical"], 1, "Line")], [EQ411("y = -5")]],
      yellow: [[EQ411("y = 6")], [EQ411("x = -3")], [EQ411("y = 3", "P"), EQ411("x = -2", "Q"), PT411(-2, 3, "Where they meet")], [C411(["0", "undefined", "4"], 1, "Gradient")], [PT411(4, -1)]],
      red: [[EQ411("x = -2", "Left side"), EQ411("x = 4", "Right side")], [EQ411("y = 7")], [EQ411("x = 2")], [C411(["y = 5x", "x = 5"], 1, "Steeper")], [N411(12, "Area")]],
    },
    {
      green: [[C411(["y = 2x", "y = 5x"], 1, "Steeper")], [N411(2, "£ per mile")], [N411(11, "Cost (£)")], [N411(3, "Fixed charge (£)")], [C411(["y = −6x + 1", "y = 4x"], 0, "Steeper")]],
      yellow: [[C411(["y = ½x, y = 3x, y = −4x + 1", "y = −4x + 1, y = ½x, y = 3x", "y = −4x + 1, y = 3x, y = ½x"], 0, "Order")], [EQ411("y = 2x - 1")], [N411(20, "Joining fee (£)")], [N411(4, "£ per visit")], [N411(80, "Litres")]],
      red: [[{ t: "yn", v: true, label: "Perpendicular?" }], [N411(50, "Texts")], [C411(["Plan A", "Plan B"], 1, "Cheaper")], [C411(["Plan A", "Plan B"], 0, "Cheaper")], [N411(15, "Minutes")]],
    },
  ],
  problem: [[C411(["Plan A", "Plan B", "Plan C"], 2, "(a) Cheapest for Jo"), { t: "yn", v: false, label: "(b) Is Sam right?" }, N411(7, "(c) Visits")]],
  exitA: [[], []],
  exitB: [[], []],
};
