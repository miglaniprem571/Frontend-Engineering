/* ==========================================================================
   Campus Skill Hub — Dashboard
   ========================================================================== */

(function () {
  "use strict";

  const CSH = window.CSH;
  const store = CSH.store;
  const util = CSH.util;
  const ui = CSH.ui;

  function sessionDate(request) {
    return (request.sessionDetails && request.sessionDetails.date) || request.preferredDate;
  }

  function sessionTime(request) {
    return (request.sessionDetails && request.sessionDetails.time) || request.preferredTime;
  }

  function renderGreeting(user) {
    const greeting = document.getElementById("dashboard-greeting");
    if (greeting) {
      greeting.textContent = ui.timeGreeting() + ", " + user.fullName.split(" ")[0] + ".";
    }
    const dateLine = document.getElementById("dashboard-date");
    if (dateLine) {
      dateLine.textContent = util.formatDate(new Date(), {
        weekday: "long",
        day: "numeric",
        month: "long"
      });
    }
  }

  function renderStats(user) {
    const requests = store.requestsForUser(user.id);
    const pending = requests.filter(function (request) {
      return request.status === "Pending" && request.status !== "Cancelled";
    }).length;
    const today = util.todayISO();
    const upcoming = requests.filter(function (request) {
      return request.status === "Accepted" && sessionDate(request) >= today;
    }).length;

    const values = {
      "stat-learning": (user.learnSkills || []).length,
      "stat-teaching": (user.teachSkills || []).length,
      "stat-pending": pending,
      "stat-upcoming": upcoming
    };
    Object.keys(values).forEach(function (id) {
      const node = document.getElementById(id);
      if (node) node.textContent = String(values[id]);
    });

    const summary = document.getElementById("dashboard-summary");
    if (summary) {
      if (!requests.length) {
        summary.textContent = "Your dashboard is ready. Start by exploring a skill you would like to learn.";
      } else {
        summary.textContent =
          pending +
          " " +
          util.plural(pending, "request") +
          " waiting and " +
          upcoming +
          " upcoming " +
          util.plural(upcoming, "session") +
          ". Keep the momentum going.";
      }
    }
  }

  function renderPending(user) {
    const target = document.getElementById("pending-list");
    if (!target) return;
    const requests = store
      .requestsForUser(user.id)
      .filter(function (request) {
        return request.status === "Pending";
      })
      .sort(function (a, b) {
        return new Date(b.createdAt) - new Date(a.createdAt);
      })
      .slice(0, 4);

    if (!requests.length) {
      target.innerHTML = ui.emptyState({
        icon: "inbox",
        title: "No pending requests",
        text: "When you send or receive a learning request, it will appear here until someone responds.",
        action:
          '<a class="btn btn--primary btn--sm" href="explore-skills.html">Find a peer mentor</a>'
      });
      return;
    }

    target.innerHTML = requests
      .map(function (request) {
        const other = store.getOtherParticipant(request, user.id);
        const incoming = request.mentorId === user.id;
        const direction = incoming ? "From " : "To ";
        return (
          '<a class="request-row" href="session-details.html?id=' +
          encodeURIComponent(request.id) +
          '">' +
          ui.avatar(other, "sm") +
          '<span class="request-row__main">' +
          "<strong>" +
          direction +
          util.escapeHtml(other ? other.fullName : "Student") +
          "</strong>" +
          "<span>" +
          util.escapeHtml(ui.skillName(request.skillId)) +
          " · " +
          util.formatShortDate(sessionDate(request)) +
          " at " +
          util.formatTime(sessionTime(request)) +
          "</span></span>" +
          '<span class="request-row__side">' +
          ui.statusChip(request.status) +
          "</span></a>"
        );
      })
      .join("");
  }

  function renderUpcoming(user) {
    const target = document.getElementById("upcoming-list");
    if (!target) return;
    const today = util.todayISO();
    const requests = store
      .requestsForUser(user.id)
      .filter(function (request) {
        return request.status === "Accepted" && sessionDate(request) >= today;
      })
      .sort(function (a, b) {
        return new Date(sessionDate(a)) - new Date(sessionDate(b));
      })
      .slice(0, 3);

    if (!requests.length) {
      target.innerHTML = ui.emptyState({
        icon: "calendar",
        title: "No upcoming sessions",
        text: "Accepted requests with a future date will show up here with the agreed time and mode.",
        action: '<a class="btn btn--outline btn--sm" href="my-requests.html">View requests</a>'
      });
      return;
    }

    target.innerHTML = requests
      .map(function (request) {
        const other = store.getOtherParticipant(request, user.id);
        const date = util.parseDate(sessionDate(request));
        const day = date ? date.getDate() : "–";
        const month = date
          ? new Intl.DateTimeFormat("en-GB", { month: "short" }).format(date)
          : "";
        return (
          '<a class="session-row" href="session-details.html?id=' +
          encodeURIComponent(request.id) +
          '">' +
          '<span class="session-date"><strong>' +
          day +
          "</strong><span>" +
          month +
          "</span></span>" +
          '<span class="session-row__main">' +
          "<strong>" +
          util.escapeHtml(other ? other.fullName : "Student") +
          "</strong>" +
          "<span>" +
          util.escapeHtml(ui.skillName(request.skillId)) +
          " · " +
          util.formatTime(sessionTime(request)) +
          " · " +
          util.escapeHtml(request.mode) +
          "</span></span>" +
          CSH.icon("chevron-right", "icon--sm") +
          "</a>"
        );
      })
      .join("");
  }

  function renderRecommended(user) {
    const target = document.getElementById("recommended-grid");
    if (!target) return;
    const learnIds = (user.learnSkills || []).map(function (entry) {
      return entry.skillId;
    });
    const students = store.getStudents().filter(function (student) {
      return student.id !== user.id;
    });

    const scored = students
      .map(function (student) {
        const matches = (student.teachSkills || []).filter(function (entry) {
          return learnIds.indexOf(entry.skillId) !== -1;
        }).length;
        return { student: student, matches: matches };
      })
      .sort(function (a, b) {
        return (
          b.matches - a.matches ||
          (b.student.ratingAverage || 0) - (a.student.ratingAverage || 0) ||
          (b.student.reviewCount || 0) - (a.student.reviewCount || 0)
        );
      })
      .slice(0, 3);

    target.innerHTML = scored
      .map(function (entry) {
        return ui.studentCard(entry.student, { showBookmark: false });
      })
      .join("");

    const label = document.getElementById("recommended-note");
    if (label) {
      label.textContent = learnIds.length
        ? "Based on the skills you want to learn. A simple rule-based match, not an AI recommendation."
        : "Top-rated peers in this demo. Add skills you want to learn to improve this list.";
    }
  }

  function renderSkillChips(user) {
    const teach = document.getElementById("teach-skills");
    const learn = document.getElementById("learn-skills");

    if (teach) {
      teach.innerHTML = (user.teachSkills || []).length
        ? user.teachSkills
            .map(function (entry) {
              return (
                '<span class="skill-chip">' +
                CSH.icon(util.categoryIcon((store.getSkill(entry.skillId) || {}).category), "icon--xs") +
                util.escapeHtml(ui.skillName(entry.skillId)) +
                '<span class="level">' +
                util.escapeHtml(entry.level) +
                "</span></span>"
              );
            })
            .join("")
        : '<span class="text-sm muted">You have not added any teaching skills yet.</span>';
    }

    if (learn) {
      learn.innerHTML = (user.learnSkills || []).length
        ? user.learnSkills
            .map(function (entry) {
              return (
                '<span class="skill-chip skill-chip--learn">' +
                CSH.icon(util.categoryIcon((store.getSkill(entry.skillId) || {}).category), "icon--xs") +
                util.escapeHtml(ui.skillName(entry.skillId)) +
                "</span>"
              );
            })
            .join("")
        : '<span class="text-sm muted">Add the skills you would like to learn.</span>';
    }
  }

  function renderReviewPrompts(user) {
    const target = document.getElementById("review-list");
    if (!target) return;
    const pendingReviews = store
      .requestsForUser(user.id)
      .filter(function (request) {
        return request.status === "Completed" && !store.findReview(request.id, user.id);
      })
      .sort(function (a, b) {
        return new Date(b.completedAt || b.createdAt) - new Date(a.completedAt || a.createdAt);
      })
      .slice(0, 3);

    if (!pendingReviews.length) {
      target.innerHTML = ui.emptyState({
        icon: "star",
        title: "No reviews waiting",
        text: "After a session is completed you can rate your peer and leave a short review.",
        action: '<a class="btn btn--outline btn--sm" href="my-requests.html">View requests</a>'
      });
      return;
    }

    target.innerHTML = pendingReviews
      .map(function (request) {
        const other = store.getOtherParticipant(request, user.id);
        return (
          '<div class="review-prompt">' +
          ui.avatar(other, "sm") +
          '<div class="review-prompt__main">' +
          "<strong>Rate your session with " +
          util.escapeHtml(other ? other.fullName : "your peer") +
          "</strong>" +
          "<span>" +
          util.escapeHtml(ui.skillName(request.skillId)) +
          " · completed " +
          util.timeAgo(request.completedAt) +
          "</span></div>" +
          '<a class="btn btn--outline btn--sm" href="rating-review.html?id=' +
          encodeURIComponent(request.id) +
          '">Review</a></div>'
        );
      })
      .join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    const user = store.getCurrentUser();
    if (!user) return;
    renderGreeting(user);
    renderStats(user);
    renderPending(user);
    renderUpcoming(user);
    renderRecommended(user);
    renderSkillChips(user);
    renderReviewPrompts(user);
  });
})();
