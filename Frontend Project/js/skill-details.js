/* ==========================================================================
   Campus Skill Hub — Skill details & mentor list
   ========================================================================== */

(function () {
  "use strict";

  const CSH = window.CSH;
  const store = CSH.store;
  const util = CSH.util;
  const ui = CSH.ui;

  const state = {
    level: "All",
    minRating: 0,
    sort: "rating"
  };

  function mentorsFor(skillId) {
    return store
      .getStudents()
      .map(function (student) {
        const entry = (student.teachSkills || []).find(function (item) {
          return item.skillId === skillId;
        });
        return entry ? { student: student, level: entry.level } : null;
      })
      .filter(Boolean);
  }

  function applyFilters(entries) {
    const filtered = entries.filter(function (entry) {
      const levelOk = state.level === "All" || entry.level === state.level;
      const ratingOk = (Number(entry.student.ratingAverage) || 0) >= state.minRating;
      return levelOk && ratingOk;
    });

    const levelOrder = { Expert: 3, Intermediate: 2, Beginner: 1 };
    return filtered.sort(function (a, b) {
      if (state.sort === "name") return a.student.fullName.localeCompare(b.student.fullName);
      if (state.sort === "level") return levelOrder[b.level] - levelOrder[a.level];
      return (
        (b.student.ratingAverage || 0) - (a.student.ratingAverage || 0) ||
        (b.student.reviewCount || 0) - (a.student.reviewCount || 0)
      );
    });
  }

  function renderMentorCard(entry, skill) {
    const student = entry.student;
    return (
      '<article class="mentor-card">' +
      ui.avatar(student, "lg") +
      '<div class="mentor-card__body">' +
      '<div class="mentor-card__top">' +
      "<div>" +
      '<h3 class="mentor-card__name"><a href="student-profile.html?id=' +
      encodeURIComponent(student.id) +
      '">' +
      util.escapeHtml(student.fullName) +
      "</a></h3>" +
      '<p class="mentor-card__meta">' +
      util.escapeHtml(student.course) +
      " · " +
      util.escapeHtml(student.academicYear) +
      "</p></div>" +
      ui.bookmarkButton("student", student.id, { name: student.fullName }) +
      "</div>" +
      '<div class="student-card__rating">' +
      ui.stars(student.ratingAverage) +
      "<strong>" +
      (Number(student.ratingAverage) || 0).toFixed(1) +
      "</strong><span>(" +
      (Number(student.reviewCount) || 0) +
      ")</span></div>" +
      '<div class="mentor-card__tags">' +
      ui.levelBadge(entry.level) +
      '<span class="tag">' +
      CSH.icon(util.categoryIcon(skill.category), "icon--xs") +
      util.escapeHtml(skill.category) +
      "</span></div>" +
      '<div class="mentor-card__actions">' +
      '<a class="btn btn--outline btn--sm" href="student-profile.html?id=' +
      encodeURIComponent(student.id) +
      '">View profile</a>' +
      '<a class="btn btn--primary btn--sm" href="request-session.html?student=' +
      encodeURIComponent(student.id) +
      "&skill=" +
      encodeURIComponent(skill.id) +
      '">Request session</a></div></div></article>'
    );
  }

  function render() {
    const root = document.getElementById("skill-details-root");
    if (!root) return;

    const skillId = ui.query("skill");
    const skill = store.getSkill(skillId);

    if (!skill) {
      root.innerHTML =
        '<div class="container container--narrow">' +
        ui.breadcrumbs([{ label: "Explore", href: "explore-skills.html" }, { label: "Skill not found" }]) +
        ui.emptyState({
          icon: "search",
          title: "That skill was not found",
          text: "The link may be outdated. Browse the catalogue and choose a skill to see its peer mentors.",
          action: '<a class="btn btn--primary" href="explore-skills.html">Back to Explore Skills</a>'
        }) +
        "</div>";
      return;
    }

    document.title = skill.name + " | Campus Skill Hub";

    const entries = mentorsFor(skill.id);
    const filtered = applyFilters(entries);
    const saved = store.isSkillSaved(store.getCurrentUserId(), skill.id);

    root.innerHTML =
      '<div class="container">' +
      ui.breadcrumbs([
        { label: "Explore", href: "explore-skills.html" },
        { label: skill.name }
      ]) +
      '<section class="skill-hero" aria-labelledby="skill-title">' +
      '<span class="skill-hero__icon">' +
      CSH.icon(util.categoryIcon(skill.category)) +
      "</span>" +
      '<div class="skill-hero__body">' +
      '<span class="badge badge--purple">' +
      util.escapeHtml(skill.category) +
      "</span>" +
      '<h1 id="skill-title">' +
      util.escapeHtml(skill.name) +
      "</h1>" +
      "<p>" +
      util.escapeHtml(skill.description) +
      "</p>" +
      '<div class="skill-hero__meta meta-row">' +
      "<span>" +
      CSH.icon("users", "icon--sm") +
      entries.length +
      " " +
      util.plural(entries.length, "student") +
      " teaching</span>" +
      "<span>" +
      CSH.icon("book-open", "icon--sm") +
      "Peer-to-peer sessions</span>" +
      "<span>" +
      CSH.icon("globe", "icon--sm") +
      "Online or on campus</span>" +
      "</div></div>" +
      '<div class="skill-hero__actions">' +
      '<button type="button" class="btn btn--outline btn--sm bookmark-toggle" data-bookmark-skill="' +
      util.escapeHtml(skill.id) +
      '" data-bookmark-name="' +
      util.escapeHtml(skill.name) +
      '" data-show-label="true" aria-pressed="' +
      (saved ? "true" : "false") +
      '">' +
      (saved ? CSH.iconFilled("bookmark") : CSH.icon("bookmark")) +
      "<span>" +
      (saved ? "Saved" : "Save skill") +
      "</span></button>" +
      "</div></section>" +
      '<section class="stack mt-6" aria-labelledby="mentors-heading">' +
      '<div class="section-head">' +
      "<div><h2 id=\"mentors-heading\">Students who can teach this</h2>" +
      '<p id="mentors-summary">' +
      filtered.length +
      " " +
      util.plural(filtered.length, "mentor") +
      " available with your filters.</p></div>" +
      "</div>" +
      '<div class="filter-panel" role="group" aria-label="Filter mentors">' +
      '<div class="field"><label class="field__label" for="level-filter">Level</label>' +
      '<select class="select" id="level-filter"><option value="All">All levels</option><option value="Expert">Expert</option><option value="Intermediate">Intermediate</option><option value="Beginner">Beginner</option></select></div>' +
      '<div class="field"><label class="field__label" for="rating-filter">Minimum rating</label>' +
      '<select class="select" id="rating-filter"><option value="0">Any rating</option><option value="4">4.0 and above</option><option value="4.5">4.5 and above</option></select></div>' +
      '<div class="field"><label class="field__label" for="mentor-sort">Sort by</label>' +
      '<select class="select" id="mentor-sort"><option value="rating">Highest rated</option><option value="level">Teaching level</option><option value="name">Name A–Z</option></select></div>' +
      '<div class="filter-panel__spacer"></div>' +
      '<button type="button" class="btn btn--ghost btn--sm" id="reset-mentor-filters">Reset</button>' +
      "</div>" +
      '<div class="mentor-grid" id="mentors-grid">' +
      (filtered.length
        ? filtered.map(function (entry) {
            return renderMentorCard(entry, skill);
          }).join("")
        : ui.emptyState({
            icon: "users",
            title: "No mentors match those filters",
            text: "Try lowering the minimum rating or choosing a different teaching level.",
            action: '<button type="button" class="btn btn--outline btn--sm" id="empty-reset">Reset filters</button>'
          })) +
      "</div></section></div>";

    const levelFilter = document.getElementById("level-filter");
    const ratingFilter = document.getElementById("rating-filter");
    const sortFilter = document.getElementById("mentor-sort");
    const reset = document.getElementById("reset-mentor-filters");

    if (levelFilter) {
      levelFilter.value = state.level;
      levelFilter.addEventListener("change", function () {
        state.level = levelFilter.value;
        render();
      });
    }
    if (ratingFilter) {
      ratingFilter.value = String(state.minRating);
      ratingFilter.addEventListener("change", function () {
        state.minRating = Number(ratingFilter.value) || 0;
        render();
      });
    }
    if (sortFilter) {
      sortFilter.value = state.sort;
      sortFilter.addEventListener("change", function () {
        state.sort = sortFilter.value;
        render();
      });
    }
    if (reset) {
      reset.addEventListener("click", function () {
        state.level = "All";
        state.minRating = 0;
        state.sort = "rating";
        render();
      });
    }
    const emptyReset = document.getElementById("empty-reset");
    if (emptyReset) {
      emptyReset.addEventListener("click", function () {
        state.level = "All";
        state.minRating = 0;
        render();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    render();
    window.addEventListener("csh:bookmarks", function () {
      // The global bookmark handler repaints the button; nothing else to do.
    });
  });
})();
