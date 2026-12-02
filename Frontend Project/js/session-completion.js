/* ==========================================================================
   Campus Skill Hub — Session completion
   ========================================================================== */

(function () {
  "use strict";

  const CSH = window.CSH;
  const store = CSH.store;
  const util = CSH.util;
  const ui = CSH.ui;
  const v = CSH.validators;
  const forms = CSH.forms;

  const user = store.getCurrentUser();
  if (!user) {
    window.location.replace(ui.pageUrl("login.html") + "?next=" + encodeURIComponent("session-completion.html"));
    return;
  }

  const root = document.getElementById("completion-root");
  const id = ui.query("id");

  if (!root || !id) {
    if (root) root.innerHTML = ui.emptyState({
      icon: "search",
      title: "No session selected",
      text: "Open an accepted session from My requests to mark it complete.",
      action: '<a class="btn btn--primary" href="my-requests.html">Go to My requests</a>'
    });
    return;
  }

  const request = store.getRequest(id);
  if (!request) {
    root.innerHTML = ui.emptyState({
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

  if (request.status !== "Accepted") {
    root.innerHTML = ui.emptyState({
      icon: "hourglass",
      title: "Session not yet accepted",
      text: "Only accepted sessions can be marked complete.",
      action: '<a class="btn btn--primary" href="my-requests.html">Go to My requests</a>'
    });
    return;
  }

  if (!store.isParticipant(request, user.id)) {
    root.innerHTML = ui.emptyState({
      icon: "shield",
      title: "Not a participant",
      text: "Only the learner or mentor can mark this session complete.",
      action: '<a class="btn btn--primary" href="my-requests.html">Go to My requests</a>'
    });
    return;
  }

  document.title = "Complete session · Campus Skill Hub";

  function sessionDate() {
    return (request.sessionDetails && request.sessionDetails.date) || request.preferredDate;
  }
  function sessionTime() {
    return (request.sessionDetails && request.sessionDetails.time) || request.preferredTime;
  }

  root.innerHTML =
    '<div class="container container--narrow">' +
    ui.breadcrumbs([
      { label: "My requests", href: "my-requests.html" },
      { label: "Complete session" }
    ]) +
    '<section class="success-panel" aria-labelledby="completion-heading">' +
    '<div class="success-panel__icon"><span data-icon="check-circle"></span></div>' +
    '<h1 id="completion-heading">Mark session complete</h1>' +
    '<p>' +
    "Mark the " + util.escapeHtml(skill ? skill.name : "session") + " with " +
    util.escapeHtml(role === "learner" ? (mentor ? mentor.fullName : "your mentor") : (learner ? learner.fullName : "your learner")) +
    " as complete. Both parties can then leave a review.</p>" +

    '<div class="success-summary">' +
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
    '</div>' +

    '<form id="completion-form" class="mt-5" novalidate>' +
    '<div class="field">' +
    '<label class="field__label" for="completion-note">Completion note (optional)</label>' +
    '<textarea class="textarea" id="completion-note" rows="4" placeholder="What did you cover? This helps both of you remember the session."></textarea>' +
    '</div>' +
    '<button class="btn btn--primary btn--block btn--lg" type="submit"><span data-icon="check-circle"></span> Mark complete</button>' +
    '</form>' +

    '<div class="success-panel__actions mt-4">' +
    '<a class="btn btn--outline" href="my-requests.html">Back to requests</a>' +
    '</div>' +
    '</section>' +
    '</div>';

  const form = document.getElementById("completion-form");
  const noteInput = document.getElementById("completion-note");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const patch = {
      status: "Completed",
      completedAt: new Date().toISOString()
    };
    if (noteInput.value.trim()) {
      const details = Object.assign({}, request.sessionDetails || {}, {
        note: (request.sessionDetails && request.sessionDetails.note ? request.sessionDetails.note + " " : "") + noteInput.value.trim()
      });
      patch.sessionDetails = details;
    }

    store.updateRequest(request.id, patch);

    store.addNotification({
      userId: request.learnerId === user.id ? request.mentorId : request.learnerId,
      type: "session",
      message: util.escapeHtml(user.fullName) + " marked your " + util.escapeHtml(skill ? skill.name : "session") + " as completed. Leave a review to close the loop.",
      link: "rating-review.html?id=" + request.id
    });

    ui.flash("Session marked complete.", "success");
    window.location.href = ui.pageUrl("rating-review.html") + "?id=" + encodeURIComponent(request.id);
  });
})();
