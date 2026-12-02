/* ==========================================================================
   Campus Skill Hub — Add / edit skills
   ========================================================================== */

(function () {
  "use strict";

  const CSH = window.CSH;
  const store = CSH.store;
  const util = CSH.util;
  const ui = CSH.ui;
  const v = CSH.validators;

  const user = store.getCurrentUser();
  if (!user) {
    window.location.replace(ui.pageUrl("login.html") + "?next=" + encodeURIComponent("add-edit-skills.html"));
    return;
  }

  const teachList = document.getElementById("teach-skill-list");
  const learnList = document.getElementById("learn-skill-list");
  const teachCount = document.getElementById("teach-count");
  const learnCount = document.getElementById("learn-count");
  const teachSelect = document.getElementById("teach-skill-select");
  const learnSelect = document.getElementById("learn-skill-select");
  const customForm = document.getElementById("custom-skill-form");
  const customName = document.getElementById("custom-skill-name");
  const customCategory = document.getElementById("custom-skill-category");
  const customDesc = document.getElementById("custom-skill-description");
  const customLevel = document.getElementById("custom-skill-level");
  const errorBox = document.getElementById("add-edit-skills-error");

  let teach = (user.teachSkills || []).slice();
  let learn = (user.learnSkills || []).slice();

  function clearFormError() {
    if (errorBox) { errorBox.hidden = true; errorBox.innerHTML = ""; }
  }
  function formError(message) {
    if (errorBox) { errorBox.hidden = false; errorBox.innerHTML = CSH.icon("alert-circle") + "<span>" + util.escapeHtml(message) + "</span>"; }
  }

  /* ------------------------------------------------------------------------
     Skill select options
     ------------------------------------------------------------------------ */
  function fillSelect(select) {
    if (!select) return;
    const skills = store.getSkills();
    select.innerHTML = skills.map(function (skill) {
      return '<option value="' + util.escapeHtml(skill.id) + '">' + util.escapeHtml(skill.name) + "</option>";
    }).join("");
  }
  fillSelect(teachSelect);
  fillSelect(learnSelect);
  fillSelect(customCategory);

  /* ------------------------------------------------------------------------
     Render lists
     ------------------------------------------------------------------------ */
  function skillOptionHtml(skillId, level) {
    const skill = store.getSkill(skillId);
    const name = skill ? skill.name : "Skill";
    const category = skill ? skill.category : "Other";
    // If level is provided (teach skills), show level badge; otherwise omit for learn skills
    const hasLevel = level != null && level !== "";
    return (
      '<span class="skill-chip" style="display:inline-flex;align-items:center;gap:4px;font-size:0.85rem;">' +
      CSH.icon(util.categoryIcon(category), "icon--xs") +
      (hasLevel ?
        '<span class="level ' + (level === "Expert" ? "badge--success" : level === "Intermediate" ? "badge--warning" : "badge--info") + '">' +
        level +
        "</span>" :
        ""
      ) +
      '<button type="button" data-remove-skill="' + skillId + '" style="margin-left:6px;background:none;border:0;color:var(--muted);padding:0;line-height:1;cursor:pointer">' +
      CSH.icon("x", "icon--xs") +
      "</button></span>"
    );
  }

  function renderLists() {
    if (teachList) {
      teachList.innerHTML = teach.length
        ? teach.map(function (entry) {
            return skillOptionHtml(entry.skillId, entry.level);
          }).join("")
        : '<span class="text-sm muted">No teaching skills added yet.</span>';
    }
    if (learnList) {
      learnList.innerHTML = learn.length
        ? learn.map(function (entry) {
            // Learning goals don't have a level badge in this layout
            return skillOptionHtml(entry.skillId, null);
          }).join("")
        : '<span class="text-sm muted">Add the skills you would like to learn.</span>';
    }
    if (teachCount) teachCount.textContent = String(teach.length);
    if (learnCount) learnCount.textContent = String(learn.length);
  }

  function removeFrom(list, skillId) {
    const index = list.findIndex(function (entry) { return entry.skillId === skillId; });
    if (index !== -1) list.splice(index, 1);
  }

  document.addEventListener("click", function (event) {
    const remove = event.target.closest("[data-remove-skill]");
    if (!remove) return;
    event.preventDefault();
    const skillId = remove.getAttribute("data-remove-skill");
    removeFrom(teach, skillId);
    removeFrom(learn, skillId);
    save();
  });

  /* ------------------------------------------------------------------------
     Save
     ------------------------------------------------------------------------ */
  function save() {
    const next = Object.assign({}, user, {
      teachSkills: teach,
      learnSkills: learn
    });
    store.updateStudent(user.id, next);
    renderLists();
  }

  /* Add teaching skill */
  const teachForm = document.getElementById("add-teach-form");
  if (teachForm) {
    teachForm.addEventListener("submit", function (event) {
      event.preventDefault();
      clearFormError();
      const skillId = teachSelect.value;
      if (!skillId) return;
      if (teach.some(function (entry) { return entry.skillId === skillId; })) {
        formError("You already teach this skill.");
        return;
      }
      teach.push({ skillId: skillId, level: document.getElementById("teach-level").value });
      teachSelect.selectedIndex = 0;
      save();
      CSH.ui.toast("Teaching skill added.", "success");
    });
  }

  /* Add learning goal */
  const learnForm = document.getElementById("add-learn-form");
  if (learnForm) {
    learnForm.addEventListener("submit", function (event) {
      event.preventDefault();
      clearFormError();
      const skillId = learnSelect.value;
      if (!skillId) return;
      if (learn.some(function (entry) { return entry.skillId === skillId; })) {
        formError("You already want to learn this skill.");
        return;
      }
      learn.push({ skillId: skillId });
      learnSelect.selectedIndex = 0;
      save();
      CSH.ui.toast("Learning goal added.", "success");
    });
  }

  /* Custom skill */
  if (customForm) {
    customForm.addEventListener("submit", function (event) {
      event.preventDefault();
      clearFormError();
      const nameCheck = v.skillName(customName.value);
      const descCheck = v.maxLength(customDesc.value, 140, "Description");
      forms.apply(customName, nameCheck);
      if (!nameCheck.ok || !descCheck.ok) {
        formError("Please fix the highlighted fields.");
        (nameCheck.ok ? customDesc : customName).focus();
        return;
      }

      const newSkill = {
        id: "sk_custom_" + Date.now(),
        name: customName.value.trim(),
        category: customCategory.value,
        description: customDesc.value.trim()
      };
      store.addSkill(newSkill);

      const level = customLevel.value;
      const isTeach = confirm("Add this as a skill you can teach at " + level + " level? (Cancel adds it as a learning goal.)");
      if (isTeach) {
        if (!teach.some(function (entry) { return entry.skillId === newSkill.id; })) {
          teach.push({ skillId: newSkill.id, level: level });
        }
      } else {
        if (!learn.some(function (entry) { return entry.skillId === newSkill.id; })) {
          learn.push({ skillId: newSkill.id });
        }
      }
      fillSelect(teachSelect);
      fillSelect(learnSelect);
      save();
      customForm.reset();
      CSH.ui.toast("Custom skill added.", "success");
    });
  }

  renderLists();
})();
