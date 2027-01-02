// Everything the functions need, built from settings. index.js (Cloud Functions) and the tests both use it.
import { codeSignInHandler } from "./codeSignIn.js";
import { staffCheck } from "./staffCheck.js";
import { schoolRequest, consoleRequest } from "./requests.js";
import { send } from "./http.js";
import * as examples from "./examples.js";
import * as lessons from "./lessons.js";
import * as handins from "./handins.js";
import * as book from "./book.js";
import * as completion from "./completion.js";
import * as settings from "./settings.js";
import * as gap from "./gap.js";
import * as strengths from "./strengths.js";
import * as due from "./due.js";
import * as doNow from "./doNow.js";
import * as tests from "./tests.js";
import * as testViews from "./testViews.js";
import * as liveLessons from "./liveLessons.js";
import * as taught from "./taught.js";
import * as attendance from "./attendance.js";
import * as dontCount from "./dontCount.js";
import * as marking from "./marking.js";
import * as boards from "./boards.js";
import * as leaving from "./leaving.js";
import * as home from "./home.js";
import * as notes from "./notes.js";
import * as levels from "./levels.js";
import * as permissions from "./permissions.js";

export function buildApp({ db, auth, files, live, config = {}, sleep, now }) {
  const school = { db, auth, files, live, now };
  const routes = {
    "/me": schoolRequest({ db, auth }, examples.me),
    "/my-sign-ins": schoolRequest({ db, auth }, examples.mySignIns),
    "/report-error": schoolRequest({ db, auth }, examples.reportError),
    "/lesson/load": schoolRequest(school, lessons.load),
    "/lesson/save": schoolRequest(school, lessons.save, { post: true }),
    "/lesson/copies": schoolRequest(school, lessons.copies),
    "/lesson/copy": schoolRequest(school, lessons.copy),
    "/lesson/recover": schoolRequest(school, lessons.recover, { post: true }),
    "/lesson/in-progress": schoolRequest(school, handins.inProgress, { post: true }),
    "/lesson/hand-in": schoolRequest(school, handins.handIn, { post: true }),
    "/lesson/hand-in-for": schoolRequest(school, handins.handInFor, { post: true }),
    "/lesson/left": schoolRequest(school, leaving.add, { post: true }),
    "/lesson/left/list": schoolRequest(school, leaving.list),
    "/book/lessons": schoolRequest(school, book.lessons),
    "/book/unit": schoolRequest(school, book.unit),
    "/book/page": schoolRequest(school, book.page),
    "/book/marking": schoolRequest(school, marking.book),
    "/completion/student": schoolRequest(school, completion.student),
    "/completion/class": schoolRequest(school, completion.classStatuses),
    "/completion/settings": schoolRequest(school, settings.view),
    "/completion/settings/change": schoolRequest(school, settings.change, { post: true }),
    "/gap/list": schoolRequest(school, gap.list),
    "/gap/next": schoolRequest(school, gap.next, { post: true }),
    "/gap/answer": schoolRequest(school, gap.answer, { post: true }),
    "/gap/remove": schoolRequest(school, gap.remove, { post: true }),
    "/gap/class": schoolRequest(school, gap.classView),
    "/gap/level": schoolRequest(school, gap.setLevel, { post: true }),
    "/gap/flagged": schoolRequest(school, gap.flagged),
    "/gap/flagged/add": schoolRequest(school, gap.addFlagged, { post: true }),
    "/gap/settings": schoolRequest(school, settings.gapView),
    "/gap/settings/change": schoolRequest(school, settings.gapChange, { post: true }),
    "/strengths/student": schoolRequest(school, strengths.student),
    "/strengths/class": schoolRequest(school, strengths.classView),
    "/strengths/judge": schoolRequest(school, strengths.judge, { post: true }),
    "/due/student": schoolRequest(school, due.student),
    "/due/class": schoolRequest(school, due.classView),
    "/due/change": schoolRequest(school, due.change, { post: true }),
    "/do-now": schoolRequest(school, doNow.get, { post: true }),
    "/do-now/change": schoolRequest(school, doNow.change, { post: true }),
    "/do-now/class": schoolRequest(school, doNow.classView),
    "/do-now/retaught": schoolRequest(school, doNow.retaught, { post: true }),
    "/do-now/settings": schoolRequest(school, settings.doNowView),
    "/do-now/settings/change": schoolRequest(school, settings.doNowChange, { post: true }),
    "/school/settings": schoolRequest(school, settings.schoolView),
    "/school/settings/change": schoolRequest(school, settings.schoolChange, { post: true }),
    "/permissions": schoolRequest(school, permissions.view),
    "/permissions/change": schoolRequest(school, permissions.change, { post: true }),
    "/levels": schoolRequest(school, levels.view),
    "/levels/class": schoolRequest(school, levels.changeClass, { post: true }),
    "/levels/students": schoolRequest(school, levels.changeStudents, { post: true }),
    "/test/units": schoolRequest(school, tests.units),
    "/test/start": schoolRequest(school, tests.start, { post: true }),
    "/test/save": schoolRequest(school, tests.save, { post: true }),
    "/test/leave": schoolRequest(school, tests.leave, { post: true }),
    "/test/carry-on": schoolRequest(school, tests.carryOn, { post: true }),
    "/test/hand-in": schoolRequest(school, tests.handIn, { post: true }),
    "/test/planning": schoolRequest(school, tests.planning),
    "/test/planning/check": schoolRequest(school, tests.planningCheck, { post: true }),
    "/test/class": schoolRequest(school, testViews.classView),
    "/test/student": schoolRequest(school, testViews.student),
    "/test/attempt": schoolRequest(school, testViews.attempt),
    "/taught/class": schoolRequest(school, attendance.classView),
    "/taught/lesson": schoolRequest(school, attendance.lessonView),
    "/taught/absent": schoolRequest(school, attendance.mark, { post: true }),
    "/taught/button": schoolRequest(school, taught.button, { post: true }),
    "/taught/dont-count": schoolRequest(school, dontCount.change, { post: true }),
    "/live/open": schoolRequest(school, liveLessons.open, { post: true, hold: true }),
    "/live/close": schoolRequest(school, liveLessons.close, { post: true }),
    "/live/cant-connect": schoolRequest(school, liveLessons.cantConnect, { post: true }),
    "/live/saved": schoolRequest(school, liveLessons.saved),
    "/live/classes": schoolRequest(school, liveLessons.classes),
    "/live/connection": schoolRequest(school, liveLessons.connection, { post: true }),
    "/marking/save": schoolRequest(school, marking.save, { post: true }),
    "/marking/saved": schoolRequest(school, marking.saved),
    "/board/save": schoolRequest(school, boards.save, { post: true }),
    "/board/saved": schoolRequest(school, boards.saved),
    "/board/open": schoolRequest(school, boards.open),
    "/board/delete": schoolRequest(school, boards.remove, { post: true }),
    "/board/always": schoolRequest(school, boards.always, { post: true }),
    "/home/teacher": schoolRequest(school, home.teacher),
    "/home/find": schoolRequest(school, home.find),
    "/notes/reply-opened": schoolRequest(school, notes.openReply, { post: true }),
    "/live/settings": schoolRequest(school, settings.liveView),
    "/live/settings/change": schoolRequest(school, settings.liveChange, { post: true }),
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
