// U4-L9: how each question is checked in student mode. A gradient can be typed as a whole number, a fraction like −1/2 or 3/2, or an exact decimal. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N49 = (v, label = "Gradient") => ({ t: "num", v, label });
const Y49 = (v, label = "Parallel?") => ({ t: "yn", v, label });
const C49 = (opts, v, label) => ({ t: "choice", opts, v, label });
const CHECKS = {
  doNow: [[Y49(true, "Lies on it?")], [C49(["x = 3", "y = 3"], 1, "Line")], [N49(4, "x")], [N49(-1, "Value")]],
  activity: [
    {
      green: [[Y49(true)], [Y49(false)], [Y49(false)], [N49(7)], [Y49(true)]],
      yellow: [[C49(["y = 2x + 7 and y = 7x + 2", "y = 2x + 7 and y = 2x − 1", "y = 7x + 2 and y = 2x − 1"], 1, "Parallel pair")], [Y49(false)], [N49(0.5)], [Y49(true)], [Y49(true)]],
      red: [[{ t: "eq", v: "y = -3x + 1", label: "Equation" }], [N49(-2, "y")], [C49(["parallel", "not parallel", "the same line"], 2, "Lines")], [N49(5, "k")], [Y49(true)]],
    },
    {
      green: [[N49(-0.5)], [Y49(true, "Perpendicular?")], [N49(1 / 3)], [Y49(false, "Perpendicular?")], [N49(-4 / 3)]],
      yellow: [[N49(1.5)], [Y49(true, "Perpendicular?")], [Y49(false, "Perpendicular?")], [N49(-0.5)], [C49(["y = 4x + 2", "y = −4x + 1", "y = −¼x + 3"], 2, "Line")]],
      red: [[Y49(false, "Perpendicular?")], [{ t: "eq", v: "y = -2x + 3", label: "Equation" }], [N49(2 / 3)], [N49(7, "y")], [N49(-0.5, "k")]],
    },
  ],
  problem: [[N49(0.5, "(a) Gradient of High Street"), N49(-1, "(b) Gradient of Sam's crossing"), Y49(false, "(c) Is Sam right?"), N49(-2, "(d) Gradient the crossing needs")]],
  exitA: [[], []],
  exitB: [[], []],
};
