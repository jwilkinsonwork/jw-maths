// Y7-U1-L2: how each question is checked in student mode. Numbers can be typed with or without commas. (Practice and exit tickets are written.)
const NY21 = (v, label = "Answer") => ({ t: "num", v, label });
const CHECKS = {
  doNow: [[NY21(446, "Number")], [{ t: "choice", opts: ["6,099", "6,909"], v: 1, label: "Bigger" }], [NY21(204)], [NY21(15)]],
  activity: [
    {
      green: [[NY21(59)], [NY21(1, "Tens"), NY21(5, "Ones")], [NY21(85)], [NY21(393)], [NY21(743)]],
      yellow: [[NY21(3848)], [NY21(8134)], [NY21(4569)], [NY21(1456)], [NY21(1728)]],
      red: [[NY21(5, "Digit")], [NY21(4152)], [NY21(993, "Total")], [NY21(4, "Carries")], [NY21(357, "Number")]],
    },
    {
      green: [[NY21(343)], [NY21(13, "Ones")], [NY21(34)], [NY21(374)], [NY21(337)]],
      yellow: [[NY21(3714)], [NY21(4657)], [NY21(5544)], [NY21(3455)], [NY21(3576)]],
      red: [[NY21(2, "Digit")], [NY21(455)], [NY21(2232, "£")], [NY21(1127)], [NY21(7.3)]],
    },
  ],
  problem: [[NY21(3279, "(a) Miles"), { t: "yn", v: true, label: "(b) Gone past?" }, NY21(935, "(b) By how many miles")]],
  exitA: [[], []],
  exitB: [[], []],
};
