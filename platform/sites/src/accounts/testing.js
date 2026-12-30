// Signing in on the testing site while ks-learn-dev has no server. Nobody real can sign in here: it offers made-up teachers,
// and gives the answers the real server gave for them, recorded on the test data (scripts/record.js). Only the dates move, by
// whole weeks, so this week always looks like this week. The one thing it keeps is which replies have been opened, until the
// tab is closed. local.js and server.js have the same six things.
import recorded from "../../testing/answers.json";
import { monday, weeksOn } from "../shared/time.js";
import { Problem } from "../shared/problem.js";

const KEPT = "testing-site-teacher", OPENED = "testing-site-opened";
const kept = { get: (key) => { try { return sessionStorage.getItem(key); } catch { return null; } }, set: (key, v) => { try { v ? sessionStorage.setItem(key, v) : sessionStorage.removeItem(key); } catch { /* starts again next time */ } } };
const opened = new Set((kept.get(OPENED) ?? "").split(",").filter(Boolean));
let who = recorded.teachers[kept.get(KEPT)] ? kept.get(KEPT) : null, tell = () => {};

export const about = "This is the testing site. It has no real accounts yet, so choose a made-up teacher. Every name on it is made up.";
export const ways = Object.entries(recorded.teachers).map(([id, t]) => ({ id, label: t.name, detail: t.detail }));

export function watch(fn) { tell = fn; fn(!!who); }
export async function signIn(id) { who = id; kept.set(KEPT, id); tell(true); }
export async function signOut() { who = null; kept.set(KEPT, null); tell(false); }

export async function ask(path, body = {}) {
  if (who && path === "/notes/reply-opened") { opened.add(body.reply); kept.set(OPENED, [...opened].join()); return { ok: true }; }
  const answer = who && recorded.teachers[who].answers[path];
  if (!answer) throw new Problem(who ? 404 : 401, who ? "not-found" : "not-signed-in");
  const weeks = Math.round((monday(Date.now()) - Date.parse(recorded.monday)) / (7 * 864e5));
  const said = JSON.parse(JSON.stringify(answer), (_, v) => (typeof v === "string" && /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(v) ? weeksOn(v, weeks) : v));
  for (const r of said.replies ?? []) if (r.new && opened.has(r.id)) { r.new = false; said.newReplies--; }
  return said;
}
