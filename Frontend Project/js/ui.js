/* ==========================================================================
   Campus Skill Hub — Shared UI layer
   Injects the navbar/footer, guards protected pages, manages theme, toasts,
   modals, dropdowns and reusable render helpers.
   ========================================================================== */

(function (global) {
  "use strict";

  const CSH = (global.CSH = global.CSH || {});
  const store = CSH.store;
  const util = CSH.util;
  const esc = util.escapeHtml;

  const PAGE_NAV = {
    dashboard: "dashboard",
    explore: "explore",
    "skill-details": "explore",
    "student-profile": "explore",
    "my-requests": "requests",
    "request-session": "requests",
    "session-details": "requests",
    "session-completion": "requests",
    "rating-review": "requests",
    "my-profile": "profile",
    "edit-profile": "profile",
    "add-edit-skills": "profile",
    settings: "settings"
  };

  const NAV_ITEMS = [
    { key: "dashboard", label: "Dashboard", page: "dashboard.html", icon: "dashboard" },
    { key: "explore", label: "Explore Skills", page: "explore-skills.html", icon: "compass" },
    { key: "requests", label: "My Requests", page: "my-requests.html", icon: "inbox" },
    { key: "profile", label: "My Profile", page: "my-profile.html", icon: "user" },
    { key: "settings", label: "Settings", page: "settings.html", icon: "settings" }
  ];

  const root = (document.body && document.body.dataset.root) || "";

  function pageUrl(page) {
    return root + "pages/" + page;
  }

  function homeUrl() {
    return root + "index.html";
  }

  /* ------------------------------------------------------------------------
     Small DOM helpers
     ------------------------------------------------------------------------ */
  function qs(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function qsa(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  function setHTML(target, html) {
    if (typeof target === "string") target = qs(target);
    if (target) target.innerHTML = html;
  }

  function query(name) {
    return new URLSearchParams(global.location.search).get(name);
  }

  /**
   * Replace static <span data-icon="name"></span> placeholders with inline SVG.
   * Keeps the markup readable while using one shared icon set.
   */
  function hydrateIcons() {
    qsa("[data-icon]").forEach(function (node) {
      const name = node.getAttribute("data-icon");
      if (!name || !CSH.icon) return;
      node.outerHTML = CSH.icon(name, node.getAttribute("data-icon-class") || "");
    });
  }

  function safeNext(next) {
    if (!next) return null;
    return /^[a-z0-9._-]+\.html(\?[a-z0-9=&%._-]*)?$/i.test(next) ? next : null;
  }

  /* ------------------------------------------------------------------------
     Theme
     ------------------------------------------------------------------------ */
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function paintThemeButtons() {
    const dark = currentTheme() === "dark";
    qsa("[data-theme-toggle]").forEach((button) => {
      button.innerHTML = CSH.icon(dark ? "sun" : "moon");
      button.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      button.setAttribute("title", dark ? "Switch to light theme" : "Switch to dark theme");
    });
  }

  function applyTheme(theme, options) {
    const next = theme === "dark" ? "dark" : "light";
    if (next === "dark") document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
    store.saveSettings({ theme: next });
    paintThemeButtons();
    if (options && options.announce) {
      toast(next === "dark" ? "Dark mode enabled." : "Light mode enabled.", "info");
    }
    global.dispatchEvent(new CustomEvent("csh:theme", { detail: { theme: next } }));
  }

  function toggleTheme() {
    applyTheme(currentTheme() === "dark" ? "light" : "dark", { announce: true });
  }

  /* ------------------------------------------------------------------------
     Toasts & flash messages
     ------------------------------------------------------------------------ */
  function toastRegion() {
    let region = qs(".toast-region");
    if (!region) {
      region = document.createElement("div");
      region.className = "toast-region";
      region.setAttribute("role", "status");
      region.setAttribute("aria-live", "polite");
      region.setAttribute("aria-atomic", "false");
      document.body.appendChild(region);
    }
    return region;
  }

  const TOAST_ICONS = {
    success: "check-circle",
    error: "alert-circle",
    warning: "alert-triangle",
    info: "info"
  };

  function toast(message, type) {
    const kind = TOAST_ICONS[type] ? type : "info";
    const region = toastRegion();
    const element = document.createElement("div");
    element.className = "toast toast--" + kind;
    element.innerHTML =
      CSH.icon(TOAST_ICONS[kind]) + "<span>" + esc(message) + "</span>";
    region.appendChild(element);
    global.setTimeout(function () {
      element.classList.add("is-leaving");
      global.setTimeout(function () {
        element.remove();
      }, 200);
    }, 4200);
    return element;
  }

  function flash(message, type) {
    try {
      global.sessionStorage.setItem(
        "csh_flash",
        JSON.stringify({ message: message, type: type || "success" })
      );
    } catch (error) {
      /* sessionStorage may be unavailable; the toast is optional. */
    }
  }

  function consumeFlash() {
    try {
      const raw = global.sessionStorage.getItem("csh_flash");
      if (!raw) return;
      global.sessionStorage.removeItem("csh_flash");
      const data = JSON.parse(raw);
      if (data && data.message) toast(data.message, data.type);
    } catch (error) {
      /* ignore malformed flash */
    }
  }

  /* ------------------------------------------------------------------------
     Modal system (focus trap, escape, backdrop)
     ------------------------------------------------------------------------ */
  let activeModal = null;
  let lastFocused = null;

  function closeModal() {
    if (!activeModal) return;
    const instance = activeModal;
    activeModal = null;
    document.body.classList.remove("has-modal");
    document.removeEventListener("keydown", instance.onKeyDown, true);
    instance.overlay.remove();
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    lastFocused = null;
    if (typeof instance.onClose === "function") instance.onClose();
  }

  function focusableIn(container) {
    return qsa(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    ).filter(function (element) {
      return element.offsetParent !== null;
    });
  }

  /**
   * Open a modal.
   * @param {{title:string, subtitle?:string, bodyHtml:string, footerHtml?:string,
   *          size?:string, onMount?:Function, onClose?:Function}} options
   */
  function openModal(options) {
    closeModal();
    lastFocused = document.activeElement;

    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    const modal = document.createElement("div");
    modal.className = "modal" + (options.size === "lg" ? " modal--lg" : "");
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "csh-modal-title");

    modal.innerHTML =
      '<div class="modal__header">' +
      '<div><h2 class="modal__title" id="csh-modal-title">' +
      esc(options.title || "Confirm") +
      "</h2>" +
      (options.subtitle ? '<p class="modal__subtitle">' + esc(options.subtitle) + "</p>" : "") +
      "</div>" +
      '<button type="button" class="icon-btn icon-btn--sm" data-modal-close aria-label="Close dialog">' +
      CSH.icon("x") +
      "</button>" +
      "</div>" +
      '<div class="modal__body">' +
      (options.bodyHtml || "") +
      "</div>" +
      (options.footerHtml ? '<div class="modal__footer">' + options.footerHtml + "</div>" : "");

    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    document.body.classList.add("has-modal");
    global.requestAnimationFrame(function () {
      overlay.classList.add("is-open");
    });

    function onKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
      }
      if (event.key !== "Tab") return;
      const focusables = focusableIn(modal);
      if (!focusables.length) {
        event.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown, true);
    overlay.addEventListener("mousedown", function (event) {
      if (event.target === overlay) closeModal();
    });
    qsa("[data-modal-close]", overlay).forEach(function (button) {
      button.addEventListener("click", closeModal);
    });

    activeModal = { overlay: overlay, modal: modal, onKeyDown: onKeyDown, onClose: options.onClose };

    if (typeof options.onMount === "function") {
      options.onMount(modal, closeModal);
    }

    const focusables = focusableIn(modal);
    if (focusables.length) focusables[0].focus();
    return { overlay: overlay, modal: modal, close: closeModal };
  }

  /**
   * Promise-based confirmation dialog.
   * @returns {Promise<boolean>}
   */
  function confirmDialog(options) {
    const opts = options || {};
    return new Promise(function (resolve) {
      let settled = false;
      function finish(value) {
        if (settled) return;
        settled = true;
        resolve(value);
      }
      openModal({
        title: opts.title || "Are you sure?",
        subtitle: opts.subtitle,
        bodyHtml: "<p>" + esc(opts.message || "This action cannot be undone.") + "</p>",
        footerHtml:
          '<button type="button" class="btn btn--ghost" data-confirm-cancel>' +
          esc(opts.cancelText || "Cancel") +
          "</button>" +
          '<button type="button" class="btn ' +
          (opts.danger ? "btn--danger-solid" : "btn--primary") +
          '" data-confirm-ok>' +
          esc(opts.confirmText || "Confirm") +
          "</button>",
        onMount: function (modal) {
          qs("[data-confirm-cancel]", modal).addEventListener("click", function () {
            finish(false);
            closeModal();
          });
          qs("[data-confirm-ok]", modal).addEventListener("click", function () {
            finish(true);
            closeModal();
          });
          qs("[data-confirm-ok]", modal).focus();
        },
        onClose: function () {
          finish(false);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Reusable render helpers
     ------------------------------------------------------------------------ */
  const AVATAR_COLORS = [
    "indigo", "violet", "blue", "emerald", "amber", "rose",
    "cyan", "fuchsia", "teal", "orange", "slate"
  ];

  function avatar(person, size) {
    if (!person) return "";
    const name = person.fullName || person.name || "Student";
    const color = AVATAR_COLORS.indexOf(person.avatarColor) >= 0 ? person.avatarColor : "indigo";
    return (
      '<span class="avatar avatar--' +
      (size || "md") +
      " avatar--" +
      color +
      '" aria-hidden="true">' +
      esc(util.initials(name)) +
      "</span>"
    );
  }

  function stars(rating, options) {
    const opts = options || {};
    const value = Number(rating) || 0;
    const rounded = Math.round(value);
    let html = '<span class="stars' + (opts.large ? " stars--lg" : "") + '" role="img" aria-label="' +
      value.toFixed(1) + ' out of 5 stars">';
    for (let i = 1; i <= 5; i += 1) {
      html += i <= rounded
        ? CSH.iconFilled("star")
        : CSH.iconFilled("star", "star--empty");
    }
    html += "</span>";
    return html;
  }

  function ratingSummary(student, options) {
    const opts = options || {};
    const rating = Number(student.ratingAverage) || 0;
    const count = Number(student.reviewCount) || 0;
    if (!count) {
      return '<span class="rating-summary"><span class="muted">No reviews yet</span></span>';
    }
    return (
      '<span class="rating-summary">' +
      stars(rating) +
      "<strong>" +
      rating.toFixed(1) +
      "</strong>" +
      "<span>(" +
      count +
      " " +
      util.plural(count, "review") +
      ")</span></span>"
    );
  }

  const STATUS_MAP = {
    Pending: { cls: "badge--warning", icon: "hourglass" },
    Accepted: { cls: "badge--success", icon: "check-circle" },
    Rejected: { cls: "badge--danger", icon: "x-circle" },
    Completed: { cls: "badge--purple", icon: "check-check" },
    Cancelled: { cls: "badge--danger", icon: "x-circle" }
  };

  function statusChip(status) {
    const meta = STATUS_MAP[status] || { cls: "badge--neutral", icon: "info" };
    return (
      '<span class="badge ' + meta.cls + '">' + CSH.icon(meta.icon) + esc(status || "Unknown") + "</span>"
    );
  }

  function levelBadge(level) {
    const cls =
      level === "Expert" ? "badge--success" : level === "Intermediate" ? "badge--warning" : "badge--info";
    return '<span class="badge ' + cls + '">' + esc(level || "Beginner") + "</span>";
  }

  function emptyState(options) {
    const opts = options || {};
    return (
      '<div class="empty-state">' +
      '<span class="empty-state__icon">' +
      CSH.icon(opts.icon || "inbox") +
      "</span>" +
      '<h3 class="empty-state__title">' +
      esc(opts.title || "Nothing here yet") +
      "</h3>" +
      '<p class="empty-state__text">' +
      esc(opts.text || "Check back soon.") +
      "</p>" +
      (opts.action ? '<div class="empty-state__actions">' + opts.action + "</div>" : "") +
      "</div>"
    );
  }

  function skillName(skillId) {
    const skill = store.getSkill(skillId);
    return skill ? skill.name : "Skill";
  }

  function skillMentors(skillId) {
    return store.getStudents().filter(function (student) {
      return (student.teachSkills || []).some(function (entry) {
        return entry.skillId === skillId;
      });
    });
  }

  function teachLevel(student, skillId) {
    const entry = (student.teachSkills || []).find(function (item) {
      return item.skillId === skillId;
    });
    return entry ? entry.level : "Beginner";
  }

  function bookmarkButton(kind, id, options) {
    const opts = options || {};
    const user = store.getCurrentUser();
    const saved = user
      ? kind === "skill"
        ? store.isSkillSaved(user.id, id)
        : store.isStudentSaved(user.id, id)
      : false;
    const attr = kind === "skill" ? "data-bookmark-skill" : "data-bookmark-student";
    const label = saved ? "Saved" : kind === "skill" ? "Save skill" : "Save";
    const classes = opts.showLabel
      ? "btn btn--outline btn--sm bookmark-toggle"
      : "icon-btn icon-btn--outline bookmark-toggle";
    return (
      '<button type="button" class="' +
      classes +
      '" ' +
      attr +
      '="' +
      esc(id) +
      '" data-bookmark-name="' +
      esc(opts.name || "") +
      '" data-show-label="' +
      (opts.showLabel ? "true" : "false") +
      '" aria-pressed="' +
      (saved ? "true" : "false") +
      '" aria-label="' +
      (saved ? "Remove bookmark" : "Save bookmark") +
      '">' +
      (saved ? CSH.iconFilled("bookmark") : CSH.icon("bookmark")) +
      (opts.showLabel ? "<span>" + label + "</span>" : "") +
      "</button>"
    );
  }

  function paintBookmark(button, saved) {
    const showLabel = button.getAttribute("data-show-label") === "true";
    const kind = button.hasAttribute("data-bookmark-skill") ? "skill" : "student";
    const label = saved ? "Saved" : kind === "skill" ? "Save skill" : "Save";
    button.setAttribute("aria-pressed", saved ? "true" : "false");
    button.setAttribute("aria-label", (saved ? "Remove bookmark" : "Save bookmark") +
      (button.getAttribute("data-bookmark-name") ? " for " + button.getAttribute("data-bookmark-name") : ""));
    button.innerHTML =
      (saved ? CSH.iconFilled("bookmark") : CSH.icon("bookmark")) +
      (showLabel ? "<span>" + label + "</span>" : "");
  }

  function skillCard(skill) {
    const mentors = skillMentors(skill.id);
    return (
      '<a class="skill-card" href="' +
      pageUrl("skill-details.html?skill=" + encodeURIComponent(skill.id)) +
      '">' +
      '<span class="skill-card__head">' +
      '<span class="skill-card__icon">' +
      CSH.icon(util.categoryIcon(skill.category)) +
      "</span>" +
      '<span class="badge badge--neutral">' +
      esc(skill.category) +
      "</span>" +
      "</span>" +
      "<h3>" +
      esc(skill.name) +
      "</h3>" +
      "<p>" +
      esc(skill.description) +
      "</p>" +
      '<span class="skill-card__foot">' +
      "<span>" +
      CSH.icon("users", "icon--sm") +
      " " +
      mentors.length +
      " " +
      util.plural(mentors.length, "mentor") +
      "</span>" +
      '<span class="skill-card__cta">View mentors ' +
      CSH.icon("arrow-right", "icon--sm") +
      "</span>" +
      "</span>" +
      "</a>"
    );
  }

  function studentCard(student, options) {
    const opts = options || {};
    const teach = (student.teachSkills || []).slice(0, 3);
    const skills = teach
      .map(function (entry) {
        return '<span class="tag tag--primary">' + esc(skillName(entry.skillId)) + "</span>";
      })
      .join("");
    const firstSkill = teach.length ? teach[0].skillId : "";
    const actions =
      opts.actions === false
        ? ""
        : '<div class="student-card__actions">' +
          '<a class="btn btn--outline btn--sm" href="' +
          pageUrl("student-profile.html?id=" + encodeURIComponent(student.id)) +
          '">View profile</a>' +
          '<a class="btn btn--primary btn--sm" href="' +
          pageUrl(
            "request-session.html?student=" +
              encodeURIComponent(student.id) +
              (firstSkill ? "&skill=" + encodeURIComponent(firstSkill) : "")
          ) +
          '">Request</a>' +
          "</div>";

    return (
      '<article class="student-card">' +
      '<div class="student-card__top">' +
      avatar(student, "lg") +
      (opts.showBookmark === false
        ? ""
        : bookmarkButton("student", student.id, { name: student.fullName })) +
      "</div>" +
      '<h3 class="student-card__name"><a href="' +
      pageUrl("student-profile.html?id=" + encodeURIComponent(student.id)) +
      '">' +
      esc(student.fullName) +
      "</a></h3>" +
      '<p class="student-card__meta">' +
      esc(student.course) +
      " · " +
      esc(student.academicYear) +
      "</p>" +
      '<div class="student-card__rating">' +
      stars(student.ratingAverage) +
      "<strong>" +
      (Number(student.ratingAverage) || 0).toFixed(1) +
      "</strong>" +
      "<span>(" +
      (Number(student.reviewCount) || 0) +
      ")</span></div>" +
      (opts.showBio
        ? '<p class="student-card__bio">' + esc(student.bio) + "</p>"
        : "") +
      '<div class="student-card__skills">' +
      (skills || '<span class="tag">New member</span>') +
      "</div>" +
      actions +
      "</article>"
    );
  }

  function skeletonCards(count) {
    let html = "";
    for (let i = 0; i < count; i += 1) {
      html +=
        '<div class="skeleton-card">' +
        '<div class="skeleton skeleton--circle skeleton--avatar"></div>' +
        '<div class="skeleton skeleton--title"></div>' +
        '<div class="skeleton skeleton--text"></div>' +
        '<div class="skeleton skeleton--text skeleton--short"></div>' +
        "</div>";
    }
    return html;
  }

  function breadcrumbs(items) {
    const parts = items.map(function (item, index) {
      const last = index === items.length - 1;
      if (last) return '<span aria-current="page">' + esc(item.label) + "</span>";
      return (
        '<a href="' + item.href + '">' + esc(item.label) + "</a>" +
        CSH.icon("chevron-right", "icon--sm")
      );
    });
    return '<nav class="breadcrumbs" aria-label="Breadcrumb">' + parts.join("") + "</nav>";
  }

  function timeGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }

  function courseLine(student) {
    return esc(student.course) + " · " + esc(student.academicYear);
  }

  function notifIcon(type) {
    const map = {
      request: "inbox",
      session: "calendar",
      review: "star",
      welcome: "sparkles",
      system: "info"
    };
    return map[type] || "bell";
  }

  /* ------------------------------------------------------------------------
     Navbar & footer injection
     ------------------------------------------------------------------------ */
  function navMarkup(user) {
    if (!user) {
      const isAuth = document.body.dataset.page === "login" || document.body.dataset.page === "signup";
      if (isAuth) {
        return (
          '<ul class="primary-nav__list">' +
          '<li><a class="primary-nav__link" href="' + homeUrl() + '">Home</a></li>' +
          '<li><a class="primary-nav__link" href="' + pageUrl("explore-skills.html") + '">Explore Skills</a></li>' +
          "</ul>"
        );
      }
      return (
        '<ul class="primary-nav__list">' +
        '<li><a class="primary-nav__link" href="' + homeUrl() + '">Home</a></li>' +
        '<li><a class="primary-nav__link" href="' + pageUrl("explore-skills.html") + '">Explore Skills</a></li>' +
        '<li><a class="primary-nav__link" href="' + homeUrl() + '#how-it-works">How it works</a></li>' +
        "</ul>"
      );
    }
    const active = PAGE_NAV[document.body.dataset.page] || "";
    return (
      '<ul class="primary-nav__list">' +
      NAV_ITEMS.map(function (item) {
        return (
          '<li><a class="primary-nav__link" href="' + pageUrl(item.page) + '"' +
          (active === item.key ? ' aria-current="page"' : "") +
          ">" + CSH.icon(item.icon, "icon--sm") + esc(item.label) + "</a></li>"
        );
      }).join("") +
      "</ul>"
    );
  }

  function userActionsMarkup(user) {
    if (!user) {
      const isAuth = document.body.dataset.page === "login" || document.body.dataset.page === "signup";
      if (isAuth) {
        return '<a class="btn btn--ghost btn--sm" href="' + homeUrl() + '">Back to home</a>';
      }
      return (
        '<a class="btn btn--outline btn--sm" href="' + pageUrl("login.html") + '">Log in</a>' +
        '<a class="btn btn--primary btn--sm" href="' + pageUrl("signup.html") + '">Sign up</a>'
      );
    }
    return (
      '<button type="button" class="icon-btn theme-toggle" data-theme-toggle aria-label="Switch theme"></button>' +
      '<a class="bell" href="' + pageUrl("notifications.html") + '" aria-label="Notifications">' +
      CSH.icon("bell") +
      '<span class="bell__badge" data-notif-badge hidden></span></a>' +
      '<div class="user-menu">' +
      '<button type="button" class="user-chip" data-user-menu-button aria-haspopup="true" aria-expanded="false" aria-controls="user-dropdown">' +
      avatar(user, "sm") +
      '<span class="user-chip__name">' + esc(user.fullName.split(" ")[0]) + "</span>" +
      CSH.icon("chevron-down") +
      "</button>" +
      '<div class="dropdown__menu" id="user-dropdown" data-user-menu hidden>' +
      '<div class="dropdown__header"><strong>' + esc(user.fullName) + "</strong><span>" + esc(user.email) + "</span></div>" +
      '<a class="dropdown__item" href="' + pageUrl("my-profile.html") + '">' + CSH.icon("user") + "Profile</a>" +
      '<a class="dropdown__item" href="' + pageUrl("bookmarks.html") + '">' + CSH.icon("bookmark") + "Bookmarks</a>" +
      '<a class="dropdown__item" href="' + pageUrl("notifications.html") + '">' + CSH.icon("bell") + "Notifications</a>" +
      '<a class="dropdown__item" href="' + pageUrl("settings.html") + '">' + CSH.icon("settings") + "Settings</a>" +
      '<div class="dropdown__divider"></div>' +
      '<button type="button" class="dropdown__item dropdown__item--danger" data-logout>' + CSH.icon("logout") + "Log out</button>" +
      "</div></div>"
    );
  }

  function renderHeader(user) {
    const target = qs("#site-header");
    if (!target) return;
    target.innerHTML =
      '<header class="site-header">' +
      '<div class="container header__inner">' +
      '<a class="brand" href="' + homeUrl() + '" aria-label="Campus Skill Hub home">' +
      '<span class="brand__mark">' + CSH.icon("graduation-cap") + "</span>" +
      '<span class="brand__text">Campus <span>Skill Hub</span></span>' +
      "</a>" +
      '<nav class="primary-nav" id="primary-nav" aria-label="Primary">' + navMarkup(user) + "</nav>" +
      '<div class="header__actions">' + userActionsMarkup(user) + "</div>" +
      '<button type="button" class="icon-btn nav-toggle" data-nav-toggle aria-label="Open navigation menu" aria-expanded="false" aria-controls="primary-nav">' +
      CSH.icon("menu") +
      "</button>" +
      "</div></header>";
  }

  function renderFooter(user) {
    const target = qs("#site-footer");
    if (!target) return;
    const accountLinks = user
      ? '<li><a href="' + pageUrl("my-profile.html") + '">My Profile</a></li>' +
        '<li><a href="' + pageUrl("settings.html") + '">Settings</a></li>' +
        '<li><a href="' + pageUrl("notifications.html") + '">Notifications</a></li>'
      : '<li><a href="' + pageUrl("login.html") + '">Log in</a></li>' +
        '<li><a href="' + pageUrl("signup.html") + '">Create account</a></li>' +
        '<li><a href="' + pageUrl("settings.html") + '">Settings</a></li>';

    target.innerHTML =
      '<footer class="site-footer">' +
      '<div class="container">' +
      '<div class="footer__main">' +
      '<div class="footer__brand">' +
      '<a class="brand brand--footer" href="' + homeUrl() + '">' +
      '<span class="brand__mark">' + CSH.icon("graduation-cap") + "</span>" +
      '<span class="brand__text">Campus <span>Skill Hub</span></span></a>' +
      "<p>Learn from your peers. Share what you know. A student-run skill exchange for campus learning.</p>" +
      '<div class="footer__note">' + CSH.icon("info") +
      "<span>Demo prototype. Data is stored only in this browser. No payments, real-time chat or video calls.</span></div>" +
      "</div>" +
      '<div class="footer__col"><h3>Platform</h3><ul>' +
      '<li><a href="' + pageUrl("dashboard.html") + '">Dashboard</a></li>' +
      '<li><a href="' + pageUrl("explore-skills.html") + '">Explore Skills</a></li>' +
      '<li><a href="' + pageUrl("my-requests.html") + '">My Requests</a></li>' +
      '<li><a href="' + pageUrl("bookmarks.html") + '">Bookmarks</a></li>' +
      "</ul></div>" +
      '<div class="footer__col"><h3>Account</h3><ul>' + accountLinks + "</ul></div>" +
      '<div class="footer__col"><h3>About</h3><ul>' +
      '<li><a href="' + homeUrl() + '#how-it-works">How it works</a></li>' +
      '<li><a href="' + homeUrl() + '#skills">Popular skills</a></li>' +
      '<li><a href="' + pageUrl("signup.html") + '">Join the hub</a></li>' +
      "</ul></div>" +
      "</div>" +
      '<div class="footer__bottom">' +
      "<p>&copy; 2026 Campus Skill Hub · College frontend project</p>" +
      '<nav aria-label="Footer"><a href="' + homeUrl() + '">Home</a>' +
      '<a href="' + pageUrl("explore-skills.html") + '">Explore</a>' +
      '<a href="' + pageUrl("settings.html") + '">Settings</a></nav>' +
      "</div></div></footer>";
  }

  /* ------------------------------------------------------------------------
     Notifications badge
     ------------------------------------------------------------------------ */
  function refreshNotifications() {
    const user = store.getCurrentUser();
    const count = user ? store.unreadCount(user.id) : 0;
    qsa("[data-notif-badge]").forEach(function (badge) {
      badge.textContent = count > 9 ? "9+" : String(count);
      badge.hidden = count === 0;
      const bell = badge.closest(".bell");
      if (bell) {
        bell.setAttribute(
          "aria-label",
          count ? "Notifications, " + count + " unread" : "Notifications"
        );
      }
    });
  }

  /* ------------------------------------------------------------------------
     Logout
     ------------------------------------------------------------------------ */
  function logout() {
    store.clearSession();
    flash("You have been logged out.", "info");
    global.location.href = pageUrl("login.html");
  }

  /* ------------------------------------------------------------------------
     Shell wiring
     ------------------------------------------------------------------------ */
  function wireShell() {
    const navToggle = qs("[data-nav-toggle]");
    const nav = qs("#primary-nav");

    function closeNav() {
      if (!nav || !navToggle) return;
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open navigation menu");
      navToggle.innerHTML = CSH.icon("menu");
    }

    if (navToggle && nav) {
      navToggle.addEventListener("click", function () {
        const open = nav.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", open ? "true" : "false");
        navToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
        navToggle.innerHTML = CSH.icon(open ? "x" : "menu");
      });
      qsa(".primary-nav__link", nav).forEach(function (link) {
        link.addEventListener("click", closeNav);
      });
    }

    // User dropdown ---------------------------------------------------------
    const menuButton = qs("[data-user-menu-button]");
    const menu = qs("[data-user-menu]");
    if (menuButton && menu) {
      function closeMenu() {
        menu.hidden = true;
        menuButton.setAttribute("aria-expanded", "false");
      }
      menuButton.addEventListener("click", function (event) {
        event.stopPropagation();
        const willOpen = menu.hidden;
        menu.hidden = !willOpen;
        menuButton.setAttribute("aria-expanded", willOpen ? "true" : "false");
        if (willOpen) {
          const first = menu.querySelector(".dropdown__item");
          if (first) first.focus();
        }
      });
      document.addEventListener("click", function (event) {
        if (!menu.hidden && !menu.contains(event.target) && !menuButton.contains(event.target)) {
          closeMenu();
        }
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !menu.hidden) {
          closeMenu();
          menuButton.focus();
        }
      });
      qsa(".dropdown__item", menu).forEach(function (item) {
        item.addEventListener("click", closeMenu);
      });
    }

    // Global delegated actions ---------------------------------------------
    document.addEventListener("click", function (event) {
      const themeButton = event.target.closest("[data-theme-toggle]");
      if (themeButton) {
        event.preventDefault();
        toggleTheme();
        return;
      }

      const logoutButton = event.target.closest("[data-logout]");
      if (logoutButton) {
        event.preventDefault();
        logout();
        return;
      }

      const studentBookmark = event.target.closest("[data-bookmark-student]");
      if (studentBookmark) {
        event.preventDefault();
        handleBookmark("student", studentBookmark);
        return;
      }

      const skillBookmark = event.target.closest("[data-bookmark-skill]");
      if (skillBookmark) {
        event.preventDefault();
        handleBookmark("skill", skillBookmark);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    global.addEventListener("resize", function () {
      if (global.innerWidth > 960) closeNav();
    });

    global.addEventListener("csh:notifications", refreshNotifications);
    global.addEventListener("storage", function (event) {
      if (event.key === store.KEYS.notifications || event.key === store.KEYS.session) {
        refreshNotifications();
      }
      if (event.key === store.KEYS.settings) {
        const settings = store.getSettings();
        if (settings.theme === "dark") document.documentElement.setAttribute("data-theme", "dark");
        else document.documentElement.removeAttribute("data-theme");
        paintThemeButtons();
      }
    });
  }

  function handleBookmark(kind, button) {
    const user = store.getCurrentUser();
    if (!user) {
      toast("Please log in to save bookmarks.", "warning");
      return;
    }
    const id = kind === "skill" ? button.getAttribute("data-bookmark-skill") : button.getAttribute("data-bookmark-student");
    if (!id) return;
    const saved =
      kind === "skill" ? store.toggleSavedSkill(user.id, id) : store.toggleSavedStudent(user.id, id);

    qsa(
      kind === "skill"
        ? '[data-bookmark-skill="' + id + '"]'
        : '[data-bookmark-student="' + id + '"]'
    ).forEach(function (item) {
      paintBookmark(item, saved);
    });

    toast(
      saved
        ? kind === "skill"
          ? "Skill saved to your bookmarks."
          : "Student saved to your bookmarks."
        : "Bookmark removed.",
      saved ? "success" : "info"
    );
    global.dispatchEvent(new CustomEvent("csh:bookmarks", { detail: { kind: kind, id: id, saved: saved } }));
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  function boot() {
    // Seed safety net if the seed module did not run.
    if (store.needsSeed() && CSH.seed && typeof CSH.seed.run === "function") {
      CSH.seed.run();
    }

    hydrateIcons();

    const protectedPage = document.body.dataset.protected === "true";
    const user = store.getCurrentUser();

    if (protectedPage && !user) {
      const next = global.location.pathname.split("/").pop() + global.location.search;
      global.location.replace(pageUrl("login.html") + "?next=" + encodeURIComponent(next));
      return;
    }

    // Clear a dangling session id that no longer exists.
    if (store.getCurrentUserId() && !user) {
      store.clearSession();
    }

    renderHeader(user);
    renderFooter(user);
    wireShell();
    paintThemeButtons();
    refreshNotifications();
    consumeFlash();

    // A tiny loading state for pages that render asynchronously-looking content.
    qsa("[data-skeleton]").forEach(function (node) {
      node.innerHTML = skeletonCards(Number(node.getAttribute("data-skeleton")) || 3);
    });
  }

  CSH.ui = {
    root: root,
    pageUrl: pageUrl,
    homeUrl: homeUrl,
    qs: qs,
    qsa: qsa,
    setHTML: setHTML,
    query: query,
    safeNext: safeNext,
    toast: toast,
    flash: flash,
    openModal: openModal,
    closeModal: closeModal,
    confirm: confirmDialog,
    avatar: avatar,
    stars: stars,
    ratingSummary: ratingSummary,
    statusChip: statusChip,
    levelBadge: levelBadge,
    emptyState: emptyState,
    skillCard: skillCard,
    studentCard: studentCard,
    skeletonCards: skeletonCards,
    breadcrumbs: breadcrumbs,
    timeGreeting: timeGreeting,
    courseLine: courseLine,
    notifIcon: notifIcon,
    bookmarkButton: bookmarkButton,
    skillName: skillName,
    skillMentors: skillMentors,
    teachLevel: teachLevel,
    refreshNotifications: refreshNotifications,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    currentTheme: currentTheme,
    logout: logout,
    esc: esc
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);
