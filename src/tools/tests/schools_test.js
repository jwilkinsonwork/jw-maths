// Two schools side by side on the real Code.gs (gassrv.js on 8787): nothing crosses between them.
// node tools/tests/schools_test.js
const B = "http://127.0.0.1:8787";
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL", m); } else console.log("ok  ", m); };
const get = async (q) => (await fetch(B + "/exec?" + new URLSearchParams(q))).json();
const post = async (d, sc) => (await fetch(B + "/exec" + (sc ? "?sc=" + sc : ""), { method: "POST", body: JSON.stringify(d) })).json();
const H = async (f, a) => (await fetch(B + "/__", { method: "POST", body: JSON.stringify({ f, a }) })).json();
const J = { user: "jwilkinson", key: "owl12345" }; // the company, and the first school's owner
const A2 = { user: "badmin", key: "beta1234x" }; // the second school's admin
(async () => {
  await H("reset");
  let w = await get(Object.assign({ t: "whoami" }, J));
  ok(w.ok && w.role === "owner" && w.company && w.sc === "s1", "first school: owner is the company");
  // the company creates a second school with its admin
  let r = await post(Object.assign({ t: "co", op: "add", name: "Beta Academy", admin: "badmin", adminKey: "beta1234x", adminEmail: "admin@beta.example" }, J));
  ok(r.ok && r.id === "s2", "company creates school s2");
  r = await post(Object.assign({ t: "co", op: "add", name: "X", admin: "x", adminKey: "beta1234x" }, A2));
  ok(!r.ok, "a school admin can't create schools");
  w = await get(Object.assign({ t: "whoami", sc: "s2" }, A2));
  ok(w.ok && w.role === "owner" && w.school === "Beta Academy" && !w.company && w.live, "s2 admin signs in as its owner, sees its own name, gets its live key");
  w = await get(Object.assign({ t: "whoami" }, A2));
  ok(!w.ok, "s2 admin's key means nothing in the first school");
  w = await get({ t: "whoami", sc: "s9", user: "badmin", key: "beta1234x" });
  ok(!w.ok && w.error === "school", "an unknown school is refused");
  // each school has an 8X2, with different students
  r = await post(Object.assign({ t: "classes", classes: { "8X2": ["Brown, Zoe"] } }, J)); ok(r.ok, "s1 saves 8X2");
  r = await post(Object.assign({ t: "classes", classes: { "8X2": ["Lovelace, Ada"] } }, A2), "s2"); ok(r.ok, "s2 saves its own 8X2");
  const c1 = await get({ t: "classes" }), c2 = await get({ t: "classes", sc: "s2" });
  ok(JSON.stringify(c1.classes["8X2"]) !== JSON.stringify(c2.classes["8X2"]) && JSON.stringify(c2.classes).includes("Ada") && !JSON.stringify(c2.classes).includes("Zoe") && !JSON.stringify(c1.classes).includes("Ada"), "class lists are separate");
  const k1 = await get(Object.assign({ t: "codes" }, J)), k2 = await get(Object.assign({ t: "codes", sc: "s2" }, A2));
  ok(k1.rows.length === 1 && k2.rows.length === 1 && k1.rows[0].name !== k2.rows[0].name, "sign-in codes are separate");
  const ada = k2.rows[0];
  ok((await get({ t: "check", sc: "s2", cls: "8X2", name: ada.name, code: ada.code })).ok, "Ada signs in at her school");
  ok(!(await get({ t: "check", cls: "8X2", name: ada.name, code: ada.code })).ok, "Ada's code doesn't work at the first school");
  // staff in the second school, and what they may do
  r = await post(Object.assign({ t: "accounts", accounts: [{ user: "tea", name: "Ms Tea", role: "teacher", key: "teach1234" }, { user: "lea", name: "Mr Lea", role: "leader", key: "lead12345" }, { user: "badmin", name: "Beta admin", role: "admin", email: "admin@beta.example" }] }, A2), "s2");
  ok(r.ok && r.accounts.some((a) => a.role === "admin"), "s2 admin adds a teacher and a leader (and stays admin)");
  const T2 = { user: "tea", key: "teach1234" }, L2 = { user: "lea", key: "lead12345" };
  r = await post(Object.assign({ t: "accounts", accounts: [{ user: "x", role: "teacher", key: "aaaa11112" }] }, T2), "s2"); ok(!r.ok, "a teacher can't change staff accounts");
  r = await post(Object.assign({ t: "accounts", owners: { "8X2": "tea" }, accounts: [{ user: "tea", name: "Ms Tea", role: "teacher" }, { user: "lea", name: "Mr Lea", role: "leader" }, { user: "badmin", name: "Beta admin", role: "admin", email: "admin@beta.example" }] }, A2), "s2");
  ok(r.ok && r.owners["8X2"] === "tea", "8X2 given to Ms Tea");
  r = await post(Object.assign({ t: "setcode", cls: "8X2", name: ada.name, code: "zz9911" }, T2), "s2"); ok(!r.ok, "new school: a teacher can't change codes without permission");
  r = await post(Object.assign({ t: "perms", roles: { teacher: { students: 1 } }, people: {} }, A2), "s2"); ok(r.ok, "s2 admin lets teachers manage students");
  r = await post(Object.assign({ t: "setcode", cls: "8X2", name: ada.name, code: "zz9911" }, T2), "s2"); ok(r.ok, "now the teacher can change her class's codes");
  r = await post(Object.assign({ t: "perms", roles: { teacher: { students: 1 } }, people: { tea: { students: 0 } } }, A2), "s2"); ok(r.ok, "but not this one teacher (per person)");
  r = await post(Object.assign({ t: "setcode", cls: "8X2", name: ada.name, code: "zz9912" }, T2), "s2"); ok(!r.ok, "a person's setting beats the role's");
  r = await post(Object.assign({ t: "setcode", cls: "8X2", name: ada.name, code: "zz9913" }, L2), "s2"); ok(!r.ok, "a leader can't either, without permission");
  r = await post(Object.assign({ t: "perms", roles: { leader: { students: 1 } }, people: { tea: { students: 0 } } }, A2), "s2");
  r = await post(Object.assign({ t: "setcode", cls: "8X2", name: ada.name, code: "zz9914" }, L2), "s2"); ok(r.ok, "a leader with permission can");
  const p1 = await get(Object.assign({ t: "perms" }, J)); ok(p1.ok && p1.perms.roles.teacher.students === 1 && !p1.perms.people.tea, "first school's permissions untouched (teachers keep what they had)");
  // settings in levels
  let st1 = (await get({ t: "settings" })).settings, st2 = (await get({ t: "settings", sc: "s2" })).settings;
  ok(st1.gapF === 70 && st2.gapF === 70 && st1.effort === 20, "company defaults apply to both schools");
  r = await post(Object.assign({ t: "settings", gapF: 60, effort: 30 }, A2), "s2"); ok(r.ok && r.settings.gapF === 60 && r.settings.effort === 30, "s2 sets its own Mind the Gap and effort thresholds");
  st1 = (await get({ t: "settings" })).settings; ok(st1.gapF === 70 && st1.effort === 20, "first school unchanged");
  r = await post(Object.assign({ t: "co", op: "defaults", defaults: { gapF: 75, effort: 25 } }, J)); ok(r.ok, "company changes its defaults");
  st1 = (await get({ t: "settings" })).settings; st2 = (await get({ t: "settings", sc: "s2" })).settings;
  ok(st1.gapF === 75 && st2.gapF === 60 && st2.effort === 30, "a school's own value beats the company default");
  r = await post(Object.assign({ t: "co", op: "locks", locks: { gap: 1 } }, J));
  st2 = (await get({ t: "settings", sc: "s2" })).settings; ok(st2.gapF === 75 && st2.locks.gap, "a company lock beats the school");
  r = await post(Object.assign({ t: "settings", gapF: 50 }, A2), "s2"); ok(r.settings.gapF === 75 && r.settings.school.gapF === 60, "a locked setting can't be changed by the school");
  r = await post(Object.assign({ t: "gapthr", cls: "8X2", f: 40 }, T2), "s2"); ok(!r.ok, "nor by a teacher");
  await post(Object.assign({ t: "co", op: "locks", locks: {} }, J));
  r = await post(Object.assign({ t: "gapthr", cls: "8X2", f: 40 }, T2), "s2"); ok(!r.ok, "a teacher needs permission to set her class's thresholds");
  await post(Object.assign({ t: "perms", roles: { teacher: { "set:gap": 1 } }, people: {} }, A2), "s2");
  r = await post(Object.assign({ t: "gapthr", cls: "8X2", f: 40 }, T2), "s2"); ok(r.ok && r.thr.f === 40, "with permission she can");
  // support mode and the action log
  r = await post(Object.assign({ t: "setcode", cls: "8X2", name: ada.name, code: "cc7788" }, J), "s2"); ok(r.ok, "company fixes a code inside s2 (support)");
  let lg = await get(Object.assign({ t: "colog", sc: "s2" }, A2)); ok(lg.ok && lg.rows.length === 1 && lg.rows[0].t === "setcode" && /Ada/.test(lg.rows[0].what), "s2 admin sees the company's change in the log");
  lg = await get(Object.assign({ t: "colog", sc: "s2" }, T2)); ok(!lg.ok, "teachers can't read the log");
  await post(Object.assign({ t: "setcode", cls: "8X2", name: "Brown, Zoe", code: "dd7788" }, J));
  lg = await get(Object.assign({ t: "colog" }, J)); ok(lg.ok && lg.rows.length === 0, "nothing logged in the company's own school");
  // export
  r = await post(Object.assign({ t: "export" }, A2), "s2"); ok(r.ok && r.zip && Buffer.from(r.zip, "base64").includes(Buffer.from("Lovelace")) && !Buffer.from(r.zip, "base64").includes(Buffer.from("Brown")), "s2 exports only its own records");
  // storage really is apart
  const sh = await H("sheets"), files = Object.keys(sh).filter((k) => k.startsWith("JW Maths records"));
  ok(files.length === 2, "two records files");
  const tree = await H("tree"); ok(tree.includes("SucceedEd schools/s2/JW Maths hand-ins/JW Maths records") && tree.includes("JW Maths hand-ins/JW Maths records"), "s2's files sit in its own folder");
  const props = await H("props"); ok(props["S|s2|ACCOUNTS"] && props.ACCOUNTS === undefined, "s2's staff kept apart from the first school's");
  // the subscription ends
  r = await post(Object.assign({ t: "co", op: "off", sc: "s1" }, J)); ok(!r.ok, "the company's own school can't be switched off");
  r = await post(Object.assign({ t: "co", op: "off", sc: "s2" }, J)); ok(r.ok, "company ends s2's subscription");
  w = await get(Object.assign({ t: "whoami", sc: "s2" }, A2)); ok(!w.ok && w.error === "school off", "s2's staff can't sign in");
  ok(!(await get({ t: "check", sc: "s2", cls: "8X2", name: ada.name, code: "cc7788" })).ok, "nor its students");
  ok((await get(Object.assign({ t: "codes", sc: "s2" }, J))).ok, "the company still can (to export on request)");
  r = await post(Object.assign({ t: "co", op: "on", sc: "s2" }, J)); w = await get(Object.assign({ t: "whoami", sc: "s2" }, A2)); ok(w.ok, "renewing restores everything");
  await post(Object.assign({ t: "co", op: "off", sc: "s2" }, J));
  await H("days", { days: 89 }); await H("run", { fn: "hostingCheck" }); ok(!(await H("props"))["SCHOOLS"].includes('"deleted"'), "after 89 days the data is still kept");
  await H("days", { days: 2 }); await H("run", { fn: "hostingCheck" });
  const pr2 = await H("props"); ok(JSON.parse(pr2.SCHOOLS).s2.deleted && !Object.keys(pr2).some((k) => k.startsWith("S|s2|")), "after 90 days s2's settings and staff are deleted");
  const tree2 = await H("tree"); ok(!tree2.some((x) => x.startsWith("SucceedEd schools/s2/")) && tree2.includes("JW Maths hand-ins/JW Maths records"), "s2's files are gone; the first school's stay");
  const mail = await H("mail"); ok(mail.some((m) => /admin@beta\.example/.test(m[0])) && mail.some((m) => /deleted/.test(m[1]) && !/beta/.test(m[0])), "s2's admin and the company are told");
  ok((await get({ t: "classes" })).classes["8X2"].join() === "Brown, Zoe", "first school still fine");
  console.log(`\n${n - fails}/${n} passed`); process.exit(fails ? 1 : 0);
})();
