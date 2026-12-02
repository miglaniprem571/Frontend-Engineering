/* ==========================================================================
   Campus Skill Hub — Login & signup
   Demo only: credentials are checked against localStorage, not a server.
   ========================================================================== */

(function () {
  "use strict";

  const CSH = window.CSH;
  const store = CSH.store;
  const util = CSH.util;
  const forms = CSH.forms;
  const v = CSH.validators;

  function formError(element, message) {
    if (!element) return;
    element.hidden = false;
    element.innerHTML = CSH.icon("alert-circle") + "<span>" + util.escapeHtml(message) + "</span>";
  }

  function clearFormError(element) {
    if (!element) return;
    element.hidden = true;
    element.innerHTML = "";
  }

  function wirePasswordToggles() {
    CSH.ui.qsa("[data-toggle-password]").forEach(function (button) {
      const input = document.getElementById(button.getAttribute("data-toggle-password"));
      if (!input) return;
      button.innerHTML = CSH.icon(input.type === "text" ? "eye-off" : "eye");
      button.addEventListener("click", function () {
        const input = document.getElementById(button.getAttribute("data-toggle-password"));
        if (!input) return;
        const showing = input.type === "text";
        input.type = showing ? "password" : "text";
        button.innerHTML = CSH.icon(showing ? "eye" : "eye-off");
        button.setAttribute("aria-label", showing ? "Show password" : "Hide password");
        button.setAttribute("aria-pressed", showing ? "false" : "true");
      });
    });
  }

  function initLogin() {
    const form = document.getElementById("login-form");
    if (!form) return;

    const email = document.getElementById("login-email");
    const password = document.getElementById("login-password");
    const remember = document.getElementById("login-remember");
    const errorBox = document.getElementById("login-error");
    const demoButton = document.getElementById("demo-fill");

    const remembered = store.getRememberedEmail();
    if (remembered) {
      email.value = remembered;
      if (remember) remember.checked = true;
    }

    const existing = store.getCurrentUser();
    const note = document.getElementById("auth-session-note");
    if (existing && note) {
      note.hidden = false;
      note.innerHTML =
        CSH.icon("info") +
        "<span>You are already signed in as <strong>" +
        util.escapeHtml(existing.fullName) +
        '</strong>. <a href="dashboard.html">Go to your dashboard</a> or sign in with another demo account below.</span>';
    }

    if (demoButton) {
      demoButton.addEventListener("click", function () {
        email.value = "demo@college.edu";
        password.value = "Demo@1234";
        forms.clearError(email);
        forms.clearError(password);
        clearFormError(errorBox);
        password.focus();
      });
    }

    email.addEventListener("blur", function () {
      forms.apply(email, v.email(email.value));
    });
    password.addEventListener("blur", function () {
      forms.apply(password, v.required(password.value, "Password"));
    });
    [email, password].forEach(function (input) {
      input.addEventListener("input", function () {
        clearFormError(errorBox);
        const field = input.closest(".field");
        if (field && field.classList.contains("field--invalid")) forms.clearError(input);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearFormError(errorBox);

      const emailCheck = v.email(email.value);
      const passwordCheck = v.required(password.value, "Password");
      forms.apply(email, emailCheck);
      forms.apply(password, passwordCheck);

      if (!emailCheck.ok || !passwordCheck.ok) {
        formError(errorBox, "Please fix the highlighted fields and try again.");
        (emailCheck.ok ? password : email).focus();
        return;
      }

      const account = store.getStudents().find(function (student) {
        return student.email.toLowerCase() === email.value.trim().toLowerCase();
      });

      // Plain-text comparison is intentional for this frontend demo only.
      if (!account || account.password !== password.value) {
        formError(
          errorBox,
          "That email and password combination does not match an account. Try the demo account below."
        );
        password.focus();
        return;
      }

      store.setSession(account.id);
      if (remember && remember.checked) store.setRememberedEmail(account.email);
      else store.setRememberedEmail("");

      CSH.ui.flash("Welcome back, " + account.fullName.split(" ")[0] + ".", "success");
      const next = CSH.ui.safeNext(CSH.ui.query("next"));
      window.location.href = next || "dashboard.html";
    });
  }

  function initSignup() {
    const form = document.getElementById("signup-form");
    if (!form) return;

    const name = document.getElementById("signup-name");
    const email = document.getElementById("signup-email");
    const course = document.getElementById("signup-course");
    const year = document.getElementById("signup-year");
    const password = document.getElementById("signup-password");
    const confirm = document.getElementById("signup-confirm");
    const terms = document.getElementById("signup-terms");
    const errorBox = document.getElementById("signup-error");
    const meter = document.getElementById("password-meter");
    const meterLabel = document.getElementById("password-meter-label");

    const rules = {
      name: function () {
        return v.fullName(name.value);
      },
      email: function () {
        return v.email(email.value);
      },
      course: function () {
        return v.select(course.value, "your course");
      },
      year: function () {
        return v.select(year.value, "your academic year");
      },
      password: function () {
        return v.password(password.value);
      },
      confirm: function () {
        return v.confirmPassword(password.value, confirm.value);
      }
    };

    function paintMeter() {
      if (!meter) return;
      const score = v.passwordScore(password.value);
      meter.setAttribute("data-strength", String(score));
      if (meterLabel) {
        const labels = ["", "Weak password", "Fair password", "Good password", "Strong password"];
        meterLabel.textContent = password.value
          ? labels[score]
          : "At least 8 characters and one number.";
      }
    }

    name.addEventListener("blur", function () {
      forms.apply(name, rules.name());
    });
    email.addEventListener("blur", function () {
      forms.apply(email, rules.email());
    });
    course.addEventListener("change", function () {
      forms.apply(course, rules.course());
    });
    year.addEventListener("change", function () {
      forms.apply(year, rules.year());
    });
    password.addEventListener("input", paintMeter);
    password.addEventListener("blur", function () {
      forms.apply(password, rules.password());
      if (confirm.value) forms.apply(confirm, rules.confirm());
    });
    confirm.addEventListener("input", function () {
      const field = confirm.closest(".field");
      if (field && field.classList.contains("field--invalid")) forms.apply(confirm, rules.confirm());
    });
    confirm.addEventListener("blur", function () {
      forms.apply(confirm, rules.confirm());
    });

    [name, email, password, confirm].forEach(function (input) {
      input.addEventListener("input", function () {
        clearFormError(errorBox);
        const field = input.closest(".field");
        if (field && field.classList.contains("field--invalid")) forms.clearError(input);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearFormError(errorBox);

      const checks = [
        forms.apply(name, rules.name()),
        forms.apply(email, rules.email()),
        forms.apply(course, rules.course()),
        forms.apply(year, rules.year()),
        forms.apply(password, rules.password()),
        forms.apply(confirm, rules.confirm())
      ];

      if (!terms.checked) {
        formError(errorBox, "Please agree to the community guidelines before creating an account.");
        terms.focus();
        return;
      }

      if (checks.indexOf(false) !== -1) {
        formError(errorBox, "Please fix the highlighted fields and try again.");
        const firstInvalid = form.querySelector(".field--invalid .input, .field--invalid .select");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const emailValue = email.value.trim().toLowerCase();
      const duplicate = store.getStudents().some(function (student) {
        return student.email.toLowerCase() === emailValue;
      });
      if (duplicate) {
        forms.setError(email, "An account with this email already exists. Try logging in instead.");
        formError(errorBox, "That email is already registered in this browser.");
        email.focus();
        return;
      }

      const newStudent = {
        id: "u_" + Date.now(),
        fullName: name.value.trim(),
        email: emailValue,
        // Demo only: plain text password, never acceptable in a real product.
        password: password.value,
        course: course.value,
        academicYear: year.value,
        bio: "New to Campus Skill Hub. Add a short bio and list the skills you can share with your campus.",
        interests: [],
        avatarColor: CSH.seed.avatarColors[Math.floor(Math.random() * CSH.seed.avatarColors.length)],
        teachSkills: [],
        learnSkills: [],
        ratingAverage: 0,
        reviewCount: 0
      };

      const students = store.getStudents();
      students.push(newStudent);
      store.saveStudents(students);
      store.setSession(newStudent.id);

      store.addNotification({
        userId: newStudent.id,
        type: "welcome",
        message: "Welcome to Campus Skill Hub. Add the skills you can teach so peers can find you.",
        link: "add-edit-skills.html"
      });

      CSH.ui.flash("Account created. Welcome to Campus Skill Hub.", "success");
      window.location.href = "dashboard.html";
    });

    paintMeter();
  }

  document.addEventListener("DOMContentLoaded", function () {
    wirePasswordToggles();
    initLogin();
    initSignup();
  });
})();
