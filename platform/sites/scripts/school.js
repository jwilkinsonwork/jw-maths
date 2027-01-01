// The real server with the made-up school (platform/auth/test/), for this folder's scripts and tests. Needs the emulators and
// PostgreSQL: run what uses it through `npm run local`, `npm run record` or `npm run test:server`.
import { start, signInWithProvider, googleClaims } from "../../auth/test/harness.js";
import { homeSchool, TEACHERS, HD } from "../../auth/test/home_school.js";

export const PATHS = ["/me", "/home/teacher", "/home/find"]; // everything the staff site asks for

export async function school(monday, now = () => Date.now()) {
  const t = await start({ now });
  await homeSchool(t.admin, { monday });
  return t;
}

// What the server says to each made-up teacher, for the testing site: { monday, teachers: { five: { name, detail, answers, taught } } }
// taught: "Mark as taught" for each class's next lesson, { class id: { lesson, not, online, paper } }: before, and with each choice
export async function answers(t, monday) {
  const teachers = {};
  for (const [id, detail] of [["five", "Five classes"], ["one", "One class"], ["none", "No classes yet"]]) {
    const { name, email } = TEACHERS[id], { idToken } = await signInWithProvider("google", googleClaims(`${email.split("@")[0]}-school`, email, HD)), got = {}, taught = {};
    const say = async (path, body = {}) => {
      const r = await t.request(`/api${path}`, { token: idToken, body });
      if (r.status !== 200) throw new Error(`${path} as ${name}: ${r.status} ${JSON.stringify(r.json)}`);
      return r.json;
    };
    for (const path of PATHS) got[path] = await say(path);
    for (const c of got["/home/teacher"].classes.filter((c) => c.next)) {
      const of = { cls: c.id, lesson: c.next.id }, press = async (path, body) => { const { students, taught: was, ...rest } = await say(path, { ...of, ...body }); return { ...rest, taught: was && { how: was.how } }; }; // without what the page doesn't show, or the moment it was pressed
      taught[c.id] = { lesson: c.next.id, not: await press("/taught/lesson"), online: await press("/taught/button", { taught: true, paper: false }), paper: await press("/taught/button", { taught: true, paper: true }) };
      await say("/taught/button", { ...of, taught: false });
    }
    got["/me"].person = id; // the one thing that's different every time
    teachers[id] = { name, detail, answers: got, taught };
  }
  return { about: "What the real server said to these made-up teachers, on the test data: npm run record. Not written by hand.", monday: new Date(monday).toISOString(), teachers };
}
export const RECORDED = Date.parse("2027-01-11T08:00:00Z"); // the Monday the recording is set in: the site moves its dates to this week
