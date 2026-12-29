// Students' work on the board (build step 5, part 4d): for the staff pages to copy, and used by the tests, which compare it with today's
// lesson page. Opened from a question in the Grid, or from a student who's opened large. It's only on the teacher's own screen, for the projector: nothing
// is sent to anyone or kept. Nothing here draws anything. Decisions: platform/DECISIONS.md, "Decided for part 4", 10, and "How part 4d works".
//
// showWork({ k, students, screens, answers, first, own, clean }) -> W
//   k         the question's id. students: from studentsOf(), as the Grid has them
//   screens   { <student id>: what frame() of Live screens gives, or null }: their notepads (pads) and the questions as they had them (work)
//   answers   { <student id>: all of their answers }, as theirAnswers() gives them. W.answers(them) when they come: it can open without
//   first     the student who was opened large: they're the first piece, whatever they've done
//   own       the question as it is in the lesson, for when the students' own can't be had
//
//   W.is      { mode: "one" (One piece), "two" (Right next to wrong) or "wrong" (Wrong answers), choosing (Choose work is open), kind (which shuffle, or ""),
//               question: { html } or { say } or null (show the question's name),
//               cards: [{ i, label, name (null while it's hidden), html (their question, if A and B had different ones), answer, pad, say }],
//               wrong: [{ answer, n, wide: % }] or null, pieces: how many, tip, groups: [{ say, pieces: [{ i, label, working, hint, on: [which cards] }] }] }
//   W.mode(m), step(1 or -1), shuffle("rr", "rw" or "ww") -> the words if it can't, choose(yes), put("one", "A" or "B", i)
//   W.name(i, yes)   "Show name", on one piece. It goes back to hidden as soon as the work on the board changes (J, 28 Dec 2026)
//   W.ink     the pens: { pen(one of PENS, or null for none), line(points), undo(), clear(), lines }. Rubbed out when the work changes
//   W.on      { change: called each time what's on the board has changed, so draw it all again }
import { cellsOf } from "./liveScreens.js";

export const PENS = [{ say: "Red pen", c: "#D12E2E", w: 4, see: 1 }, { say: "Blue pen", c: "#1F5BD3", w: 4, see: 1 }, { say: "Highlighter", c: "#F7D433", w: 22, see: 0.35 }]; // starts with the first
const GROUPS = ["Still wrong", "Waiting for marking", "Right"];
const CANT = { rr: "There aren't two right answers to choose from yet.", ww: "There aren't two wrong answers to choose from yet.", rw: "You need at least one right and one wrong answer for this." };
export const NO_QUESTION = "Their screen isn't on a question yet. Wait until they scroll to one."; // opened from a student who isn't on one

const base = (k) => k.split("~")[0];
const holds = (pad) => !!pad && (pad.s?.length > 0 || !!pad.t);
// whose work there may be: those who've tried it or written something for it, and whoever was opened large
const codeOf = (k, s) => { const m = cellsOf(s); return (m.get(base(k)) || m.get(k) || [0])[0]; };
// the notepad that goes with a question: this version's, or the question's, or another version's
const placeOf = (k, pads) => (Object.hasOwn(pads, k) ? k : Object.hasOwn(pads, base(k)) ? base(k) : Object.keys(pads).find((x) => base(x) === base(k)));

export function showWork({ k, students, screens = {}, answers = {}, first = null, own = "", clean = cleanQuestion, random = Math.random }) {
  const pieces = [];
  for (const s of students) {
    const f = screens[s.id], pads = f?.pads ?? {}, place = placeOf(k, pads), pad = place !== undefined && holds(pads[place]) ? pads[place] : null, code = codeOf(k, s) || 0;
    if (!(code >= 1 && code <= 4) && !pad && s.id !== first) continue;
    const work = f?.work ?? {}, version = Object.keys(work).find((x) => base(x) === base(k)); // their question, from the same version as their working
    const q = ((pad && work[place]) || work[base(k)] || work[k] || work[version])?.q;
    pieces.push({ id: s.id, name: s.name, code, pad: pad && { t: "", h: 1000, ...pad, s: pad.s ?? [], ...(!pad.set && work.npSet ? { set: work.npSet } : {}) }, q: q ? clean(String(q)) : "" });
  }
  for (let i = pieces.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [pieces[i], pieces[j]] = [pieces[j], pieces[i]]; } // numbers that don't follow the register
  pieces.forEach((x, i) => { x.n = i + 1; });
  const group = (x) => (x.code === 3 ? 0 : x.code === 4 || (!x.code && x.pad) ? 1 : 2);
  pieces.sort((a, b) => group(a) - group(b) || !!b.pad - !!a.pad || a.n - b.n);
  const st = { mode: "one", at: Math.max(0, pieces.findIndex((x) => x.id === first)), A: -1, B: -1, choosing: !first, kind: "rw" }, named = new Set(), on = { change: null };
  const answerOf = (x) => { const all = answers[x.id] || {}, a = all[base(k)] || all[k]; return a?.a ? String(a.a).trim() : ""; };

  // two at random from the right or wrong answers. Those with written working first, when there are enough of them
  function two(kind) {
    const pool = (g) => { const all = pieces.map((x, i) => [x, i]).filter(([x]) => group(x) === g), some = all.filter(([x]) => x.pad); return some.length >= (kind === "rw" ? 1 : 2) ? some : all; };
    const take = (from, not) => { const those = from.filter(([, i]) => i !== not); return those.length ? those[Math.floor(random() * those.length)][1] : -1; };
    let a, b;
    if (kind === "rw") { a = take(pool(2)); b = take(pool(0)); } else {
      const from = pool(kind === "rr" ? 2 : 0), was = [st.A, st.B];
      let tries = 0;
      do { a = take(from); b = take(from, a); tries++; } while (from.length > 2 && tries < 8 && was.includes(a) && was.includes(b)); // not the same two again
    }
    if (a < 0 || b < 0) return false;
    if (random() < 0.5) [a, b] = [b, a];
    Object.assign(st, { A: a, B: b, kind });
    return true;
  }
  if (!["rw", "ww", "rr"].some(two)) { st.A = pieces.length ? 0 : -1; st.B = pieces.length > 1 ? 1 : -1; }

  const lines = [];
  const change = () => { named.clear(); lines.length = 0; on.change?.(); }; // other work on the board: no names again, and no pen
  const card = (i, label, theirs = false) => {
    const x = pieces[i];
    if (!x) return { i: -1, label: "", name: null, html: "", answer: "", pad: null, say: "Choose a piece of work from Choose work." };
    const answer = answerOf(x);
    return { i, label, name: named.has(x.id) ? x.name : null, html: theirs ? x.q : "", answer, pad: x.pad, say: x.pad ? "" : answer ? "No written working for this question." : "No answer or working yet." };
  };
  function wrongs() {
    const by = new Map();
    for (const x of pieces) {
      const answer = x.code === 3 && answerOf(x), key = answer && answer.toLowerCase().replace(/\s+/g, "");
      if (answer) by.set(key, { answer, n: 0, ...by.get(key) }).get(key).n++;
    }
    const all = [...by.values()].sort((a, b) => b.n - a.n);
    return all.map(({ answer, n }) => ({ answer: answer.slice(0, 120), n, wide: Math.round((100 * n) / all[0].n) }));
  }
  function is() {
    const { mode } = st, all = [...new Set(pieces.map((x) => x.q).filter(Boolean))], same = all.length === 1 ? all[0] : all.length ? "" : own, a = pieces[st.A], b = pieces[st.B]; // same: everyone had this one
    const differ = !!(a?.q && b?.q && a.q !== b.q), html = mode === "one" ? pieces[st.at]?.q || same : mode === "two" ? a?.q || b?.q || same : same;
    const question = mode === "two" && differ ? { say: "A and B had different numbers: each one's question is on their work." }
      : mode === "wrong" && all.length > 1 ? { say: "Students had different numbers in this question, so the same mistake can give different wrong answers." } : html ? { html } : null;
    const chosen = (i) => (mode === "one" ? (i === st.at ? ["one"] : []) : mode === "two" ? ["A", "B"].filter((c) => st[c] === i) : []);
    return {
      mode, choosing: st.choosing, kind: st.kind, question, pieces: pieces.length,
      cards: mode === "one" ? [card(st.at, `Student ${pieces[st.at]?.n}`)] : mode === "two" ? [card(st.A, "A", differ), card(st.B, "B", differ)] : [],
      wrong: mode === "wrong" ? wrongs() : null,
      tip: pieces.length ? `Numbers aren't in register order.${mode === "wrong" ? " Switch to One piece or Right next to wrong to choose." : ""}` : "Nobody has answered this question yet.",
      groups: GROUPS.map((say, g) => ({ say, pieces: pieces.map((x, i) => [x, i]).filter(([x]) => group(x) === g).map(([x, i]) => ({ i, label: `Student ${x.n}`, working: !!x.pad, hint: (answerOf(x) || (x.pad ? "written working" : "")).slice(0, 40), on: chosen(i) })) })).filter((g) => g.pieces.length),
    };
  }
  let pen = PENS[0];
  return {
    get is() { return is(); }, on,
    mode(m) { st.mode = m; change(); },
    step(d) { if (st.mode !== "one" || !pieces.length) return; st.at = (st.at + d + pieces.length) % pieces.length; change(); },
    shuffle(kind) { if (!two(kind)) return CANT[kind]; change(); return null; },
    choose(yes) { st.choosing = yes; on.change?.(); },
    put(where, i) { if (where === "one") st.at = i; else { st[where] = i; st.kind = ""; } change(); },
    name(i, yes) { const x = pieces[i]; if (!x) return; if (yes) named.add(x.id); else named.delete(x.id); on.change?.(); },
    answers(all) { answers = all; on.change?.(); },
    ink: {
      get pen() { return pen; }, get lines() { return lines; },
      take(p) { pen = p; },
      line(points) { if (pen && points.length) lines.push({ ...pen, p: points }); },
      undo() { lines.pop(); }, clear() { lines.length = 0; },
    },
  };
}
export const WRONGS = { title: "Wrong answers the class gave", ask: "What did they do? Which one is the most common mistake?", none: "No wrong answers have come in for this question yet." };

// A question as a student's page sent it: only the maths and the words, and nothing that could run. As today, and nothing that moves
const OUT = "script,style,iframe,frame,object,embed,link,meta,base,form,input,button,textarea,select,foreignObject,video,audio,animate,set,animateMotion,animateTransform,template,portal";
export function cleanQuestion(html, doc = document) {
  const t = doc.createElement("template");
  t.innerHTML = html;
  for (const el of t.content.querySelectorAll(OUT)) el.remove();
  for (const el of t.content.querySelectorAll("*")) for (const { name, value } of [...el.attributes]) {
    const n = name.toLowerCase(), v = value.replace(/[\s\u0000-\u001f]+/g, "").toLowerCase(); // eslint-disable-line no-control-regex
    if (n.startsWith("on") || ["srcdoc", "formaction", "action"].includes(n) || (["href", "src", "xlink:href"].includes(n) && /^(javascript|vbscript|data):/.test(v) && !/^data:image\//.test(v))) el.removeAttribute(name);
  }
  return t.innerHTML;
}
