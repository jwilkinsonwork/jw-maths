// Students and parents: POST { code, device } -> a Firebase sign-in token for stu_<student id> or par_<student id>.
// The code alone finds the school. The wrong-guess limits, the checks and the log are in the database (code_sign_in).
import { clientNetwork, newDevice, validDevice } from "./network.js";
import { send, bodyOf, sleep as realSleep } from "./http.js";

// what the page is told, by outcome (the page words it; the wording is J's to approve)
const STATUS = {
  ok: 200,
  wrong: 401,
  empty: 400,
  wait: 429,
  "device-locked": 429,
  "network-locked": 429,
  "school-off": 403,
  left: 403,
  "parent-off": 403,
};

export function codeSignInHandler({ db, auth, config = {}, sleep = realSleep }) {
  return async (req, res) => {
    if (req.method !== "POST") return send(res, 405, { ok: false, outcome: "method" });
    const body = bodyOf(req);
    const code = typeof body.code === "string" ? body.code.slice(0, 200) : "";
    const device = validDevice(body.device) ? body.device : newDevice();
    const network = clientNetwork(req, config.trustedProxyHops ?? 1);
    const browser = String(req.headers?.["user-agent"] || "").slice(0, 200);

    const r = await db.codeSignIn(code, device, network, browser);
    if (r.slow_seconds > 0) await sleep(r.slow_seconds * 1000); // a network with many wrong tries: every try waits
    if (r.outcome !== "ok") {
      const wait = r.wait_seconds ?? null;
      return send(res, STATUS[r.outcome] || 403, { ok: false, outcome: r.outcome, wait, device },
        wait ? { "Retry-After": String(wait) } : {});
    }

    const uid = `${r.kind === "parent" ? "par" : "stu"}_${r.student_id}`;
    const token = await auth.createCustomToken(uid);
    if (r.kind === "student") {
      // "Signed in" for the staff Sign-ins report, as today. Written as the student who just signed in: the school
      // comes from start_request, like every other request.
      await db.withAccount({ uid, authTime: new Date() }, (ctx, q) => q.query(
        `insert into sign_ins (school_id, student_id, class_id, what)
         select app_school_id(), $1, (select e.class_id from enrolments e
                                       where e.student_id = $1 and e.until_at is null order by e.from_at desc limit 1), 'Signed in'`,
        [ctx.personId]));
    }
    return send(res, 200, { ok: true, kind: r.kind, token, device });
  };
}
