// Looks through what /home/find gave, as the teacher types.
export const FEW = 6; // of each kind
const plain = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase(); // Zoë is found by "zoe"
const wordsOf = (s) => plain(s).split(/[\s,:()'’-]+/).filter(Boolean);
// every word typed has to start a word of the name: "ada qu", "quillby ada", "o'br" and "unit 5 round" all work
const matcher = (typed) => { const words = wordsOf(typed); return (name) => { const all = wordsOf(name); return words.every((w) => all.some((n) => n.startsWith(w))); }; };

export function find(list, typed) {
  const hit = matcher(typed), of = (kind, rows, name) => { const all = rows.filter((r) => hit(name(r))); return { kind, shown: all.slice(0, FEW), more: Math.max(0, all.length - FEW) }; };
  return [of("Students", list.students, (s) => s.name), of("Classes", list.classes, (c) => `Class ${c.name}`), of("Lessons", list.lessons, (l) => l.name)].filter((g) => g.shown.length);
}
