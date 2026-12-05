// L11: how each question is checked in student mode.
// Types: yn (yes/no), num (number or fraction), eq (equation of a line, any form, including x = 3), choice, coords, text.
// Undefined gradients: "undefined" is the taught word; "infinite" is accepted too because the programme of study uses it.
const UND = ["undefined", "undef", "undefined.", "infinite", "infinity", "∞", "infinitelysteep"];
const CHECKS = {
  doNow: [
    [{ t: "num", v: -2, label: "Gradient m" }, { t: "num", v: 5, label: "y-intercept c" }],
    [{ t: "num", v: 4, label: "Gradient" }],
    [{ t: "text", v: ["x+3>7", "7<x+3", ">7", "morethan7", "greaterthan7", "biggerthan7", "itismorethan7", "itisgreaterthan7", "x+3ismorethan7", "x+3isgreaterthan7", "x+3isbiggerthan7"], label: "x + 3 …" }],
    [{ t: "text", v: ["-42÷7=-6", "-42/7=-6", "-42÷-6=7", "-42/-6=7", "-42÷(-6)=7", "-42/(-6)=7"], label: "Division fact" }],
  ],
  activity: [
    // Part 1: horizontal and vertical lines
    {
      green: [
        [{ t: "eq", v: "y = 3", label: "Equation" }],
        [{ t: "eq", v: "x = -1", label: "Equation" }],
        [{ t: "num", v: 0, label: "Gradient" }],
      ],
      yellow: [
        [{ t: "eq", v: "y = 6", label: "Equation" }],
        [{ t: "eq", v: "x = -3", label: "Equation" }, { t: "text", v: UND, label: "Gradient" }],
        [{ t: "eq", v: "y = 3", label: "Line P" }, { t: "eq", v: "x = -2", label: "Line Q" }, { t: "text", v: ["(-2,3)"], label: "They meet at" }],
      ],
      red: [
        [{ t: "eq", v: "y = 1", label: "Bottom side" }, { t: "eq", v: "y = 5", label: "Top side" }, { t: "eq", v: "x = -2", label: "Left side" }, { t: "eq", v: "x = 4", label: "Right side" }],
        [{ t: "eq", v: "y = 7", label: "Parallel" }, { t: "eq", v: "x = 2", label: "Perpendicular" }],
        [{ t: "choice", opts: ["y = 5x: a gradient of 5 is very steep", "x = 5: it's vertical, steeper than any line with a gradient", "They are equally steep"], v: 1 }],
      ],
    },
    // Part 2: identify, compare, interpret
    {
      green: [
        [{ t: "choice", opts: ["y = 2x", "y = 5x"], v: 1 }],
        [{ t: "num", v: 2, label: "Cost per mile (£)" }],
        [{ t: "num", v: 11, label: "Cost (£)" }],
      ],
      yellow: [
        [{ t: "choice", opts: ["y = ½x, y = 3x, y = −4x + 1", "y = −4x + 1, y = ½x, y = 3x", "y = ½x, y = −4x + 1, y = 3x"], v: 0 }],
        [{ t: "eq", v: "y = 2x - 1", label: "Equation of A" }],
        [{ t: "num", v: 4, label: "Cost per visit (£)" }, { t: "num", v: 20, label: "Joining fee (£)" }],
      ],
      red: [
        [{ t: "eq", v: "y = -1/2x + 2", label: "Equation of B" }, { t: "yn", v: true, label: "Perpendicular to y = 2x − 1?" }],
        [{ t: "choice", opts: ["C = 15t + 0.1", "C = 0.1t + 15", "C = 10t + 15"], v: 1, label: "Equation" }, { t: "num", v: 50, label: "Texts for £20" }],
        [{ t: "choice", opts: ["Plan A", "Plan B"], v: 1, label: "3 visits" }, { t: "choice", opts: ["Plan A", "Plan B"], v: 0, label: "6 visits" }],
      ],
    },
  ],
  problem: [[{ t: "choice", opts: ["Plan A", "Plan B", "Plan C"], v: 2, label: "(a) Cheapest for Jo" }, { t: "num", v: 7, label: "(b) Plan B is cheapest at this many visits" }]],
  exitA: [
    [{ t: "eq", v: "y = 4", label: "Equation of P" }, { t: "num", v: 0, label: "Gradient of P" }, { t: "eq", v: "x = 2", label: "Equation of Q" }, { t: "text", v: UND, label: "Gradient of Q" }],
    [{ t: "eq", v: "y = 3x - 1", label: "Equation of L" }, { t: "choice", opts: ["Yes: 3 is bigger than 2", "No: −2 is smaller than 3"], v: 0, label: "Steeper than y = −2x + 5?" }],
  ],
  exitB: [
    [{ t: "eq", v: "y = -3", label: "Equation of R" }, { t: "num", v: 0, label: "Gradient of R" }, { t: "eq", v: "x = -4", label: "Equation of S" }, { t: "text", v: UND, label: "Gradient of S" }],
    [{ t: "eq", v: "y = -2x + 4", label: "Equation of L" }, { t: "choice", opts: ["Yes: −2 is further from 0", "No: 2 is smaller than 3"], v: 1, label: "Steeper than y = 3x − 1?" }],
  ],
};
