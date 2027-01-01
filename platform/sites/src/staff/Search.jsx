// Search on Home: students, classes and lessons, as you type. The list comes once, the first time the box is used, and is
// searched in the browser. Whose students it holds is the server's decision (platform/auth/src/home.js, find).
import { useRef, useState } from "preact/hooks";
import { ask } from "#accounts";
import { Icon } from "../shared/Icon.jsx";
import { Loading } from "../shared/Loading.jsx";
import { Maths } from "../shared/maths.jsx";
import { firstLast } from "../shared/name.js";
import { FEW, find } from "./find.js";

export function Search() {
  const [typed, setTyped] = useState(""), [list, setList] = useState(null), [failed, setFailed] = useState(false), [shut, setShut] = useState(false), box = useRef(), input = useRef(), asked = useRef(false);
  const get = async () => {
    if (asked.current) return;
    asked.current = true; setFailed(false);
    try { setList(await ask("/home/find")); } catch { asked.current = false; setFailed(true); }
  };
  const found = list && typed.trim() ? find(list, typed) : [], count = found.reduce((n, g) => n + g.shown.length + g.more, 0), open = !!typed.trim() && !shut;
  // the arrow keys move through what was found, and Escape puts it away
  const onKeyDown = (e) => {
    if (e.key === "Escape" && open) { e.preventDefault(); input.current.focus(); setShut(true); return; }
    if (!open || !["ArrowDown", "ArrowUp"].includes(e.key)) return;
    const links = [input.current, ...box.current.querySelectorAll("a")], to = links.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1);
    if (links[to]) { e.preventDefault(); links[to].focus(); }
  };
  const words = failed ? "Search couldn't load. Try again in a moment." : !list ? "" : count ? `${count} found` : "Nothing found";
  return (
    <form role="search" class="ds-find site-search" ref={box} onSubmit={(e) => { e.preventDefault(); box.current.querySelector("a")?.click(); }} onKeyDown={onKeyDown}
      onFocusOut={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setShut(true); }} onFocusIn={() => setShut(false)}>
      <label class="ds-search"><Icon name="search" /><span class="ds-sr">Search</span>
        <input type="search" ref={input} value={typed} autocomplete="off" placeholder="Search students, classes and lessons" onFocus={get} onInput={(e) => { setTyped(e.currentTarget.value); setShut(false); get(); }} /></label>
      <span class="ds-sr" role="status">{open ? words : ""}</span>
      {open && (
        <div class="ds-results" onMouseDown={(e) => e.preventDefault() /* Safari doesn't focus a link that's pressed, so the list would shut first */}>
          {!count && (words ? <p class="ds-results-title">{words}</p> : <Loading />)}
          {found.map((g) => (
            <div key={g.kind}><p class="ds-results-title">{g.kind}{g.more ? `: the first ${FEW}. Type more to narrow it down` : ""}</p>
              <ul class="ds-results-list">{g.shown.map((r) => <li key={r.id}><Found kind={g.kind} r={r} /></li>)}</ul></div>
          ))}
        </div>
      )}
    </form>
  );
}
const Found = ({ kind, r }) => (kind === "Students" ? <a href={`#/student/${r.id}`}>{firstLast(r.name)}<span class="ds-muted">{r.classes.join(", ")}</span></a>
  : kind === "Classes" ? <a href={`#/class/${r.id}`}>Class {r.name}</a> : <a href={`#/lesson/${r.id}`}><span><Maths text={r.name} /></span></a>);
