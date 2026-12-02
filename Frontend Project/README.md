# Campus Skill Hub

A polished, complete multi-page frontend prototype for a campus peer-to-peer skill exchange. Built with **pure HTML5, CSS3 and vanilla JavaScript** — no frameworks, no build step, no backend, no npm dependencies. All demo data lives in the browser's `localStorage` (keys prefixed `csh_`) and is seeded once on first load.

> **Demo only.** Accounts, passwords, skills, requests, reviews and notifications are fictional and stored locally in this browser. There is no real authentication, payments, chat, video, or server. Never enter a real password.

---

## Features

- **Landing page** — hero, skill catalogue, categories, how-it-works steps, featured peers, CTA.
- **Authentication** — login and signup against locally stored demo accounts; demo credentials pre-filled via a hint button; password strength meter; inline validation.
- **Dashboard** — greeting, activity stats, pending requests, upcoming sessions, recommended peers, review prompts, teaching/learning skill chips.
- **Explore skills** — search, category filters, sorting, load-more, skill cards with mentor counts.
- **Skill details** — lists students who can teach the skill, filterable by level/rating, bookmark button.
- **Student profiles** — public profile with teaching skills, learning goals, peer reviews, ratings, bookmark + request buttons.
- **My profile / edit profile** — bio, course, year, avatar colour, interests.
- **Add / edit skills** — manage teaching skills (with level) and learning goals; add custom skills to the catalogue.
- **Bookmarks** — saved students and skills with tabbed view.
- **My requests** — sent/received requests, status filter, accept/decline/complete actions, demo helper to simulate mentor acceptance.
- **Request session** — pick mentor, skill, date/time, mode (online/on-campus), message; sends a demo request.
- **Session details** — session summary, participants, actions based on role and status.
- **Session completion** — mark an accepted session complete with an optional note.
- **Rating & review** — 1–5 star rating plus written review; both learner and mentor can review after completion; running weighted rating average.
- **Notifications** — request, session, review and welcome notifications; mark as read / mark all as read; unread badge in the navbar.
- **Settings** — dark/light theme (persisted, no flash), notification preferences, account info, logout, reset demo data.
- **404 page** — helpful recovery links.
- **Responsive** — works from 360px to 1920px; mobile nav drawer; focus rings; skip link; `data-theme="dark"` dark mode.
- **Accessibility** — semantic HTML, labels, `aria-*` attributes, keyboard menus, reduced-motion support, print styles.

---

## Demo account

| Field | Value |
|-------|-------|
| Email | `demo@college.edu` |
| Password | `Demo@1234` |

The demo account is labelled **demo-only** on the login page. Credentials are compared in plain text for this frontend prototype — never reuse a real password. A "Fill demo credentials" button pre-populates the login form.

---

## Project structure

```
Campus Skill Hub/
├── index.html                  # Landing page (root)
├── README.md
├── package-lock.json           # untouched (npm metadata, not used)
├── css/
│   ├── variables.css           # Design tokens: colours, gradients, radii, shadows, typography
│   ├── base.css                # Reset, typography, focus, skip link, scrollbars, print
│   ├── components.css          # Buttons, badges, cards, forms, modal, toast, avatars, stars, etc.
│   ├── layout.css              # Containers, navbar, footer, grids, responsive reflow
│   └── pages.css               # Page-specific styles (landing, auth, dashboard, explore, …)
├── js/
│   ├── theme-init.js           # Blocking head script: applies saved theme before first paint
│   ├── icons.js                # One inline SVG icon set (~60 icons); CSH.icon / CSH.iconFilled
│   ├── storage.js              # localStorage wrappers (csh_* keys), safe getters/setters, session, bookmarks, notifications, settings, uid, date utils
│   ├── seed.js                 # Seeded demo data (~13 students, ~24 skills across 10 categories, requests, reviews, notifications, bookmarks); seeds once
│   ├── validators.js           # Form validators returning { ok, message }; inline field error helpers
│   ├── ui.js                   # Shared UI layer: shell injection, auth guard, theme, toasts, modals, dropdowns, render helpers
│   ├── auth.js                 # Login + signup
│   ├── landing.js              # Landing page behaviour
│   ├── dashboard.js            # Dashboard
│   ├── explore.js              # Explore skills
│   ├── skill-details.js        # Skill details & mentor list
│   ├── student-profile.js      # Public student profile
│   ├── edit-profile.js         # Edit profile
│   ├── add-edit-skills.js      # Manage teaching / learning skills
│   ├── bookmarks.js            # Bookmarks
│   ├── my-requests.js          # My requests
│   ├── request-session.js      # Request a session
│   ├── session-details.js      # Session details
│   ├── session-completion.js   # Complete a session
│   ├── rating-review.js        # Rate & review
│   ├── notifications.js        # Notifications
│   └── settings.js             # Settings
└── pages/
    ├── login.html
    ├── signup.html
    ├── dashboard.html
    ├── explore-skills.html
    ├── skill-details.html
    ├── student-profile.html
    ├── my-profile.html
    ├── edit-profile.html
    ├── add-edit-skills.html
    ├── bookmarks.html
    ├── my-requests.html
    ├── request-session.html
    ├── session-details.html
    ├── session-completion.html
    ├── rating-review.html
    ├── notifications.html
    ├── settings.html
    └── 404.html
```

Legacy page names (`explore.html`, `requests.html`, `skill-detail.html`, `session-detail.html`) are redirect stubs pointing to their renamed targets.

---

## How to run

There is no build step. Open any page directly in a browser:

1. Open `index.html` (the landing page).
2. Click **Log in** and use the demo account:
   - Email: `demo@college.edu`
   - Password: `Demo@1234`
3. Or click **Create an account** to make a local demo account.

Because the app uses `localStorage` and relative paths, it works when opened via `file://` as well as served over HTTP. All navigation uses relative URLs, so the project can be placed in any folder.

To start fresh, open **Settings → Demo data → Reset demo data**, or clear your browser's `localStorage` for the origin.

---

## Data model

All data is stored under `localStorage` keys prefixed with `csh_`:

- `csh_students` — array of student objects: `id`, `fullName`, `email`, `password` (plain text, demo only), `course`, `academicYear`, `bio`, `interests`, `avatarColor`, `teachSkills` (skillId + level), `learnSkills`, `ratingAverage`, `reviewCount`
- `csh_skills` — array: `id`, `name`, `category`, `description`
- `csh_requests` — array: `id`, `learnerId`, `mentorId`, `skillId`, `preferredDate`, `preferredTime`, `mode`, `message`, `status` (Pending/Accepted/Completed/Rejected), `createdAt`, `acceptedAt`, `completedAt`, `sessionDetails`
- `csh_reviews` — array: `id`, `requestId`, `reviewerId`, `revieweeId`, `rating`, `comment`, `createdAt`
- `csh_notifications` — array: `id`, `userId`, `type`, `message`, `isRead`, `createdAt`, `link`
- `csh_bookmarks` — one record per student: `studentId`, `savedStudentIds`, `savedSkillIds`
- `csh_settings` — `theme`, `notifyOnRequest`, `notifyOnSession`, `notifyOnReview`
- `csh_currentUser` — the signed-in student's `id` (demo session, not authentication)
- `csh_seed_version` — used to seed only when absent or after a reset

Demo data is seeded once (~13 fictional students including the demo account, ~24 skills across all 10 categories, demo requests in all statuses, seeded reviews, notifications and bookmarks).

---

## Known limitations & future scope

This is a frontend-only prototype. The following are **not** implemented:

- Backend, database or real authentication (accounts/passwords are local and plain text)
- Real-time chat, video calls or notifications outside the browser
- Payments, subscriptions, course selling, or tutors
- AI-driven matching or recommendations (matching is a simple rule-based overlap)
- Live user counts or "active now" statistics (all numbers are computed from demo data)
- Persistent editing of reviews after submission
- Password reset or email verification

Future scope could include: a backend API with real auth and hashed passwords, WebRTC/chat, email notifications, review editing, and a framework such as React.

---

## Self-check

- All pages link to the five CSS files (`variables`, `base`, `components`, `layout`, `pages`) and load scripts in the order: `icons.js` → `storage.js` → `seed.js` → `validators.js` → `ui.js` → page script.
- `theme-init.js` loads synchronously in `<head>` before CSS, so the saved theme applies before first paint (no flash).
- Guarded pages (`data-protected="true"`) redirect to `login.html?next=…` when no session exists; `index.html`, `login.html`, `signup.html` and `404.html` are not guarded.
- All `csh_*` keys are namespaced; user text is escaped before insertion; `localStorage` access is wrapped in try/catch; no inline styles or inline event handlers where avoidable.
- No `console` errors are expected in normal operation.
