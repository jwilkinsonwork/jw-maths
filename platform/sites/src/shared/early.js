// Runs before the page is drawn (vite.config.js puts it first). The settings are classes on <html>, kept in this browser under
// the names today's lesson pages use, so a choice made here also shows in a lesson: platform/design/README.md.
(function () {
  var root = document.documentElement;
  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  window.applySettings = function () {
    var help = {}, on = {};
    try { help = JSON.parse(read("jw-reading-help")) || {}; } catch (e) { /* damaged: as if there were none */ }
    on["jw-dark"] = read("jw-dark") === "1";
    on["jw-dark-band"] = read("jw-dark-band") === "1"; // the other dark mode. Nothing on a page offers it until J has named it
    on["a11y-font"] = !!help.font;
    on["a11y-l"] = help.size === "a11y-l";
    on["a11y-xl"] = help.size === "a11y-xl";
    ["cream", "blue", "green", "pink", "yellow"].forEach(function (c) { on["ov-" + c] = help.overlay === c; });
    for (var name in on) root.classList.toggle(name, on[name]);
  };
  window.applySettings();
})();
