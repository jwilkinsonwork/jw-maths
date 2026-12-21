// Cloud Storage: one folder per school, then what the file is, then the student.
//   <school>/saves/<student>/<lesson>/<random>.json   lesson saves over 1 MB
//   <school>/books/<student>/<lesson>/<random>.html   a hand-in's (or in-progress copy's) book page
//   <school>/books/<student>/<lesson>/<random>.json   the answers handed in with it
//   <school>/handwriting/<student>/...
// The database rules don't cover files, so every path is built from, or checked against, the signed-in account's school.
import { randomUUID } from "node:crypto";

const PER_STUDENT = ["saves", "books", "handwriting"];

export function makeFiles(bucket) {
  const inSchool = (schoolId, path) => {
    if (!schoolId || !String(path).startsWith(`${schoolId}/`)) throw new Error("A file outside the school's own folder.");
    return bucket().file(path);
  };
  const savePath = (schoolId, studentId, lessonId) => `${schoolId}/saves/${studentId}/${lessonId}/${randomUUID()}.json`;
  const bookPath = (schoolId, studentId, lessonId, ext) => `${schoolId}/books/${studentId}/${lessonId}/${randomUUID()}.${ext}`;
  return {
    // each save gets a new file, never written over: the old one goes only after the database points to the new one
    async putSave(schoolId, studentId, lessonId, work) {
      const path = savePath(schoolId, studentId, lessonId);
      await inSchool(schoolId, path).save(JSON.stringify(work), { resumable: false, contentType: "application/json" });
      return path;
    },
    async getSave(schoolId, path) {
      return JSON.parse((await inSchool(schoolId, path).download())[0].toString("utf8"));
    },
    async copySave(schoolId, path, studentId, lessonId) {
      const to = savePath(schoolId, studentId, lessonId);
      await inSchool(schoolId, path).copy(inSchool(schoolId, to));
      return to;
    },
    // a hand-in's book page, and the answers handed in. Kept exactly as sent: whoever shows a book page must clean it and
    // use a sandboxed frame, as today's books page does (it comes from a student's device).
    async putBook(schoolId, studentId, lessonId, html) {
      const path = bookPath(schoolId, studentId, lessonId, "html");
      await inSchool(schoolId, path).save(html, { resumable: false, contentType: "text/html; charset=utf-8" });
      return path;
    },
    async putHandedIn(schoolId, studentId, lessonId, work) {
      const path = bookPath(schoolId, studentId, lessonId, "json");
      await inSchool(schoolId, path).save(JSON.stringify(work), { resumable: false, contentType: "application/json" });
      return path;
    },
    // null when the file isn't there (or hasn't been moved from Drive yet)
    async getBook(schoolId, path) {
      if (!path || path.startsWith("drive:")) return null;
      try {
        return (await inSchool(schoolId, path).download())[0].toString("utf8");
      } catch (e) {
        if (e.code === 404) return null;
        throw e;
      }
    },
    async remove(schoolId, path) {
      await inSchool(schoolId, path).delete({ ignoreNotFound: true });
    },
    // Call these after the database rows are gone (as with src/accounts.js). Steps 6 and 7 call them.
    async deleteStudentFiles(schoolId, studentId) {
      if (!schoolId || !/^s[a-z0-9]{8}$/.test(studentId || "")) throw new Error("Which student's files?");
      for (const kind of PER_STUDENT) await bucket().deleteFiles({ prefix: `${schoolId}/${kind}/${studentId}/` });
    },
    async deleteSchoolFiles(schoolId) {
      if (!schoolId || schoolId.includes("/")) throw new Error("Which school's files?");
      await bucket().deleteFiles({ prefix: `${schoolId}/` });
    },
  };
}
