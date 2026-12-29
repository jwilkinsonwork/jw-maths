// Cloud Functions (2nd gen, London) for sign-in (build step 3).
//   codeSignIn     students and parents: code -> sign-in token
//   beforeCreate,  Firebase's blocking checks for Google and Microsoft sign-ins (staff and the company account)
//   beforeSignIn
//   api            school requests: saving, loading and handing in a lesson (/api/lesson/...), the student's book
//                  (/api/book/...), what counts as complete, Mind the Gap, strengths, due dates, unit tests
//                  (/api/test/...), live lessons (/api/live/...), and step 3's examples (/api/me ...)
//   clearLiveLessons   midnight in London, every night: yesterday's live-lesson passes and data go, but for marking and
//                  boards that are still to be saved
//   removeLivePasses   once a minute: live-lesson passes whose owner's access has changed, if the request that changed it
//                  couldn't remove them itself
//   noticeTaughtLessons   once a minute: in school hours, which lessons are being taught (step 5, part 2)
//   saveMarking    once a minute: teachers' marking on notepads that their own page didn't get saved (step 5, part 3c)
//   saveBoards     once a minute: shared boards that have ended since a teacher saved them (step 5, part 4d)
//   clearSavedBoards   every night: saved boards from the last school year, once 31 August has passed
//   consoleApi     example company console request (/console/me). Its own function with its own database login:
//                  it gets COMPANY_DATABASE_URL only, and the school functions get APP_DATABASE_URL only.
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getStorage } from "firebase-admin/storage";
import { getDatabaseWithUrl } from "firebase-admin/database";
import { setGlobalOptions } from "firebase-functions/v2";
import { onRequest } from "firebase-functions/v2/https";
import { onSchedule } from "firebase-functions/v2/scheduler";
import { beforeUserCreated, beforeUserSignedIn } from "firebase-functions/v2/identity";
import { defineSecret } from "firebase-functions/params";
import { makeDb } from "./src/db.js";
import { buildApp, configFromEnv } from "./src/app.js";
import { makeFiles } from "./src/files.js";
import { makeLive, clearLive, removeMarked } from "./src/live.js";
import { noticeTaught } from "./src/taught.js";
import { saveMissed } from "./src/marking.js";
import { finishSaved, clearOld } from "./src/boards.js";

setGlobalOptions({ region: "europe-west2" });
initializeApp();

const APP_DATABASE_URL = defineSecret("APP_DATABASE_URL");         // a login in platform_app
const COMPANY_DATABASE_URL = defineSecret("COMPANY_DATABASE_URL"); // a login in platform_company

// the live database: this project's own, unless LIVE_DATABASE_URL names another
const liveUrl = process.env.LIVE_DATABASE_URL || JSON.parse(process.env.FIREBASE_CONFIG || "{}").databaseURL || null;
const live = makeLive({ database: () => getDatabaseWithUrl(liveUrl), url: liveUrl });

let schoolDb = null;
let schoolApp = null;
let consoleApp = null;
const forSchools = () => (schoolDb ||= makeDb({ appUrl: APP_DATABASE_URL.value() }));
const files = makeFiles(() => getStorage().bucket(process.env.FILES_BUCKET || undefined));
const school = () => (schoolApp ||= buildApp({ db: forSchools(), auth: getAuth(), files, live, config: configFromEnv() }));
const companyConsole = () => (consoleApp ||= buildApp({ db: makeDb({ companyUrl: COMPANY_DATABASE_URL.value() }), auth: getAuth(), config: configFromEnv() }));

export const codeSignIn = onRequest({ secrets: [APP_DATABASE_URL] }, (req, res) => school().codeSignIn(req, res));
// a hand-in can carry a book page of up to 15 million characters, so: more memory, and fewer requests at once on each
// server (Google adds servers as needed). To be retuned in the load test (step 8).
export const api = onRequest({ secrets: [APP_DATABASE_URL], memory: "1GiB", concurrency: 20 }, (req, res) => school().api(req, res));
export const consoleApi = onRequest({ secrets: [COMPANY_DATABASE_URL] }, (req, res) => companyConsole().console(req, res));

// idToken: true passes the provider's own sign-in token in, so the checks can read Google's hd and Microsoft's tid
export const beforeCreate = beforeUserCreated({ idToken: true, secrets: [APP_DATABASE_URL] }, (event) => school().staff.beforeCreate(event));
export const beforeSignIn = beforeUserSignedIn({ idToken: true, secrets: [APP_DATABASE_URL] }, (event) => school().staff.beforeSignIn(event));

export const clearLiveLessons = onSchedule({ schedule: "0 0 * * *", timeZone: "Europe/London", retryCount: 5, timeoutSeconds: 540 }, () => clearLive({ live }));
export const removeLivePasses = onSchedule({ schedule: "every 1 minutes", secrets: [APP_DATABASE_URL], maxInstances: 1 }, () => removeMarked({ db: forSchools(), live }));
export const noticeTaughtLessons = onSchedule({ schedule: "every 1 minutes", secrets: [APP_DATABASE_URL], maxInstances: 1 }, async () => { await noticeTaught({ db: forSchools(), live }); });
export const saveMarking = onSchedule({ schedule: "every 1 minutes", secrets: [APP_DATABASE_URL], maxInstances: 1 }, async () => { await saveMissed({ db: forSchools(), live, files }); });
export const saveBoards = onSchedule({ schedule: "every 1 minutes", secrets: [APP_DATABASE_URL], maxInstances: 1 }, async () => { await finishSaved({ db: forSchools(), live }); });
export const clearSavedBoards = onSchedule({ schedule: "20 0 * * *", timeZone: "Europe/London", retryCount: 5, secrets: [APP_DATABASE_URL] }, async () => { await clearOld({ db: forSchools() }); });
