/* ==========================================================================
   Campus Skill Hub — Notifications
   ========================================================================== */

(function () {
  "use strict";

  const CSH = window.CSH;
  const store = CSH.store;
  const util = CSH.util;
  const ui = CSH.ui;

  const user = store.getCurrentUser();
  if (!user) {
    window.location.replace(ui.pageUrl("login.html") + "?next=" + encodeURIComponent("notifications.html"));
    return;
  }

  const list = document.getElementById("notif-list");
  const summary = document.getElementById("notif-summary");
  const markAll = document.getElementById("mark-all-read");

  function render() {
    try {
      const notifications = store.getNotifications(user.id);
      const unread = notifications.filter(function (n) { return !n.isRead; }).length;

      if (summary) {
        summary.textContent = unread
          ? unread + " unread " + util.plural(unread, "notification")
          : "All caught up — no unread notifications.";
      }

      if (markAll) {
        markAll.hidden = unread === 0;
      }

      if (!list) return;

      if (!notifications.length) {
        list.innerHTML = ui.emptyState({
          icon: "bell",
          title: "No notifications yet",
          text: "Activity about your requests, sessions and reviews will appear here.",
          action: '<a class="btn btn--outline btn--sm" href="my-requests.html">View requests</a>'
        });
        return;
      }

      list.innerHTML = notifications.map(function (notification) {
        const isRead = notification.isRead;
        const buttonClass = isRead ? "btn--outline" : "btn--primary";
        const buttonIcon = isRead ? "eye" : "eye-off";
        const buttonAria = isRead ? "Mark as unread" : "Mark as read";
        const buttonTitle = isRead ? "Mark as unread" : "Mark as read";

        return (
          '<article class="notif-item' + (isRead ? "" : " notif-item--unread") + '" data-notif-id="' +
          util.escapeHtml(notification.id) + '" role="button" tabindex="0" aria-label="' +
          util.escapeHtml(notification.message) + (isRead ? ", read" : ", unread") + '">' +
          '<div class="notif-item__icon">' + CSH.icon(ui.notifIcon(notification.type)) + '</div>' +
          '<div class="notif-item__main">' +
          '<p>' + util.escapeHtml(notification.message) + "</p>" +
          '<div class="notif-item__meta">' +
          '<span data-icon="clock"></span> ' + util.timeAgo(notification.createdAt) +
          '</div></div>' +
          '<div class="notif-item__actions" style="margin-top:8px;gap:4px;">' +
          '<button type="button" class="btn ' + buttonClass + ' btn--sm" data-action="toggle-read" data-id="' +
          util.escapeHtml(notification.id) + '" data-next-read="' + (isRead ? "false" : "true") + '" aria-label="' + buttonAria + '" title="' + buttonTitle + '">' +
          CSH.icon(buttonIcon) + (isRead ? " Mark as unread" : " Mark as read") +
          "</button>" +
          "</div>" +
          '<div class="notif-item__dot' + (isRead ? " notif-item__dot--read" : "") + '"></div>' +
          '</article>'
        );
      }).join("");
    } catch (e) {
      if (list) list.innerHTML = '<div class="empty-state"><span class="empty-state__icon">' + CSH.icon("alert-circle") + '</span><h3 class="empty-state__title">Error loading notifications</h3><p class="empty-state__text">Unable to load notifications. Please refresh the page.</p></div>';
    }
  }

  function markRead(id) {
    store.markNotificationRead(id);
    render();
    ui.refreshNotifications();
  }

  document.addEventListener("click", function (event) {
    const item = event.target.closest("[data-notif-id]");
    if (!item) return;

    // Handle per-notification toggle read/unread button
    const toggleBtn = event.target.closest("[data-action='toggle-read']");
    if (toggleBtn) {
      event.preventDefault();
      event.stopPropagation();
      const id = toggleBtn.getAttribute("data-id");
      const nextRead = toggleBtn.getAttribute("data-next-read") === "true";
      store.setNotificationRead(id, nextRead);
      render();
      ui.refreshNotifications();
      const notif = store.getNotifications(user.id).find(function (n) { return n.id === id; });
      ui.toast(notif ? (notif.isRead ? "Marked as read." : "Marked as unread.") : "Notification updated.", "info");
      return;
    }

    // Handle row click: mark read then open link
    // Ignore clicks that originate inside the toggle button
    const clickedToggle = event.target.closest("[data-action='toggle-read']");
    if (clickedToggle) return;
    event.preventDefault();
    const id = item.getAttribute("data-notif-id");
    const notification = store.getNotifications(user.id).find(function (n) { return n.id === id; });
    if (notification && notification.link) {
      markRead(id);
      window.location.href = ui.pageUrl(notification.link);
    } else {
      markRead(id);
    }
  });

  document.addEventListener("keydown", function (event) {
    const item = event.target.closest("[data-notif-id]");
    if (!item || event.key !== "Enter") return;
    event.preventDefault();
    const id = item.getAttribute("data-notif-id");
    markRead(id);
  });

  if (markAll) {
    markAll.addEventListener("click", function () {
      store.markAllNotificationsRead(user.id);
      render();
      ui.refreshNotifications();
      ui.toast("All notifications marked as read.", "info");
    });
  }

  window.addEventListener("csh:notifications", render);

  render();
})();
