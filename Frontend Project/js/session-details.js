/* ==========================================================================
   Campus Skill Hub — Session details
   ========================================================================== */

(function () {
  "use strict";

  const CSH = window.CSH;
  const store = CSH.store;
  const util = CSH.util;
  const ui = CSH.ui;

  const user = store.getCurrentUser();
  if (!user) {
    window.location.replace(ui.pageUrl("login.html") + "?next=" + encodeURIComponent("session-details.html"));
    return;
  }

  const root = document.getElementById("session-root");
  const id = ui.query("id");

  try {
    if (!root || !id) {
      if (root) root.innerHTML = ui.emptyState({
        icon: "search",
        title: "No session selected",
        text: "Open a session from My requests to see its details.",
        action: '<a class="btn btn--primary" href="my-requests.html">Go to My requests</a>'
      });
      return;
    }

    const request = store.getRequest(id);
    if (!request) {
      if (root) root.innerHTML = ui.emptyState({
        icon: "search",
        title: "Session not found",
        text: "The request may have been removed or the link may be out of date.",
        action: '<a class="btn btn--primary" href="my-requests.html">Go to My requests</a>'
      });
      return;
    }

  const learner = store.getStudent(request.learnerId);
  const mentor = store.getStudent(request.mentorId);
  const skill = store.getSkill(request.skillId);
  const role = store.roleInRequest(request, user.id);
  const isParticipant = store.isParticipant(request, user.id);

  if (!isParticipant) {
    root.innerHTML = ui.emptyState({
      icon: "shield",
      title: "Not a participant",
      text: "Only the learner or mentor can view this session's details.",
      action: '<a class="btn btn--primary" href="my-requests.html">Go to My requests</a>'
    });
    return;
  }

  document.title = (skill ? skill.name : "Session") + " · Campus Skill Hub";

  function sessionDate() {
    return (request.sessionDetails && request.sessionDetails.date) || request.preferredDate;
  }
  function sessionTime() {
    return (request.sessionDetails && request.sessionDetails.time) || request.preferredTime;
  }

  function participantCard(student, label) {
    return (
      '<div class="participant">' +
      ui.avatar(student, "md") +
      '<div class="participant__main">' +
      "<strong>" + util.escapeHtml(student.fullName) + "</strong>" +
      "<span>" + util.escapeHtml(student.course) + " · " + util.escapeHtml(student.academicYear) + " · " + label + "</span>" +
      "</div></div>"
    );
  }

  root.innerHTML =
    '<div class="container">' +
    ui.breadcrumbs([
      { label: "My requests", href: "my-requests.html" },
      { label: (skill ? skill.name : "Session") + " details" }
    ]) +
    '<section class="session-hero" aria-labelledby="session-title">' +
    '<div class="session-hero__main">' +
    "<div>" +
    ui.statusChip(request.status) +
    '<h1 id="session-title">' + util.escapeHtml(skill ? skill.name : "Session") + "</h1>" +
    '<p>' + util.escapeHtml(skill ? skill.description : "") + "</p>" +
    "</div></div>" +
    '<div class="session-hero__side">' +
    '<div class="session-date">' +
    "<strong>" + (new Date(sessionDate()).getDate() || "–") + "</strong>" +
    "<span>" + new Intl.DateTimeFormat("en-GB", { month: "short" }).format(new Date(sessionDate())) + "</span>" +
    "</div>" +
    "</div></section>" +

    '<div class="session-grid">' +
    '<section>' +
    '<div class="detail-grid mt-4">' +
    '<div class="detail-item"><span class="detail-item__icon"><span data-icon="user"></span></span>' +
    "<div><small>Learner</small><strong>" + util.escapeHtml(learner ? learner.fullName : "–") + "</strong></div></div>" +
    '<div class="detail-item"><span class="detail-item__icon"><span data-icon="user"></span></span>' +
    "<div><small>Mentor</small><strong>" + util.escapeHtml(mentor ? mentor.fullName : "–") + "</strong></div></div>" +
    '<div class="detail-item"><span class="detail-item__icon"><span data-icon="book-open"></span></span>' +
    "<div><small>Skill</small><strong>" + util.escapeHtml(skill ? skill.name : "–") + "</strong></div></div>" +
    '<div class="detail-item"><span class="detail-item__icon"><span data-icon="calendar"></span></span>' +
    "<div><small>Date</small><strong>" + util.formatDate(sessionDate()) + "</strong></div></div>" +
    '<div class="detail-item"><span class="detail-item__icon"><span data-icon="clock"></span></span>' +
    "<div><small>Time</small><strong>" + util.formatTime(sessionTime()) + "</strong></div></div>" +
    '<div class="detail-item"><span class="detail-item__icon"><span data-icon="video"></span></span>' +
    "<div><small>Mode</small><strong>" + util.escapeHtml(request.mode || (request.sessionDetails && request.sessionDetails.mode)) + "</strong></div></div>" +
    "</div>" +

    '<div class="notes-box mt-4">' +
    "<h3>Message</h3>" +
    '<p class="text-sm muted">' + util.escapeHtml(request.message || "No message provided.") + "</p>" +
    (request.sessionDetails && request.sessionDetails.note
      ? '<div class="mt-3"><h3>Session note</h3><p class="text-sm muted">' + util.escapeHtml(request.sessionDetails.note) + "</p></div>"
      : "") +
    "</div>" +

    '<div class="session-actions mt-4">' +
    renderActions() +
    "</div>" +
    "</section>" +

    '<aside>' +
    '<section class="card card--pad"><h2 class="panel__title"><span data-icon="user"></span> Learner</h2>' +
    participantCard(learner, "wants to learn") + "</section>" +
    '<section class="card card--pad"><h2 class="panel__title"><span data-icon="user"></span> Mentor</h2>' +
    participantCard(mentor, "can teach") + "</section>" +
    "</aside>" +
    "</div></div>";

  function renderActions() {
    if (request.status === "Pending" && role === "mentor") {
      return (
        '<button type="button" class="btn btn--primary" data-action="accept"><span data-icon="check"></span> Accept request</button>' +
        '<button type="button" class="btn btn--outline" data-action="decline"><span data-icon="x"></span> Decline request</button>'
      );
    }
    if (request.status === "Pending" && role === "learner") {
      return (
        '<button type="button" class="btn btn--outline" data-action="cancel"><span data-icon="x"></span> Cancel request</button>'
      );
    }
    if (request.status === "Accepted" && role === "mentor") {
      return (
        '<button type="button" class="btn btn--primary" data-action="complete"><span data-icon="check-circle"></span> Mark session complete</button>' +
        '<button type="button" class="btn btn--ghost" data-action="cancel-session"><span data-icon="x"></span> Cancel session</button>' +
        '<a class="btn btn--outline" href="my-requests.html">Back to requests</a>'
      );
    }
    if (request.status === "Accepted") {
      // Show cancel for learner too when status is Accepted
      const myRole = store.roleInRequest(request, user.id);
      if (myRole === "learner") {
        return (
          '<button type="button" class="btn btn--ghost" data-action="cancel-session"><span data-icon="x"></span> Cancel session</button>' +
          '<a class="btn btn--outline" href="my-requests.html">Back to requests</a>'
        );
      }
      return (
        '<button type="button" class="btn btn--primary" data-action="complete"><span data-icon="check-circle"></span> Mark session complete</button>' +
        '<a class="btn btn--outline" href="my-requests.html">Back to requests</a>'
      );
    }
    if (request.status === "Completed") {
      const already = store.findReview(request.id, user.id);
      if (already) {
        return '<a class="btn btn--outline" href="my-profile.html">Back to profile</a>';
      }
      return (
        '<a class="btn btn--primary" href="rating-review.html?id=' + util.escapeHtml(request.id) + '"><span data-icon="star"></span> Leave a review</a>' +
        '<a class="btn btn--outline" href="my-requests.html">Back to requests</a>'
      );
    }
    if (request.status === "Rejected") {
      return '<a class="btn btn--outline" href="my-requests.html">Back to requests</a>';
    }
    return '<a class="btn btn--outline" href="my-requests.html">Back to requests</a>';
  }

  /* ------------------------------------------------------------------------
     Action delegation
     ------------------------------------------------------------------------ */
  document.addEventListener("click", function (event) {
    const action = event.target.closest("[data-action]");
    if (!action) return;
    event.preventDefault();
    const kind = action.getAttribute("data-action");

    if (kind === "accept") {
      store.updateRequest(request.id, { status: "Accepted", acceptedAt: new Date().toISOString() });
      store.addNotification({
        userId: request.learnerId,
        type: "session",
        message: user.fullName + " accepted your session request for " + (skill ? skill.name : "") + ".",
        link: "session-details.html?id=" + request.id
      });
      ui.toast("Request accepted.", "success");
      window.location.href = ui.pageUrl("session-details.html") + "?id=" + id;
      return;
    }

    if (kind === "decline") {
      store.updateRequest(request.id, { status: "Rejected" });
      store.addNotification({
        userId: request.learnerId,
        type: "request",
        message: user.fullName + " declined your session request for " + (skill ? skill.name : "") + ".",
        link: "my-requests.html?view=sent"
      });
      ui.toast("Request declined.", "info");
      window.location.href = ui.pageUrl("my-requests.html") + "?view=sent";
      return;
    }

    if (kind === "cancel") {
      store.removeRequest(request.id);
      ui.toast("Request cancelled.", "info");
      window.location.href = ui.pageUrl("my-requests.html") + "?view=sent";
      return;
    }

    if (kind === "complete") {
      window.location.href = ui.pageUrl("session-completion.html") + "?id=" + encodeURIComponent(request.id);
      return;
    }

    if (kind === "cancel-session") {
      ui.confirm({
        title: "Cancel this session?",
        message: "Are you sure you want to cancel this session?",
        confirmText: "Yes, cancel session",
        cancelText: "Keep session",
        danger: true
      }).then(function (confirmed) {
        if (!confirmed) return;
        store.updateRequest(request.id, { status: "Cancelled" });
      store.addNotification({
        userId: request.learnerId,
        type: "session",
        message: user.fullName + " cancelled their session.",
        link: "my-requests.html?view=sent"
      });
      ui.toast("Session cancelled.", "info");
      window.location.href = ui.pageUrl("my-requests.html") + "?view=sent";
      return;
    }
  });
})();
