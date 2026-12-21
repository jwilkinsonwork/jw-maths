// Everything the functions need, built from settings. index.js (Cloud Functions) and the tests both use it.
import { codeSignInHandler } from "./codeSignIn.js";
import { staffCheck } from "./staffCheck.js";
import { schoolRequest, consoleRequest } from "./requests.js";
import { send } from "./http.js";
import * as examples from "./examples.js";

export function buildApp({ db, auth, config = {}, sleep }) {
  const routes = {
    "/me": schoolRequest({ db, auth }, examples.me),
    "/my-sign-ins": schoolRequest({ db, auth }, examples.mySignIns),
    "/report-error": schoolRequest({ db, auth }, examples.reportError),
  };
  const consoleRoutes = {
    "/me": consoleRequest({ db, auth, config }, examples.consoleMe),
  };
  const router = (table) => (req, res) => {
    const path = String(req.path || req.url || "").split("?")[0].replace(/^\/(api|console)(?=\/)/, "");
    const h = table[path];
    return h ? h(req, res) : send(res, 404, { ok: false, error: "not-found" });
  };
  return {
    codeSignIn: codeSignInHandler({ db, auth, config, sleep }),
    staff: staffCheck({ db }),
    api: router(routes),
    console: router(consoleRoutes),
  };
}

export function configFromEnv(env = process.env) {
  return {
    trustedProxyHops: Number(env.TRUSTED_PROXY_HOPS ?? 1),
    consoleSecondFactors: String(env.CONSOLE_SECOND_FACTORS || "totp").split(",").map((s) => s.trim()).filter(Boolean),
  };
}
