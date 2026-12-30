// The staff side menu (platform/DECISIONS.md, "Design direction"). On a phone it's a bar across the top, and Menu opens the rest.
import { useEffect, useRef, useState } from "preact/hooks";
import { signOut } from "#accounts";
import { Icon } from "../shared/Icon.jsx";
import { NAME } from "../shared/name.js";
import { SIZES, setDark, setSize, settings } from "../shared/settings.js";

const ITEMS = [["", "Home", "house"], ["teach", "Teach a lesson", "presentation"], ["to-mark", "To mark", "pencil"], ["notes", "Notes to students", "messageSquare"],
  ["classes"], ["reporting", "Reporting", "chartColumn"], ["demo", "Student demo view", "eye"], ["help", "Help and updates", "circleQuestionMark"]];
const ROLE = { teacher: "Teacher", leader: "Leader", admin: "School admin" };

// classes: null while they're loading. toMark: how many are waiting, or null while nothing counts them (step 9)
export function Menu({ at, me, classes, toMark = null }) {
  const [openOn, setOpenOn] = useState(null), [list, setList] = useState(true), menu = useRef();
  const open = openOn === at, setOpen = (yes) => setOpenOn(yes ? at : null); // on a phone: it's open on one page, so going to another shuts it
  const here = (path) => (at === path ? "page" : undefined);
  const onKeyDown = (e) => { if (e.key === "Escape" && open) { setOpen(false); menu.current.focus(); } };
  return (
    <nav class="ds-side" aria-label="Staff menu" onKeyDown={onKeyDown} onClick={(e) => { if (e.target.closest("a")) setOpen(false); }}>
      <div class="ds-side-brand">{NAME}<div class="ds-muted" style="font-weight:400">{me.schoolNames[0]}</div></div>
      <button type="button" ref={menu} class="ds-btn ds-side-toggle" aria-expanded={open ? "true" : "false"} aria-controls="menu" onClick={() => setOpen(!open)}><Icon name="menu" />Menu</button>
      <div class="ds-side-items" id="menu">
        {ITEMS.map(([path, words, icon]) => (path !== "classes" ? (
          <a key={path} class="ds-side-link" href={`#/${path}`} aria-current={here(path)}><Icon name={icon} /><span>{words}</span>
            {path === "to-mark" && toMark !== null && <b class="ds-count">{toMark}</b>}</a>
        ) : [
          <button key="classes" type="button" class="ds-side-link" aria-expanded={list ? "true" : "false"} onClick={() => setList(!list)}><Icon name="users" /><span>Classes</span><Icon name="chevronDown" small /></button>,
          list && classes?.map((c) => <a key={c.id} class="ds-side-link ds-side-link--under" href={`#/class/${c.id}`} aria-current={here(`class/${c.id}`)}>Class {c.name}</a>),
          list && classes?.length === 0 && <span key="none" class="ds-side-link ds-side-link--under ds-muted">No classes yet</span>,
        ]))}
        <Profile me={me} />
      </div>
    </nav>
  );
}

// Your name, and your own settings: they open above it
function Profile({ me }) {
  const [open, setOpen] = useState(false), [now, setNow] = useState(settings), button = useRef(), whole = useRef();
  const change = (fn) => { fn(); setNow(settings()); };
  useEffect(() => { if (open) whole.current.scrollIntoView({ block: "nearest" }); }, [open, now.size]);
  const initials = me.name.split(/\s+/).map((w) => w[0]).filter(Boolean), shown = (initials[0] + (initials.length > 1 ? initials.at(-1) : "")).toUpperCase();
  return (
    <div style="margin-top:auto" ref={whole} onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); setOpen(false); button.current.focus(); } }}>
      {open && (
        <div class="ds-panel ds-stack" id="my-settings" role="group" aria-label="My settings">
          <label class="ds-check"><input type="checkbox" role="switch" class="ds-switch" checked={now.dark} onChange={(e) => change(() => setDark(e.currentTarget.checked))} />Dark mode</label>
          <div role="group" aria-labelledby="size"><span class="ds-label" id="size">Text size</span>
            <div class="ds-tabs">{SIZES.map(([size, words]) => <button key={size} type="button" class="ds-tab" aria-pressed={now.size === size ? "true" : "false"} onClick={() => change(() => setSize(size))}>{words}</button>)}</div></div>
          <button type="button" class="ds-btn" onClick={() => signOut()}><Icon name="logOut" />Sign out</button>
        </div>
      )}
      <div class="ds-side-foot"><span class="ds-avatar" aria-hidden="true">{shown}</span><div style="flex:1;min-width:0;overflow-wrap:anywhere"><b>{me.name}</b><div class="ds-muted">{ROLE[me.role]}</div></div>
        <button type="button" ref={button} class="ds-btn ds-btn--icon" aria-label="My settings" aria-expanded={open ? "true" : "false"} aria-controls="my-settings" onClick={() => setOpen(!open)}><Icon name="settings" /></button></div>
    </div>
  );
}
