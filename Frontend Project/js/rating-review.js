/* ==========================================================================
   Campus Skill Hub — Rating & review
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
    window.location.replace(ui.pageUrl("login.html") + "?next=" + encodeURIComponent("rating-review.html"));
    return;
  }

  const root = document.getElementById("review-root");
  const id = ui.query("id");

  if (!root || !id) {
    if (root) root.innerHTML = ui.emptyState({
      icon: "search",
      title: "No session selected",
      text: "Open a completed session from My requests to leave a review.",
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

  if (!store.isParticipant(request, user.id)) {
    root.innerHTML = ui.emptyState({
      icon: "shield",
      title: "Not a participant",
      text: "Only the learner or mentor can review this session.",
      action: '<a class="btn btn--primary" href="my-requests.html">Go to My requests</a>'
    });
    return;
  }

  if (request.status !== "Completed") {
    root.innerHTML = ui.emptyState({
      icon: "hourglass",
      title: "Session not yet completed",
      text: "Reviews can only be left after a session is marked complete.",
      action: '<a class="btn btn--primary" href="my-requests.html">Go to My requests</a>'
    });
    return;
  }

  const existing = store.findReview(request.id, user.id);
  if (existing) {
    root.innerHTML = ui.emptyState({
      icon: "check-circle",
      title: "Review already submitted",
      text: "Thank you for rating this session. You can edit it later from your profile.",
      action: '<a class="btn btn--primary" href="my-profile.html">Go to your profile</a>'
    });
    return;
  }

  const reviewee = role === "learner" ? mentor : learner;
  document.title = "Review your session · Campus Skill Hub";

  let rating = 5;

  root.innerHTML =
    '<div class="container container--narrow">' +
    ui.breadcrumbs([
      { label: "My requests", href: "my-requests.html" },
      { label: "Review session" }
    ]) +
    '<section class="review-form" aria-labelledby="review-heading">' +
    '<div class="review-target">' +
    ui.avatar(reviewee, "lg") +
    "<div>" +
    "<strong>" + util.escapeHtml(reviewee.fullName) + "</strong>" +
    "<span>Session on " + util.escapeHtml(skill ? skill.name : "a skill") + " · " +
    util.formatDate((request.sessionDetails && request.sessionDetails.date) || request.preferredDate) + "</span>" +
    "</div>" +
    ui.bookmarkButton("student", reviewee.id, { name: reviewee.fullName }) +
    "</div>" +

    '<h2 id="review-heading">How would you rate ' + util.escapeHtml(reviewee.fullName.split(" ")[0]) + "?</h2>" +
    '<div class="rating-input" id="rating-input" role="radiogroup" aria-labelledby="review-heading">' +
    [5, 4, 3, 2, 1].map(function (value) {
      const checked = value === rating ? ' checked="checked"' : "";
      return (
        '<input type="radio" name="rating" id="rating-' + value + '" value="' + value + '"' + checked + '>' +
        '<label for="rating-' + value + '"><span data-icon="star" class="icon icon--fill star--empty" style="width:34px;height:34px"></span></label>'
      );
    }).join("") +
    "</div>" +

    '<form id="review-form" class="mt-5" novalidate>' +
    '<div class="field">' +
    '<label class="field__label" for="review-comment">Your review <span class="req" aria-hidden="true">*</span></label>' +
    '<textarea class="textarea" id="review-comment" maxlength="500" rows="6" placeholder="What went well? What could be better? Be specific and kind."></textarea>' +
    '<span class="char-count" id="review-count">0 / 500</span>' +
    '<p class="field__hint">At least 20 characters helps future learners decide.</p>' +
    '<p class="field__error" role="alert"></p>' +
    '</div>' +
    '<button class="btn btn--primary btn--block btn--lg" type="submit" id="submit-review"><span data-icon="star"></span> Submit review</button>' +
    '</form>' +

    '<div class="thank-you-stars mt-6" id="thank-you-stars" hidden>' +
    "Thank you! " + Array(5).fill('<span data-icon="star" class="icon icon--fill" style="width:30px;height:30px"></span>').join("") +
    '<p class="text-center text-sm muted">Your review will appear on their profile.</p>' +
    '</div>' +
    '</section>' +
    '</div>';

  /* ------------------------------------------------------------------------
     Star rating interaction
     ------------------------------------------------------------------------ */
  const ratingInput = document.getElementById("rating-input");
  const radios = ratingInput ? ratingInput.querySelectorAll('input[name=rating]') : [];
  const stars = ratingInput ? ratingInput.querySelectorAll('label .icon') : [];

  function updateStars() {
    radios.forEach(function (radio) {
      const label = radio.parentElement;
      const icon = label ? label.querySelector(".icon") : null;
      if (!icon) return;
      icon.className = "icon icon--fill star--empty";
      if (radio.checked) {
        // filled stars up to this value
      }
    });
    // repaint: first `rating` icons filled
    stars.forEach(function (icon, index) {
      const value = 5 - index;
      if (value <= rating) {
        icon.className = "icon icon--fill";
        icon.style.color = "var(--star)";
      } else {
        icon.className = "icon icon--fill star--empty";
        icon.style.color = "";
      }
    });
  }

  ratingInput.addEventListener("click", function (event) {
    const radio = event.target.closest('input[name=rating]');
    if (!radio) return;
    rating = Number(radio.value);
    updateStars();
  });

  ratingInput.addEventListener("change", function () {
    const checked = ratingInput.querySelector('input[name=rating]:checked');
    if (checked) rating = Number(checked.value);
    updateStars();
  });

  updateStars();

  /* ------------------------------------------------------------------------
     Comment char count
     ------------------------------------------------------------------------ */
  const commentInput = document.getElementById("review-comment");
  const reviewCount = document.getElementById("review-count");
  if (commentInput && reviewCount) {
    commentInput.addEventListener("input", function () {
      reviewCount.textContent = commentInput.value.length + " / 500";
    });
  }

  /* ------------------------------------------------------------------------
     Submit
     ------------------------------------------------------------------------ */
  const form = document.getElementById("review-form");
  const submitBtn = document.getElementById("submit-review");
  const thankYou = document.getElementById("thank-you-stars");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const reviewCheck = v.review(commentInput.value);
    const field = commentInput;
    const wrapper = field.closest(".field");
    if (!reviewCheck.ok) {
      wrapper.classList.add("field--invalid");
      field.setAttribute("aria-invalid", "true");
      let error = wrapper.querySelector(".field__error");
      if (!error) {
        error = document.createElement("p");
        error.className = "field__error";
        error.setAttribute("role", "alert");
        wrapper.appendChild(error);
      }
      error.id = error.id || field.id + "-error";
      field.setAttribute("aria-describedby", error.id);
      error.innerHTML = CSH.icon("alert-circle") + "<span>" + util.escapeHtml(reviewCheck.message) + "</span>";
      field.focus();
      return;
    }
    wrapper.classList.remove("field--invalid");
    field.removeAttribute("aria-invalid");

    const review = {
      id: "rev_" + Date.now(),
      requestId: request.id,
      reviewerId: user.id,
      revieweeId: reviewee.id,
      rating: rating,
      comment: commentInput.value.trim(),
      createdAt: new Date().toISOString()
    };

    store.addReview(review);

    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting…";
    form.hidden = true;
    thankYou.hidden = false;

    ui.toast("Review submitted. Thank you!", "success");
    window.setTimeout(function () {
      window.location.href = ui.pageUrl("my-requests.html") + "?view=sent&status=Completed";
    }, 1200);
  });
})();
