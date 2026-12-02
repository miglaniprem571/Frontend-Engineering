/* ==========================================================================
   Campus Skill Hub — Settings
   ========================================================================== */

(function () {
  "use strict";

  const CSH = window.CSH;
  const store = CSH.store;
  const util = CSH.util;
  const ui = CSH.ui;

  const user = store.getCurrentUser();
  if (!user) {
    window.location.replace(ui.pageUrl("login.html") + "?next=" + encodeURIComponent("settings.html"));
    return;
  }

  const darkSwitch = document.getElementById("setting-dark-mode");
  const notifyRequest = document.getElementById("notify-request");
  const notifySession = document.getElementById("notify-session");
  const notifyReview = document.getElementById("notify-review");
  const accountInfo = document.getElementById("account-info");
  const logoutButton = document.getElementById("logout-button");
  const resetDemo = document.getElementById("reset-demo");
  const themeButton = document.querySelector("[data-theme-toggle]");

  function loadSettings() {
    const settings = store.getSettings();
    if (darkSwitch) darkSwitch.checked = settings.theme === "dark";
    if (notifyRequest) notifyRequest.checked = settings.notifyOnRequest;
    if (notifySession) notifySession.checked = settings.notifyOnSession;
    if (notifyReview) notifyReview.checked = settings.notifyOnReview;
    ui.paintThemeButtons();
  }

  function saveSetting(id, value) {
    const map = {
      "setting-dark-mode": { theme: value ? "dark" : "light" },
      "notify-request": { notifyOnRequest: value },
      "notify-session": { notifyOnSession: value },
      "notify-review": { notifyOnReview: value }
    };
    const patch = map[id];
    if (!patch) return;
    store.saveSettings(patch);
    if (id === "setting-dark-mode") {
      ui.applyTheme(value ? "dark" : "light");
    }
  }

  /* ------------------------------------------------------------------------
     Account info
     ------------------------------------------------------------------------ */
  if (accountInfo) {
    accountInfo.innerHTML =
      '<div class="account-item">' +
      "<span>Name</span><strong>" + util.escapeHtml(user.fullName) + "</strong></div>" +
      '<div class="account-item">' +
      "<span>Email</span><strong>" + util.escapeHtml(user.email) + "</strong></div>" +
      '<div class="account-item">' +
      "<span>Course</span><strong>" + util.escapeHtml(user.course) + " · " + util.escapeHtml(user.academicYear) + "</strong></div>" +
      '<div class="account-item">' +
      "<span>Student ID</span><strong>" + util.escapeHtml(user.id) + "</strong></div>";
  }

  /* ------------------------------------------------------------------------
     Wiring
     ------------------------------------------------------------------------ */
  [darkSwitch, notifyRequest, notifySession, notifyReview].forEach(function (el) {
    if (!el) return;
    el.addEventListener("change", function () {
      saveSetting(el.id, el.checked);
    });
  });

  if (themeButton) {
    themeButton.addEventListener("click", function (event) {
      event.preventDefault();
      ui.toggleTheme();
      loadSettings();
    });
  }

  if (logoutButton) {
    logoutButton.addEventListener("click", function () {
      ui.logout();
    });
  }

  if (resetDemo) {
    resetDemo.addEventListener("click", function () {
      ui.confirm({
        title: "Reset demo data?",
        message: "This restores the seeded students, skills, requests, reviews and notifications. Your own demo account will be removed and you will be signed in as the demo student. This cannot be undone.",
        danger: true,
        confirmText: "Reset",
        cancelText: "Cancel"
      }).then(function (confirmed) {
        if (!confirmed) return;
        store.resetDemo();
        ui.toast("Demo data reset. Welcome back, Prem.", "success");
        window.setTimeout(function () {
          window.location.href = ui.pageUrl("dashboard.html");
        }, 800);
      });
    });
  }

  loadSettings();
})();
