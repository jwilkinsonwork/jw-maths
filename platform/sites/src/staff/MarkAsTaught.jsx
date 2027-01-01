// "Mark as taught" for one class and one lesson, with "Hand in online" (as it starts) or "Done on paper" (J, 26 and 31 Dec 2026:
// platform/DECISIONS.md, "Paper lessons"). Its place is the top of the live lesson. The server does the rest: platform/auth/src/taught.js
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { ask } from "#accounts";
import { Icon } from "../shared/Icon.jsx";
import { Loading } from "../shared/Loading.jsx";
import { Maths } from "../shared/maths.jsx";
import { onlineWords } from "../shared/time.js";

const CHOICES = [[false, "Hand in online", "Students hand it in online by the deadline."], [true, "Done on paper", "No online deadline. Nobody is listed as missing it."]];

/** lesson: { id, name }. changed: called once the server has kept a change */
export function MarkAsTaught({ cls, lesson, now, changed }) {
  const [is, setIs] = useState(null), [problem, setProblem] = useState(false), [choosing, setChoosing] = useState(0), button = useRef(); // choosing: which time the box has been opened, 0 while it's shut
  const of = { cls: cls.id, lesson: lesson.id };
  const load = async () => { setProblem(false); try { setIs(await ask("/taught/lesson", of)); } catch { setProblem(true); } };
  useEffect(() => { load(); }, []);
  const say = async (body) => { setIs(await ask("/taught/button", { ...of, ...body })); setProblem(false); changed(); };
  const undo = async () => { try { await say({ taught: false }); } catch { setProblem(true); } button.current?.focus(); };

  if (!is) return problem ? <Problem words="We couldn't load this." again={load} /> : <Loading />;
  return (
    <div class="ds-stack">
      <div class="ds-row">
        <div role="status">{is.taught && <span class="ds-row"><span class="ds-chip ds-chip--done"><Icon name="check" small />Taught</span>{is.paper ? "On paper" : onlineWords(is.due?.at ?? null, now)}</span>}</div>
        {is.may && <button type="button" class={is.taught ? "ds-btn ds-btn--small" : "ds-btn ds-btn--primary"} ref={button} onClick={() => setChoosing((n) => n + 1)}>{is.taught ? "Change" : "Mark as taught"}</button>}
        {is.may && is.undo && <button type="button" class="ds-btn ds-btn--small ds-btn--quiet" onClick={undo}>Undo</button>}
      </div>
      {problem && <Problem words="That didn't save." again={undo} />}
      {/* the browser says a box has closed a moment later: by then it may have been opened again, and that one stays */}
      {choosing > 0 && <Choose key={choosing} lesson={lesson} is={is} say={say} close={() => setChoosing((n) => (n === choosing ? 0 : n))} />}
    </div>
  );
}

const Problem = ({ words, again }) => (
  <div class="ds-msg ds-msg--problem" role="alert"><Icon name="triangleAlert" /><span>{words}</span>{again && <button type="button" class="ds-btn ds-btn--small" onClick={again}>Try again</button>}</div>
);

function Choose({ lesson, is, say, close }) {
  const [paper, setPaper] = useState(is.paper), [busy, setBusy] = useState(false), [problem, setProblem] = useState(false), box = useRef();
  useLayoutEffect(() => { box.current.showModal(); }, []);
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setProblem(false);
    try { await say({ taught: true, paper }); box.current.close(); } catch { setProblem(true); setBusy(false); }
  };
  return (
    <dialog class="ds-popup" aria-labelledby="taught-title" ref={box} onClose={close}>
      <form class="ds-stack" onSubmit={save}>
        <div><h2 class="ds-h2" id="taught-title">Mark as taught</h2><span class="ds-muted"><Maths text={lesson.name} /></span></div>
        <div role="radiogroup" aria-labelledby="taught-title">
          {CHOICES.map(([value, words, means]) => <label key={words} class="ds-check site-choice"><input type="radio" name="taught-how" checked={paper === value} onChange={() => setPaper(value)} /><span><b>{words}</b><span class="ds-muted">{means}</span></span></label>)}
        </div>
        {problem && <Problem words="That didn't save. Try again." />}
        <div class="ds-row"><button class="ds-btn ds-btn--primary" disabled={busy}>{is.taught ? "Save" : "Mark as taught"}</button><button type="button" class="ds-btn" onClick={() => box.current.close()}>Cancel</button></div>
      </form>
    </dialog>
  );
}
