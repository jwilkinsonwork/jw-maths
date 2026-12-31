// U4-L1: how each question is checked in student mode. Coordinates are typed as (x, y). (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const SYM41 = ["<", "≤", ">", "≥"];
const SOL41 = (sym, n) => [{ t: "choice", opts: SYM41, v: SYM41.indexOf(sym), label: "x" }, { t: "num", v: n, label: "number" }];
const PT41 = (x, y, label = "Point") => ({ t: "coords", rule: `x = ${x}`, both: `y = ${y}`, label, ph: "(x, y)" });
const RU41 = (rule, min, label = "Two points", exclude) => ({ t: "coords", rule, min, label, ...(exclude ? { exclude } : {}) });
const N41 = (v, label) => ({ t: "num", v, label });
const QD41 = ["top left", "top right", "bottom left", "bottom right"];
const CHECKS = {
  doNow: [SOL41("<", 3), SOL41("≤", 5), [N41(4, "x")], [PT41(5, 5, "B")]],
  activity: [
    {
      green: [[PT41(3, 2, "A")], [PT41(-4, 1, "B")], [PT41(-2, -3, "C")], [PT41(5, -4, "D")], [{ t: "choice", opts: ["the x-axis", "the y-axis"], v: 1, label: "Axis" }, PT41(0, -2, "E")]],
      yellow: [[PT41(-3, 3)], [PT41(-1, -2)], [{ t: "choice", opts: QD41, v: 2, label: "Quadrant" }], [PT41(7, 1, "Q")], [N41(7, "Distance")]],
      red: [[PT41(1, 4, "Fourth vertex")], [PT41(-2, -1, "Fourth vertex")], [N41(3, "a")], [PT41(-1, -1, "Midpoint")], [PT41(2, -2, "Now at"), { t: "choice", opts: QD41, v: 3, label: "Quadrant" }]],
    },
    {
      green: [[RU41("x = 3", 1, "Point", [[3, 1], [3, -2]])], [RU41("y = -2", 2)], [{ t: "choice", opts: ["(2, 4)", "(5, 1)", "(3, 3)", "(6, 1)"], v: 3, label: "Point" }], [RU41("x + y = 7", 2)], [N41(6, "Missing coordinate")]],
      yellow: [[RU41("y = x + 3", 2)], [PT41(-3, 7)], [RU41("y = 2x", 2)], [{ t: "choice", opts: ["y = x + 3", "y = 4x", "x + y = 5", "y = x − 3"], v: 0, label: "Rule" }], [N41(7, "Missing coordinate")]],
      red: [[PT41(1, 2)], [PT41(-4, -4)], [N41(6, "How many")], [N41(23, "y")], [RU41("x = 2", 1, "C", [[2, 3], [2, -4]])]],
    },
  ],
  problem: [[RU41("x + y = 6", 3, "(a) Three points"), RU41("y = x + 2", 3, "(b) Three points"), PT41(2, 4, "(c) Treasure")]],
  exitA: [[], []],
  exitB: [[], []],
};
