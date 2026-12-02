/* ==========================================================================
   Campus Skill Hub — Landing page
   ========================================================================== */

(function () {
  "use strict";

  const CSH = window.CSH;
  const store = CSH.store;
  const util = CSH.util;
  const ui = CSH.ui;

  function renderHeroActions(user) {
    const target = document.getElementById("hero-actions");
    if (!target) return;
    if (user) {
      target.innerHTML =
        '<a class="btn btn--primary btn--lg" href="pages/dashboard.html">Go to dashboard' +
        CSH.icon("arrow-right") +
        "</a>" +
        '<a class="btn btn--outline btn--lg" href="pages/explore-skills.html">Explore skills</a>';
      const eyebrow = document.getElementById("hero-eyebrow-text");
      if (eyebrow) eyebrow.textContent = "Welcome back, " + user.fullName.split(" ")[0];
    } else {
      target.innerHTML =
        '<a class="btn btn--primary btn--lg" href="pages/explore-skills.html">Explore skills' +
        CSH.icon("arrow-right") +
        "</a>" +
        '<a class="btn btn--outline btn--lg" href="pages/signup.html">Create free account</a>';
    }
  }

  function renderCategories() {
    const target = document.getElementById("popular-categories");
    if (!target) return;
    const skills = store.getSkills();
    const students = store.getStudents();

    target.innerHTML = CSH.seed.categories
      .map(function (category) {
        const inCategory = skills.filter(function (skill) {
          return skill.category === category;
        });
        const mentorIds = {};
        inCategory.forEach(function (skill) {
          ui.skillMentors(skill.id).forEach(function (student) {
            mentorIds[student.id] = true;
          });
        });
        const mentorCount = Object.keys(mentorIds).length;
        return (
          '<a class="category-card" href="pages/explore-skills.html?category=' +
          encodeURIComponent(category) +
          '">' +
          '<span class="category-card__icon">' +
          CSH.icon(util.categoryIcon(category)) +
          "</span>" +
          "<strong>" +
          util.escapeHtml(category) +
          "</strong>" +
          "<small>" +
          inCategory.length +
          " " +
          util.plural(inCategory.length, "skill") +
          " · " +
          mentorCount +
          " " +
          util.plural(mentorCount, "mentor") +
          "</small>" +
          "</a>"
        );
      })
      .join("");

    // Keep the count of demo students out of any claim-like copy.
    const note = document.getElementById("catalogue-note");
    if (note) {
      note.textContent =
        skills.length + " skills across " + CSH.seed.categories.length + " categories in this demo catalogue.";
    }
  }

  function renderHeroVisual() {
    const target = document.getElementById("hero-visual");
    if (!target) return;
    const priya = store.getStudent("u_priya");
    const demo = store.getStudent("u_demo");
    target.innerHTML =
      '<div class="hero-glow"></div>' +
      '<div class="float-card float-card--one">' +
      CSH.icon("check-circle") +
      "<div>Request accepted<small>Sneha · Public Speaking</small></div></div>" +
      '<div class="match-card">' +
      '<div class="match-card__bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span>Campus match</span></div>' +
      '<div class="match-person">' +
      ui.avatar(priya, "md") +
      "<div><strong>" +
      util.escapeHtml(priya ? priya.fullName : "Priya Raj") +
      "</strong><small>" +
      util.escapeHtml(priya ? priya.course + " · " + priya.academicYear : "Design student") +
      '</small></div><span class="badge badge--success">UI/UX</span></div>' +
      '<div class="match-link">' +
      "<span></span>" +
      CSH.icon("arrow-right") +
      "<span></span></div>" +
      '<div class="match-person">' +
      ui.avatar(demo, "md") +
      "<div><strong>You</strong><small>Looking for Figma help</small></div>" +
      '<span class="badge badge--neutral">Learner</span></div>' +
      '<div class="match-card__skills"><span class="tag tag--primary">Figma</span><span class="tag tag--primary">User flows</span><span class="tag tag--primary">Prototyping</span></div>' +
      '<div class="match-card__foot"><span>Peer session · free</span><span class="badge badge--neutral">Demo data</span></div>' +
      "</div>" +
      '<div class="float-card float-card--two">' +
      CSH.icon("star") +
      "<div>4.9 average rating<small>From peer reviews</small></div></div>";
  }

  function renderFeaturedSkills() {
    const target = document.getElementById("featured-skills");
    if (!target) return;
    const skills = store
      .getSkills()
      .slice()
      .sort(function (a, b) {
        return ui.skillMentors(b.id).length - ui.skillMentors(a.id).length || a.name.localeCompare(b.name);
      })
      .slice(0, 6);
    target.innerHTML = skills.map(function (skill) {
      return ui.skillCard(skill);
    }).join("");
  }

  function renderFeaturedStudents() {
    const target = document.getElementById("featured-students");
    if (!target) return;
    const current = store.getCurrentUserId();
    const students = store
      .getStudents()
      .filter(function (student) {
        return student.id !== current;
      })
      .sort(function (a, b) {
        return (b.ratingAverage || 0) - (a.ratingAverage || 0) || (b.reviewCount || 0) - (a.reviewCount || 0);
      })
      .slice(0, 3);

    target.innerHTML = students
      .map(function (student) {
        return ui.studentCard(student, { showBio: true });
      })
      .join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    const user = store.getCurrentUser();
    renderHeroActions(user);
    renderHeroVisual();
    renderCategories();
    renderFeaturedSkills();
    renderFeaturedStudents();
    // Update bottom CTA based on login state
    const ctaHeading = document.getElementById("cta-heading");
    const ctaText = document.getElementById("cta-text");
    const ctaActions = document.getElementById("cta-actions");
    if (user) {
      ctaHeading.textContent = "Ready for your next session?";
      ctaText.textContent = "You already have an account. Get straight to your dashboard or explore other skills.";
      ctaActions.innerHTML =
        '<a class="btn btn--primary btn--lg" href="pages/dashboard.html">Go to dashboard</a>' +
        '<a class="btn btn--outline btn--lg" href="pages/explore-skills.html">Explore skills</a>';
    } else {
      ctaHeading.textContent = "Ready to learn something new?";
      ctaText.textContent = "Create a free demo account, or log in with the demo credentials to explore the full flow.";
      ctaActions.innerHTML =
        '<a class="btn btn--white btn--lg" href="pages/signup.html">Create an account</a>' +
        '<a class="btn btn--outline btn--lg" href="pages/login.html">Log in to the demo</a>';
    }
  });
})();
