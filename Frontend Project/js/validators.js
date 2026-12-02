/* ==========================================================================
   Campus Skill Hub — Validators & form field helpers
   Every validator returns { ok, message } so pages can show inline errors.
   ========================================================================== */

(function (global) {
  "use strict";

  const CSH = (global.CSH = global.CSH || {});

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function result(ok, message) {
    return { ok: ok, message: ok ? "" : message || "Please check this field." };
  }

  const validators = {
    required: function (value, label) {
      return result(String(value || "").trim().length > 0, (label || "This field") + " is required.");
    },

    fullName: function (value) {
      const name = String(value || "").trim();
      if (!name) return result(false, "Please enter your full name.");
      if (name.length < 2) return result(false, "Your name needs at least 2 characters.");
      if (name.length > 60) return result(false, "Please keep your name under 60 characters.");
      if (!/[A-Za-z\u00C0-\u024F]/.test(name)) return result(false, "Please use letters in your name.");
      return result(true);
    },

    email: function (value) {
      const email = String(value || "").trim();
      if (!email) return result(false, "Please enter your college email.");
      if (!EMAIL_RE.test(email)) return result(false, "Enter a valid email, for example name@college.edu.");
      if (email.length > 120) return result(false, "That email address is too long.");
      return result(true);
    },

    password: function (value) {
      const password = String(value || "");
      if (!password) return result(false, "Please choose a password.");
      if (password.length < 8) return result(false, "Use at least 8 characters.");
      if (!/\d/.test(password)) return result(false, "Include at least one number.");
      if (!/[A-Za-z]/.test(password)) return result(false, "Include at least one letter.");
      return result(true);
    },

    confirmPassword: function (password, confirmation) {
      if (!confirmation) return result(false, "Please confirm your password.");
      if (password !== confirmation) return result(false, "The passwords do not match.");
      return result(true);
    },

    select: function (value, label) {
      return result(String(value || "").trim().length > 0, "Please choose " + (label || "an option") + ".");
    },

    dateNotPast: function (value) {
      if (!value) return result(false, "Please choose a preferred date.");
      if (CSH.util.isPastDate(value)) return result(false, "Please choose today or a future date.");
      return result(true);
    },

    minLength: function (value, min, label) {
      const text = String(value || "").trim();
      if (text.length < min) {
        return result(false, (label || "This field") + " needs at least " + min + " characters.");
      }
      return result(true);
    },

    maxLength: function (value, max, label) {
      const text = String(value || "").trim();
      if (text.length > max) {
        return result(false, (label || "This field") + " must be under " + max + " characters.");
      }
      return result(true);
    },

    review: function (value) {
      const text = String(value || "").trim();
      if (text.length < 20) return result(false, "Please write at least 20 characters so your review is useful.");
      if (text.length > 500) return result(false, "Please keep your review under 500 characters.");
      return result(true);
    },

    skillName: function (value) {
      const name = String(value || "").trim();
      if (name.length < 2) return result(false, "Skill names need at least 2 characters.");
      if (name.length > 40) return result(false, "Please keep skill names under 40 characters.");
      return result(true);
    },

    interest: function (value) {
      const name = String(value || "").trim();
      if (name.length < 2) return result(false, "Interests need at least 2 characters.");
      if (name.length > 24) return result(false, "Please keep each interest under 24 characters.");
      return result(true);
    },

    /** 0 (empty) to 4 (strong) password score for the meter. */
    passwordScore: function (value) {
      const password = String(value || "");
      if (!password) return 0;
      let score = 0;
      if (password.length >= 8) score += 1;
      if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
      if (/\d/.test(password)) score += 1;
      if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;
      return Math.min(score, 4);
    },

    emailLooksValid: function (value) {
      return EMAIL_RE.test(String(value || "").trim());
    }
  };

  /* ------------------------------------------------------------------------
     Inline field error helpers
     ------------------------------------------------------------------------ */
  function fieldWrapper(input) {
    return input ? input.closest(".field") : null;
  }

  function setFieldError(input, message) {
    const wrapper = fieldWrapper(input);
    if (!wrapper) return;
    wrapper.classList.add("field--invalid");
    input.setAttribute("aria-invalid", "true");
    let error = wrapper.querySelector(".field__error");
    if (!error) {
      error = document.createElement("p");
      error.className = "field__error";
      error.setAttribute("role", "alert");
      wrapper.appendChild(error);
    }
    error.id = error.id || input.id + "-error";
    input.setAttribute("aria-describedby", error.id);
    error.innerHTML =
      (CSH.icon ? CSH.icon("alert-circle") : "") + "<span>" + CSH.esc(message) + "</span>";
  }

  function clearFieldError(input) {
    const wrapper = fieldWrapper(input);
    if (!wrapper) return;
    wrapper.classList.remove("field--invalid");
    input.removeAttribute("aria-invalid");
    const error = wrapper.querySelector(".field__error");
    if (error) {
      error.innerHTML = "";
      error.removeAttribute("id");
    }
  }

  function applyValidation(input, validation) {
    if (validation.ok) clearFieldError(input);
    else setFieldError(input, validation.message);
    return validation.ok;
  }

  CSH.validators = validators;
  CSH.forms = {
    setError: setFieldError,
    clearError: clearFieldError,
    apply: applyValidation,
    validate: function (input, validation) {
      return applyValidation(input, validation);
    }
  };
})(window);
