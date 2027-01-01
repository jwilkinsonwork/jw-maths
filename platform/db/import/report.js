import { lessonName } from "../../auth/src/lessonIds.js";
import { readNames } from "../scripts/names.js";

const when = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
// what has happened to a lesson marked "Don't count it" apart from that, so J can tell whether it still counts
function sinceThen({ setBefore, setSince, noticedSince }) {
  const on = (at) => `on ${when.format(new Date(at))}`, set = setSince ? `set since, ${on(setSince)}` : "";
  if (setBefore) return `; already set ${on(setBefore)}, so it still counts`;
  if (noticedSince) return `; ${set ? `${set}, and noticed live` : "noticed live since,"} ${on(noticedSince)}, so it counts as taught from then`;
  return set && `; ${set}, so it counts as set, and not taught yet`;
}
// The import report as plain text. Rows are named by tab and sheet row number, never by a student's name.
export function reportText(r) {
  const out = [];
  const line = (s = "") => out.push(s);
  line(`Import of school ${r.school}: ${r.outcome}${r.stop ? `\n  ${r.stop}` : ""}`);
  line(`Started ${r.startedAt}. Export ${r.export ? r.export.sha256.slice(0, 12) : "-"}; properties.json ${typeof r.properties === "string" ? r.properties : r.properties ? r.properties.sha256.slice(0, 12) : "-"}; Hand-in log ${typeof r.handinLog === "string" ? r.handinLog : r.handinLog ? `${r.handinLog.rows} rows` : "-"}.`);
  if (r.config) line(`Settings: retire ${r.config.retire.length ? r.config.retire.join(", ") : "nothing"}.`);
  if (Object.keys(r.tabs || {}).length) {
    line();
    line("Every source row (imported + archived + rejected = rows in the tab):");
    const w = Math.max(...Object.keys(r.tabs).map((t) => t.length));
    let tot = { source: 0, imported: 0, archived: 0, rejected: 0 };
    for (const [tab, c] of Object.entries(r.tabs)) {
      if (c.notInExport) { line(`  ${tab.padEnd(w)}  not in this export`); continue; }
      for (const k of Object.keys(tot)) tot[k] += c[k];
      const into = Object.entries(c.into).map(([t, n]) => `${t} ${n}`).join(", ");
      line(`  ${tab.padEnd(w)}  ${String(c.source).padStart(6)} = ${String(c.imported).padStart(6)} imported + ${String(c.archived).padStart(4)} archived + ${String(c.rejected).padStart(4)} rejected${into ? `   (${into})` : ""}`);
    }
    line(`  ${"All".padEnd(w)}  ${String(tot.source).padStart(6)} = ${String(tot.imported).padStart(6)} imported + ${String(tot.archived).padStart(4)} archived + ${String(tot.rejected).padStart(4)} rejected`);
  }
  if (r.propertiesEntries && typeof r.propertiesEntries === "object") line(`  properties.json entries: ${r.propertiesEntries.entries} = ${r.propertiesEntries.imported} imported + ${r.propertiesEntries.rejected} rejected`);
  if (Object.keys(r.tables || {}).length) {
    line();
    line("Tables for this school (rows before, rows this import wrote: new / changed / removed, rows after):");
    for (const [t, c] of Object.entries(r.tables)) {
      if (!c.before && !c.written && !c.after) continue;
      line(`  ${t.padEnd(18)} before ${String(c.before).padStart(6)}  wrote ${String(c.written).padStart(6)} (new ${c.new}, changed ${c.changed}, removed ${c.removed})  after ${String(c.after).padStart(6)}`);
    }
  }
  if (r.brake && r.brake.length) {
    line();
    line(r.brakeOverride && r.brakeOverride.used ? `Brake overridden ("${r.brakeOverride.reason}"): these removals were let through:` : "Brake (more than 5% and more than 20 of a table's rows would be removed):");
    for (const b of r.brake) line(`  ${b.table}: would remove ${b.wouldRemove} of ${b.rows} (${b.percent}%)`);
  }
  const failed = (r.checks || []).filter((c) => !c.ok);
  line();
  line(`Checks: ${(r.checks || []).length - failed.length} passed, ${failed.length} failed.`);
  for (const c of failed) line(`  FAILED ${c.check}: expected ${c.expected}, found ${c.found}`);
  if (r.levels) {
    line();
    line("Levels (two independent settings per student, for maths):");
    line(`  level (lessons):     ${r.levels.level.set} set in the Students tab, ${r.levels.level.classLevel} follow their class's level`);
    line(`  gap_level (the Gap): ${r.levels.gapLevel.fromTargets} from Gap targets (Target + 1), ${r.levels.gapLevel.expectedByDefault} Expected (no Gap targets row)`);
  }
  if (r.retire) {
    line();
    line("Retire list (open decision): rows each feature holds");
    for (const [f, x] of Object.entries(r.retire)) line(`  ${f.padEnd(18)} ${String(x.rows).padStart(5)} row(s)${x.retired ? "  RETIRED: moved to archive" : ""}`);
  }
  // J checks each one: some may have been pressed for a lesson that really was taught (1 Jan 2027)
  if (Object.keys(r.tabs || {}).length) {
    const list = r.dismissed || [], about = list.length ? readNames().about : null, w = Math.max(...list.map((x) => x.cls.length), 0);
    line();
    line(`Lessons marked "Don't count it" (${list.length})${list.length ? ". Each comes over dismissed, so it doesn't count as taught. Check each one: was the lesson really not taught, then or since?" : ": none."}`);
    for (const x of [...list].sort((a, b) => a.cls.localeCompare(b.cls, "en", { numeric: true }) || a.at.localeCompare(b.at)))
      line(`  ${x.cls.padEnd(w)}  ${x.called} (${lessonName(about(x.lesson), null, "")})  pressed ${when.format(new Date(x.at))} by ${x.by || "nobody named"}${sinceThen(x)}  (row ${x.row})`);
  }
  if (r.kept && r.kept.length) {
    line();
    line(`Kept, not removed (${r.kept.length}): rows an earlier import made whose sheet row is still there but was rejected this time:`);
    const by = {};
    for (const x of r.kept) { const k = `${x.table} <- ${x.tab || "?"}: ${x.reason}`; (by[k] = by[k] || []).push(x.row); }
    for (const [k, rows] of Object.entries(by)) line(`  ${k}${rows.some((x) => x !== null) ? `  (row${rows.length > 1 ? "s" : ""} ${rows.slice(0, 30).join(", ")}${rows.length > 30 ? ", ..." : ""})` : ""}`);
  }
  if (r.archived && r.archived.length) {
    line();
    line(`Archived rows (${r.archived.length}):`);
    const by = {};
    for (const x of r.archived) (by[`${x.tab}: ${x.reason}`] = by[`${x.tab}: ${x.reason}`] || []).push(x.row);
    for (const [k, rows] of Object.entries(by)) line(`  ${k}  (row${rows.length > 1 ? "s" : ""} ${rows.slice(0, 30).join(", ")}${rows.length > 30 ? ", ..." : ""})`);
  }
  if (r.rejected && r.rejected.length) {
    line();
    const props = r.rejected.filter((x) => x.tab === "properties.json").length;
    line(`Rejected rows (${r.rejected.length - props})${props ? ` and properties.json entries (${props})` : ""}:`);
    const by = {};
    for (const x of r.rejected) (by[`${x.tab}: ${x.reason}`] = by[`${x.tab}: ${x.reason}`] || []).push(x.row);
    for (const [k, rows] of Object.entries(by)) line(`  ${k}  (row${rows.length > 1 ? "s" : ""} ${rows.slice(0, 30).join(", ")}${rows.length > 30 ? ", ..." : ""})`);
  }
  if (r.warnings && r.warnings.length) {
    line();
    line(`Saved, but check these (${r.warnings.length}):`);
    const by = {};
    for (const x of r.warnings) (by[`${x.tab}: ${x.what}`] = by[`${x.tab}: ${x.what}`] || []).push(x.row);
    for (const [k, rows] of Object.entries(by)) line(`  ${k}${rows.some((x) => x !== null) ? `  (row${rows.length > 1 ? "s" : ""} ${rows.slice(0, 30).join(", ")}${rows.length > 30 ? ", ..." : ""})` : ""}`);
  }
  if (r.earlyRows && Object.keys(r.earlyRows).length) {
    line();
    line("Rows dated before 1 September 2026 (their classes are put in 2026/27):");
    for (const [t, n] of Object.entries(r.earlyRows)) line(`  ${t}: ${n}`);
  }
  const nie = r.notInExport || {};
  if ((nie.students || []).length || (nie.classes || []).length || (nie.staff || []).length) {
    line();
    line("In the database but not in this export (never deleted by the import):");
    if ((nie.students || []).length) line(`  students: ${nie.students.join(", ")}`);
    if ((nie.classes || []).length) line(`  classes: ${nie.classes.join(", ")}`);
    if ((nie.staff || []).length) line(`  staff: ${nie.staff.join(", ")}`);
  }
  if (r.notes && r.notes.length) {
    line();
    for (const n of r.notes) line(`Note: ${n}`);
  }
  if (r.companyLog) line(`Company log: ${r.accessId ? `opening ${r.accessId}; ` : ""}${r.companyLog.note || `${r.companyLog.planned} Company actions row(s), ${r.companyLog.new} new`}.`);
  return out.join("\n") + "\n";
}
