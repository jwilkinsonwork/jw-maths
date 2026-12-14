// ---------- exit tickets: a wrong Exit ticket A question gets a fix-it first (how it's done, then one like it right), and the
// matching Exit ticket B question opens from the next day, so B checks what has stuck instead of being a second go straight away ----------
const exDay = (t) => { const d = new Date(t || Date.now()); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
function exWrongAt(i) { const s = state[`exA${i}`] || (state[`exA${i}`] = { v: [], tries: 0 }); if (!s.noAt) { s.noAt = (L.exitWritten ? 0 : ((s.log || [])[0] || {}).t) || Date.now(); save(); } return s.noAt; } // auto-marked: when they answered; teacher-marked: when they first saw the ✗
const exFixed = (i) => !!(state[`exF${i}`] || {}).done;
const exBStarted = (i) => { const b = state[`exB${i}`]; return !!(b && (b.tries || b.sub)); }; // work already begun on B stays open
const exBOpen = (i) => exBStarted(i) || (exFixed(i) && exDay() > exDay(exWrongAt(i)));
const exOpensOn = (i) => { const d = new Date(exWrongAt(i)); d.setDate(d.getDate() + 1); return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }); };
function exBWait(i) {
  const d = document.createElement("div"), later = exDay() > exDay(exWrongAt(i)); d.className = "exb-wait";
  d.innerHTML = `<b>Exit ticket B, question ${i + 1}</b><span>${!exFixed(i) ? (later ? "Opens as soon as you've done the fix-it above." : `Do the fix-it above first. This question then opens tomorrow (${exOpensOn(i)}).`) : `Fix-it done ✓. This question opens tomorrow (${exOpensOn(i)}): come back to this lesson then and show it has stuck.`}</span>`;
  return d;
}
function exFixCard(i) {
  const ci = Math.min(i, L.cycles.length - 1), cy = L.cycles[ci] || {}, cp = cy.concept || {}, A = L.exitA[i] || {}, F = state[`exF${i}`] || (state[`exF${i}`] = { ver: 1 });
  const T = (cy.activity || {}).tiers || {}, tier = (T.yellow || []).length ? "yellow" : (T.green || []).length ? "green" : "red", nS = (T[tier] || []).length || 1;
  const wrap = document.createElement("div"); wrap.className = "exfix";
  const render = () => {
    const v = F.ver || 1, slot = `${ci}-${tier}-${(v - 1) % nS}`; let Q = null;
    try { Q = typeof SIM === "object" && SIM ? SIM.make(slot, 10 + v) : null; } catch (e) { Q = null; }
    if (Q && !(Q.q && Array.isArray(Q.parts) && Q.parts.length)) Q = null;
    wrap.innerHTML = `<h3>Fix it: question ${i + 1}</h3>
      <div class="exfix-step"><b class="exfix-n">1</b><div><b>Look again at how it's done</b>
        <div class="exfix-q">${tex(A.q || "")}</div><div class="exfix-a">The answer: <b>${tex(String(A.a || ""))}</b></div>
        ${(cp.points || []).length ? `<div class="exfix-how"><b>${tex(cp.title || cy.title || "")}</b><ul>${cp.points.map((p) => `<li>${tex(p)}</li>`).join("")}</ul>${cp.key ? `<p class="exfix-key">${tex(cp.key)}</p>` : ""}</div>` : ""}</div></div>
      <div class="exfix-step"><b class="exfix-n">2</b><div class="exfix-try"><b>${F.done ? "✓ You got one like it right." : "Now get one like it right"}</b></div></div>`;
    const tryBox = wrap.querySelector(".exfix-try");
    if (F.done) return;
    if (!Q) { // no similar question for this one: reading it through is the fix-it
      const b = document.createElement("button"); b.type = "button"; b.className = "primary"; b.textContent = "I've read it through and I understand it";
      b.onclick = () => { F.done = Date.now(); save(); render(); wrap.dispatchEvent(new CustomEvent("exfix", { bubbles: true })); }; tryBox.appendChild(b); return;
    }
    const k = `exF${i}~${v}`, gHTML = Q.graph ? `<div class="svgwrap" style="max-width:300px;background:#fff;border-radius:12px;padding:6px">${graph(Q.graph, 300)}</div>` : "";
    const card = qCard(k, "★", "var(--teal)", Q.q, Q.a, Q.parts, gHTML, { ...(typeof SIM.hint(slot) === "object" ? SIM.hint(slot) : { hint: SIM.hint(slot) }), onNew: () => { F.ver = v + 1; save(); render(); } });
    card.addEventListener("checked", (e) => { const q = state[k] || {}; if (q.ok && !q.shown && !F.done) { F.done = Date.now(); F.at = k; save(); setTimeout(() => { render(); wrap.dispatchEvent(new CustomEvent("exfix", { bubbles: true })); }, 900); } });
    tryBox.appendChild(card);
  };
  render(); return wrap;
}
