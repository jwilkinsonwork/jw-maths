// U9-L5: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // a player's goals in some matches (a bar chart), with a whole-number mean
  const G = (r) => { let g; do { const n = P.int(r, 5, 7); g = [...Array(n)].map(() => P.int(r, 0, 5)); g[P.int(r, 0, n - 1)] = 0; } while (P.sum(g) % g.length || g.filter((x) => x > P.mean(g)).length === 0); return g; };
  const gs = (g) => `A bar chart shows a player's goals in ${g.length} matches: ${P.list(g)}.`;
  S["bronze-0"] = (v) => { const g = G(P.rng(v)); return { q: `${gs(g)} How many goals did the player score altogether?`, a: `${g.join(" + ")} = ${P.sum(g)}`, parts: [P.num(P.sum(g), "Goals")], hint: "Add them all up." }; };
  S["bronze-3"] = (v) => { const g = G(P.rng(v)), m = P.mean(g), k = g.filter((x) => x > m).length; return { q: `${gs(g)} In how many matches did the player score more than the mean?`, a: `Mean = ${P.sum(g)} ÷ ${g.length} = ${m}. ${k} matches`, parts: [P.num(m, "Mean"), P.num(k, "Matches above the mean")], hint: "Find the mean first." }; };
  S["gold-1"] = (v) => { const g = G(P.rng(v)), m = P.mean(g); return { q: `${gs(g)} The player plays one more match and the mean stays the same. How many goals did he score?`, a: `${m}: adding a value equal to the mean keeps the mean the same`, parts: [P.num(m, "Goals")], hint: "Find the mean. What new value wouldn't change it?" }; };
  S["silver-0"] = (v) => { const r = P.rng(v); let g; do { g = G(r); } while ((P.sum(g) / (g.length - 1) * 100) % 1); const m = P.sum(g) / (g.length - 1);
    return { q: `${gs(g)} Leave out one 0-goal match. What is the mean of the other matches?`, a: `${P.sum(g)} ÷ ${g.length - 1} = ${P.f(m)}`, parts: [P.num(m, "Mean")], hint: "The total stays the same, but there is one fewer match." }; };
  // test scores: four students, one unknown
  const T = (r) => { const names = ["Ann", "Ben", "Cat", "Dan"], s = [0, 0, 0, 0].map(() => P.int(r, 5, 20)), hide = P.int(r, 0, 3); return { names, s, hide, mean: P.mean(s) }; };
  const ts = (t) => `Test scores: ${t.names.map((n, i) => `${n} ${i === t.hide ? "?" : t.s[i]}`).join(", ")}.`;
  S["bronze-4"] = (v) => { const r = P.rng(v); let t; do { t = T(r); } while (t.mean % 1); return { q: `${ts(t)} The mean is ${t.mean}. What was ${t.names[t.hide]}'s score?`, a: `Total ${t.mean} × 4 = ${4 * t.mean}. ${4 * t.mean} − ${P.sum(t.s) - t.s[t.hide]} = ${t.s[t.hide]}`, parts: [P.num(t.s[t.hide], "Score")], hint: "Mean × number of scores = total." }; };
  S["silver-1"] = (v) => { const r = P.rng(v); let t, m; do { t = T(r); m = P.int(r, 8, 16); } while (4 * m - (P.sum(t.s) - t.s[t.hide]) < 0); const x = 4 * m - (P.sum(t.s) - t.s[t.hide]);
    return { q: `${ts(t)} If the mean were ${m}, what would ${t.names[t.hide]}'s score be?`, a: `${m} × 4 = ${4 * m}. ${4 * m} − ${P.sum(t.s) - t.s[t.hide]} = ${x}`, parts: [P.num(x, "Score")], hint: "Mean × number of scores = total." }; };
  S["silver-2"] = (v) => { const r = P.rng(v), t = T(r), [a, b] = P.shuffle(r, [0, 1, 2, 3].filter((i) => i !== t.hide)).slice(0, 2);
    return { q: `${ts(t)} What is the mean of ${t.names[a]}'s and ${t.names[b]}'s scores?`, a: `(${t.s[a]} + ${t.s[b]}) ÷ 2 = ${P.f((t.s[a] + t.s[b]) / 2)}`, parts: [P.num((t.s[a] + t.s[b]) / 2, "Mean")], hint: "Add the two scores and divide by 2." }; };
  S["silver-3"] = (v) => { const r = P.rng(v), s = [0, 0, 0, 0].map(() => P.int(r, 5, 20)); return { q: `Four test scores are ${P.list(s)}. What is their mean?`, a: `${P.sum(s)} ÷ 4 = ${P.f(P.mean(s))}`, parts: [P.num(P.mean(s), "Mean")], hint: "Add them, then divide by how many there are." }; };
  S["gold-0"] = (v) => { const r = P.rng(v); let t, nm, i; do { t = T(r); i = t.hide; nm = t.mean + P.int(r, 1, 3); } while (t.mean % 1 || 4 * nm - (P.sum(t.s) - t.s[i]) > 25);
    const x = 4 * nm - (P.sum(t.s) - t.s[i]);
    return { q: `Test scores: ${t.names.map((n, k) => `${n} ${t.s[k]}`).join(", ")}. ${t.names[i]} retakes the test and the mean rises to ${nm}. What did ${t.names[i]} score?`, a: `New total ${nm} × 4 = ${4 * nm}. ${4 * nm} − ${P.sum(t.s) - t.s[i]} = ${x}`, parts: [P.num(x, "Score")], hint: "Find the new total, then take away the other three scores." }; };
  S["gold-2"] = (v) => { const r = P.rng(v); let s, m, x; do { s = [0, 0, 0, 0, 0].map(() => P.int(r, 5, 20)); m = P.int(r, 10, 16); x = (7 * m - P.sum(s)) / 2; } while (x % 1 || x < 0 || x > 30);
    return { q: `Five scores are ${P.list(s)}. Two new students both score s. The mean of all 7 is ${m}. Find s.`, a: `Total ${7 * m}. ${7 * m} − ${P.sum(s)} = ${2 * x}, so s = ${x}`, parts: [P.num(x, "s")], hint: "Find the total of all 7, then take away the five you know." }; };
  S["gold-3"] = (v) => { const r = P.rng(v); let a, b; do { a = P.int(r, 1, 12); b = P.int(r, 1, 12); } while ((a + b) % 2 === 0);
    return { q: `Is the mean always one of the values? Find the mean of ${a} and ${b}.`, a: `No: the mean of ${a} and ${b} is ${P.f((a + b) / 2)}, which isn't either value`, parts: [P.num((a + b) / 2, "Mean"), P.yn(false, "Always one of the values?")], hint: "Add and halve." }; };
  S["gold-4"] = (v) => { const r = P.rng(v); let s, i, a, b; do { s = [0, 0, 0, 0, 0].map(() => P.int(r, 5, 20)); i = P.int(r, 0, 4); a = P.int(r, 1, 3); b = P.int(r, 4, 9); s[i] = 10 * a + b; } while (a === b);
    const wrong = s.slice(); wrong[i] = 10 * b + a; const m = P.mean(wrong);
    return { q: `Scores: ${P.list(s)}. The ${s[i]} was typed as ${wrong[i]}. What mean would that give? How much too big is it?`, a: `${P.sum(wrong)} ÷ 5 = ${P.f(m)}, which is ${P.f((wrong[i] - s[i]) / 5)} too big`, parts: [P.num(m, "Mean with the typo"), P.num((wrong[i] - s[i]) / 5, "Too big by")], hint: "Swap in the wrong number, then find the mean." }; };
  return S; })();
