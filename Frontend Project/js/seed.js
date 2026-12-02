/* ==========================================================================
   Campus Skill Hub — Demo seed data
   Fictional students only. Seeded once on first load, and restorable from
   Settings → Reset demo data. No real people or institutions are represented.
   ========================================================================== */

(function (global) {
  "use strict";

  const CSH = (global.CSH = global.CSH || {});
  const store = CSH.store;
  const util = CSH.util;

  const CATEGORIES = [
    "Development",
    "Programming",
    "UI/UX Design",
    "Graphic Design",
    "Video Editing",
    "Photography",
    "Business and Marketing",
    "Music",
    "Communication and Public Speaking",
    "Other"
  ];

  const AVATAR_COLORS = [
    "indigo",
    "violet",
    "blue",
    "emerald",
    "amber",
    "rose",
    "cyan",
    "fuchsia",
    "teal",
    "orange",
    "slate"
  ];

  const SKILLS = [
    { id: "sk_web", name: "Web Development", category: "Development", description: "Build responsive websites with semantic HTML, modern CSS and vanilla JavaScript." },
    { id: "sk_react", name: "React Development", category: "Development", description: "Components, props, state and hooks for interactive user interfaces." },
    { id: "sk_app", name: "App Development", category: "Development", description: "Cross-platform mobile app basics with Flutter and React Native." },
    { id: "sk_js", name: "JavaScript", category: "Programming", description: "Core language concepts, the DOM, async/await and writing clean functions." },
    { id: "sk_python", name: "Python Programming", category: "Programming", description: "Python syntax, data structures, file handling and small automation scripts." },
    { id: "sk_java", name: "Java Programming", category: "Programming", description: "Object-oriented Java, collections, exceptions and clean class design." },
    { id: "sk_dsa", name: "Data Structures & Algorithms", category: "Programming", description: "Arrays, trees, graphs and problem-solving patterns for coding interviews." },
    { id: "sk_cpp", name: "C++ Programming", category: "Programming", description: "Pointers, the STL and competitive programming fundamentals." },
    { id: "sk_uiux", name: "UI/UX Design", category: "UI/UX Design", description: "User flows, wireframes, usability and visual hierarchy for real projects." },
    { id: "sk_figma", name: "Figma", category: "UI/UX Design", description: "Frames, auto layout, reusable components and clickable prototypes." },
    { id: "sk_designsys", name: "Design Systems", category: "UI/UX Design", description: "Reusable components, design tokens and documentation for consistent products." },
    { id: "sk_graphic", name: "Graphic Design", category: "Graphic Design", description: "Posters, social posts and layouts built with strong typography." },
    { id: "sk_illustrator", name: "Adobe Illustrator", category: "Graphic Design", description: "Vector illustration, logo construction and scalable artwork." },
    { id: "sk_video", name: "Video Editing", category: "Video Editing", description: "Cut, colour and sound for reels, club films and YouTube videos." },
    { id: "sk_motion", name: "Motion Graphics", category: "Video Editing", description: "Animated titles and simple explainer visuals in After Effects." },
    { id: "sk_photo", name: "Photography", category: "Photography", description: "Camera settings, composition and natural-light portraits." },
    { id: "sk_lightroom", name: "Photo Editing", category: "Photography", description: "Colour grading, retouching and clean exports in Lightroom." },
    { id: "sk_marketing", name: "Digital Marketing", category: "Business and Marketing", description: "Social media planning, content calendars and basic analytics." },
    { id: "sk_business", name: "Startup & Business Strategy", category: "Business and Marketing", description: "Problem statements, business models and pitch deck structure." },
    { id: "sk_guitar", name: "Guitar", category: "Music", description: "Open chords, strumming patterns and playing your first full songs." },
    { id: "sk_musicprod", name: "Music Production", category: "Music", description: "Beat making, arrangement and mixing basics inside a DAW." },
    { id: "sk_speaking", name: "Public Speaking", category: "Communication and Public Speaking", description: "Stage presence, structure and delivery for confident presentations." },
    { id: "sk_interview", name: "Interview Preparation", category: "Communication and Public Speaking", description: "STAR answers, mock interviews and building interview confidence." },
    { id: "sk_english", name: "Spoken English", category: "Other", description: "Everyday conversation, pronunciation and fluency practice." },
    { id: "sk_resume", name: "Resume Writing", category: "Other", description: "One-page resumes, project descriptions and portfolio links that stand out." }
  ];

  function daysAgo(days) {
    return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
  }

  function buildStudents() {
    return [
      {
        id: "u_demo",
        fullName: "Prem Miglani",
        email: "demo@college.edu",
        // Demo only: passwords are stored in plain text on purpose for this
        // frontend prototype. Never do this in a real application.
        password: "Demo@1234",
        course: "B.Tech CSE",
        academicYear: "3rd Year",
        bio: "Frontend-focused CSE student who enjoys turning rough ideas into clean interfaces. I can help with HTML, CSS and JavaScript fundamentals, and I am currently working on design systems and public speaking.",
        interests: ["Web Engineering", "Design Systems", "Open Source", "Accessibility"],
        avatarColor: "indigo",
        teachSkills: [
          { skillId: "sk_web", level: "Expert" },
          { skillId: "sk_js", level: "Intermediate" }
        ],
        learnSkills: [{ skillId: "sk_uiux" }, { skillId: "sk_speaking" }, { skillId: "sk_python" }],
        ratingAverage: 4.8,
        reviewCount: 5
      },
      {
        id: "u_arjun",
        fullName: "Arjun Sharma",
        email: "arjun.sharma@college.edu",
        password: "Campus@2026",
        course: "B.Tech CSE",
        academicYear: "2nd Year",
        bio: "I build small React projects for clubs and societies on campus. Happy to explain components, state and hooks without the jargon.",
        interests: ["React", "Open Source", "Football"],
        avatarColor: "blue",
        teachSkills: [
          { skillId: "sk_react", level: "Expert" },
          { skillId: "sk_js", level: "Expert" },
          { skillId: "sk_web", level: "Intermediate" }
        ],
        learnSkills: [{ skillId: "sk_uiux" }, { skillId: "sk_figma" }],
        ratingAverage: 4.9,
        reviewCount: 12
      },
      {
        id: "u_priya",
        fullName: "Priya Raj",
        email: "priya.raj@college.edu",
        password: "Campus@2026",
        course: "B.Des Communication Design",
        academicYear: "3rd Year",
        bio: "Design student working on campus event identities and product case studies. I like helping beginners get comfortable with Figma and user flows.",
        interests: ["Figma", "Typography", "User Research", "Zines"],
        avatarColor: "violet",
        teachSkills: [
          { skillId: "sk_uiux", level: "Expert" },
          { skillId: "sk_figma", level: "Expert" },
          { skillId: "sk_designsys", level: "Intermediate" }
        ],
        learnSkills: [{ skillId: "sk_react" }, { skillId: "sk_web" }],
        ratingAverage: 4.8,
        reviewCount: 9
      },
      {
        id: "u_rohan",
        fullName: "Rohan Kumar",
        email: "rohan.kumar@college.edu",
        password: "Campus@2026",
        course: "B.Tech AI & DS",
        academicYear: "3rd Year",
        bio: "Python and data science enthusiast. I tutor first-year students on programming basics and enjoy breaking big problems into small steps.",
        interests: ["Python", "Machine Learning", "Chess"],
        avatarColor: "cyan",
        teachSkills: [
          { skillId: "sk_python", level: "Expert" },
          { skillId: "sk_dsa", level: "Intermediate" },
          { skillId: "sk_java", level: "Beginner" }
        ],
        learnSkills: [{ skillId: "sk_web" }, { skillId: "sk_speaking" }],
        ratingAverage: 4.9,
        reviewCount: 15
      },
      {
        id: "u_ananya",
        fullName: "Ananya Singh",
        email: "ananya.singh@college.edu",
        password: "Campus@2026",
        course: "B.A. Journalism",
        academicYear: "2nd Year",
        bio: "I edit the campus film club's reels and short documentaries. Ask me about pacing, colour and telling a story in sixty seconds.",
        interests: ["Video Editing", "Documentary", "Photography"],
        avatarColor: "rose",
        teachSkills: [
          { skillId: "sk_video", level: "Expert" },
          { skillId: "sk_motion", level: "Intermediate" },
          { skillId: "sk_photo", level: "Beginner" }
        ],
        learnSkills: [{ skillId: "sk_marketing" }, { skillId: "sk_graphic" }],
        ratingAverage: 4.7,
        reviewCount: 8
      },
      {
        id: "u_vikram",
        fullName: "Vikram Malhotra",
        email: "vikram.malhotra@college.edu",
        password: "Campus@2026",
        course: "BBA",
        academicYear: "3rd Year",
        bio: "Business student who runs the campus marketing cell. I can help with content calendars, audience research and structuring a pitch deck.",
        interests: ["Branding", "Startups", "Debate"],
        avatarColor: "amber",
        teachSkills: [
          { skillId: "sk_marketing", level: "Expert" },
          { skillId: "sk_business", level: "Intermediate" },
          { skillId: "sk_speaking", level: "Intermediate" }
        ],
        learnSkills: [{ skillId: "sk_python" }, { skillId: "sk_video" }],
        ratingAverage: 4.8,
        reviewCount: 11
      },
      {
        id: "u_sneha",
        fullName: "Sneha Gupta",
        email: "sneha.gupta@college.edu",
        password: "Campus@2026",
        course: "B.A. English",
        academicYear: "3rd Year",
        bio: "Debate society member and peer speaking coach. My sessions focus on structure, breathing and getting comfortable in front of a room.",
        interests: ["Public Speaking", "Debate", "Creative Writing"],
        avatarColor: "emerald",
        teachSkills: [
          { skillId: "sk_speaking", level: "Expert" },
          { skillId: "sk_interview", level: "Expert" },
          { skillId: "sk_english", level: "Intermediate" }
        ],
        learnSkills: [{ skillId: "sk_video" }, { skillId: "sk_uiux" }],
        ratingAverage: 5,
        reviewCount: 14
      },
      {
        id: "u_kabir",
        fullName: "Kabir Nair",
        email: "kabir.nair@college.edu",
        password: "Campus@2026",
        course: "B.Mus",
        academicYear: "2nd Year",
        bio: "Guitarist in the campus band. I teach open chords and simple songs first, then we build up to barre chords and improvisation.",
        interests: ["Guitar", "Music Production", "Live Sound"],
        avatarColor: "fuchsia",
        teachSkills: [
          { skillId: "sk_guitar", level: "Expert" },
          { skillId: "sk_musicprod", level: "Intermediate" }
        ],
        learnSkills: [{ skillId: "sk_video" }, { skillId: "sk_marketing" }],
        ratingAverage: 4.6,
        reviewCount: 7
      },
      {
        id: "u_meera",
        fullName: "Meera Iyer",
        email: "meera.iyer@college.edu",
        password: "Campus@2026",
        course: "B.Des Graphic Design",
        academicYear: "2nd Year",
        bio: "Graphic design student who loves posters, type and vector illustration. I can review your layout and show you a faster Illustrator workflow.",
        interests: ["Typography", "Illustration", "Print Design"],
        avatarColor: "teal",
        teachSkills: [
          { skillId: "sk_graphic", level: "Expert" },
          { skillId: "sk_illustrator", level: "Expert" },
          { skillId: "sk_figma", level: "Intermediate" }
        ],
        learnSkills: [{ skillId: "sk_uiux" }, { skillId: "sk_motion" }],
        ratingAverage: 4.9,
        reviewCount: 10
      },
      {
        id: "u_aditya",
        fullName: "Aditya Verma",
        email: "aditya.verma@college.edu",
        password: "Campus@2026",
        course: "B.Tech IT",
        academicYear: "4th Year",
        bio: "Final-year student building a campus utility app. I enjoy teaching algorithms with pen and paper before we touch a keyboard.",
        interests: ["Android", "Algorithms", "Hackathons"],
        avatarColor: "orange",
        teachSkills: [
          { skillId: "sk_app", level: "Expert" },
          { skillId: "sk_java", level: "Intermediate" },
          { skillId: "sk_dsa", level: "Expert" }
        ],
        learnSkills: [{ skillId: "sk_uiux" }, { skillId: "sk_speaking" }],
        ratingAverage: 4.7,
        reviewCount: 9
      },
      {
        id: "u_fatima",
        fullName: "Fatima Khan",
        email: "fatima.khan@college.edu",
        password: "Campus@2026",
        course: "B.A. Visual Arts",
        academicYear: "3rd Year",
        bio: "Photographer for campus events. I can walk you through manual mode, natural-light portraits and a simple Lightroom workflow.",
        interests: ["Portraits", "Street Photography", "Lightroom"],
        avatarColor: "slate",
        teachSkills: [
          { skillId: "sk_photo", level: "Expert" },
          { skillId: "sk_lightroom", level: "Expert" },
          { skillId: "sk_video", level: "Intermediate" }
        ],
        learnSkills: [{ skillId: "sk_marketing" }, { skillId: "sk_graphic" }],
        ratingAverage: 4.8,
        reviewCount: 6
      },
      {
        id: "u_ishaan",
        fullName: "Ishaan Bose",
        email: "ishaan.bose@college.edu",
        password: "Campus@2026",
        course: "B.Tech CSE",
        academicYear: "4th Year",
        bio: "Competitive programmer and teaching assistant for data structures. I focus on patterns you can reuse rather than memorising solutions.",
        interests: ["Competitive Programming", "C++", "Teaching"],
        avatarColor: "indigo",
        teachSkills: [
          { skillId: "sk_dsa", level: "Expert" },
          { skillId: "sk_cpp", level: "Expert" },
          { skillId: "sk_java", level: "Expert" }
        ],
        learnSkills: [{ skillId: "sk_react" }, { skillId: "sk_interview" }],
        ratingAverage: 4.9,
        reviewCount: 13
      },
      {
        id: "u_nisha",
        fullName: "Nisha Patel",
        email: "nisha.patel@college.edu",
        password: "Campus@2026",
        course: "B.Com",
        academicYear: "2nd Year",
        bio: "Placement cell volunteer. I help students tighten their resumes and practise clear, confident answers for interviews.",
        interests: ["Resume Reviews", "Communication", "Finance"],
        avatarColor: "violet",
        teachSkills: [
          { skillId: "sk_english", level: "Expert" },
          { skillId: "sk_resume", level: "Expert" },
          { skillId: "sk_interview", level: "Intermediate" }
        ],
        learnSkills: [{ skillId: "sk_speaking" }, { skillId: "sk_graphic" }],
        ratingAverage: 4.8,
        reviewCount: 8
      }
    ];
  }

  function buildRequests() {
    const upcoming = util.addDaysISO(2);
    const upcomingTwo = util.addDaysISO(3);
    const receivedDate = util.addDaysISO(5);
    const past = util.addDaysISO(-6);

    return [
      {
        id: "req_demo_sent",
        learnerId: "u_demo",
        mentorId: "u_arjun",
        skillId: "sk_react",
        preferredDate: upcomingTwo,
        preferredTime: "17:00",
        mode: "Online",
        message: "Hi Arjun! I have built a few pages with HTML and CSS and would love a walkthrough of React state and hooks.",
        status: "Pending",
        createdAt: daysAgo(0.8),
        sessionDetails: null
      },
      {
        id: "req_demo_received",
        learnerId: "u_priya",
        mentorId: "u_demo",
        skillId: "sk_web",
        preferredDate: receivedDate,
        preferredTime: "15:30",
        mode: "Offline",
        message: "Hi Prem, could you review my portfolio layout and explain how you structure responsive CSS?",
        status: "Pending",
        createdAt: daysAgo(0.25),
        sessionDetails: null
      },
      {
        id: "req_demo_accepted",
        learnerId: "u_demo",
        mentorId: "u_sneha",
        skillId: "sk_speaking",
        preferredDate: upcoming,
        preferredTime: "11:00",
        mode: "Online",
        message: "I have a class presentation coming up and would like to practise the opening three minutes.",
        status: "Accepted",
        createdAt: daysAgo(4),
        acceptedAt: daysAgo(3),
        sessionDetails: {
          date: upcoming,
          time: "11:00",
          mode: "Online",
          note: "We will practise a three-minute introduction and work on pacing and eye contact."
        }
      },
      {
        id: "req_demo_completed",
        learnerId: "u_demo",
        mentorId: "u_rohan",
        skillId: "sk_python",
        preferredDate: past,
        preferredTime: "14:00",
        mode: "Online",
        message: "I want to understand lists, dictionaries and reading a CSV file for a small project.",
        status: "Completed",
        createdAt: daysAgo(10),
        acceptedAt: daysAgo(9),
        completedAt: daysAgo(6),
        sessionDetails: {
          date: past,
          time: "14:00",
          mode: "Online",
          note: "Covered lists, dictionaries and a short file-reading script. Rohan shared practice exercises afterwards."
        }
      },
      {
        id: "req_demo_taught",
        learnerId: "u_kabir",
        mentorId: "u_demo",
        skillId: "sk_js",
        preferredDate: util.addDaysISO(-12),
        preferredTime: "16:00",
        mode: "Offline",
        message: "I want to add a small interactive player to the band page. Could you explain event listeners and the DOM?",
        status: "Completed",
        createdAt: daysAgo(15),
        acceptedAt: daysAgo(14),
        completedAt: daysAgo(12),
        sessionDetails: {
          date: util.addDaysISO(-12),
          time: "16:00",
          mode: "Offline",
          note: "Met at the media lab and wired up a basic audio player with JavaScript."
        }
      },
      {
        id: "req_hist_1",
        learnerId: "u_ananya",
        mentorId: "u_priya",
        skillId: "sk_uiux",
        preferredDate: util.addDaysISO(-20),
        preferredTime: "12:00",
        mode: "Offline",
        message: "Portfolio review for my design elective.",
        status: "Completed",
        createdAt: daysAgo(24),
        acceptedAt: daysAgo(23),
        completedAt: daysAgo(20),
        sessionDetails: { date: util.addDaysISO(-20), time: "12:00", mode: "Offline", note: "Reviewed two case studies." }
      },
      {
        id: "req_hist_2",
        learnerId: "u_rohan",
        mentorId: "u_arjun",
        skillId: "sk_react",
        preferredDate: util.addDaysISO(-18),
        preferredTime: "18:00",
        mode: "Online",
        message: "Help with component state.",
        status: "Completed",
        createdAt: daysAgo(21),
        acceptedAt: daysAgo(20),
        completedAt: daysAgo(18),
        sessionDetails: { date: util.addDaysISO(-18), time: "18:00", mode: "Online", note: "Built a small counter and a todo list." }
      },
      {
        id: "req_hist_3",
        learnerId: "u_meera",
        mentorId: "u_priya",
        skillId: "sk_figma",
        preferredDate: util.addDaysISO(-25),
        preferredTime: "10:00",
        mode: "Online",
        message: "Auto layout practice.",
        status: "Completed",
        createdAt: daysAgo(28),
        acceptedAt: daysAgo(27),
        completedAt: daysAgo(25),
        sessionDetails: { date: util.addDaysISO(-25), time: "10:00", mode: "Online", note: "Practised responsive cards in Figma." }
      },
      {
        id: "req_hist_4",
        learnerId: "u_vikram",
        mentorId: "u_sneha",
        skillId: "sk_speaking",
        preferredDate: util.addDaysISO(-14),
        preferredTime: "16:30",
        mode: "Offline",
        message: "Pitch practice for the business fest.",
        status: "Completed",
        createdAt: daysAgo(17),
        acceptedAt: daysAgo(16),
        completedAt: daysAgo(14),
        sessionDetails: { date: util.addDaysISO(-14), time: "16:30", mode: "Offline", note: "Ran the pitch twice with feedback." }
      },
      {
        id: "req_hist_5",
        learnerId: "u_nisha",
        mentorId: "u_demo",
        skillId: "sk_web",
        preferredDate: util.addDaysISO(-30),
        preferredTime: "13:00",
        mode: "Online",
        message: "Help making my club page responsive.",
        status: "Completed",
        createdAt: daysAgo(34),
        acceptedAt: daysAgo(33),
        completedAt: daysAgo(30),
        sessionDetails: { date: util.addDaysISO(-30), time: "13:00", mode: "Online", note: "Fixed the mobile navigation and grid." }
      },
      {
        id: "req_hist_6",
        learnerId: "u_fatima",
        mentorId: "u_ananya",
        skillId: "sk_video",
        preferredDate: util.addDaysISO(-22),
        preferredTime: "15:00",
        mode: "Offline",
        message: "Editing a club documentary.",
        status: "Completed",
        createdAt: daysAgo(26),
        acceptedAt: daysAgo(25),
        completedAt: daysAgo(22),
        sessionDetails: { date: util.addDaysISO(-22), time: "15:00", mode: "Offline", note: "Worked on the first rough cut." }
      },
      {
        id: "req_hist_7",
        learnerId: "u_kabir",
        mentorId: "u_vikram",
        skillId: "sk_marketing",
        preferredDate: util.addDaysISO(-16),
        preferredTime: "17:30",
        mode: "Online",
        message: "Promoting our band's first single.",
        status: "Completed",
        createdAt: daysAgo(19),
        acceptedAt: daysAgo(18),
        completedAt: daysAgo(16),
        sessionDetails: { date: util.addDaysISO(-16), time: "17:30", mode: "Online", note: "Built a two-week content calendar." }
      },
      {
        id: "req_hist_8",
        learnerId: "u_aditya",
        mentorId: "u_ishaan",
        skillId: "sk_dsa",
        preferredDate: util.addDaysISO(-9),
        preferredTime: "19:00",
        mode: "Online",
        message: "Graph traversal practice.",
        status: "Completed",
        createdAt: daysAgo(12),
        acceptedAt: daysAgo(11),
        completedAt: daysAgo(9),
        sessionDetails: { date: util.addDaysISO(-9), time: "19:00", mode: "Online", note: "Solved BFS and DFS problems together." }
      },
      {
        id: "req_hist_9",
        learnerId: "u_ishaan",
        mentorId: "u_aditya",
        skillId: "sk_app",
        preferredDate: util.addDaysISO(-11),
        preferredTime: "20:00",
        mode: "Online",
        message: "Flutter navigation basics.",
        status: "Completed",
        createdAt: daysAgo(13),
        acceptedAt: daysAgo(12),
        completedAt: daysAgo(11),
        sessionDetails: { date: util.addDaysISO(-11), time: "20:00", mode: "Online", note: "Set up routes and a bottom navigation bar." }
      },
      {
        id: "req_hist_10",
        learnerId: "u_sneha",
        mentorId: "u_meera",
        skillId: "sk_graphic",
        preferredDate: util.addDaysISO(-8),
        preferredTime: "11:30",
        mode: "Offline",
        message: "Poster layout for the debate fest.",
        status: "Completed",
        createdAt: daysAgo(10),
        acceptedAt: daysAgo(9),
        completedAt: daysAgo(8),
        sessionDetails: { date: util.addDaysISO(-8), time: "11:30", mode: "Offline", note: "Reworked the type hierarchy." }
      },
      {
        id: "req_hist_11",
        learnerId: "u_priya",
        mentorId: "u_fatima",
        skillId: "sk_photo",
        preferredDate: util.addDaysISO(-19),
        preferredTime: "08:00",
        mode: "Offline",
        message: "Natural-light portraits for a project.",
        status: "Completed",
        createdAt: daysAgo(23),
        acceptedAt: daysAgo(22),
        completedAt: daysAgo(19),
        sessionDetails: { date: util.addDaysISO(-19), time: "08:00", mode: "Offline", note: "Practised window light and framing." }
      },
      {
        id: "req_hist_12",
        learnerId: "u_arjun",
        mentorId: "u_nisha",
        skillId: "sk_resume",
        preferredDate: util.addDaysISO(-5),
        preferredTime: "17:00",
        mode: "Online",
        message: "Resume review before internship applications.",
        status: "Completed",
        createdAt: daysAgo(7),
        acceptedAt: daysAgo(6),
        completedAt: daysAgo(5),
        sessionDetails: { date: util.addDaysISO(-5), time: "17:00", mode: "Online", note: "Tightened project bullets and links." }
      },
      {
        id: "req_hist_13",
        learnerId: "u_meera",
        mentorId: "u_demo",
        skillId: "sk_js",
        preferredDate: util.addDaysISO(-28),
        preferredTime: "18:30",
        mode: "Online",
        message: "Adding filters to my portfolio gallery.",
        status: "Completed",
        createdAt: daysAgo(31),
        acceptedAt: daysAgo(30),
        completedAt: daysAgo(28),
        sessionDetails: { date: util.addDaysISO(-28), time: "18:30", mode: "Online", note: "Wrote a small filter function and empty state." }
      }
    ];
  }

  function buildReviews() {
    return [
      { id: "rev_1", requestId: "req_demo_taught", reviewerId: "u_kabir", revieweeId: "u_demo", rating: 5, comment: "Prem explained event listeners with a tiny example I could actually reuse. Patient and very clear.", createdAt: daysAgo(11) },
      { id: "rev_2", requestId: "req_hist_5", reviewerId: "u_nisha", revieweeId: "u_demo", rating: 5, comment: "Helped me fix my club page in one session and showed me how to test it on a phone. Super practical.", createdAt: daysAgo(29) },
      { id: "rev_3", requestId: "req_hist_13", reviewerId: "u_meera", revieweeId: "u_demo", rating: 4, comment: "Good session on JavaScript filters. I would have liked a few more minutes to practise on my own file.", createdAt: daysAgo(27) },
      { id: "rev_4", requestId: "req_hist_1", reviewerId: "u_ananya", revieweeId: "u_priya", rating: 5, comment: "Priya gave honest, specific feedback on my case studies and helped me simplify the story.", createdAt: daysAgo(19) },
      { id: "rev_5", requestId: "req_hist_3", reviewerId: "u_meera", revieweeId: "u_priya", rating: 4, comment: "Very useful auto layout walkthrough. The session ran a little over time but she stayed to finish.", createdAt: daysAgo(24) },
      { id: "rev_6", requestId: "req_hist_2", reviewerId: "u_rohan", revieweeId: "u_arjun", rating: 5, comment: "Arjun made React state feel simple. We built a todo list from scratch and I understood every line.", createdAt: daysAgo(17) },
      { id: "rev_7", requestId: "req_hist_4", reviewerId: "u_vikram", revieweeId: "u_sneha", rating: 5, comment: "Sneha's feedback on pacing changed my pitch completely. We ran it twice and it felt much calmer.", createdAt: daysAgo(13) },
      { id: "rev_8", requestId: "req_hist_6", reviewerId: "u_fatima", revieweeId: "u_ananya", rating: 4, comment: "Great eye for pacing. I left with a clear plan for the rough cut.", createdAt: daysAgo(21) },
      { id: "rev_9", requestId: "req_hist_7", reviewerId: "u_kabir", revieweeId: "u_vikram", rating: 5, comment: "Vikram built a realistic content calendar with me instead of just handing me a template.", createdAt: daysAgo(15) },
      { id: "rev_10", requestId: "req_hist_8", reviewerId: "u_aditya", revieweeId: "u_ishaan", rating: 5, comment: "Ishaan explained graph traversal with diagrams first, then we coded. Exactly how I needed it.", createdAt: daysAgo(8) },
      { id: "rev_11", requestId: "req_hist_9", reviewerId: "u_ishaan", revieweeId: "u_aditya", rating: 4, comment: "Clear walkthrough of Flutter routes. Good pace and useful notes afterwards.", createdAt: daysAgo(10) },
      { id: "rev_12", requestId: "req_hist_10", reviewerId: "u_sneha", revieweeId: "u_meera", rating: 5, comment: "Meera fixed my poster hierarchy in twenty minutes. The fest poster finally looks readable.", createdAt: daysAgo(7) },
      { id: "rev_13", requestId: "req_hist_11", reviewerId: "u_priya", revieweeId: "u_fatima", rating: 4, comment: "Lovely practical session on window light. Bring a notebook because she shares a lot of tips.", createdAt: daysAgo(18) },
      { id: "rev_14", requestId: "req_hist_12", reviewerId: "u_arjun", revieweeId: "u_nisha", rating: 5, comment: "My resume is down to one page and the project bullets finally sound like me.", createdAt: daysAgo(4) }
    ];
  }

  function buildNotifications() {
    return [
      {
        id: "ntf_seed_1",
        userId: "u_demo",
        type: "request",
        message: "Priya Raj sent you a learning request for Web Development.",
        isRead: false,
        createdAt: daysAgo(0.25),
        link: "my-requests.html?view=received&status=Pending"
      },
      {
        id: "ntf_seed_2",
        userId: "u_demo",
        type: "session",
        message:
          "Your Public Speaking session with Sneha Gupta is confirmed for " +
          util.formatDate(util.addDaysISO(2)) +
          " at " +
          util.formatTime("11:00") +
          ".",
        isRead: false,
        createdAt: daysAgo(1),
        link: "session-details.html?id=req_demo_accepted"
      },
      {
        id: "ntf_seed_3",
        userId: "u_demo",
        type: "review",
        message: "Rohan Kumar marked your Python Programming session as completed. Leave a review to close the loop.",
        isRead: false,
        createdAt: daysAgo(2),
        link: "my-requests.html?view=sent&status=Completed"
      },
      {
        id: "ntf_seed_4",
        userId: "u_demo",
        type: "review",
        message: "Kabir Nair rated your JavaScript session 5 stars.",
        isRead: true,
        createdAt: daysAgo(11),
        link: "my-profile.html"
      },
      {
        id: "ntf_seed_5",
        userId: "u_demo",
        type: "welcome",
        message: "Welcome to Campus Skill Hub. Add the skills you can teach so peers can find you.",
        isRead: true,
        createdAt: daysAgo(14),
        link: "add-edit-skills.html"
      }
    ];
  }

  function buildBookmarks() {
    return [
      {
        studentId: "u_demo",
        savedStudentIds: ["u_priya", "u_meera", "u_ishaan"],
        savedSkillIds: ["sk_uiux", "sk_guitar", "sk_figma"]
      }
    ];
  }

  function run() {
    store.saveStudents(buildStudents());
    store.saveSkills(SKILLS.map((skill) => Object.assign({}, skill)));
    store.saveRequests(buildRequests());
    store.saveReviews(buildReviews());
    store.saveNotifications(buildNotifications());
    store.saveBookmarks(buildBookmarks());
    store.saveSettings({
      theme: "light",
      notifyOnRequest: true,
      notifyOnSession: true,
      notifyOnReview: true
    });
    store.writeRaw(store.KEYS.seedVersion, store.SEED_VERSION);
  }

  CSH.seed = {
    categories: CATEGORIES,
    avatarColors: AVATAR_COLORS,
    skills: SKILLS,
    run: run
  };

  // Seed once, before any page script runs.
  if (store.needsSeed()) {
    run();
  }
})(window);
