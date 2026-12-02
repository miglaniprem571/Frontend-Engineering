/* ==========================================================================
   Campus Skill Hub — Edit profile
   ========================================================================== */

(function () {
  "use strict";

  const CSH = window.CSH;
  const store = CSH.store;
  const util = CSH.util;
  const ui = CSH.ui;
  const forms = CSH.forms;
  const v = CSH.validators;

  const form = document.getElementById("edit-profile-form");
  if (!form) return;

  const user = store.getCurrentUser();
  if (!user) {
    window.location.replace(ui.pageUrl("login.html") + "?next=" + encodeURIComponent("edit-profile.html"));
    return;
  }

  /* ------------------------------------------------------------------------
     Elements
     ------------------------------------------------------------------------ */
  const nameInput = document.getElementById("profile-name");
  const emailInput = document.getElementById("profile-email");
  const courseSelect = document.getElementById("profile-course");
  const yearSelect = document.getElementById("profile-year");
  const bioInput = document.getElementById("profile-bio");
  const bioCount = document.getElementById("bio-count");
  const swatches = document.getElementById("avatar-swatches");
  const interestsInput = document.getElementById("interest-entry");
  const interestsContainer = document.getElementById("interests-input");
  const errorBox = document.getElementById("edit-profile-error");

  let interests = (user.interests || []).slice();

  function clearFormError() {
    if (errorBox) { errorBox.hidden = true; errorBox.innerHTML = ""; }
  }
  function formError(message) {
    if (errorBox) { errorBox.hidden = false; errorBox.innerHTML = CSH.icon("alert-circle") + "<span>" + util.escapeHtml(message) + "</span>"; }
  }

  /* ------------------------------------------------------------------------
     Avatar swatches
     ------------------------------------------------------------------------ */
  function renderSwatches() {
    if (!swatches) return;
    swatches.innerHTML = CSH.seed.avatarColors.map(function (color) {
      const checked = color === user.avatarColor ? ' checked="checked"' : "";
      return (
        '<label class="swatch" title="' + util.escapeHtml(color) + '">' +
        '<input type="radio" name="avatarColor" value="' + util.escapeHtml(color) + '"' + checked + '>' +
        '<span style="background:' + getComputedStyle(document.documentElement).getPropertyValue("--avatar-" + color).trim() + '"></span>' +
        "</label>"
      );
    }).join("");

    qsaAll("input[name=avatarColor]", swatches).forEach(function (radio) {
      radio.addEventListener("change", function () {
        user.avatarColor = radio.value;
      });
    });
  }

  function qsaAll(sel, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(sel));
  }

  /* ------------------------------------------------------------------------
     Interests tag input
     ------------------------------------------------------------------------ */
  function renderInterests() {
    if (!interestsContainer) return;
    interestsContainer.innerHTML = interests.map(function (interest, index) {
      return (
        '<span class="tag" style="display:inline-flex;align-items:center;gap:5px;padding:4px 8px;border-radius:var(--radius-sm);background:var(--surface-2);border:1px solid var(--border);color:var(--text-soft);font-size:var(--fs-sm);font-weight:500">' +
        util.escapeHtml(interest) +
        '<button type="button" data-remove-interest="' + index + '" style="background:none;border:0;color:var(--muted);padding:0;line-height:1;cursor:pointer">' +
        CSH.icon("x", "icon--xs") +
        "</button></span>"
      );
    }).join("") +
    '<input id="interest-entry" type="text" placeholder="Add an interest and press Enter" autocomplete="off" maxlength="24" style="border:0;outline:none;background:transparent;padding:4px;font-size:var(--fs-sm);color:var(--text)">';
    qsaAll("[data-remove-interest]", interestsContainer).forEach(function (button) {
      button.addEventListener("click", function () {
        const index = Number(button.getAttribute("data-remove-interest"));
        interests.splice(index, 1);
        renderInterests();
        wireInterestInput();
      });
    });
    wireInterestInput();
  }

  function wireInterestInput() {
    const input = document.getElementById("interest-entry");
    if (!input) return;
    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        const value = input.value.trim();
        input.value = "";
        if (!value) return;
        const check = v.interest(value);
        if (!check.ok) { formError(check.message); return; }
        if (interests.length >= 8) { formError("You can save up to eight interests."); return; }
        if (interests.indexOf(value) !== -1) { formError("That interest is already added."); return; }
        interests.push(value);
        renderInterests();
        clearFormError();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Populate form
     ------------------------------------------------------------------------ */
  function populate() {
    nameInput.value = user.fullName || "";
    emailInput.value = user.email || "";
    courseSelect.value = user.course || "";
    yearSelect.value = user.academicYear || "";
    bioInput.value = user.bio || "";
    bioCount.textContent = (user.bio || "").length + " / 300";
    interests = (user.interests || []).slice();
    renderSwatches();
    renderInterests();
  }

  bioInput.addEventListener("input", function () {
    bioCount.textContent = bioInput.value.length + " / 300";
  });

  /* ------------------------------------------------------------------------
     Submit
     ------------------------------------------------------------------------ */
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearFormError();

    const nameCheck = v.fullName(nameInput.value);
    const courseCheck = v.select(courseSelect.value, "your course");
    const yearCheck = v.select(yearSelect.value, "your academic year");
    const bioCheck = v.maxLength(bioInput.value, 300, "Bio");

    forms.apply(nameInput, nameCheck);
    forms.apply(courseSelect, courseCheck);
    forms.apply(yearSelect, yearCheck);

    if (!nameCheck.ok || !courseCheck.ok || !yearCheck.ok || !bioCheck.ok) {
      formError("Please fix the highlighted fields and try again.");
      const first = form.querySelector(".field--invalid .input, .field--invalid .select, .field--invalid .textarea");
      if (first) first.focus();
      return;
    }

    const patch = {
      id: user.id,
      fullName: nameInput.value.trim(),
      course: courseSelect.value,
      academicYear: yearSelect.value,
      bio: bioInput.value.trim(),
      interests: interests
    };

    store.updateStudent(user.id, patch);
    CSH.ui.toast("Profile saved.", "success");
    window.setTimeout(function () {
      window.location.href = ui.pageUrl("my-profile.html");
    }, 700);
  });

  populate();
})();
