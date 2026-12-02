/* ==========================================================================
   Campus Skill Hub — My requests
   ========================================================================== */

(function () {
  "use strict";

  const CSH = window.CSH;
  const store = CSH.store;
  const util = CSH.util;
  const ui = CSH.ui;

  const user = store.getCurrentUser();
  if (!user) {
    window.location.replace(ui.pageUrl("login.html") + "?next=" + encodeURIComponent("my-requests.html"));
    return;
  }

  const list = document.getElementById("requests-list");
  const sentTab = document.getElementById("tab-sent");
  const receivedTab = document.getElementById("tab-received");
  const sentCount = document.getElementById("sent-count");
  const receivedCount = document.getElementById("received-count");
  const statusFilter = document.getElementById("status-filter");
  const simulateSelect = document.getElementById("simulate-request");
  const simulateButton = document.getElementById("simulate-accept");
  const demoTools = document.querySelector(".demo-tools");

  let state = { view: "sent", status: "All" };

  /* ------------------------------------------------------------------------
     Data helpers
     ------------------------------------------------------------------------ */
  function allRequests() {
    return store.requestsForUser(user.id).slice().sort(function (a, b) {
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }

  function counts() {
    const all = allRequests();
    const sent = all.filter(function (r) { return r.learnerId === user.id; }).length;
    const received = all.filter(function (r) { return r.mentorId === user.id; }).length;
    if (sentCount) sentCount.textContent = String(sent);
    if (receivedCount) receivedCount.textContent = String(received);
  }

  function filtered() {
    return allRequests().filter(function (request) {
      const byView = state.view === "sent"
        ? request.learnerId === user.id
        : request.mentorId === user.id;
      const byStatus = state.status === "All" || request.status === state.status;
      return byView && byStatus;
    });
  }

  function otherParticipant(request) {
    return store.getOtherParticipant(request, user.id);
  }

  function isLearner(request) {
    return request.learnerId === user.id;
  }

  /* ------------------------------------------------------------------------
     Render
     ------------------------------------------------------------------------ */
  function render() {
    counts();
    const results = filtered();
    if (!list) return;

    if (!results.length) {
      const empty = state.view === "sent"
        ? { title: "No " + state.status.toLowerCase() + " sent requests", text: "Requests you send to peer mentors will appear here until they respond." }
        : { title: "No " + state.status.toLowerCase() + " received requests", text: "Requests from other students will appear here. You can accept, decline or suggest another time." };
      empty.action = '<a class="btn btn--outline btn--sm" href="explore-skills.html">Explore skills</a>';
      list.innerHTML = ui.emptyState(empty);
      if (demoTools) demoTools.hidden = state.view !== "sent";
      return;
    }

    list.innerHTML = results.map(function (request) {
      const other = otherParticipant(request);
      const skill = store.getSkill(request.skillId);
      const isPending = request.status === "Pending";
      const canRespond = isPending && request.mentorId === user.id;

      const role = isLearner(request) ? "learner" : "mentor";

      const actions = [];
      const canComplete = request.status === "Accepted" && role === "mentor";
      const canReview = request.status === "Completed" && !store.findReview(request.id, user.id);
      const canCancel = isPending && isLearner(request);

      if (canCancel) {
        actions.push(
          '<button type="button" class="btn btn--ghost btn--sm" data-action="cancel" data-id="' + util.escapeHtml(request.id) + '"><span data-icon="x"></span> Cancel</button>'
        );
      }

      if (canRespond) {
        actions.push(
          '<button type="button" class="btn btn--primary btn--sm" data-action="accept" data-id="' + util.escapeHtml(request.id) + '"><span data-icon="check"></span> Accept</button>' +
          '<button type="button" class="btn btn--outline btn--sm" data-action="decline" data-id="' + util.escapeHtml(request.id) + '"><span data-icon="x"></span> Decline</button>'
        );
      }
      if (canComplete && role === "mentor") {
        actions.push(
          '<button type="button" class="btn btn--outline btn--sm" data-action="complete" data-id="' + util.escapeHtml(request.id) + '"><span data-icon="check-circle"></span> Mark completed</button>'
        );
      }
      if (canReview) {
        actions.push(
          '<a class="btn btn--primary btn--sm" href="rating-review.html?id=' + util.escapeHtml(request.id) + '"><span data-icon="star"></span> Leave a review</a>'
        );
      }

      const sessionLine = request.sessionDetails
        ? "Confirmed · " + util.formatShortDate(request.sessionDetails.date) + " at " + util.formatTime(request.sessionDetails.time) + " · " + request.sessionDetails.mode
        : "Proposed · " + util.formatShortDate(request.preferredDate) + " at " + util.formatTime(request.preferredTime) + " · " + request.mode;

      return (
        '<article class="request-card" data-id="' + util.escapeHtml(request.id) + '">' +
        '<div class="request-card__main">' +
        '<div class="request-card__info">' +
        '<div class="request-card__title">' +
        '<a href="session-details.html?id=' + util.escapeHtml(request.id) + '">' +
        util.escapeHtml(other ? other.fullName : "Student") + " · " + util.escapeHtml(skill ? skill.name : "Skill") +
        "</a></div>" +
        '<span class="request-card__skill"><span data-icon="book-open"></span> ' + util.escapeHtml(skill ? skill.category : "") + "</span>" +
        '<div class="request-card__meta">' +
        '<span><span data-icon="user"></span> ' + util.escapeHtml(other ? other.course : "") + " · " + util.escapeHtml(other ? other.academicYear : "") + "</span>" +
        '<span><span data-icon="calendar"></span> ' + sessionLine + "</span>" +
        "</div>" +
        '<div class="request-card__message">' + util.escapeHtml(request.message || "") + "</div>" +
        '</div></div>' +
        '<div class="request-card__actions">' +
        '<div class="request-card__status">' + ui.statusChip(request.status) + "</div>" +
        actions.join("") +
        "</div></div>" +
        (request.status === "Accepted" && request.sessionDetails && request.sessionDetails.note
          ? '<div class="request-card__message"><strong>Session note:</strong> ' + util.escapeHtml(request.sessionDetails.note) + "</div>"
          : "") +
        "</article>"
      );
    }).join("");

    if (demoTools) {
      demoTools.hidden = state.view !== "sent";
      renderSimulateSelect();
    }
  }

  function renderSimulateSelect() {
    if (!simulateSelect) return;
    const pending = allRequests().filter(function (r) {
      return r.learnerId === user.id && r.status === "Pending";
    });
    simulateSelect.innerHTML = pending.map(function (request) {
      const skill = store.getSkill(request.skillId);
      const other = store.getStudent(request.mentorId);
      return '<option value="' + util.escapeHtml(request.id) + '">' +
        util.escapeHtml(other ? other.fullName : "Student") + " · " +
        util.escapeHtml(skill ? skill.name : "Skill") + "</option>";
    }).join("");
    simulateSelect.hidden = !pending.length;
    if (simulateButton) simulateButton.hidden = !pending.length;
  }

  /* ------------------------------------------------------------------------
     Tab / filter wiring
     ------------------------------------------------------------------------ */
  document.addEventListener("click", function (event) {
    const tab = event.target.closest("[data-view]");
    if (tab) {
      event.preventDefault();
      document.querySelectorAll(".tab").forEach(function (t) {
        t.setAttribute("aria-selected", "false");
      });
      tab.setAttribute("aria-selected", "true");
      state.view = tab.getAttribute("data-view");
      render();
      return;
    }

    const action = event.target.closest("[data-action]");
    if (action) {
      event.preventDefault();
      const id = action.getAttribute("data-id");
      const request = store.getRequest(id);
      if (!request) return;
      const kind = action.getAttribute("data-action");
      handleAction(kind, request);
      return;
    }
  });

  if (statusFilter) {
    statusFilter.addEventListener("change", function () {
      state.status = statusFilter.value;
      render();
    });
  }

  /* ------------------------------------------------------------------------
     Actions
     ------------------------------------------------------------------------ */
  async function handleAction(kind, request) {
    const other = otherParticipant(request);
    const skill = store.getSkill(request.skillId);

    if (kind === "accept") {
      const confirmed = await ui.confirm({
        title: "Accept this request?",
        message: "Accept " + util.escapeHtml(other.fullName || "this student") + "'s request to learn " + util.escapeHtml(skill.name) + ".",
        confirmText: "Accept",
        cancelText: "Cancel"
      });
      if (!confirmed) return;
      store.updateRequest(request.id, { status: "Accepted", acceptedAt: new Date().toISOString() });
      store.addNotification({
        userId: request.learnerId,
        type: "session",
        message: user.fullName + " accepted your request for " + skill.name + ".",
        link: "session-details.html?id=" + request.id
      });
      ui.toast("Request accepted.", "success");
      render();
      return;
    }

    if (kind === "decline") {
      const confirmed = await ui.confirm({
        title: "Decline this request?",
        message: "The learner will be notified. This cannot be undone.",
        danger: true,
        confirmText: "Decline",
        cancelText: "Cancel"
      });
      if (!confirmed) return;
      store.updateRequest(request.id, { status: "Rejected" });
      store.addNotification({
        userId: request.learnerId,
        type: "request",
        message: user.fullName + " declined your request for " + skill.name + ".",
        link: "my-requests.html?view=sent"
      });
      ui.toast("Request declined.", "info");
      render();
      return;
    }

    if (kind === "cancel") {
      const confirmed = await ui.confirm({
        title: "Cancel this request?",
        message: "Are you sure you want to cancel " + util.escapeHtml(other.fullName || "this") + "'s request to learn " + util.escapeHtml(skill.name) + "?",
        confirmText: "Yes, cancel request",
        cancelText: "Keep request",
        danger: true
      });
      if (!confirmed) return;
      store.updateRequest(request.id, { status: "Cancelled" });
      store.addNotification({
        userId: request.mentorId,
        type: "request",
        message: user.fullName + " cancelled their request for " + skill.name + ".",
        link: "my-requests.html?view=sent"
      });
      ui.toast("Request cancelled.", "info");
      render();
      return;
    }

    if (kind === "complete") {
      window.location.href = ui.pageUrl("session-completion.html") + "?id=" + encodeURIComponent(request.id);
      return;
    }
  }

  /* ------------------------------------------------------------------------
     Demo helper: simulate mentor acceptance
     ------------------------------------------------------------------------ */
  if (simulateButton) {
    simulateButton.addEventListener("click", function () {
      const id = simulateSelect.value;
      if (!id) return;
      const request = store.getRequest(id);
      if (!request || request.status !== "Pending") return;
      store.updateRequest(request.id, { status: "Accepted", acceptedAt: new Date().toISOString() });
      store.addNotification({
        userId: request.learnerId,
        type: "session",
        message: "Demo: your request for " + util.escapeHtml((store.getSkill(request.skillId) || {}).name) + " was accepted.",
        link: "session-details.html?id=" + request.id
      });
      ui.toast("Demo: request accepted.", "success");
      render();
    });
  }

  render();
})();
