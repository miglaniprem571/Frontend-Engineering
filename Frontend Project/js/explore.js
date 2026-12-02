/* ==========================================================================
   Campus Skill Hub — Explore skills
   ========================================================================== */

(function () {
  "use strict";

  const CSH = window.CSH;
  const store = CSH.store;
  const util = CSH.util;
  const ui = CSH.ui;

  const PAGE_SIZE = 9;

  const state = {
    query: "",
    category: "All",
    sort: "popular",
    visible: PAGE_SIZE
  };

  function mentorCount(skillId) {
    return ui.skillMentors(skillId).length;
  }

  function filteredSkills() {
    const needle = state.query.trim().toLowerCase();
    const skills = store.getSkills().filter(function (skill) {
      const matchesCategory = state.category === "All" || skill.category === state.category;
      const haystack = (skill.name + " " + skill.description + " " + skill.category).toLowerCase();
      return matchesCategory && (!needle || haystack.indexOf(needle) !== -1);
    });

    return skills.sort(function (a, b) {
      if (state.sort === "az") return a.name.localeCompare(b.name);
      return mentorCount(b.id) - mentorCount(a.id) || a.name.localeCompare(b.name);
    });
  }

  function renderChips() {
    const target = document.getElementById("category-chips");
    if (!target) return;
    const all = ["All"].concat(CSH.seed.categories);
    target.innerHTML = all
      .map(function (category) {
        const active = category === state.category;
        return (
          '<button type="button" class="chip' +
          (active ? " chip--active" : "") +
          '" data-category="' +
          util.escapeHtml(category) +
          '" aria-pressed="' +
          (active ? "true" : "false") +
          '">' +
          (category === "All" ? CSH.icon("grid", "icon--sm") : CSH.icon(util.categoryIcon(category), "icon--sm")) +
          util.escapeHtml(category) +
          "</button>"
        );
      })
      .join("");
  }

  function syncUrl() {
    try {
      const params = new URLSearchParams();
      if (state.category !== "All") params.set("category", state.category);
      if (state.query) params.set("q", state.query);
      if (state.sort !== "popular") params.set("sort", state.sort);
      const next = window.location.pathname + (params.toString() ? "?" + params.toString() : "");
      window.history.replaceState({}, "", next);
    } catch (error) {
      /* history may be unavailable in some embedded contexts */
    }
  }

  function render() {
    const grid = document.getElementById("skills-grid");
    const count = document.getElementById("results-count");
    const moreWrap = document.getElementById("load-more-wrap");
    if (!grid) return;

    const results = filteredSkills();
    const visible = results.slice(0, state.visible);

    if (count) {
      count.innerHTML =
        "Showing <strong>" +
        visible.length +
        "</strong> of <strong>" +
        results.length +
        "</strong> " +
        util.plural(results.length, "skill") +
        (state.category !== "All" ? " in " + util.escapeHtml(state.category) : "");
    }

    if (!results.length) {
      grid.innerHTML = ui.emptyState({
        icon: "search",
        title: "No skills match that search",
        text: "Try a different keyword or choose another category. You can also add a custom skill from your profile.",
        action:
          '<button type="button" class="btn btn--outline btn--sm" data-reset-filters>Clear filters</button>'
      });
      if (moreWrap) moreWrap.hidden = true;
      return;
    }

    grid.innerHTML = visible.map(function (skill) {
      return ui.skillCard(skill);
    }).join("");

    if (moreWrap) {
      const remaining = results.length - visible.length;
      moreWrap.hidden = remaining <= 0;
      const button = document.getElementById("load-more");
      if (button) {
        button.innerHTML =
          "Load " + Math.min(remaining, PAGE_SIZE) + " more " + CSH.icon("chevron-down", "icon--sm");
      }
    }
  }

  function resetFilters() {
    state.query = "";
    state.category = "All";
    state.visible = PAGE_SIZE;
    const search = document.getElementById("explore-search");
    if (search) search.value = "";
    const clear = document.getElementById("explore-clear");
    if (clear) clear.hidden = true;
    renderChips();
    syncUrl();
    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    const search = document.getElementById("explore-search");
    const clear = document.getElementById("explore-clear");
    const sort = document.getElementById("sort-select");
    const more = document.getElementById("load-more");

    const params = new URLSearchParams(window.location.search);
    const category = params.get("category");
    if (category && CSH.seed.categories.indexOf(category) !== -1) state.category = category;
    if (params.get("q")) state.query = params.get("q");
    if (params.get("sort") === "az") state.sort = "az";

    if (search) {
      search.value = state.query;
      if (clear) clear.hidden = !state.query;
      const onSearch = util.debounce(function () {
        state.query = search.value;
        state.visible = PAGE_SIZE;
        if (clear) clear.hidden = !state.query;
        syncUrl();
        render();
      }, 140);
      search.addEventListener("input", onSearch);
    }

    if (clear) {
      clear.addEventListener("click", function () {
        resetFilters();
        if (search) search.focus();
      });
    }

    if (sort) {
      sort.value = state.sort;
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        state.visible = PAGE_SIZE;
        syncUrl();
        render();
      });
    }

    const chips = document.getElementById("category-chips");
    if (chips) {
      chips.addEventListener("click", function (event) {
        const button = event.target.closest("[data-category]");
        if (!button) return;
        state.category = button.getAttribute("data-category");
        state.visible = PAGE_SIZE;
        renderChips();
        syncUrl();
        render();
      });
    }

    if (more) {
      more.addEventListener("click", function () {
        state.visible += PAGE_SIZE;
        render();
      });
    }

    document.addEventListener("click", function (event) {
      if (event.target.closest("[data-reset-filters]")) resetFilters();
    });

    renderChips();
    render();
  });
})();
