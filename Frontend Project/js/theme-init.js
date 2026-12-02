/* ==========================================================================
   Campus Skill Hub — Theme bootstrap
   Runs synchronously in <head> so the saved theme is applied before first paint.
   ========================================================================== */
(function () {
  "use strict";
  try {
    var raw = window.localStorage.getItem("csh_settings");
    if (!raw) return;
    var settings = JSON.parse(raw);
    var isDark = settings && (settings.theme === "dark" || settings.darkMode === true);
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    }
  } catch (error) {
    /* Corrupted settings should never block the page from rendering. */
  }
})();
