// Cloud Functions (2nd gen, London) for sign-in (build step 3).
//   codeSignIn     students and parents: code -> sign-in token
//   beforeCreate,  Firebase's blocking checks for Google and Microsoft sign-ins (staff and the company account)
//   beforeSignIn
//   api            school requests: saving, loading and handing in a lesson (/api/lesson/...), the student's book
//                  (/api/book/...), what counts as complete, Mind the Gap, strengths, due dates, unit tests
//                  (/api/test/...), and step 3's examples (/api/me ...)
//   consoleApi     example company console request (/console/me). Its own function with its own database login:
//                  it gets COMPANY_DATABASE_URL only, and the school functions get APP_DATABASE_URL only.
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getStorage } from "firebase-admin/storage";
import { setGlobalOptions } from "firebase-functions/v2";
import { onRequest } from "firebase-functions/v2/https";
import { beforeUserCreated, beforeUserSignedIn } from "firebase-functions/v2/identity";
import { defineSecret } from "firebase-functions/params";
import { makeDb } from "./src/db.js";
import { buildApp, configFromEnv } from "./src/app.js";
import { makeFiles } from "./src/files.js";

setGlobalOptions({ region: "europe-west2" });
initializeApp();

const APP_DATABASE_URL = defineSecret("APP_DATABASE_URL");         // a login in platform_app
const COMPANY_DATABASE_URL = defineSecret("COMPANY_DATABASE_URL"); // a login in platform_company

let schoolApp = null;
let consoleApp = null;
const school = () => (schoolApp ||= buildApp({ db: makeDb({ appUrl: APP_DATABASE_URL.value() }), auth: getAuth(), files: makeFiles(() => getStorage().bucket(process.env.FILES_BUCKET || undefined)), config: configFromEnv() }));
const companyConsole = () => (consoleApp ||= buildApp({ db: makeDb({ companyUrl: COMPANY_DATABASE_URL.value() }), auth: getAuth(), config: configFromEnv() }));

export const codeSignIn = onRequest({ secrets: [APP_DATABASE_URL] }, (req, res) => school().codeSignIn(req, res));
// a hand-in can carry a book page of up to 15 million characters, so: more memory, and fewer requests at once on each
// server (Google adds servers as needed). To be retuned in the load test (step 8).
export const api = onRequest({ secrets: [APP_DATABASE_URL], memory: "1GiB", concurrency: 20 }, (req, res) => school().api(req, res));
export const consoleApi = onRequest({ secrets: [COMPANY_DATABASE_URL] }, (req, res) => companyConsole().console(req, res));

// idToken: true passes the provider's own sign-in token in, so the checks can read Google's hd and Microsoft's tid
export const beforeCreate = beforeUserCreated({ idToken: true, secrets: [APP_DATABASE_URL] }, (event) => school().staff.beforeCreate(event));
export const beforeSignIn = beforeUserSignedIn({ idToken: true, secrets: [APP_DATABASE_URL] }, (event) => school().staff.beforeSignIn(event));
