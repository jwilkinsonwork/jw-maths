// U5-L5: how each question is checked in student mode.
// Types: yn (yes/no), num (number), choice, text.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 24000, label: "Estimate" }],
    [{ t: "num", v: 7300, label: "To the nearest 100" }],
    [{ t: "num", v: 1, label: "x-coordinate" }, { t: "num", v: 3, label: "y-coordinate" }],
    [{ t: "text", v: ["3x+5=20", "5+3x=20", "20=3x+5", "20=5+3x"], label: "Equation" }, { t: "num", v: 5, label: "x =" }],
  ],
  activity: [
    // Part 1: the first significant figure
    {
      green: [
        [{ t: "num", v: 6, label: "1st s.f." }],
        [{ t: "num", v: 7, label: "1st s.f." }],
        [{ t: "choice", opts: ["tenths", "hundredths", "thousandths"], v: 1, label: "Column" }],
      ],
      yellow: [
        [{ t: "num", v: 5, label: "1st s.f." }, { t: "choice", opts: ["thousands", "ten thousands", "hundred thousands"], v: 1, label: "Column" }],
        [{ t: "num", v: 8, label: "1st s.f." }, { t: "choice", opts: ["thousandths", "ten thousandths", "hundred thousandths"], v: 1, label: "Column" }],
        [{ t: "num", v: 0.04, label: "Value" }],
      ],
      red: [
        [{ t: "choice", opts: ["0.3", "0.051", "0.0081", "5.1"], v: 1, label: "Hundredths" }],
        [{ t: "num", v: 0.9, label: "Its value" }],
        [{ t: "num", v: 2, label: "Zeros at the start" }, { t: "yn", v: false, label: "Is the middle 0 a placeholder?" }],
      ],
    },
    // Part 2: later significant figures
    {
      green: [
        [{ t: "num", v: 7, label: "2nd s.f." }, { t: "num", v: 2, label: "3rd s.f." }],
        [{ t: "num", v: 3, label: "2nd s.f." }, { t: "num", v: 9, label: "3rd s.f." }],
        [{ t: "num", v: 0, label: "2nd s.f." }],
      ],
      yellow: [
        [{ t: "num", v: 3, label: "2nd s.f." }, { t: "num", v: 8, label: "3rd s.f." }],
        [{ t: "num", v: 1, label: "2nd s.f." }, { t: "num", v: 7, label: "3rd s.f." }],
        [{ t: "num", v: 0, label: "2nd s.f." }, { t: "num", v: 0, label: "3rd s.f." }],
      ],
      red: [
        [{ t: "num", v: 4, label: "Significant figures" }],
        [{ t: "num", v: 0.0001, label: "Value" }],
        [{ t: "yn", v: false, label: "Is Mia right?" }, { t: "num", v: 0, label: "3rd s.f." }],
      ],
    },
  ],
  problem: [[{ t: "choice", opts: ["virus", "bacterium", "grain of sand"], v: 0, label: "(a) Smallest" }, { t: "choice", opts: ["thousandths", "ten thousandths", "hundred thousandths"], v: 1, label: "(b) Column" }, { t: "yn", v: false, label: "Bigger 1st s.f. always means bigger?" }]],
  exitA: [
    [{ t: "num", v: 6, label: "1st s.f." }, { t: "choice", opts: ["hundredths", "thousandths", "ten thousandths"], v: 1, label: "Column" }],
    [{ t: "num", v: 0, label: "2nd s.f." }, { t: "num", v: 3, label: "3rd s.f." }],
  ],
  exitB: [
    [{ t: "num", v: 4, label: "1st s.f." }, { t: "choice", opts: ["thousands", "ten thousands", "hundred thousands"], v: 1, label: "Column" }],
    [{ t: "num", v: 0, label: "2nd s.f." }, { t: "num", v: 2, label: "3rd s.f." }],
  ],
};
