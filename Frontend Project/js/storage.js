/* ==========================================================================
   Campus Skill Hub — Storage layer
   Every localStorage read/write goes through this module. All keys are
   prefixed with "csh_". Reads are defensive: missing or corrupted data
   falls back safely instead of throwing.
   ========================================================================== */

(function (global) {
  "use strict";

  const CSH = (global.CSH = global.CSH || {});

  const KEYS = {
    students: "csh_students",
    skills: "csh_skills",
    bookmarks: "csh_bookmarks",
    requests: "csh_requests",
    reviews: "csh_reviews",
    notifications: "csh_notifications",
    settings: "csh_settings",
    session: "csh_currentUser",
    remember: "csh_remember_email",
    seedVersion: "csh_seed_version"
  };

  const SEED_VERSION = "2";
  const DEFAULT_SETTINGS = {
    theme: "light",
    notifyOnRequest: true,
    notifyOnSession: true,
    notifyOnReview: true
  };

  /* ------------------------------------------------------------------------
     Low-level safe access
     ------------------------------------------------------------------------ */
  function readRaw(key) {
    try {
      return global.localStorage.getItem(key);
    } catch (error) {
      console.warn("Campus Skill Hub: storage is unavailable.", error);
      return null;
    }
  }

  function writeRaw(key, value) {
    try {
      global.localStorage.setItem(key, value);
      return true;
    } catch (error) {
      console.warn("Campus Skill Hub: could not save data (storage full or blocked).", error);
      return false;
    }
  }

  function removeRaw(key) {
    try {
      global.localStorage.removeItem(key);
    } catch (error) {
      /* ignore */
    }
  }

  function readJSON(key, fallback) {
    const raw = readRaw(key);
    if (raw === null) return fallback;
    try {
      const parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (error) {
      console.warn("Campus Skill Hub: ignoring corrupted data in " + key);
      return fallback;
    }
  }

  function writeJSON(key, value) {
    return writeRaw(key, JSON.stringify(value));
  }

  function asArray(value) {
    return Array.isArray(value) ? value : [];
  }

  /* ------------------------------------------------------------------------
     Students
     ------------------------------------------------------------------------ */
  function getStudents() {
    return asArray(readJSON(KEYS.students, []));
  }

  function saveStudents(list) {
    return writeJSON(KEYS.students, asArray(list));
  }

  function getStudent(id) {
    if (!id) return null;
    return getStudents().find((student) => student.id === id) || null;
  }

  function saveStudent(student) {
    if (!student || !student.id) return null;
    const students = getStudents();
    const index = students.findIndex((item) => item.id === student.id);
    if (index === -1) {
      students.push(student);
    } else {
      students[index] = Object.assign({}, students[index], student);
    }
    saveStudents(students);
    return getStudent(student.id);
  }

  function updateStudent(id, patch) {
    const student = getStudent(id);
    if (!student) return null;
    return saveStudent(Object.assign({}, student, patch, { id }));
  }

  /* ------------------------------------------------------------------------
     Skills
     ------------------------------------------------------------------------ */
  function getSkills() {
    return asArray(readJSON(KEYS.skills, []));
  }

  function saveSkills(list) {
    return writeJSON(KEYS.skills, asArray(list));
  }

  function getSkill(id) {
    if (!id) return null;
    return getSkills().find((skill) => skill.id === id) || null;
  }

  function findSkillByName(name) {
    if (!name) return null;
    const needle = String(name).trim().toLowerCase();
    return getSkills().find((skill) => skill.name.toLowerCase() === needle) || null;
  }

  function addSkill(skill) {
    const skills = getSkills();
    if (skills.some((item) => item.id === skill.id)) return skill;
    skills.push(skill);
    saveSkills(skills);
    return skill;
  }

  /* ------------------------------------------------------------------------
     Requests
     ------------------------------------------------------------------------ */
  function getRequests() {
    return asArray(readJSON(KEYS.requests, []));
  }

  function saveRequests(list) {
    return writeJSON(KEYS.requests, asArray(list));
  }

  function getRequest(id) {
    if (!id) return null;
    return getRequests().find((request) => request.id === id) || null;
  }

  function addRequest(request) {
    const requests = getRequests();
    requests.unshift(request);
    saveRequests(requests);
    return request;
  }

  function updateRequest(id, patch) {
    const requests = getRequests();
    const index = requests.findIndex((request) => request.id === id);
    if (index === -1) return null;
    requests[index] = Object.assign({}, requests[index], patch, { id });
    saveRequests(requests);
    return requests[index];
  }

  function removeRequest(id) {
    saveRequests(getRequests().filter((request) => request.id !== id));
  }

  function requestsForUser(userId) {
    return getRequests().filter(
      (request) => request.learnerId === userId || request.mentorId === userId
    );
  }

  function getOtherParticipant(request, userId) {
    if (!request) return null;
    const otherId = request.learnerId === userId ? request.mentorId : request.learnerId;
    return getStudent(otherId);
  }

  function isParticipant(request, userId) {
    return !!request && (request.learnerId === userId || request.mentorId === userId);
  }

  function roleInRequest(request, userId) {
    if (!request) return null;
    if (request.learnerId === userId) return "learner";
    if (request.mentorId === userId) return "mentor";
    return null;
  }

  /* ------------------------------------------------------------------------
     Reviews
     ------------------------------------------------------------------------ */
  function getReviews() {
    return asArray(readJSON(KEYS.reviews, []));
  }

  function saveReviews(list) {
    return writeJSON(KEYS.reviews, asArray(list));
  }

  function reviewsForStudent(studentId) {
    return getReviews()
      .filter((review) => review.revieweeId === studentId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  function findReview(requestId, reviewerId) {
    return (
      getReviews().find(
        (review) => review.requestId === requestId && review.reviewerId === reviewerId
      ) || null
    );
  }

  /**
   * Persist a review and fold it into the reviewee's weighted rating.
   * Seeded students start with a ratingAverage/reviewCount that includes
   * older reviews, so we update the running average rather than recomputing.
   */
  function addReview(review) {
    const reviews = getReviews();
    reviews.push(review);
    saveReviews(reviews);

    const reviewee = getStudent(review.revieweeId);
    if (reviewee) {
      const count = Number(reviewee.reviewCount) || 0;
      const average = Number(reviewee.ratingAverage) || 0;
      const nextCount = count + 1;
      const nextAverage = Math.round(((average * count + review.rating) / nextCount) * 10) / 10;
      updateStudent(reviewee.id, { ratingAverage: nextAverage, reviewCount: nextCount });
    }
    return review;
  }

  /* ------------------------------------------------------------------------
     Notifications
     ------------------------------------------------------------------------ */
  function cleanupNdashHtml(value) {
    return String(value).replace(/&amp;/g, "&");
  }

  function getNotifications(userId) {
    return asArray(readJSON(KEYS.notifications, []))
      .filter((notification) => notification.userId === userId)
      .map((notification) => ({
        ...notification,
        message: cleanupNdashHtml(notification.message || "")
      }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  function getRequests() {
    const requests = asArray(readJSON(KEYS.requests, []));
    return requests.map(function (request) {
      return {
        ...request,
        message: cleanupNdashHtml(request.message || "")
      };
    });
  }

  function saveNotifications(list) {
    return writeJSON(KEYS.notifications, asArray(list));
  }

  function addNotification(notification) {
    const all = asArray(readJSON(KEYS.notifications, []));
    const record = Object.assign(
      {
        id: "ntf_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
        isRead: false,
        createdAt: new Date().toISOString()
      },
      notification
    );
    all.push(record);
    saveNotifications(all);
    global.dispatchEvent(new CustomEvent("csh:notifications"));
    return record;
  }

  function markNotificationRead(id) {
    const all = asArray(readJSON(KEYS.notifications, []));
    const next = all.map((notification) =>
      notification.id === id ? Object.assign({}, notification, { isRead: true }) : notification
    );
    saveNotifications(next);
    global.dispatchEvent(new CustomEvent("csh:notifications"));
  }

  function markNotificationToggle(id) {
    const all = asArray(readJSON(KEYS.notifications, []));
    const next = all.map((notification) =>
      notification.id === id ? Object.assign({}, notification, { isRead: !notification.isRead }) : notification
    );
    saveNotifications(next);
    global.dispatchEvent(new CustomEvent("csh:notifications"));
  }

  function markAllNotificationsRead(userId) {
    const all = asArray(readJSON(KEYS.notifications, []));
    const next = all.map((notification) =>
      notification.userId === userId ? Object.assign({}, notification, { isRead: true }) : notification
    );
    saveNotifications(next);
    global.dispatchEvent(new CustomEvent("csh:notifications"));
  }

  function setNotificationRead(id, nextRead) {
    const all = asArray(readJSON(KEYS.notifications, []));
    const next = all.map((notification) =>
      notification.id === id ? Object.assign({}, notification, { isRead: nextRead }) : notification
    );
    saveNotifications(next);
    global.dispatchEvent(new CustomEvent("csh:notifications"));
  }

  function unreadCount(userId) {
    return getNotifications(userId).filter((notification) => !notification.isRead).length;
  }

  /* ------------------------------------------------------------------------
     Bookmarks (one record per student)
     ------------------------------------------------------------------------ */
  function getBookmarks(userId) {
    const all = asArray(readJSON(KEYS.bookmarks, []));
    const existing = all.find((record) => record.studentId === userId);
    if (existing) {
      return {
        studentId: userId,
        savedStudentIds: asArray(existing.savedStudentIds),
        savedSkillIds: asArray(existing.savedSkillIds)
      };
    }
    return { studentId: userId, savedStudentIds: [], savedSkillIds: [] };
  }

  function saveBookmarks(record) {
    const all = asArray(readJSON(KEYS.bookmarks, []));
    const index = all.findIndex((item) => item.studentId === record.studentId);
    if (index === -1) all.push(record);
    else all[index] = record;
    writeJSON(KEYS.bookmarks, all);
    return record;
  }

  function toggleSavedStudent(userId, studentId) {
    const record = getBookmarks(userId);
    const saved = record.savedStudentIds.includes(studentId);
    record.savedStudentIds = saved
      ? record.savedStudentIds.filter((id) => id !== studentId)
      : record.savedStudentIds.concat(studentId);
    saveBookmarks(record);
    return !saved;
  }

  function toggleSavedSkill(userId, skillId) {
    const record = getBookmarks(userId);
    const saved = record.savedSkillIds.includes(skillId);
    record.savedSkillIds = saved
      ? record.savedSkillIds.filter((id) => id !== skillId)
      : record.savedSkillIds.concat(skillId);
    saveBookmarks(record);
    return !saved;
  }

  function isStudentSaved(userId, studentId) {
    return getBookmarks(userId).savedStudentIds.includes(studentId);
  }

  function isSkillSaved(userId, skillId) {
    return getBookmarks(userId).savedSkillIds.includes(skillId);
  }

  /* ------------------------------------------------------------------------
     Settings
     ------------------------------------------------------------------------ */
  function getSettings() {
    const stored = readJSON(KEYS.settings, {});
    return Object.assign({}, DEFAULT_SETTINGS, stored && typeof stored === "object" ? stored : {});
  }

  function saveSettings(patch) {
    const next = Object.assign({}, getSettings(), patch);
    writeJSON(KEYS.settings, next);
    return next;
  }

  /* ------------------------------------------------------------------------
     Session
     The session value is just the student id (demo only — not authentication).
     ------------------------------------------------------------------------ */
  function getCurrentUserId() {
    const raw = readRaw(KEYS.session);
    if (!raw) return null;
    // Migration guard: the old prototype stored a whole user object here.
    if (raw.trim().charAt(0) === "{") {
      try {
        const legacy = JSON.parse(raw);
        return legacy && legacy.id ? legacy.id : null;
      } catch (error) {
        return null;
      }
    }
    return raw;
  }

  function getCurrentUser() {
    return getStudent(getCurrentUserId());
  }

  function setSession(studentId) {
    writeRaw(KEYS.session, studentId);
  }

  function clearSession() {
    removeRaw(KEYS.session);
  }

  function getRememberedEmail() {
    return readRaw(KEYS.remember) || "";
  }

  function setRememberedEmail(email) {
    if (email) writeRaw(KEYS.remember, email);
    else removeRaw(KEYS.remember);
  }

  /* ------------------------------------------------------------------------
     Seed lifecycle
     ------------------------------------------------------------------------ */
  function needsSeed() {
    return readRaw(KEYS.seedVersion) !== SEED_VERSION || getStudents().length === 0;
  }

  function clearAll() {
    Object.keys(KEYS).forEach((name) => removeRaw(KEYS[name]));
    // Remove any other csh_ keys left by older versions of the prototype.
    try {
      Object.keys(global.localStorage)
        .filter((key) => key.indexOf("csh_") === 0)
        .forEach((key) => removeRaw(key));
    } catch (error) {
      /* ignore */
    }
  }

  function resetDemo() {
    clearAll();
    if (CSH.seed && typeof CSH.seed.run === "function") {
      CSH.seed.run();
      setSession("u_demo");
    }
  }

  /* ------------------------------------------------------------------------
     Misc helpers
     ------------------------------------------------------------------------ */
  function uid(prefix) {
    return (prefix || "id") + "_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
  }

  CSH.store = {
    KEYS: KEYS,
    SEED_VERSION: SEED_VERSION,
    readRaw: readRaw,
    writeRaw: writeRaw,
    removeRaw: removeRaw,
    readJSON: readJSON,
    writeJSON: writeJSON,
    getStudents: getStudents,
    saveStudents: saveStudents,
    getStudent: getStudent,
    saveStudent: saveStudent,
    updateStudent: updateStudent,
    getSkills: getSkills,
    saveSkills: saveSkills,
    getSkill: getSkill,
    findSkillByName: findSkillByName,
    addSkill: addSkill,
    getRequests: getRequests,
    saveRequests: saveRequests,
    getRequest: getRequest,
    addRequest: addRequest,
    updateRequest: updateRequest,
    removeRequest: removeRequest,
    requestsForUser: requestsForUser,
    getOtherParticipant: getOtherParticipant,
    isParticipant: isParticipant,
    roleInRequest: roleInRequest,
    getReviews: getReviews,
    saveReviews: saveReviews,
    reviewsForStudent: reviewsForStudent,
    findReview: findReview,
    addReview: addReview,
    getNotifications: getNotifications,
    addNotification: addNotification,
    saveNotifications: saveNotifications,
    markNotificationRead: markNotificationRead,
    markAllNotificationsRead: markAllNotificationsRead,
    markNotificationToggle: markNotificationToggle,
    unreadCount: unreadCount,
    getBookmarks: getBookmarks,
    saveBookmarks: saveBookmarks,
    toggleSavedStudent: toggleSavedStudent,
    toggleSavedSkill: toggleSavedSkill,
    isStudentSaved: isStudentSaved,
    isSkillSaved: isSkillSaved,
    getSettings: getSettings,
    saveSettings: saveSettings,
    getCurrentUserId: getCurrentUserId,
    getCurrentUser: getCurrentUser,
    setSession: setSession,
    clearSession: clearSession,
    getRememberedEmail: getRememberedEmail,
    setRememberedEmail: setRememberedEmail,
    needsSeed: needsSeed,
    clearAll: clearAll,
    resetDemo: resetDemo,
    uid: uid
  };

  /* ------------------------------------------------------------------------
     Shared formatting utilities
     ------------------------------------------------------------------------ */
  const util = {
    escapeHtml: function (value) {
      return String(value === null || value === undefined ? "" : value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    },

    initials: function (name) {
      const parts = String(name || "Student")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      if (!parts.length) return "CS";
      if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
      return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    },

    toISODate: function (date) {
      const d = date instanceof Date ? date : new Date(date);
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return d.getFullYear() + "-" + month + "-" + day;
    },

    todayISO: function () {
      return util.toISODate(new Date());
    },

    addDaysISO: function (days, base) {
      const d = base ? new Date(base) : new Date();
      d.setDate(d.getDate() + Number(days || 0));
      return util.toISODate(d);
    },

    parseDate: function (iso) {
      if (!iso) return null;
      if (iso instanceof Date) return iso;
      const value = String(iso);
      const date = value.length === 10 ? new Date(value + "T00:00:00") : new Date(value);
      return isNaN(date.getTime()) ? null : date;
    },

    formatDate: function (iso, options) {
      const date = util.parseDate(iso);
      if (!date) return "Date to be confirmed";
      const opts = options || { weekday: "short", day: "numeric", month: "short", year: "numeric" };
      return new Intl.DateTimeFormat("en-GB", opts).format(date);
    },

    formatShortDate: function (iso) {
      return util.formatDate(iso, { day: "numeric", month: "short" });
    },

    formatTime: function (time) {
      if (!time) return "Time to be confirmed";
      const parts = String(time).split(":");
      const hours = Number(parts[0]);
      const minutes = Number(parts[1] || 0);
      if (isNaN(hours)) return String(time);
      const date = new Date();
      date.setHours(hours, minutes, 0, 0);
      return new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true }).format(date);
    },

    timeAgo: function (iso) {
      const date = util.parseDate(iso);
      if (!date) return "";
      const diff = Date.now() - date.getTime();
      if (diff < 60 * 1000) return "Just now";
      if (diff < 60 * 60 * 1000) return Math.floor(diff / 60000) + " min ago";
      if (diff < 24 * 60 * 60 * 1000) return Math.floor(diff / 3600000) + " hr ago";
      const days = Math.floor(diff / (24 * 60 * 60 * 1000));
      if (days === 1) return "Yesterday";
      if (days < 7) return days + " days ago";
      return util.formatDate(iso, { day: "numeric", month: "short" });
    },

    isPastDate: function (iso) {
      const date = util.parseDate(iso);
      if (!date) return false;
      const today = util.parseDate(util.todayISO());
      return date.getTime() < today.getTime();
    },

    plural: function (count, singular, plural) {
      return count === 1 ? singular : plural || singular + "s";
    },

    categoryIcon: function (category) {
      const map = {
        Development: "code",
        Programming: "terminal",
        "UI/UX Design": "pen-tool",
        "Graphic Design": "palette",
        "Video Editing": "film",
        Photography: "camera",
        "Business and Marketing": "briefcase",
        Music: "music",
        "Communication and Public Speaking": "mic",
        Other: "sparkles"
      };
      return map[category] || "layers";
    },

    clamp: function (value, min, max) {
      return Math.min(Math.max(value, min), max);
    },

    debounce: function (fn, wait) {
      let timer = null;
      return function () {
        const args = arguments;
        const context = this;
        clearTimeout(timer);
        timer = setTimeout(function () {
          fn.apply(context, args);
        }, wait || 150);
      };
    }
  };

  CSH.util = util;
  CSH.esc = util.escapeHtml;
})(window);
