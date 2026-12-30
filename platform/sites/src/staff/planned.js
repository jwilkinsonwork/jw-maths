// The screens that aren't built yet, and what each will hold, from INVENTORY.md. For the testing site only: a screen's entry
// goes when the screen is built, and none may be left when a school first uses the site.
const CLASS_TABS = [
  "Books: every student's book, who has handed in, and who needs you",
  "Students: the class list, their groups, levels and codes",
  "Class analysis: students to support, objectives, exit tickets, practice, misconceptions, and Whole-class feedback",
  "Unit tests, Mind the Gap, Sign-ins and Leaving lessons",
  "Set work: every lesson set, and its deadline",
  "Settings: the class's usual deadline, pass mark and Do Now",
];

export const PLANNED = {
  teach: { title: "Teach a lesson", holds: ["Every published lesson, by unit", "Opening one to teach it live"], next: "It's on the side menu, but its screen hasn't been drawn yet." },
  "to-mark": { title: "To mark", holds: ["Exit tickets, stuck on practice, and redos waiting for you, for one class or all of them", "The marking box: pens on their working, a comment, right or not yet"], next: "Step 9 builds it. Its screen hasn't been drawn yet." },
  notes: { title: "Notes to students", holds: ["A note to one student, some students or the class", "Attaching it to a lesson, and asking for an answer", "Sent notes, who has seen them, and every reply"], next: "It's on the side menu, but its screen hasn't been drawn yet." },
  reporting: { title: "Reporting", holds: ["Classes compared", "Objectives by class", "Groups compared, across classes", "The Excel export"], next: "It's on the side menu, but its screen hasn't been drawn yet." },
  demo: { title: "Student demo view", holds: ["The student site as a student sees it, with nobody's real work"], next: "It's on the side menu, but its screen hasn't been drawn yet." },
  help: { title: "Help and updates", holds: ["How to use each screen", "What has changed"], next: "It's on the side menu, but its screen hasn't been drawn yet." },
  class: { title: "Class page", holds: CLASS_TABS, next: "Its screen isn't designed yet." },
  "class/analysis": { title: "Class analysis", holds: ["Students to support, and why each is listed", "Objectives across the class", "Exit tickets and confidence, and the groups from the last one", "Whole-class feedback", "Practice, misconceptions, and remembering over time"], next: "It's a tab on the class page, which isn't designed yet." },
  "class/set-work": { title: "Set work", holds: ["Setting a lesson, with a deadline or without one", "Every lesson set, how many have finished, and what's overdue"], next: "It's a tab on the class page, which isn't designed yet." },
  "class/teach": { title: "Teach a lesson", holds: ["The next lesson for this class, ready to open", "Every other published lesson, by unit"], next: "Its screen hasn't been drawn yet." },
  student: { title: "Student page", holds: ["Their lessons, exit tickets, unit tests and feedback", "Strengths and weaknesses, objective by objective", "Mind the Gap: their target level and their list"], next: "Its screen isn't designed yet." },
  lesson: { title: "Lesson page", holds: ["The lesson, to look through, teach or set"], next: "Its screen isn't designed yet." },
};
