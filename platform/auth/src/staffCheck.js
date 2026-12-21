// Firebase's blocking checks: they run inside every sign-in, before Firebase hands out a token.
//   beforeCreate: refuses to make an account for anyone who isn't a staff member or company user (no tie yet).
//   beforeSignIn: the same check, and a good first sign-in ties the staff row (or company user) to the account.
// Google and Microsoft are handled the same way. The email must match a staff row AND the account must come from
// that school's own Google Workspace domain (Google's "hd") or Microsoft tenant ("tid"), read from the provider's
// own sign-in token, which Firebase passes in (the functions are deployed with idToken: true).
// The Google or Microsoft account's own permanent id (Google "sub", Microsoft "oid") is recorded at the first good
// sign-in and checked every time: Firebase can fold a different Google account with the same email into an existing
// sign-in account, and this keeps "after that only that account works" true.
// Code sign-ins (stu_<id>, par_<id>) are made only by codeSignIn, so they pass straight through.
import { HttpsError } from "firebase-functions/v2/identity";

const CODE_ACCOUNT = /^(stu|par)_s[a-z0-9]{8}$/;
const PROVIDERS = { "google.com": "google", "microsoft.com": "microsoft" };

// the claims of the provider's own token (it arrives inside Firebase's signed event, so it isn't checked again here)
export function tokenClaims(jwt) {
  if (typeof jwt !== "string") return {};
  const part = jwt.split(".")[1];
  if (!part) return {};
  try {
    return JSON.parse(Buffer.from(part, "base64url").toString("utf8")) || {};
  } catch {
    return {};
  }
}

function providerOf(event) {
  const m = event.credential?.signInMethod || event.credential?.providerId || event.additionalUserInfo?.providerId || "";
  return { method: m, provider: PROVIDERS[m] || null };
}

// what the database needs to decide, from the event
export function signInFacts(event) {
  const user = event.data || {};
  const { method, provider } = providerOf(event);
  const claims = tokenClaims(event.credential?.idToken);
  const profile = event.additionalUserInfo?.profile || {};
  let org = null;
  let accountId = null;
  let email = user.email || claims.email || null;
  let emailVerified = !!user.emailVerified;
  if (provider === "google") {
    org = claims.hd || profile.hd || null;
    accountId = claims.sub || profile.sub || null;
    emailVerified = emailVerified || claims.email_verified === true;
  } else if (provider === "microsoft") {
    org = claims.tid || profile.tid || null;
    accountId = claims.oid || profile.oid || null; // oid: the person in their tenant (sub differs per app)
    email = email || claims.preferred_username || null;
  }
  return { uid: user.uid, method, provider, email, emailVerified, org, accountId, network: event.ipAddress || null, browser: event.userAgent || null };
}

export function staffCheck({ db }) {
  async function check(event, bind) {
    const user = event.data || {};
    const facts = signInFacts(event);
    // a code sign-in: only our own code sign-in makes these accounts (custom tokens), with no provider
    if (CODE_ACCOUNT.test(user.uid || "") && !(user.providerData || []).length && !facts.provider) return {};
    if (!facts.provider) {
      throw new HttpsError("permission-denied", "not-allowed");
    }
    const r = await db.staffSignIn({ ...facts, provider: facts.provider, bind });
    if (r.outcome !== "ok") throw new HttpsError("permission-denied", r.outcome);
    return {};
  }
  return {
    beforeCreate: (event) => check(event, false),
    beforeSignIn: (event) => check(event, true),
  };
}
