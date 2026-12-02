/* ==========================================================================
   Campus Skill Hub — Public student profile
   ========================================================================== */

(function () {
  "use strict";

  const CSH = window.CSH;
  const store = CSH.store;
  const util = CSH.util;
  const ui = CSH.ui;

  function reviewMarkup(review) {
    const reviewer = store.getStudent(review.reviewerId);
    const request = store.getRequest(review.requestId);
    return (
      '<article class="review-card">' +
      '<div class="review-card__head">' +
      ui.avatar(reviewer, "sm") +
      '<div class="review-card__who"><strong>' +
      util.escapeHtml(reviewer ? reviewer.fullName : "Campus peer") +
      "</strong><span>" +
      util.timeAgo(review.createdAt) +
      "</span></div>" +
      ui.stars(review.rating) +
      "</div>" +
      "<p>" +
      util.escapeHtml(review.comment) +
      "</p>" +
      (request
        ? '<span class="review-card__skill">' +
          CSH.icon("book-open", "icon--sm") +
          "Session on " +
          util.escapeHtml(ui.skillName(request.skillId)) +
          "</span>"
        : "") +
      "</article>"
    );
  }

  function render() {
    const root = document.getElementById("profile-root");
    if (!root) return;

    const id = ui.query("id") || store.getCurrentUserId();
    const student = store.getStudent(id);

    if (!student) {
      root.innerHTML =
        '<div class="container container--narrow">' +
        ui.breadcrumbs([{ label: "Explore", href: "explore-skills.html" }, { label: "Profile not found" }]) +
        ui.emptyState({
          icon: "user",
          title: "We could not find that student",
          text: "The profile link may be out of date. Browse the catalogue to find another peer mentor.",
          action: '<a class="btn btn--primary" href="explore-skills.html">Explore skills</a>'
        }) +
        "</div>";
      return;
    }

    document.title = student.fullName + " | Campus Skill Hub";

    const isOwn = student.id === store.getCurrentUserId();
    const reviews = store.reviewsForStudent(student.id);
    const teach = student.teachSkills || [];
    const learn = student.learnSkills || [];
    const taught = store.getRequests().filter(function (request) {
      return request.mentorId === student.id && request.status === "Completed";
    }).length;
    const firstSkill = teach.length ? teach[0].skillId : "";
    const saved = store.isStudentSaved(store.getCurrentUserId(), student.id);

    const actions = isOwn
      ? '<a class="btn btn--primary btn--sm" href="add-edit-skills.html">' +
        CSH.icon("plus", "icon--sm") +
        "Manage skills</a>"
      : '<button type="button" class="btn btn--outline btn--sm bookmark-toggle" data-bookmark-student="' +
        util.escapeHtml(student.id) +
        '" data-bookmark-name="' +
        util.escapeHtml(student.fullName) +
        '" data-show-label="true" aria-pressed="' +
        (saved ? "true" : "false") +
        '">' +
        (saved ? CSH.iconFilled("bookmark") : CSH.icon("bookmark")) +
        "<span>" +
        (saved ? "Saved" : "Bookmark") +
        "</span></button>" +
        (firstSkill
          ? '<a class="btn btn--primary btn--sm" href="request-session.html?student=' +
            encodeURIComponent(student.id) +
            "&skill=" +
            encodeURIComponent(firstSkill) +
            '">' +
            CSH.icon("send", "icon--sm") +
            "Request session</a>"
          : "");

    root.innerHTML =
      '<div class="container">' +
      ui.breadcrumbs([
        { label: "Dashboard", href: "explore-skills.html" },
        { label: "My profile" }
      ]) +
      '<section class="profile-hero" aria-labelledby="profile-name">' +
      '<div class="profile-hero__banner"></div>' +
      '<div class="profile-hero__body">' +
      '<div class="profile-hero__identity">' +
      '<span class="profile-hero__avatar">' +
      ui.avatar(student, "2xl") +
      "</span>" +
      "<div>" +
      '<h1 class="profile-hero__name" id="profile-name">' +
      util.escapeHtml(student.fullName) +
      "</h1>" +
      '<div class="profile-hero__meta">' +
      "<span>" +
      CSH.icon("graduation-cap", "icon--sm") +
      util.escapeHtml(student.course) +
      " · " +
      util.escapeHtml(student.academicYear) +
      "</span>" +
      "<span>" +
      CSH.icon("mail", "icon--sm") +
      util.escapeHtml(student.email) +
      "</span>" +
      (isOwn ? '<span class="badge badge--primary">This is you</span>' : "") +
      "</div>" +
      '<div class="mt-2">' +
      ui.ratingSummary(student) +
      "</div></div></div>" +
      '<div class="profile-hero__actions">' +
      actions +
      "</div></div>" +
      '<div class="profile-hero__lower">' +
      '<p class="profile-hero__bio">' +
      util.escapeHtml(student.bio) +
      "</p>" +
      ((student.interests || []).length
        ? '<div class="profile-hero__interests">' +
          student.interests
            .map(function (interest) {
              return '<span class="tag">' + util.escapeHtml(interest) + "</span>";
            })
            .join("") +
          "</div>"
        : "") +
      "</div></section>" +
      '<div class="profile-grid mt-6">' +
      '<div class="stack">' +
      '<section class="card card--pad" aria-labelledby="teach-heading">' +
      '<div class="profile-section__head"><h2 id="teach-heading">' +
      CSH.icon("book-open", "icon--sm") +
      "Skills " +
      (isOwn ? "I" : util.escapeHtml(student.fullName.split(" ")[0])) +
      " can teach</h2><span class=\"badge badge--neutral\">" +
      teach.length +
      "</span></div>" +
      (teach.length
        ? '<div class="teach-list">' +
          teach
            .map(function (entry) {
              const skill = store.getSkill(entry.skillId);
              return (
                '<div class="teach-item">' +
                '<span class="teach-item__icon">' +
                CSH.icon(util.categoryIcon(skill ? skill.category : "Other")) +
                "</span>" +
                '<div class="teach-item__main"><strong>' +
                util.escapeHtml(skill ? skill.name : "Skill") +
                "</strong><span>" +
                util.escapeHtml(skill ? skill.category : "") +
                "</span></div>" +
                ui.levelBadge(entry.level) +
                "</div>"
              );
            })
            .join("") +
          "</div>"
        : '<p class="text-sm muted">No teaching skills added yet.</p>') +
      "</section>" +
      '<section class="card card--pad" aria-labelledby="learn-heading">' +
      '<div class="profile-section__head"><h2 id="learn-heading">' +
      CSH.icon("target", "icon--sm") +
      "Wants to learn</h2></div>" +
      (learn.length
        ? '<div class="tag-list">' +
          learn
            .map(function (entry) {
              return '<span class="tag tag--purple">' + util.escapeHtml(ui.skillName(entry.skillId)) + "</span>";
            })
            .join("") +
          "</div>"
        : '<p class="text-sm muted">No learning goals listed yet.</p>') +
      "</section>" +
      '<section class="card card--pad" aria-labelledby="reviews-heading">' +
      '<div class="profile-section__head"><h2 id="reviews-heading">' +
      CSH.icon("star", "icon--sm") +
      "Peer reviews</h2><span class=\"badge badge--neutral\">" +
      reviews.length +
      " written</span></div>" +
      (reviews.length
        ? '<div class="review-list">' +
          reviews.map(reviewMarkup).join("") +
          "</div>"
        : ui.emptyState({
            icon: "message-circle",
            title: "No written reviews yet",
            text: isOwn
              ? "Complete a session with a peer and they can leave you a review."
              : "Be the first to learn with " + student.fullName.split(" ")[0] + " and share feedback.",
            action: isOwn
              ? '<a class="btn btn--outline btn--sm" href="my-requests.html">View requests</a>'
              : firstSkill
                ? '<a class="btn btn--primary btn--sm" href="request-session.html?student=' +
                  encodeURIComponent(student.id) +
                  "&skill=" +
                  encodeURIComponent(firstSkill) +
                  '">Request a session</a>'
                : ""
          })) +
      "</section></div>" +
      '<aside class="stack" aria-label="Profile summary">' +
      '<section class="card card--pad">' +
      '<div class="rating-block">' +
      '<span class="rating-block__score">' +
      (Number(student.ratingAverage) || 0).toFixed(1) +
      "</span>" +
      "<div>" +
      ui.stars(student.ratingAverage) +
      '<div class="rating-block__meta">' +
      (Number(student.reviewCount) || 0) +
      " " +
      util.plural(Number(student.reviewCount) || 0, "review") +
      " in total</div></div></div>" +
      '<div class="profile-stats mt-3">' +
      '<div class="profile-stat"><strong>' +
      teach.length +
      "</strong><span>Teaching</span></div>" +
      '<div class="profile-stat"><strong>' +
      learn.length +
      "</strong><span>Learning</span></div>" +
      '<div class="profile-stat"><strong>' +
      taught +
      "</strong><span>Completed</span></div>" +
      '<div class="profile-stat"><strong>' +
      reviews.length +
      "</strong><span>Reviews</span></div>" +
      "</div></section>" +
      (isOwn
        ? ""
        : '<section class="card card--pad">' +
          '<h2 class="panel__title">' +
          CSH.icon("info", "icon--sm") +
          "Session details</h2>" +
          '<div class="stack stack--sm text-sm muted">' +
          '<p>Send a request with a preferred date, time and mode. ' +
          util.escapeHtml(student.fullName.split(" ")[0]) +
          " can accept or suggest another slot.</p>" +
          '<p>All sessions are peer-to-peer and free. This demo does not process payments.</p></div></section>') +
      "</aside></div></div>";
  }

  document.addEventListener("DOMContentLoaded", render);
})();
