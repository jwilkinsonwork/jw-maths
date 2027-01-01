// Teacher Home, "soft band, split" (platform/DECISIONS.md, "Design direction"). Everything on it comes from one request,
// /home/teacher (platform/auth/src/home.js). Where a figure waits for a later step, the card says so.
import { useState } from "preact/hooks";
import { Icon } from "../shared/Icon.jsx";
import { Loading } from "../shared/Loading.jsx";
import { Maths } from "../shared/maths.jsx";
import { firstLast } from "../shared/name.js";
import { dueWords, greeting, longDate, when } from "../shared/time.js";
import { useTitle } from "../shared/title.js";
import { Search } from "./Search.jsx";

export function Home({ me, home, failed, again, openReply, now, heading }) {
  useTitle("Home");
  return (
    <>
      <div class="ds-softband">
        <div><span class="ds-muted">{longDate(now)}</span><h1 class="ds-h1" tabIndex={-1} ref={heading}>{greeting(now)}, {me.name.split(/\s+/)[0]}</h1></div>
        <Search />
      </div>
      <div class="ds-split">
        <div class="site-column">
          {failed && <CouldntLoad again={again} old={!!home} />}
          {me.role !== "teacher" && <div class="ds-msg ds-msg--info"><Icon name="info" /><span>These are the classes you teach. {me.role === "admin" ? "The school admin's" : "The leader's"} own Home isn't designed yet.</span></div>}
          {!home ? !failed && <div class="ds-card"><Loading /></div>
            : home.classes.length ? <div class="ds-pairs">{home.classes.map((c) => <ClassCard key={c.id} c={c} now={now} />)}</div>
            : <div class="ds-card"><div class="ds-empty"><b>No classes yet</b><div>Your classes show here once your school admin has added you to them.</div></div></div>}
          {home?.classes.length > 1 && <a class="ds-link" style="align-self:flex-start" href="#/reporting">Compare classes</a>}
        </div>
        <div class="site-column"><ToMark /><Replies home={home} failed={failed} openReply={openReply} now={now} /></div>
      </div>
    </>
  );
}

const CouldntLoad = ({ again, old }) => (
  <div class="ds-msg ds-msg--problem" role="alert"><Icon name="triangleAlert" /><div class="ds-stack"><span>{old ? "We couldn't get the newest. This is what was here before." : "We couldn't load your classes."}</span>
    <div><button type="button" class="ds-btn ds-btn--small" onClick={again}>Try again</button></div></div></div>
);

function ClassCard({ c, now }) {
  const page = `#/class/${c.id}`, forClass = <span class="ds-sr"> for {c.name}</span>;
  return (
    <article class="ds-card ds-stack" aria-label={`Class ${c.name}`}>
      <div class="ds-row ds-row--apart"><h2 class="ds-h2">{c.name}</h2><span class="ds-muted" style="flex:1">{c.students} student{c.students === 1 ? "" : "s"}</span><a class="ds-link ds-link--small" href={page}>Open class<span class="ds-sr"> {c.name}</span></a></div>
      <div><span class="ds-muted">Next lesson</span>
        <div><b>{c.next ? <Maths text={c.next.name} /> : c.last ? "No lesson after this one yet" : "Nothing taught yet"}</b></div>
        {c.last && <span class="ds-muted">Last taught: <Maths text={c.last.name} /></span>}</div>
      <div class="ds-halves" style="margin-top:auto">
        <Work set={c.set} now={now} />
        <div class="ds-panel ds-stack"><span class="ds-muted">Students to support</span>
          {c.support.unit ? <div><b class="ds-h2">{c.support.count}</b> <span class="ds-muted">in {c.support.unit}</span></div> : <b class="ds-todo-detail">No work yet</b>}
          <a class="ds-link ds-link--small" href={`${page}/analysis`}>Class analysis{forClass}</a></div>
      </div>
      {c.overdue > 0 && <div class="ds-row"><span class="ds-ink--due" style="display:flex"><Icon name="clock" small /></span><a class="ds-link ds-link--small" href={`${page}/set-work`}>{c.overdue} older lesson{c.overdue === 1 ? "" : "s"} overdue{forClass}</a></div>}
      <div class="ds-halves"><a class="ds-btn ds-btn--primary" href={`${page}/teach`}>Teach{forClass}</a><a class="ds-btn ds-btn--quiet" href={`${page}/set-work`}>Set work{forClass}</a></div>
    </article>
  );
}

// The last work set: which lesson, how many have finished it, and when it's due. Once everyone has finished, the date goes.
// A lesson done on paper has neither (J, 31 Dec 2026)
function Work({ set, now }) {
  if (!set) return <div class="ds-panel ds-stack"><span class="ds-muted">Last work set</span><b class="ds-todo-detail">Nothing set yet</b></div>;
  if (set.paper) return <div class="ds-panel ds-stack"><span class="ds-muted">{set.name.split(": ")[0]} set</span><b class="ds-todo-detail">On paper</b></div>;
  const all = set.of > 0 && set.finished >= set.of;
  return (
    <div class="ds-panel ds-stack"><span class="ds-muted">{set.name.split(": ")[0]} set</span>
      <div class="ds-progress"><i style={{ width: `${set.of ? Math.round((100 * set.finished) / set.of) : 0}%` }} /></div>
      <b class="ds-todo-detail">{set.finished} of {set.of} finished</b>
      {!all && (set.due ? <b class="ds-todo-detail ds-ink--due">{dueWords(set.due.at, now)}</b> : <span class="ds-todo-detail">No deadline</span>)}</div>
  );
}

// Counts only: the marking itself is in To mark (J, 30 Dec 2026). "Redos" are the ones waiting for the teacher. Step 9 counts
// these (the To mark, Relearn and Redo rebuild). Nothing on the server does yet, so no number is shown
const TO_MARK = [["Exit tickets", "ticket", "info"], ["Stuck on practice", "hand", "due"], ["Redos", "rotateCcw", "extra"]];
const ToMark = () => (
  <section class="ds-card ds-stack" aria-labelledby="to-mark"><h2 class="ds-h3" id="to-mark">To mark</h2>
    {TO_MARK.map(([words, icon, kind]) => <div key={words} class="ds-row"><span class={`ds-iconbox ds-iconbox--${kind}`}><Icon name={icon} /></span>{words}</div>)}
    <p class="ds-muted">How many of each comes with step 9.</p>
    <a class="ds-btn ds-btn--primary ds-btn--wide" href="#/to-mark">Start marking</a></section>
);

// New ones first. Each shows its first line, and opens where it is
function Replies({ home, failed, openReply, now }) {
  return (
    <section class="ds-card ds-stack" aria-labelledby="replies"><div class="ds-row" style="flex-wrap:nowrap"><span class="ds-iconbox ds-iconbox--info"><Icon name="messageSquare" /></span><div><h2 class="ds-h3" id="replies">Replies from students</h2>
      {home?.newReplies > 0 && <b class="ds-todo-detail ds-ink--info">{home.newReplies} new</b>}</div></div>
      {!home && !failed && <Loading />}
      {home?.replies.map((r) => <Reply key={r.id} r={r} openReply={openReply} now={now} />)}
      {home?.replies.length === 0 && <p class="ds-muted">No replies yet</p>}
      <a class="ds-link ds-link--small" style="align-self:flex-start" href="#/notes">Notes to students</a></section>
  );
}
function Reply({ r, openReply, now }) {
  const [open, setOpen] = useState(false);
  const press = () => { if (!open && r.new) openReply(r.id); setOpen(!open); };
  return (
    <div>
      <button type="button" class="site-reply" aria-expanded={open ? "true" : "false"} onClick={press}>
        <span class="ds-row ds-row--apart"><span class="ds-row"><b class="ds-todo-title">{firstLast(r.student.name)}</b>{r.new && <span class="ds-chip ds-chip--info">New</span>}</span><span class="ds-muted site-reply-when">{r.cls.name}, {when(r.at, now)}<Icon name="chevronDown" small /></span></span>
        <span class="site-reply-words">{r.answer}</span></button>
      {open && <p class="ds-muted site-reply-note">The note: {r.note}</p>}
    </div>
  );
}
