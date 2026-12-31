// U4-L12: how each question is checked in student mode. Yes/no for "is it on the line?"; points like (3, 0); Venn regions are a choice; equations like y = −2x + 3 in any equivalent form. (Practice and exit tickets are written.)
const N412 = (v, label) => ({ t: "num", v, label });
const Y412 = (v, label = "On the line?") => ({ t: "yn", v, label });
const PT412 = (x, y, label = "Point") => ({ t: "coords", rule: `x = ${x}`, both: `y = ${y}`, label, ph: "(x, y)" });
const C412 = (opts, v, label) => ({ t: "choice", opts, v, label });
const R412 = (a, b) => [`${a} only`, `${b} only`, "The middle (both)", "Outside (neither)"];
const VA412 = R412("y = x + 3", "x + y = 9"), VB412 = R412("y = 2x − 1", "2x + y = 7");
const CHECKS = {
  doNow: [[{ t: "eq", v: "y = -5", label: "Equation" }], [Y412(true)], [C412(["<", "≤", ">", "≥"], 0, "x"), N412(4, "number")], [N412(6, "Value")]],
  activity: [
    {
      green: [[Y412(true)], [Y412(true)], [Y412(false)], [Y412(false)], [N412(5, "y")]],
      yellow: [[Y412(false)], [Y412(true)], [N412(2, "y when x = 0"), N412(5, "x when y = 0")], [Y412(true)], [C412(["(2, 4)", "(4, 2)"], 1, "Point")]],
      red: [[Y412(true, "A on it?"), Y412(false, "B on it?")], [N412(3, "k")], [PT412(2, 3)], [N412(2, "k")], [N412(4, "k")]],
    },
    {
      green: [[C412(VA412, 2, "Where?")], [C412(VA412, 0, "Where?")], [Y412(false, "Anything in the middle?")], [C412(VA412, 1, "Where?")], [PT412(3, 0)]],
      yellow: [[C412(VB412, 2, "(2, 3)"), C412(VB412, 1, "(0, 7)"), C412(VB412, 0, "(1, 1)")], [Y412(false, "Share a point?")], [PT412(0, 4, "y-axis"), PT412(6, 0, "x-axis")], [PT412(4, 0)], [C412(["(2, 8)", "(1, 5)"], 0, "Middle")]],
      red: [[PT412(2, 4)], [{ t: "eq", v: "y = -2x + 3", label: "Equation of L" }], [C412(["They are parallel", "They are the same line", "They cross at one point"], 1, "The lines")], [PT412(3, 4)], [PT412(4, 0, "x-axis"), PT412(0, -3, "y-axis")]],
    },
  ],
  problem: [[Y412(true, "(a) Same cost?"), N412(3, "(a) Miles"), C412(["Speedy Cabs", "City Cars"], 1, "(b) Firm")]],
  exitA: [[], []],
  exitB: [[], []],
};
