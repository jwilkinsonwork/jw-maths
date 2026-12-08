// Scrolling to something on the page scrolls THIS page only. The browser's own scrollIntoView also scrolls every page
// around this one (the home page a lesson opens in, and the Google Sites page around that), which pushed their top bars
// out of view, for example after a hand-in row took a student to a question. So every scrollIntoView here goes through this.
(() => {
  const own = Element.prototype.scrollIntoView;
  // how much of the top of the window is covered by bars that stay put (the lesson's top bar and its tabs)
  const inset = () => {
    let y = 0;
    try {
      const tb = document.querySelector(".topbar"); if (tb && tb.offsetParent !== null && getComputedStyle(tb).position === "fixed") y = Math.max(y, tb.getBoundingClientRect().bottom);
      const tabs = document.querySelector("#student .tabs"); if (tabs && tabs.offsetParent !== null) { const cs = getComputedStyle(tabs); if (cs.position === "sticky") y = Math.max(y, (parseFloat(cs.top) || 0) + tabs.offsetHeight); }
    } catch (e) { /* no bars */ }
    return y;
  };
  const scroller = (el) => { let p = el.parentElement;
    while (p && p !== document.body && p !== document.documentElement) { const s = getComputedStyle(p); if (/(auto|scroll|overlay)/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 1) return p; p = p.parentElement; }
    return null; };
  function safeScroll(el, o) {
    const opt = typeof o === "object" && o ? o : { block: o === false ? "end" : "start" }, block = opt.block || "start", behavior = opt.behavior || "auto";
    const box = scroller(el), r = el.getBoundingClientRect();
    let top, bottom; if (box) { const b = box.getBoundingClientRect(); top = b.top; bottom = b.top + box.clientHeight; } else { top = inset(); bottom = window.innerHeight; }
    const room = bottom - top, gap = 8; let d;
    if (block === "nearest") { if (r.top >= top && r.bottom <= bottom) return; d = r.top < top || r.height > room ? r.top - top - gap : r.bottom - bottom + gap; }
    else if (block === "center" && r.height < room) d = r.top - top - (room - r.height) / 2;
    else if (block === "end" && r.height < room) d = r.bottom - bottom + gap;
    else d = r.top - top - gap;
    if (Math.abs(d) < 1) { if (box) safeScroll(box, { block: "nearest", behavior }); return; }
    const tgt = box || window, far = behavior === "smooth" && Math.abs(d) > 1.5 * room; // a long way: jump most of it, glide the last bit
    if (far) { const j = d - Math.sign(d) * room * 0.6; tgt.scrollBy({ top: j, behavior: "auto" }); d -= j; }
    tgt.scrollBy({ top: d, behavior });
    if (box) safeScroll(box, { block: "nearest", behavior });
  }
  Element.prototype.scrollIntoView = function (o) { try { safeScroll(this, o); } catch (e) { own.call(this, o); } };
})();
