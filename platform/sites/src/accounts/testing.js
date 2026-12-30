// Signing in on the testing site while ks-learn-dev has no server. Nobody real can sign in here: it offers made-up teachers,
// and gives the answers the real server gave for them, recorded on the test data (scripts/record.js). Only the dates move, by
// whole weeks, so this week always looks like this week. local.js and server.js have the same five things.
import recorded from "../../testing/answers.json";
import { monday, weeksOn } from "../shared/time.js";
import { Problem } from "../shared/problem.js";

const KEPT = "testing-site-teacher";
const kept = { get: () => { try { return sessionStorage.getItem(KEPT); } catch { return null; } }, set: (id) => { try { id ? sessionStorage.setItem(KEPT, id) : sessionStorage.removeItem(KEPT); } catch { /* signs in again next time */ } } };
let who = recorded.teachers[kept.get()] ? kept.get() : null, tell = () => {};

export const about = "This is the testing site. It has no real accounts yet, so choose a made-up teacher. Every name on it is made up.";
export const ways = Object.entries(recorded.teachers).map(([id, t]) => ({ id, label: t.name, detail: t.detail }));

export function watch(fn) { tell = fn; fn(!!who); }
export async function signIn(id) { who = id; kept.set(id); tell(true); }
export async function signOut() { who = null; kept.set(null); tell(false); }

export async function ask(path) {
  const answer = who && recorded.teachers[who].answers[path];
  if (!answer) throw new Problem(who ? 404 : 401, who ? "not-found" : "not-signed-in");
  const weeks = Math.round((monday(Date.now()) - Date.parse(recorded.monday)) / (7 * 864e5));
  return JSON.parse(JSON.stringify(answer), (_, v) => (typeof v === "string" && /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(v) ? weeksOn(v, weeks) : v));
}
