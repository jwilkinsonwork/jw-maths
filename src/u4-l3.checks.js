// U4-L3: how each question is checked in student mode. An inequality is chosen (like "x ≥") and its number typed; a strip is "from", the inequality, "to". (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const ONE43 = ["x <", "x ≤", "x >", "x ≥", "y <", "y ≤", "y >", "y ≥"];
const STRIP43 = ["< x <", "≤ x <", "< x ≤", "≤ x ≤", "< y <", "≤ y <", "< y ≤", "≤ y ≤"];
const N43 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const ONE43P = (f, k) => [{ t: "choice", opts: ONE43, v: ONE43.indexOf(f), label: "Inequality" }, N43(k, "Number")];
const STRIP43P = (a, f, b) => [N43(a, "From"), { t: "choice", opts: STRIP43, v: STRIP43.indexOf(f), label: "Inequality" }, N43(b, "To")];
const YN43 = (v) => ({ t: "yn", v, label: "In the region?" });
const CHECKS = {
  doNow: [[{ t: "eq", v: "y = -3", label: "Equation" }], [N43(5, "How many")], [N43(7, "x")], [{ t: "coords", rule: "x = 1", both: "y = 2", label: "Midpoint", ph: "(x, y)" }]],
  activity: [
    {
      green: [ONE43P("x ≥", -2), [{ t: "choice", opts: ["solid", "dashed"], v: 1, label: "Boundary" }], [YN43(true)], [YN43(true)], [{ t: "choice", opts: ["left", "right"], v: 0, label: "Side" }]],
      yellow: [[YN43(true)], ONE43P("x >", -4), ONE43P("y ≤", 2), [N43(3, "How many")], [N43(3, "a", { alt: [2, 4] })]],
      red: [[N43(4, "How many")], ONE43P("x <", 0), ONE43P("y ≥", 0), [N43(3, "a")], ONE43P("x ≥", -4)],
    },
    {
      green: [[YN43(true)], [YN43(false)], [YN43(false)], STRIP43P(-1, "< x <", 4), [{ t: "choice", opts: ["(1, 3)", "(2, −1)", "(4, 0)", "(0, 5)"], v: 2, label: "Point" }]],
      yellow: [[N43(2, "How many")], STRIP43P(-3, "≤ y ≤", 1), [YN43(false)], STRIP43P(-1, "< x <", 7), [N43(20, "Area")]],
      red: [[N43(6, "How many")], [N43(5, "k")], [N43(-1, "a", { alt: [-2] })], [...STRIP43P(-2, "≤ x ≤", 3), ...STRIP43P(-1, "≤ y ≤", 4)], [N43(24, "Area")]],
    },
  ],
  problem: [[{ t: "yn", v: true, label: "(b) Safe at (5, 4)?" }, { t: "yn", v: false, label: "(b) Safe at (−3, −1)?" }, { t: "yn", v: false, label: "(b) Safe at (0, 4.5)?" }, N43(-5, "(c) New lower limit for x"), N43(10, "(c) New width")]],
  exitA: [[], []],
  exitB: [[], []],
};
