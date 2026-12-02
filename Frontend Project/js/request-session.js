/* ==========================================================================
   Campus Skill Hub — Request a session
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
    window.location.replace(ui.pageUrl("login.html") + "?next=" + encodeURIComponent("request-session.html"));
    return;
  }

  const form = document.getElementById("request-form");
  if (!form) return;

  const mentorSelect = document.getElementById("request-mentor");
  const skillSelect = document.getElementById("request-skill");
  const dateInput = document.getElementById("request-date");
  const timeInput = document.getElementById("request-time");
  const messageInput = document.getElementById("request-message");
  const messageCount = document.getElementById("message-count");
  const mentorSummary = document.getElementById("mentor-summary");
  const errorBox = document.getElementById("request-error");

  const queryStudent = ui.query("student");
  const querySkill = ui.query("skill");

  let selectedSkillId = querySkill || "";

  function clearFormError() {
    if (errorBox) { errorBox.hidden = true; errorBox.innerHTML = ""; }
  }
  function formError(message) {
    if (errorBox) { errorBox.hidden = false; errorBox.innerHTML = CSH.icon("alert-circle") + "<span>" + util.escapeHtml(message) + "</span>"; }
  }

  /* ------------------------------------------------------------------------
     Mentors who teach the selected skill
     ------------------------------------------------------------------------ */
  function mentorsForSkill(skillId) {
    return store.getStudents().filter(function (student) {
      return student.id !== user.id &&
        (student.teachSkills || []).some(function (entry) { return entry.skillId === skillId; });
    });
  }

  function fillSkillSelect() {
    const skills = store.getSkills();
    skillSelect.innerHTML = skills.map(function (skill) {
      const selected = skill.id === selectedSkillId ? " selected" : "";
      return '<option value="' + util.escapeHtml(skill.id) + '"' + selected + ">" +
        util.escapeHtml(skill.name) + "</option>";
    }).join("");
  }

  function fillMentorSelect() {
    const mentors = mentorsForSkill(skillSelect.value);
    mentorSelect.innerHTML = mentors.map(function (student) {
      const selected = queryStudent && student.id === queryStudent ? " selected" : "";
      return '<option value="' + util.escapeHtml(student.id) + '"' + selected + ">" +
        util.escapeHtml(student.fullName) + "</option>";
    }).join("");
    renderMentorSummary();
  }

  function renderMentorSummary() {
    if (!mentorSummary) return;
    const student = store.getStudent(mentorSelect.value);
    if (!student) {
      mentorSummary.innerHTML = "";
      return;
    }
    const entry = (student.teachSkills || []).find(function (e) { return e.skillId === skillSelect.value; });
    const skill = store.getSkill(skillSelect.value);
    mentorSummary.innerHTML =
      '<div class="mentor-summary__person">' +
      ui.avatar(student, "md") +
      "<div>" +
      "<strong>" + util.escapeHtml(student.fullName) + "</strong>" +
      "<span>" + util.escapeHtml(student.course) + " · " + util.escapeHtml(student.academicYear) + "</span>" +
      "</div></div>" +
      '<div class="mentor-summary__list">' +
      '<div class="summary-line"><span data-icon="book-open"></span>' +
      '<strong>' + util.escapeHtml(skill ? skill.name : "Skill") + "</strong>" +
      "<small>" + util.escapeHtml(entry ? entry.level : "Beginner") + " · " + util.escapeHtml(skill ? skill.category : "") + "</small></div>" +
      '<div class="summary-line"><span data-icon="star"></span>' +
      '<strong>' + (Number(student.ratingAverage) || 0).toFixed(1) + " / 5</strong>" +
      "<small>" + (Number(student.reviewCount) || 0) + " reviews</small></div>" +
      "</div>";
  }

  /* ------------------------------------------------------------------------
     Date defaults
     ------------------------------------------------------------------------ */
  function setDateDefaults() {
    if (!dateInput.value) {
      dateInput.value = util.addDaysISO(1);
    }
    if (!timeInput.value) {
      timeInput.value = "15:00";
    }
  }

  /* ------------------------------------------------------------------------
     Wire up
     ------------------------------------------------------------------------ */
  fillSkillSelect();
  fillMentorSelect();
  setDateDefaults();

  skillSelect.addEventListener("change", function () {
    selectedSkillId = skillSelect.value;
    fillMentorSelect();
  });

  messageInput.addEventListener("input", function () {
    messageCount.textContent = messageInput.value.length + " / 400";
  });

  /* Prefill message when opening from a student card */
  if (queryStudent && !messageInput.value) {
    const student = store.getStudent(queryStudent);
    const skill = store.getSkill(selectedSkillId);
    messageInput.value = "Hi " + (student ? student.fullName.split(" ")[0] : "there") + ",\n\nI'd like to request a session on " + (skill ? skill.name : "your skill") + ". Could we meet at my preferred time?\n\nThanks!";
    messageCount.textContent = messageInput.value.length + " / 400";
  }

  /* ------------------------------------------------------------------------
     Submit
     ------------------------------------------------------------------------ */
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearFormError();

    const mentorCheck = v.select(mentorSelect.value, "a mentor");
    const skillCheck = v.select(skillSelect.value, "a skill");
    const dateCheck = v.dateNotPast(dateInput.value);
    const timeCheck = v.required(timeInput.value, "Preferred time");
    const messageCheck = v.required(messageInput.value, "Message");

    forms.apply(mentorSelect, mentorCheck);
    forms.apply(skillSelect, skillCheck);
    forms.apply(dateInput, dateCheck);
    forms.apply(timeInput, timeCheck);
    forms.apply(messageInput, messageCheck);

    if (!mentorCheck.ok || !skillCheck.ok || !dateCheck.ok || !timeCheck.ok || !messageCheck.ok) {
      formError("Please fix the highlighted fields and try again.");
      const first = form.querySelector(".field--invalid .select, .field--invalid .input, .field--invalid .textarea");
      if (first) first.focus();
      return;
    }

    const request = {
      id: "req_" + Date.now(),
      learnerId: user.id,
      mentorId: mentorSelect.value,
      skillId: skillSelect.value,
      preferredDate: dateInput.value,
      preferredTime: timeInput.value,
      mode: form.querySelector('input[name=mode]:checked').value,
      message: messageInput.value.trim(),
      status: "Pending",
      createdAt: new Date().toISOString(),
      sessionDetails: null
    };

    store.addRequest(request);

    store.addNotification({
      userId: request.mentorId,
      type: "request",
      message: user.fullName + " sent you a learning request for " + (store.getSkill(request.skillId) || {}).name + ".",
      link: "my-requests.html?view=received&status=Pending"
    });

    ui.flash("Request sent to " + store.getStudent(request.mentorId).fullName.split(" ")[0] + ".", "success");
    window.location.href = ui.pageUrl("my-requests.html") + "?view=sent&status=Pending";
  });
})();
