/* ==========================================================================
   Campus Skill Hub — Bookmarks
   ========================================================================== */

(function () {
  "use strict";

  const CSH = window.CSH;
  const store = CSH.store;
  const util = CSH.util;
  const ui = CSH.ui;

  const user = store.getCurrentUser();
  if (!user) {
    window.location.replace(ui.pageUrl("login.html") + "?next=" + encodeURIComponent("bookmarks.html"));
    return;
  }

  const panel = document.getElementById("bookmarks-panel");
  const studentsCount = document.getElementById("students-count");
  const skillsCount = document.getElementById("skills-count");

  let activeTab = "students";

  function render() {
    const bookmarks = store.getBookmarks(user.id);
    const savedStudents = bookmarks.savedStudentIds.map(function (id) {
      return store.getStudent(id);
    }).filter(Boolean);
    const savedSkills = bookmarks.savedSkillIds.map(function (id) {
      return store.getSkill(id);
    }).filter(Boolean);

    if (studentsCount) studentsCount.textContent = String(savedStudents.length);
    if (skillsCount) skillsCount.textContent = String(savedSkills.length);

    if (activeTab === "students") {
      if (!savedStudents.length) {
        panel.innerHTML = ui.emptyState({
          icon: "bookmark",
          title: "No saved students",
          text: "Bookmark a student from their profile or from the Explore pages to find them again quickly.",
          action: '<a class="btn btn--outline btn--sm" href="explore-skills.html">Explore skills</a>'
        });
        return;
      }
      panel.innerHTML = savedStudents.map(function (student) {
        return (
          '<div class="student-card">' +
          '<div class="student-card__top">' +
          ui.avatar(student, "lg") +
          '<button type="button" class="icon-btn icon-btn--outline bookmark-toggle" data-bookmark-student="' +
          util.escapeHtml(student.id) + '" data-bookmark-name="' + util.escapeHtml(student.fullName) +
          '" data-show-label="true" aria-pressed="true" aria-label="Remove bookmark">' +
          CSH.iconFilled("bookmark") + "<span>Saved</span></button></div>" +
          '<h3 class="student-card__name"><a href="student-profile.html?id=' + util.escapeHtml(student.id) + '">' +
          util.escapeHtml(student.fullName) + "</a></h3>" +
          '<p class="student-card__meta">' + util.escapeHtml(student.course) + " · " + util.escapeHtml(student.academicYear) + "</p>" +
          '<div class="student-card__rating">' + ui.stars(student.ratingAverage) +
          "<strong>" + (Number(student.ratingAverage) || 0).toFixed(1) + "</strong>" +
          "<span>(" + (Number(student.reviewCount) || 0) + ")</span></div>" +
          '<div class="student-card__skills">' +
          (student.teachSkills || []).slice(0, 3).map(function (entry) {
            return '<span class="tag tag--primary">' + util.escapeHtml(ui.skillName(entry.skillId)) + "</span>";
          }).join("") + "</div>" +
          '<div class="student-card__actions" style="margin-top:auto">' +
          '<a class="btn btn--outline btn--sm" href="student-profile.html?id=' + util.escapeHtml(student.id) + '">View profile</a>' +
          (student.teachSkills && student.teachSkills.length
            ? '<a class="btn btn--primary btn--sm" href="request-session.html?student=' + util.escapeHtml(student.id) + "&skill=" + util.escapeHtml(student.teachSkills[0].skillId) + '">Request</a>'
            : "") +
          "</div></div>"
        );
      }).join("");
    } else {
      if (!savedSkills.length) {
        panel.innerHTML = ui.emptyState({
          icon: "bookmark",
          title: "No saved skills",
          text: "Save a skill from its details page to come back to it later.",
          action: '<a class="btn btn--outline btn--sm" href="explore-skills.html">Explore skills</a>'
        });
        return;
      }
      panel.innerHTML = savedSkills.map(function (skill) {
        return (
          '<div class="skill-card">' +
          '<span class="skill-card__head">' +
          '<span class="skill-card__icon">' + CSH.icon(util.categoryIcon(skill.category)) + "</span>" +
          '<span class="badge badge--neutral">' + util.escapeHtml(skill.category) + "</span>" +
          "</span>" +
          '<h3><a href="skill-details.html?skill=' + util.escapeHtml(skill.id) + '">' + util.escapeHtml(skill.name) + "</a></h3>" +
          '<p>' + util.escapeHtml(skill.description) + "</p>" +
          '<span class="skill-card__foot">' +
          "<span>" + CSH.icon("users", "icon--sm") + " " + ui.skillMentors(skill.id).length + " " + util.plural(ui.skillMentors(skill.id).length, "mentor") + "</span>" +
          '<button type="button" class="icon-btn icon-btn--outline bookmark-toggle" data-bookmark-skill="' +
          util.escapeHtml(skill.id) + '" data-bookmark-name="' + util.escapeHtml(skill.name) +
          '" data-show-label="true" aria-pressed="true" aria-label="Remove bookmark">' +
          CSH.iconFilled("bookmark") + "<span>Saved</span></button>" +
          "</span></div>"
        );
      }).join("");
    }
  }

  /* Tab switching */
  document.addEventListener("click", function (event) {
    const tab = event.target.closest("[data-tab]");
    if (!tab) return;
    event.preventDefault();
    document.querySelectorAll(".tab").forEach(function (t) {
      t.setAttribute("aria-selected", "false");
    });
    tab.setAttribute("aria-selected", "true");
    activeTab = tab.getAttribute("data-tab");
    render();
  });

  /* Repaint bookmark buttons when toggled elsewhere */
  window.addEventListener("csh:bookmarks", render);

  render();
})();
