// The wrappers every later server function must use (step 4 onwards).
//   schoolRequest: the student and staff sites. Verifies the Firebase sign-in, then runs the handler in a transaction
//     that starts with start_request(account): the school, role and person come from the account alone. The handler
//     gets them as ctx and never sees a school id from the request. Company accounts are refused (start_request).
//   consoleRequest: the company console. Verifies the sign-in, requires the second step (an authenticator-app code),
//     then console_request(account): company accounts only, within 8 hours, 30 minutes idle. School accounts refused.
import { NotSignedIn } from "./db.js";
import { send, bodyOf, bearer } from "./http.js";
import { validDevice } from "./network.js";
import { removeMarked } from "./live.js";

// thrown by a handler to turn a request down: the transaction is rolled back and the page gets this status and reason
export class Refused extends Error {
  constructor(status, reason) {
    super(`Refused (${reason}).`);
    this.status = status;
    this.reason = reason;
  }
}

async function verified(auth, req) {
  const token = bearer(req);
  if (!token) throw new NotSignedIn("not-signed-in");
  let d;
  try {
    d = await auth.verifyIdToken(token, false);
  } catch {
    throw new NotSignedIn("bad-token");
  }
  if (!d.auth_time || d.firebase?.tenant) throw new NotSignedIn("bad-token");
  return d;
}

function refuse(res, e) {
  if (e instanceof NotSignedIn) {
    const status = ["not-signed-in", "bad-token", "expired", "signed-out", "idle", "no-account"].includes(e.reason) ? 401 : 403;
    return send(res, status, { ok: false, error: e.reason });
  }
  if (e.code === "55P03") return send(res, 503, { ok: false, error: "busy" }); // waited too long for someone else's change
  if (e instanceof Refused) return send(res, e.status, { ok: false, error: e.reason });
  console.error(e);
  return send(res, 500, { ok: false, error: "server" });
}

// handler({ ctx, db, input }) -> the reply. input is the request's own data (body and query), for the handler's own
// use (a lesson id, a page number); it is never where the school, role or person come from.
// after(fn): fn runs once the transaction has been saved, and not at all if it fails (for tidying up files that the
// database no longer points to). If fn itself fails, it is logged and the reply still goes out.
// undo(fn): the other way round: fn runs only if the transaction fails.
// post: true: the request changes something, so only POST is accepted. If it changed who may use a live lesson, whoever
// made it, their live-lesson passes are removed before the reply goes out.
// hold: true: only for giving a live-lesson pass (db.js).
// now(): the time, in milliseconds. Tests give their own clock.
export function schoolRequest({ db, auth, files, live, now = Date.now }, handler, { post = false, hold = false } = {}) {
  return async (req, res) => {
    const undone = [];
    try {
      if (post && req.method !== "POST") throw new Refused(405, "method");
      const later = [];
      let marked = false;
      const d = await verified(auth, req);
      const out = await db.withAccount({ uid: d.uid, authTime: new Date(d.auth_time * 1000) },
        async (ctx, q) => {
          // which device a staff account is on, to flag one that may be shared (never to refuse anything)
          const device = req.headers?.["x-device"];
          if (ctx.kind === "staff" && validDevice(device)) {
            await q.query("select staff_device_seen($1, $2)", [device, String(req.headers["user-agent"] || "").replaceAll("\0", "").slice(0, 200)]);
          }
          const reply = await handler({ ctx, db: q, files, live, now, after: (fn) => later.push(fn), undo: (fn) => undone.push(fn), input: { ...(req.query || {}), ...bodyOf(req) } });
          if (post && live) marked = (await q.query("select exists (select 1 from live_passes where remove_since is not null) as yes")).rows[0].yes;
          return reply;
        }, { hold });
      if (marked) later.unshift(() => removeMarked({ db, live }));
      for (const fn of later) await fn().catch((e) => console.error("after a saved request:", e));
      return send(res, 200, { ok: true, ...out });
    } catch (e) {
      for (const fn of undone) await fn().catch((x) => console.error("after a failed request:", x));
      return refuse(res, e);
    }
  };
}

// secondFactors: which second steps count (the agreed one is an authenticator app: "totp")
export function consoleRequest({ db, auth, config = {} }, handler) {
  const allowed = config.consoleSecondFactors || ["totp"];
  return async (req, res) => {
    try {
      const d = await verified(auth, req);
      const factor = d.firebase?.sign_in_second_factor || null;
      const out = await db.withConsole(
        { uid: d.uid, authTime: new Date(d.auth_time * 1000), secondStep: !!factor && allowed.includes(factor) },
        (ctx, q) => handler({ ctx, db: q, input: { ...(req.query || {}), ...bodyOf(req) } }));
      return send(res, 200, { ok: true, ...out });
    } catch (e) {
      return refuse(res, e);
    }
  };
}
