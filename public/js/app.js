/* =========================================================
   UQZERA CODE QUEST — Main App Controller (ES6 Module)
   ========================================================= */
import * as Backend from "./supabase-backend.js";
import * as CERTS from "./certificates.js";
import { COURSES, defaultNichesForCourse } from "./curriculum.js";

const defaultState = {
  email: "",
  playerName: "Student",
  level: 1,
  xp: 0,
  gold: 250,
  bilingual: true,
  soundEnabled: true,
  activeCourseId: "html5",
  activeClassIdx: 0,
  practicedClasses: {},
  passedClasses: {},
  completedNicheProjects: {},
  savedNicheCode: {},
  passedFinalExam: {},
  certificates: {},
  studentProfile: {
    created: false,
    studentId: "",
    fullName: "",
    fatherName: "",
    gender: "Male",
    cnic: "",
    dob: "",
    city: ""
  },
  ownedItems: ["theme_default"],
  equippedTheme: "theme_default",
  equippedGear: {}
};

let state = JSON.parse(JSON.stringify(defaultState));

/* ---------- DOM & Utility Helpers ---------- */
function $(id) {
  return document.getElementById(id);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(msg, type = "ok") {
  const el = $("toast-banner");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden", "warn", "err");
  if (type === "warn") el.classList.add("warn");
  else if (type === "err") el.classList.add("err");
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.add("hidden"), 3800);
}

function playTone(freq, duration = 0.14, type = "sine") {
  if (!state.soundEnabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {}
}

function saveState() {
  return Backend.saveStudent(state);
}

function addRewards(xpGain, goldGain) {
  state.xp += xpGain;
  state.gold += goldGain;
  while (state.xp >= 100) {
    state.xp -= 100;
    state.level += 1;
    showToast(`Level Up! You are now Level ${state.level}!`);
  }
  updateGlobalHUD();
  saveState();
}

function updateBackendBadge(text, ok) {
  const badge = $("profile-backend-badge");
  if (!badge) return;
  badge.textContent = text;
  badge.style.color = ok ? "#4ade80" : "#fde047";
  badge.style.borderColor = ok ? "#22c55e" : "#f59e0b";
}

function getActiveCourse() {
  return COURSES.find((c) => c.id === state.activeCourseId) || COURSES[0];
}

function getFlattenedClasses(course) {
  if (!course) return [];
  if (Array.isArray(course.chapters)) {
    const flat = [];
    course.chapters.forEach((ch) => {
      (ch.classes || []).forEach((cls) => {
        flat.push({
          ...cls,
          chapterTitle: ch.title,
          chapterBoss: ch.bossName
        });
      });
    });
    return flat;
  }
  return course.classes || [];
}

function getActiveClass() {
  const course = getActiveCourse();
  const classes = getFlattenedClasses(course);
  if (state.activeClassIdx >= classes.length) state.activeClassIdx = 0;
  return classes[state.activeClassIdx] || classes[0];
}

function getCompletedNicheCount(courseId) {
  let count = 0;
  ["niche1", "niche2", "niche3"].forEach((nid) => {
    if (state.completedNicheProjects[`${courseId}_${nid}`]) count++;
  });
  return count;
}

function getPreviousCourse(courseId) {
  const idx = COURSES.findIndex((c) => c.id === courseId);
  return idx > 0 ? COURSES[idx - 1] : null;
}

function isCourseUnlocked(courseId) {
  const idx = COURSES.findIndex((c) => c.id === courseId);
  if (idx <= 0) return true;
  const prev = COURSES[idx - 1];
  return Boolean(state.passedFinalExam[prev.id]);
}

function isClassUnlocked(courseId, classIdx) {
  if (!isCourseUnlocked(courseId)) return false;
  if (classIdx <= 0) return true;
  return Boolean(state.passedClasses[`${courseId}_${classIdx - 1}`]);
}

function getPassedClassCount(course) {
  const classes = getFlattenedClasses(course);
  return classes.filter((_, idx) => Boolean(state.passedClasses[`${course.id}_${idx}`])).length;
}

function areNichesUnlocked(courseId) {
  const course = COURSES.find((c) => c.id === courseId);
  if (!course || !isCourseUnlocked(courseId)) return false;
  const classes = getFlattenedClasses(course);
  return classes.length > 0 && getPassedClassCount(course) >= classes.length;
}

function isFinalExamUnlocked(courseId) {
  return areNichesUnlocked(courseId) && getCompletedNicheCount(courseId) === 3;
}

function updateGlobalHUD() {
  const displayName =
    (state.studentProfile && state.studentProfile.fullName) ||
    state.playerName ||
    "Student";
  const profTag =
    state.studentProfile && state.studentProfile.studentId
      ? `${displayName} (${state.studentProfile.studentId})`
      : `Player: ${displayName}`;
  const text = `${profTag} | Level: ${state.level} | XP: ${state.xp}/100 | Gold: ${state.gold}`;
  const shortText = `Lv. ${state.level} | XP: ${state.xp}/100 | Gold: ${state.gold}`;

  if ($("home-status-bar")) $("home-status-bar").textContent = text;
  if ($("courses-xp-badge")) $("courses-xp-badge").textContent = shortText;
  if ($("classroom-xp-badge")) $("classroom-xp-badge").textContent = shortText;
  if ($("shop-gold-balance")) $("shop-gold-balance").textContent = `Your Gold: ${state.gold}`;
  if ($("battle-hero-name")) $("battle-hero-name").textContent = `Hero ${displayName}`;

  const profBtn = $("btn-home-profile");
  if (profBtn) {
    const first = displayName.split(" ")[0];
    profBtn.textContent = first && first !== "Student" ? `Profile (${first})` : "User Account";
  }

  const crownEl = $("hero-crown-svg");
  if (crownEl) crownEl.classList.toggle("hidden", !state.equippedGear.crown);
  const swordEl = $("hero-sword-svg");
  if (swordEl) swordEl.setAttribute("fill", state.equippedGear.sword ? "#f97316" : "#e2e8f0");
}

function switchScreen(screenId) {
  ["screen-auth", "screen-home", "screen-courses", "screen-classroom", "screen-battle"].forEach((id) => {
    const el = $(id);
    if (el) el.classList.toggle("hidden", id !== screenId);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* =========================================================
   PHASE 2: AUTHENTICATION UI LOGIC
   ========================================================= */
let authMode = "signin"; // "signin" | "signup"

function setAuthMode(mode) {
  authMode = mode;
  const isSignup = mode === "signup";
  $("tab-auth-signin").classList.toggle("active", !isSignup);
  $("tab-auth-signup").classList.toggle("active", isSignup);
  $("auth-fullname-wrap").classList.toggle("hidden", !isSignup);
  $("auth-confirm-wrap").classList.toggle("hidden", !isSignup);
  $("auth-submit-text").textContent = isSignup ? "Create Hero Account" : "Enter Academy (Sign In)";
  $("auth-error-box").classList.add("hidden");
  $("auth-success-box").classList.add("hidden");
}

function setAuthLoading(loading) {
  $("btn-auth-submit").disabled = loading;
  $("auth-spinner").classList.toggle("hidden", !loading);
  $("auth-submit-text").textContent = loading
    ? authMode === "signup"
      ? "Creating Account..."
      : "Signing In..."
    : authMode === "signup"
    ? "Create Hero Account"
    : "Enter Academy (Sign In)";
}

$("tab-auth-signin").addEventListener("click", () => setAuthMode("signin"));
$("tab-auth-signup").addEventListener("click", () => setAuthMode("signup"));

$("auth-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const errBox = $("auth-error-box");
  const okBox = $("auth-success-box");
  errBox.classList.add("hidden");
  okBox.classList.add("hidden");

  const email = $("auth-email").value.trim();
  const password = $("auth-password").value;
  const fullName = $("auth-fullname").value.trim();
  const confirmPassword = $("auth-confirm-password").value;

  const fail = (msg) => {
    errBox.textContent = msg;
    errBox.classList.remove("hidden");
  };

  if (!email || !email.includes("@")) return fail("Please enter a valid email address.");
  if (password.length < 6) return fail("Password must be at least 6 characters.");

  if (authMode === "signup") {
    if (fullName.length < 2) return fail("Please enter your Full Name.");
    if (password !== confirmPassword) return fail("Passwords do not match.");
  }

  setAuthLoading(true);
  try {
    if (authMode === "signup") {
      const res = await Backend.signUp(email, password, fullName);
      if (res && res.user && !res.session) {
        okBox.textContent = "Account created! Please check your email inbox to confirm your address, then Sign In.";
        okBox.classList.remove("hidden");
        setAuthMode("signin");
      } else {
        showToast("Welcome to Uqzera Code Quest!");
      }
    } else {
      await Backend.signIn(email, password);
      showToast("Signed in! Loading your Academy progress...");
    }
  } catch (err) {
    fail(err && err.message ? err.message : "Authentication failed. Please check your credentials.");
  } finally {
    setAuthLoading(false);
  }
});

/* =========================================================
   USER ACCOUNT MODAL (Email, Change Password, Sign Out)
   ========================================================= */
function openAccountModal() {
  const user = Backend.getUser();
  $("acct-display-email").textContent = (user && user.email) || state.email || "—";
  $("acct-display-roll").textContent =
    (state.studentProfile && state.studentProfile.studentId) || "Not assigned yet";
  $("acct-new-password").value = "";
  $("acct-pw-msg").classList.add("hidden");
  $("modal-account").classList.remove("hidden");
}

$("btn-close-account").addEventListener("click", () => {
  $("modal-account").classList.add("hidden");
});

$("btn-acct-change-pw").addEventListener("click", async () => {
  const newPw = $("acct-new-password").value;
  const msgEl = $("acct-pw-msg");
  msgEl.classList.remove("hidden");

  if (newPw.length < 6) {
    msgEl.style.color = "#b91c1c";
    msgEl.textContent = "Password must be at least 6 characters.";
    return;
  }

  try {
    await Backend.updatePassword(newPw);
    msgEl.style.color = "#15803d";
    msgEl.textContent = "Password updated successfully!";
    $("acct-new-password").value = "";
  } catch (err) {
    msgEl.style.color = "#b91c1c";
    msgEl.textContent = err.message || "Could not update password.";
  }
});

$("btn-acct-edit-profile").addEventListener("click", () => {
  $("modal-account").classList.add("hidden");
  openProfileModal(false);
});

$("btn-acct-signout").addEventListener("click", async () => {
  $("modal-account").classList.add("hidden");
  await Backend.signOut();
  state = JSON.parse(JSON.stringify(defaultState));
  switchScreen("screen-auth");
  showToast("Signed out safely.");
});

/* =========================================================
   COURSE CATALOG
   ========================================================= */
let currentCourseFilter = "ALL";

function openCourses() {
  switchScreen("screen-courses");
  renderCourseGrid();
}

function renderCourseGrid() {
  const totalCoursesDone = COURSES.filter((c) => Boolean(state.passedFinalExam[c.id])).length;
  const totalClassesAll = COURSES.reduce((sum, c) => sum + getFlattenedClasses(c).length, 0);
  const totalClassesPassed = COURSES.reduce((sum, c) => sum + getPassedClassCount(c), 0);
  const totalCerts = Object.values(state.certificates || {}).filter((c) => c && !c.isDemo).length;

  if ($("stat-courses-done")) $("stat-courses-done").textContent = `${totalCoursesDone}/${COURSES.length}`;
  if ($("stat-classes-done")) $("stat-classes-done").textContent = `${totalClassesPassed}/${totalClassesAll}`;
  if ($("stat-certs-done")) $("stat-certs-done").textContent = String(totalCerts);

  const grid = $("course-grid");
  const list =
    currentCourseFilter === "ALL"
      ? COURSES
      : COURSES.filter((c) => c.category === currentCourseFilter);

  grid.innerHTML = list
    .map((course) => {
      const classes = getFlattenedClasses(course);
      const totalClasses = classes.length;
      const completedCount = getPassedClassCount(course);
      const nicheCount = getCompletedNicheCount(course.id);
      const unlocked = isCourseUnlocked(course.id);
      const examPassed = Boolean(state.passedFinalExam[course.id]);
      const prevCourse = getPreviousCourse(course.id);
      const pct = totalClasses > 0 ? Math.round((completedCount / totalClasses) * 100) : 0;
      const levelClass = course.level.includes("Beginner") ? "level-beginner" : "level-intermediate";

      const statusBadge = examPassed
        ? `<span class="completed-pill">&#10003; Completed</span>`
        : unlocked
        ? `<span class="level-badge ${levelClass}">${escapeHtml(course.level)}</span>`
        : `<span class="lock-pill">&#128274; Locked</span>`;

      const actionBtn = unlocked
        ? `<button class="${examPassed ? "rpg-btn-blue" : "rpg-btn-green"}" data-select-course="${course.id}" style="width:100%;">
             ${examPassed ? `Review ${escapeHtml(course.name)}` : completedCount > 0 ? `Continue ${escapeHtml(course.name)} (${completedCount}/${totalClasses})` : `Start ${escapeHtml(course.name)}`}
           </button>`
        : `<button class="rpg-btn-locked" data-locked-course="${course.id}" style="width:100%;">
             &#128274; Complete ${escapeHtml(prevCourse ? prevCourse.name : "Previous Course")} First
           </button>`;

      return `
        <div class="course-card ${unlocked ? (examPassed ? "completed" : "") : "locked"}">
          <div>
            <div class="badge-row" style="margin-bottom:0.55rem;">
              <span class="track-badge">${escapeHtml(course.category)}</span>
              ${statusBadge}
            </div>
            <h3 style="font-family:var(--font-fantasy);font-size:1.22rem;font-weight:900;margin-bottom:0.2rem;">${escapeHtml(course.name)}</h3>
            <div style="font-size:0.78rem;font-weight:800;color:#92400e;margin-bottom:0.5rem;">Creator: ${escapeHtml(course.creatorShort)}</div>
            <p style="font-size:0.85rem;font-weight:700;color:#3f230d;line-height:1.45;">${escapeHtml(course.desc)}</p>
          </div>
          <div>
            <div class="course-progress-wrap">
              <div class="course-progress-meta">
                <span>Classes: ${completedCount}/${totalClasses} &bull; Niches: ${nicheCount}/3</span>
                <span>${pct}%</span>
              </div>
              <div class="course-progress-track">
                <div class="course-progress-fill" style="width:${pct}%;"></div>
              </div>
            </div>
            ${actionBtn}
          </div>
        </div>
      `;
    })
    .join("");

  grid.querySelectorAll("[data-select-course]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cid = btn.getAttribute("data-select-course");
      state.activeCourseId = cid;
      const course = getActiveCourse();
      const classes = getFlattenedClasses(course);
      let resumeIdx = 0;
      for (let i = 0; i < classes.length; i++) {
        if (!state.passedClasses[`${cid}_${i}`]) {
          resumeIdx = i;
          break;
        }
        resumeIdx = i;
      }
      state.activeClassIdx = resumeIdx;
      $("sidebar-topic-search").value = "";
      saveState();
      openClassroom();
    });
  });

  grid.querySelectorAll("[data-locked-course]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cid = btn.getAttribute("data-locked-course");
      const prev = getPreviousCourse(cid);
      showToast(
        `Course Locked! Pass all classes, 3 Niche Websites, and the Final Exam in ${prev ? prev.name : "the previous course"} to unlock.`,
        "warn"
      );
    });
  });
}

document.querySelectorAll("#course-filter-tabs .filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#course-filter-tabs .filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentCourseFilter = btn.getAttribute("data-filter");
    renderCourseGrid();
  });
});

/* =========================================================
   CLASSROOM, DEEP DIVE, TOPIC SEARCH & ANIMATION
   ========================================================= */
let animTimer = null;
let animStepIdx = 0;
let animPlaying = true;

function stopAnimLoop() {
  if (animTimer) {
    clearInterval(animTimer);
    animTimer = null;
  }
}

function renderAnimFrame() {
  const cls = getActiveClass();
  const codeText = cls.code || cls.targetCode || "";
  const animList = cls.anim || cls.animSteps || [{ line: 0, diagram: "[Engine] -> Execute", caption: cls.en || "" }];
  const lines = codeText.split("\n");
  const step = animList[animStepIdx % animList.length];

  $("anim-code-lines").innerHTML = lines
    .map((ln, idx) => {
      const active = idx === step.line ? "active-line" : "";
      return `<div class="anim-code-line ${active}">${idx + 1}  ${escapeHtml(ln)}</div>`;
    })
    .join("");

  $("anim-diagram-box").textContent = step.diagram;
  $("anim-caption-box").textContent = step.caption;
}

function startAnimLoop() {
  stopAnimLoop();
  animStepIdx = 0;
  animPlaying = true;
  $("btn-anim-play").textContent = "Pause";
  renderAnimFrame();
  animTimer = setInterval(() => {
    if (!animPlaying) return;
    const cls = getActiveClass();
    const animList = cls.anim || cls.animSteps || [{}];
    animStepIdx = (animStepIdx + 1) % animList.length;
    renderAnimFrame();
  }, 2400);
}

function renderSidebarTopics() {
  const course = getActiveCourse();
  const classes = getFlattenedClasses(course);
  const query = $("sidebar-topic-search").value.trim().toLowerCase();
  const sidebarList = $("sidebar-class-list");

  let lastChapter = "";
  const htmlParts = [];

  classes.forEach((c, idx) => {
    const enText = c.en || c.overviewEn || "";
    if (query && !c.title.toLowerCase().includes(query) && !enText.toLowerCase().includes(query)) {
      return;
    }

    if (c.chapterTitle && c.chapterTitle !== lastChapter) {
      lastChapter = c.chapterTitle;
      htmlParts.push(`<div class="chapter-divider-label">${escapeHtml(c.chapterTitle)}</div>`);
    }

    const cKey = `${course.id}_${idx}`;
    const isPassed = Boolean(state.passedClasses[cKey]);
    const unlocked = isClassUnlocked(course.id, idx);
    const isActive = idx === state.activeClassIdx;
    const statusLabel = isPassed ? "&#10003; Passed" : unlocked ? "&#128275; Unlocked" : "&#128274; Locked";
    const stateCls = isActive ? "active" : isPassed ? "passed" : unlocked ? "" : "locked";
    const shortTitle = c.title.replace(/^Class \d+:\s*/, "");

    htmlParts.push(`
      <button class="class-nav-item ${stateCls}" data-class-idx="${idx}" data-unlocked="${unlocked ? "1" : "0"}">
        <div style="display:flex;justify-content:space-between;font-size:0.74rem;font-weight:800;color:${unlocked ? "#ffd966" : "#94a3b8"};margin-bottom:0.18rem;">
          <span>Class ${idx + 1}</span>
          <span>${statusLabel}</span>
        </div>
        <div style="font-size:0.82rem;font-weight:800;line-height:1.3;">${escapeHtml(shortTitle)}</div>
      </button>
    `);
  });

  sidebarList.innerHTML = htmlParts.join("");

  sidebarList.querySelectorAll("[data-class-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-class-idx"));
      if (btn.getAttribute("data-unlocked") !== "1") {
        showToast(`Class ${idx + 1} is locked! Pass Class ${idx}'s Monster Test first to unlock it.`, "warn");
        return;
      }
      state.activeClassIdx = idx;
      saveState();
      openClassroom();
    });
  });
}

$("sidebar-topic-search").addEventListener("input", renderSidebarTopics);

function openClassroom() {
  if (!isCourseUnlocked(state.activeCourseId)) {
    state.activeCourseId = COURSES[0].id;
    state.activeClassIdx = 0;
  }
  const course = getActiveCourse();
  const classes = getFlattenedClasses(course);
  if (!isClassUnlocked(course.id, state.activeClassIdx)) {
    let maxUnlocked = 0;
    for (let i = 0; i < classes.length; i++) {
      if (isClassUnlocked(course.id, i)) maxUnlocked = i;
    }
    state.activeClassIdx = maxUnlocked;
  }

  switchScreen("screen-classroom");
  const cls = getActiveClass();

  $("classroom-course-title").textContent = `${course.name} Academy`;
  $("sidebar-course-name").textContent = `${course.name} (${classes.length} Topics)`;
  $("sidebar-course-meta").textContent = `${course.category} | ${course.level}`;
  $("btn-toggle-lang").textContent = state.bilingual ? "Roman Urdu + EN" : "English Only";

  renderSidebarTopics();

  const completedClassesCount = classes.filter((_, i) => Boolean(state.passedClasses[`${course.id}_${i}`])).length;
  const pct = classes.length > 0 ? Math.round((completedClassesCount / classes.length) * 100) : 0;
  if ($("sidebar-progress-text")) $("sidebar-progress-text").textContent = `${completedClassesCount}/${classes.length} (${pct}%)`;
  if ($("sidebar-progress-fill")) $("sidebar-progress-fill").style.width = `${pct}%`;

  const nicheCount = getCompletedNicheCount(course.id);
  const nichesOpen = areNichesUnlocked(course.id);
  const examOpen = isFinalExamUnlocked(course.id);
  const examPassed = Boolean(state.passedFinalExam[course.id]);

  $("sidebar-grad-status").textContent =
    `Classes: ${completedClassesCount}/${classes.length} • Niche Websites: ${nicheCount}/3 • Final Exam: ${examPassed ? "Passed" : "Pending"}`;
  $("btn-sidebar-niches").textContent = nichesOpen
    ? `1. Build 3 Niche Websites (${nicheCount}/3)`
    : `🔒 1. Niche Websites (${completedClassesCount}/${classes.length} Classes)`;
  $("btn-sidebar-final-exam").textContent = examPassed
    ? "2. Final Graduation Exam (Passed)"
    : examOpen
    ? "2. Final Graduation Exam (Unlocked)"
    : `🔒 2. Final Exam (Niches ${nicheCount}/3)`;
  $("btn-sidebar-certificate").textContent = examPassed
    ? "3. Claim Official Certificate"
    : "🔒 3. Official Certificate (Pass Exam)";

  const nicheMainBtn = $("btn-open-niche-hub");
  if (nicheMainBtn) {
    nicheMainBtn.textContent = nichesOpen
      ? `Step 4: Build 3 Niche Websites (${nicheCount}/3)`
      : `🔒 Step 4: Niche Websites (Pass All ${classes.length} Classes)`;
  }

  const prevBtn = $("btn-prev-class");
  const nextBtn = $("btn-next-class");
  const unlockStatus = $("lesson-unlock-status");
  if (prevBtn) prevBtn.disabled = state.activeClassIdx <= 0;
  const nextExists = state.activeClassIdx + 1 < classes.length;
  const nextUnlocked = nextExists && isClassUnlocked(course.id, state.activeClassIdx + 1);
  if (nextBtn) {
    nextBtn.textContent = !nextExists
      ? "Last Class Reached"
      : nextUnlocked
      ? "Next Class →"
      : "🔒 Next Class (Pass Test)";
  }
  if (unlockStatus) {
    const curPassed = Boolean(state.passedClasses[`${course.id}_${state.activeClassIdx}`]);
    unlockStatus.textContent = curPassed
      ? "✓ Class Passed — Next step unlocked!"
      : "Complete Guided Practice & Pass Monster Test to unlock next class";
    unlockStatus.style.color = curPassed ? "#15803d" : "#92400e";
  }

  const chapterLabel = cls.chapterTitle ? `${cls.chapterTitle.toUpperCase()} • ` : "";
  $("lesson-step-label").textContent =
    `${chapterLabel}CLASS ${state.activeClassIdx + 1} OF ${classes.length}`;
  $("lesson-title").textContent = cls.title;

  const enDesc = cls.en || cls.overviewEn || "";
  const ruDesc = cls.ru || cls.overviewRu || "";
  $("lesson-overview").textContent = state.bilingual && ruDesc ? `${ruDesc} (${enDesc})` : enDesc;

  const dd = cls.deepDive || {};
  $("lesson-creator").textContent = cls.creator || course.creatorShort || "Industry Standard";
  $("lesson-purpose").textContent = dd.whyItExists || cls.purpose || enDesc;

  $("dd-what-is-it").textContent = dd.whatIsIt || enDesc;
  $("dd-analogy").textContent = dd.analogy ? `Analogy: ${dd.analogy}` : "";
  $("dd-real-world").textContent = dd.realWorld || "Widely used in modern production systems.";
  const mistakes = Array.isArray(dd.commonMistakes) ? dd.commonMistakes : [];
  $("dd-common-mistakes").innerHTML = mistakes.map((m) => `<li>${escapeHtml(m)}</li>`).join("");
  $("dd-cheatsheet").textContent = dd.cheatsheet || cls.code || "";

  const key = `${course.id}_${state.activeClassIdx}`;
  $("chip-step-2").classList.toggle("done", Boolean(state.practicedClasses[key]));
  $("chip-step-3").classList.toggle("done", Boolean(state.passedClasses[key]));
  $("chip-step-4").classList.toggle("done", nicheCount === 3);

  startAnimLoop();
}

$("btn-anim-play").addEventListener("click", () => {
  animPlaying = !animPlaying;
  $("btn-anim-play").textContent = animPlaying ? "Pause" : "Play";
});
$("btn-anim-next").addEventListener("click", () => {
  const cls = getActiveClass();
  const animList = cls.anim || cls.animSteps || [{}];
  animStepIdx = (animStepIdx + 1) % animList.length;
  renderAnimFrame();
});
$("btn-anim-replay").addEventListener("click", () => {
  animStepIdx = 0;
  renderAnimFrame();
});

/* =========================================================
   VS CODE GUIDED PRACTICE
   ========================================================= */
function applyEditorTheme() {
  const shell = $("vscode-shell");
  if (!shell) return;
  if (state.equippedTheme === "theme_dracula") shell.style.background = "#1e1b2e";
  else if (state.equippedTheme === "theme_emerald") shell.style.background = "#051b14";
  else shell.style.background = "#0d1322";
}

function updateGuidedCoder() {
  const course = getActiveCourse();
  const cls = getActiveClass();
  const target = cls.code || cls.targetCode || "";
  const ta = $("guided-textarea");
  const typed = ta.value;
  const backdrop = $("guided-backdrop-layer");
  const shell = $("vscode-shell");
  const statusMsg = $("practice-status-msg");

  let htmlOut = "";
  let hasError = false;
  const maxLen = Math.max(typed.length, target.length);

  for (let i = 0; i < maxLen; i++) {
    const tChar = typed[i];
    const gChar = target[i];

    if (tChar !== undefined && gChar !== undefined) {
      if (tChar === gChar) {
        htmlOut += `<span class="char-ok">${escapeHtml(tChar)}</span>`;
      } else {
        hasError = true;
        const disp = tChar === "\n" ? "↵\n" : escapeHtml(tChar);
        htmlOut += `<span class="char-err">${disp}</span>`;
      }
    } else if (tChar !== undefined && gChar === undefined) {
      hasError = true;
      const disp = tChar === "\n" ? "↵\n" : escapeHtml(tChar);
      htmlOut += `<span class="char-err">${disp}</span>`;
    } else if (gChar !== undefined) {
      htmlOut += `<span class="guide-untyped">${escapeHtml(gChar)}</span>`;
    }
  }

  backdrop.innerHTML = htmlOut;

  const totalLines = Math.max(typed.split("\n").length, target.split("\n").length);
  const curLine = typed.slice(0, ta.selectionStart).split("\n").length;
  let gutterHtml = "";
  for (let l = 1; l <= totalLines; l++) {
    gutterHtml += `<div class="${l === curLine ? "active-gutter" : ""}">${l}</div>`;
  }
  $("vscode-gutter").innerHTML = gutterHtml;

  const isComplete = !hasError && typed.trim() === target.trim();
  shell.classList.toggle("has-error", hasError);
  shell.classList.toggle("is-complete", isComplete);

  if (hasError) {
    statusMsg.textContent = "Syntax mismatch detected — fix the red highlighted character(s)!";
    statusMsg.style.color = "#b91c1c";
  } else if (isComplete) {
    statusMsg.textContent = "Perfect match! Click 'Complete Practice' to claim your XP & Gold.";
    statusMsg.style.color = "#15803d";
  } else {
    statusMsg.textContent = "Keep typing the gray blueprint code cleanly...";
    statusMsg.style.color = "#241205";
  }

  const frame = $("guided-preview-frame");
  const isHtmlCourse = course.id === "html5" || course.id === "css3" || cls.previewMode === "html";
  if (isHtmlCourse) {
    const titleMatch = typed.match(/<title>([\s\S]*?)<\/title>/i);
    $("guided-tab-title").textContent = titleMatch ? titleMatch[1] : "Live HTML Preview";
    frame.srcdoc = typed;
  } else {
    $("guided-tab-title").textContent = `${course.name} Output`;
    frame.srcdoc = `<pre style="font-family:monospace;padding:12px;">${escapeHtml(typed)}</pre>`;
  }
}

function openPracticeModal() {
  const cls = getActiveClass();
  applyEditorTheme();
  $("practice-modal-title").textContent = `Guided Practice: ${cls.title}`;
  const ta = $("guided-textarea");
  ta.value = "";
  $("modal-practice").classList.remove("hidden");
  updateGuidedCoder();
  ta.focus();
}

const guidedTa = $("guided-textarea");
guidedTa.addEventListener("input", updateGuidedCoder);
guidedTa.addEventListener("scroll", () => {
  $("guided-backdrop-layer").scrollTop = guidedTa.scrollTop;
  $("guided-backdrop-layer").scrollLeft = guidedTa.scrollLeft;
  $("vscode-gutter").scrollTop = guidedTa.scrollTop;
});
guidedTa.addEventListener("keydown", (e) => {
  if (e.key === "Tab") {
    e.preventDefault();
    const start = guidedTa.selectionStart;
    const end = guidedTa.selectionEnd;
    const before = guidedTa.value.slice(0, start);
    if (/^\s*!(?:doctype)?$/i.test(before)) {
      const cls = getActiveClass();
      guidedTa.value = cls.code || cls.targetCode || "";
      guidedTa.selectionStart = guidedTa.selectionEnd = guidedTa.value.length;
    } else {
      guidedTa.value = guidedTa.value.slice(0, start) + "  " + guidedTa.value.slice(end);
      guidedTa.selectionStart = guidedTa.selectionEnd = start + 2;
    }
    updateGuidedCoder();
  }
});

$("btn-reset-practice").addEventListener("click", () => {
  guidedTa.value = "";
  updateGuidedCoder();
  guidedTa.focus();
});

$("btn-complete-practice").addEventListener("click", () => {
  const course = getActiveCourse();
  const cls = getActiveClass();
  const target = cls.code || cls.targetCode || "";
  if (guidedTa.value.trim() !== target.trim()) {
    showToast("Please finish typing the blueprint code accurately first!");
    return;
  }
  const key = `${course.id}_${state.activeClassIdx}`;
  if (!state.practicedClasses[key]) {
    state.practicedClasses[key] = true;
    addRewards(25, 15);
    Backend.saveClassProgress(course.id, state.activeClassIdx, {
      practiced: true,
      passed: Boolean(state.passedClasses[key])
    }, state);
    showToast("Guided Practice Completed! +25 XP & +15 Gold earned.");
  } else {
    showToast("Practice verified!");
  }
  playTone(620, 0.2, "triangle");
  $("modal-practice").classList.add("hidden");
  openClassroom();
});

/* =========================================================
   MONSTER BATTLE (CLASS TEST OR FINAL GRADUATION EXAM)
   ========================================================= */
let battleTimerId = null;
let battleSeconds = 300;
let bossHp = 100;
let heroHp = 100;
let isFinalGraduationBattle = false;

function formatTimer(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function stopBattleTimer() {
  if (battleTimerId) {
    clearInterval(battleTimerId);
    battleTimerId = null;
  }
}

function openBattleScreen(finalExamMode = false) {
  isFinalGraduationBattle = Boolean(finalExamMode);
  const course = getActiveCourse();
  const cls = getActiveClass();

  if (isFinalGraduationBattle) {
    const nicheCount = getCompletedNicheCount(course.id);
    if (nicheCount < 3) {
      showToast(`Build all 3 Niche Websites first (${nicheCount}/3 completed) before taking the Final Graduation Exam!`);
      openNicheStudioModal();
      return;
    }
  }

  stopAnimLoop();
  switchScreen("screen-battle");

  bossHp = 100;
  heroHp = 100;
  battleSeconds =
    (isFinalGraduationBattle ? 420 : course.level.includes("Beginner") ? 300 : 240) +
    (state.equippedGear.hourglass ? 120 : 0);

  const defaultFinal = {
    bossName: `${course.name} Grand Architect`,
    prompt: `FINAL GRADUATION TEST: Write a clean, production-grade ${course.name} implementation demonstrating variables/structure, logic, and output.`,
    hint: cls.battleHint || cls.code || "",
    rules: [{ weight: 100, test: (c) => c.trim().length >= 30, error: "Write at least 30 characters of valid code." }]
  };
  const examObj = course.finalExam || defaultFinal;

  const bossName = isFinalGraduationBattle ? examObj.bossName : cls.chapterBoss || cls.bossName || "Syntax Goblin";
  const promptText = isFinalGraduationBattle ? examObj.prompt : cls.battlePrompt;
  const hintText = isFinalGraduationBattle ? examObj.hint : cls.battleHint;

  $("battle-header-title").textContent = isFinalGraduationBattle
    ? `${course.name} Final Graduation Mastery Exam`
    : `Class ${state.activeClassIdx + 1} Test: Defeat ${bossName}`;
  $("battle-mission-heading").textContent = isFinalGraduationBattle
    ? "Final Graduation Examination (Pass to Unlock Official Certificate)"
    : "Boss Mission (Write Complete Code From Scratch)";
  $("battle-boss-name").textContent = bossName;
  $("battle-prompt-text").textContent = promptText;
  $("battle-hint-box").textContent = hintText;
  $("battle-hint-box").classList.add("hidden");
  $("battle-feedback-box").classList.add("hidden");
  $("battle-code-input").value = "";

  $("boss-hp-bar").style.width = "100%";
  $("boss-hp-text").textContent = "HP: 100%";
  $("hero-hp-bar").style.width = "100%";
  $("hero-hp-text").textContent = "HP: 100/100";
  $("battle-timer-badge").textContent = `Time Left: ${formatTimer(battleSeconds)}`;

  stopBattleTimer();
  battleTimerId = setInterval(() => {
    battleSeconds--;
    $("battle-timer-badge").textContent = `Time Left: ${formatTimer(Math.max(0, battleSeconds))}`;
    if (battleSeconds <= 0) {
      stopBattleTimer();
      showToast("Time expired! Click 'Cast Code Strike' or retry the battle.");
    }
  }, 1000);
}

function evaluateBattleStrike() {
  const course = getActiveCourse();
  const classes = getFlattenedClasses(course);
  const cls = getActiveClass();
  const code = $("battle-code-input").value.trim();
  const fb = $("battle-feedback-box");

  if (!code) {
    fb.style.background = "#fef2f2";
    fb.style.border = "2px solid #ef4444";
    fb.style.color = "#b91c1c";
    fb.textContent = "Your editor is empty! Write the required code from scratch before attacking.";
    fb.classList.remove("hidden");
    return;
  }

  const defaultRules = [{ weight: 100, test: (c) => c.trim().length >= 20, error: "Code is too short." }];
  const rules = isFinalGraduationBattle
    ? (course.finalExam && course.finalExam.rules) || defaultRules
    : cls.battleRules || defaultRules;
  const bossName = isFinalGraduationBattle
    ? (course.finalExam && course.finalExam.bossName) || `${course.name} Grand Architect`
    : cls.chapterBoss || cls.bossName || "Syntax Goblin";

  const errors = [];
  let earnedScore = 0;

  rules.forEach((rule) => {
    if (rule.test(code)) earnedScore += rule.weight;
    else errors.push(rule.error);
  });

  if (state.equippedGear.sword && earnedScore > 0 && errors.length === 0) {
    earnedScore = 100;
  }

  const remainingHp = Math.max(0, 100 - earnedScore);
  bossHp = remainingHp;
  $("boss-hp-bar").style.width = `${bossHp}%`;
  $("boss-hp-text").textContent = `HP: ${bossHp}%`;

  if (bossHp === 0 && errors.length === 0) {
    stopBattleTimer();
    playTone(760, 0.28, "triangle");

    if (isFinalGraduationBattle) {
      state.passedFinalExam[course.id] = true;
      addRewards(120, 80);
      Backend.saveClassProgress(course.id, -1, { passed: true, practiced: true }, state);
      fb.style.background = "#dcfce7";
      fb.style.border = "2px solid #22c55e";
      fb.style.color = "#14532d";
      fb.innerHTML = `<strong>GRADUATION EXAM PASSED!</strong> You defeated ${escapeHtml(bossName)} (+120 XP &amp; +80 Gold)! Issuing your Official Course Certificate...`;
      fb.classList.remove("hidden");
      setTimeout(() => {
        openClassroom();
        openCertificateModal(course.id);
      }, 1500);
    } else {
      const key = `${course.id}_${state.activeClassIdx}`;
      if (!state.passedClasses[key]) {
        state.passedClasses[key] = true;
        addRewards(40, 25);
      }
      Backend.saveClassProgress(
        course.id,
        state.activeClassIdx,
        { practiced: Boolean(state.practicedClasses[key]), passed: true },
        state
      );
      const nextExists = state.activeClassIdx + 1 < classes.length;
      if (nextExists) state.activeClassIdx += 1;
      saveState();

      fb.style.background = "#dcfce7";
      fb.style.border = "2px solid #22c55e";
      fb.style.color = "#14532d";
      fb.innerHTML = nextExists
        ? `<strong>VICTORY!</strong> You defeated ${escapeHtml(bossName)} (+40 XP &amp; +25 Gold)! Advancing to Class ${state.activeClassIdx + 1}...`
        : `<strong>ALL ${classes.length} CLASSES COMPLETED!</strong> Now build your <strong>3 Real Niche Websites</strong> to unlock the Final Graduation Exam!`;
      fb.classList.remove("hidden");

      setTimeout(() => {
        openClassroom();
        if (!nextExists) openNicheStudioModal();
      }, 1500);
    }
  } else {
    heroHp = Math.max(15, heroHp - 15);
    $("hero-hp-bar").style.width = `${heroHp}%`;
    $("hero-hp-text").textContent = `HP: ${heroHp}/100`;
    playTone(220, 0.22, "sawtooth");

    fb.style.background = "#fef2f2";
    fb.style.border = "2px solid #ef4444";
    fb.style.color = "#b91c1c";
    fb.innerHTML = `
      <div>Strike landed for <strong>${100 - bossHp}% damage</strong> — Monster has <strong>${bossHp}% HP</strong> remaining! Fix these issues:</div>
      <ul style="margin-top:0.4rem;padding-left:1.25rem;">
        ${errors.map((err) => `<li>${escapeHtml(err)}</li>`).join("")}
      </ul>
    `;
    fb.classList.remove("hidden");
  }
}

$("btn-battle-attack").addEventListener("click", evaluateBattleStrike);
$("btn-battle-clear").addEventListener("click", () => {
  $("battle-code-input").value = "";
});
$("btn-battle-hint").addEventListener("click", () => {
  $("battle-hint-box").classList.toggle("hidden");
});

/* =========================================================
   3 NICHE WEBSITES STUDIO
   ========================================================= */
let activeNicheIdx = 0;

function getCourseNiches() {
  const course = getActiveCourse();
  return course.niches || defaultNichesForCourse(course.name, course.id === "html5" ? "html" : "text");
}

function renderNicheCards() {
  const course = getActiveCourse();
  const niches = getCourseNiches();
  const grid = $("niche-cards-grid");

  grid.innerHTML = niches
    .map((n, idx) => {
      const done = Boolean(state.completedNicheProjects[`${course.id}_${n.id}`]);
      const selected = idx === activeNicheIdx;
      return `
        <div class="niche-card ${done ? "completed" : ""}" style="${selected ? "box-shadow:0 0 0 3px #f59e0b;" : ""}">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.74rem;font-weight:800;color:#92400e;margin-bottom:0.25rem;">
              <span>${escapeHtml(n.nicheTag)}</span>
              <span style="color:${done ? "#15803d" : "#b45309"};">${done ? "Completed" : "Pending"}</span>
            </div>
            <h4 style="font-family:var(--font-fantasy);font-size:0.96rem;font-weight:900;">${escapeHtml(n.title)}</h4>
          </div>
          <button class="${selected ? "rpg-btn-blue" : "rpg-btn-gold"}" data-select-niche="${idx}" style="font-size:0.8rem;padding:0.45rem 0.75rem;">
            ${selected ? "Editing Now" : "Build This Website"}
          </button>
        </div>
      `;
    })
    .join("");

  grid.querySelectorAll("[data-select-niche]").forEach((btn) => {
    btn.addEventListener("click", () => {
      saveCurrentNicheDraft();
      activeNicheIdx = Number(btn.getAttribute("data-select-niche"));
      loadActiveNicheIntoEditor();
    });
  });
}

function saveCurrentNicheDraft() {
  const course = getActiveCourse();
  const niche = getCourseNiches()[activeNicheIdx];
  if (!niche) return;
  state.savedNicheCode[`${course.id}_${niche.id}`] = $("project-code-input").value;
}

function updateProjectStudio() {
  const niche = getCourseNiches()[activeNicheIdx];
  const code = $("project-code-input").value;

  $("project-reqs-list").innerHTML = niche.reqs
    .map((r) => {
      const ok = r.test(code);
      return `<div style="color:${ok ? "#15803d" : "#92400e"};">${ok ? "&#10003;" : "&#9675;"} ${escapeHtml(r.label)}</div>`;
    })
    .join("");

  $("project-preview-frame").srcdoc = code;
}

function loadActiveNicheIntoEditor() {
  const course = getActiveCourse();
  const niche = getCourseNiches()[activeNicheIdx];
  const done = Boolean(state.completedNicheProjects[`${course.id}_${niche.id}`]);

  renderNicheCards();
  $("active-niche-heading").textContent = `${niche.nicheTag}: ${niche.title}`;
  $("active-niche-badge").textContent = done ? "Verified & Completed" : "In Progress";
  $("project-goal-text").textContent = niche.goal;
  $("project-filename-label").textContent = niche.filename;
  $("project-assigned-list").innerHTML = niche.assignedDetails.map((s) => `<li>${escapeHtml(s)}</li>`).join("");

  $("project-code-input").value = state.savedNicheCode[`${course.id}_${niche.id}`] || "";
  const allThreeDone = getCompletedNicheCount(course.id) === 3;
  $("btn-proceed-final-exam").classList.toggle("hidden", !allThreeDone);
  updateProjectStudio();
}

function openNicheStudioModal() {
  const course = getActiveCourse();
  const classes = getFlattenedClasses(course);
  if (!areNichesUnlocked(course.id)) {
    const done = getPassedClassCount(course);
    showToast(`Niche Websites locked! Pass all ${classes.length} classes first (${done}/${classes.length} completed).`, "warn");
    return;
  }
  $("project-modal-title").textContent = `${course.name} Real-World Studio — Build 3 Different Niche Websites`;
  activeNicheIdx = 0;
  $("modal-project").classList.remove("hidden");
  loadActiveNicheIntoEditor();
}

$("project-code-input").addEventListener("input", () => {
  saveCurrentNicheDraft();
  updateProjectStudio();
});

$("btn-download-project").addEventListener("click", () => {
  const niche = getCourseNiches()[activeNicheIdx];
  const code = $("project-code-input").value;
  const blob = new Blob([code], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = niche.filename;
  a.click();
  URL.revokeObjectURL(url);
});

$("btn-submit-project").addEventListener("click", () => {
  const course = getActiveCourse();
  const niche = getCourseNiches()[activeNicheIdx];
  const code = $("project-code-input").value;

  if (!niche.reqs.every((r) => r.test(code))) {
    showToast("Please fulfill all assigned specifications for this niche website first!");
    return;
  }

  const nKey = `${course.id}_${niche.id}`;
  state.savedNicheCode[nKey] = code;
  if (!state.completedNicheProjects[nKey]) {
    state.completedNicheProjects[nKey] = true;
    addRewards(60, 40);
  }
  Backend.saveNiche(course.id, niche.id, code, true, state);
  saveState();
  playTone(680, 0.22, "triangle");

  const totalDone = getCompletedNicheCount(course.id);
  if (totalDone < 3) {
    showToast(`${niche.title} verified! (${totalDone}/3 Niche Websites completed)`);
    activeNicheIdx = (activeNicheIdx + 1) % 3;
    loadActiveNicheIntoEditor();
  } else {
    showToast("All 3 Niche Websites completed! You can now take the Final Graduation Exam!");
    loadActiveNicheIntoEditor();
  }
  openClassroom();
});

$("btn-proceed-final-exam").addEventListener("click", () => {
  $("modal-project").classList.add("hidden");
  openBattleScreen(true);
});

/* =========================================================
   ACADEMY GOLD SHOP
   ========================================================= */
const SHOP_ITEMS = [
  { id: "theme_dracula", name: "Dracula Midnight Editor", desc: "Deep purple-slate VS Code theme.", price: 100, type: "theme" },
  { id: "theme_emerald", name: "Emerald Matrix Editor", desc: "Cyber-forest coding theme.", price: 150, type: "theme" },
  { id: "hourglass", name: "Chronos Hourglass", desc: "+2 extra minutes in every Monster Battle.", price: 120, type: "gear" },
  { id: "sword", name: "Dragonfire Sword", desc: "Blazing blade + bonus strike power.", price: 200, type: "gear" },
  { id: "crown", name: "Golden Scholar Crown", desc: "Equips a golden crown on your battle hero.", price: 250, type: "gear" },
  { id: "tome_xp", name: "Tome of Instant Wisdom", desc: "Grants +100 XP immediately.", price: 80, type: "consumable" }
];

function openShopModal() {
  $("shop-gold-balance").textContent = `Your Gold: ${state.gold}`;
  const grid = $("shop-items-grid");

  grid.innerHTML = SHOP_ITEMS.map((item) => {
    const owned = state.ownedItems.includes(item.id);
    const equipped =
      (item.type === "theme" && state.equippedTheme === item.id) ||
      (item.type === "gear" && state.equippedGear[item.id]);

    let btnLabel = `Buy (${item.price} Gold)`;
    if (equipped) btnLabel = "Equipped";
    else if (owned && item.type !== "consumable") btnLabel = "Equip";

    return `
      <div class="parchment-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:0.65rem;">
        <div>
          <h4 style="font-family:var(--font-fantasy);font-size:0.98rem;color:#78350f;margin-bottom:0.25rem;">${escapeHtml(item.name)}</h4>
          <p style="font-size:0.82rem;font-weight:700;color:#4a2c11;">${escapeHtml(item.desc)}</p>
        </div>
        <button class="${equipped ? "rpg-btn-blue" : "rpg-btn-gold"}" data-shop-id="${item.id}" style="width:100%;font-size:0.84rem;">
          ${btnLabel}
        </button>
      </div>
    `;
  }).join("");

  grid.querySelectorAll("[data-shop-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-shop-id");
      const item = SHOP_ITEMS.find((i) => i.id === id);
      if (!item) return;

      if (item.type === "consumable") {
        if (state.gold < item.price) {
          showToast("Not enough Gold!");
          return;
        }
        state.gold -= item.price;
        addRewards(100, 0);
        showToast("+100 XP granted from Tome of Wisdom!");
        openShopModal();
        return;
      }

      if (!state.ownedItems.includes(id)) {
        if (state.gold < item.price) {
          showToast("Not enough Gold! Complete practices and battles to earn more.");
          return;
        }
        state.gold -= item.price;
        state.ownedItems.push(id);
      }

      if (item.type === "theme") state.equippedTheme = id;
      else if (item.type === "gear") state.equippedGear[id] = true;

      saveState();
      updateGlobalHUD();
      playTone(660, 0.18, "triangle");
      openShopModal();
    });
  });

  $("modal-shop").classList.remove("hidden");
}

/* =========================================================
   STUDENT PROFILE REGISTRATION
   ========================================================= */
let redirectToCoursesAfterProfile = false;

function formatCnicInput(raw) {
  const digits = raw.replace(/\D/g, "").slice(0, 13);
  if (digits.length <= 5) return digits;
  if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
}

function openProfileModal(redirectAfter) {
  redirectToCoursesAfterProfile = Boolean(redirectAfter);
  const prof = state.studentProfile || {};

  $("prof-input-fullname").value = prof.fullName || state.playerName || "";
  $("prof-input-fathername").value = prof.fatherName || "";
  $("prof-input-cnic").value = prof.cnic || "";
  $("prof-input-dob").value = prof.dob || "";
  $("prof-input-city").value = prof.city || "";

  const genderVal = prof.gender || "Male";
  document.querySelectorAll("input[name='prof-gender']").forEach((r) => {
    r.checked = r.value === genderVal;
  });

  const idCard = $("prof-student-id-card");
  if (prof.studentId) {
    $("prof-display-uid").textContent = prof.studentId;
    idCard.classList.remove("hidden");
  } else {
    idCard.classList.add("hidden");
  }

  $("prof-form-error").classList.add("hidden");
  $("modal-profile").classList.remove("hidden");
}

$("btn-close-profile").addEventListener("click", () => {
  $("modal-profile").classList.add("hidden");
});

$("prof-input-cnic").addEventListener("input", (e) => {
  e.target.value = formatCnicInput(e.target.value);
});

$("btn-save-profile").addEventListener("click", async () => {
  const fullName = $("prof-input-fullname").value.trim();
  const fatherName = $("prof-input-fathername").value.trim();
  const genderInput = document.querySelector("input[name='prof-gender']:checked");
  const gender = genderInput ? genderInput.value : "Male";
  const cnic = $("prof-input-cnic").value.trim();
  const dob = $("prof-input-dob").value.trim();
  const city = $("prof-input-city").value.trim();
  const errBox = $("prof-form-error");

  const fail = (msg) => {
    errBox.textContent = msg;
    errBox.classList.remove("hidden");
  };

  if (fullName.length < 3) return fail("Please enter your valid Full Name (minimum 3 characters).");
  if (fatherName.length < 3) return fail("Please enter your Father's Name.");
  if (!/^\d{5}-\d{7}-\d{1}$/.test(cnic)) return fail("Please enter a valid 13-digit NIC / CNIC (e.g. 00000-0000000-0).");
  if (!dob) return fail("Please select your Date of Birth.");
  if (city.length < 2) return fail("Please enter your City.");

  errBox.classList.add("hidden");
  const existingId =
    (state.studentProfile && state.studentProfile.studentId) ||
    `UQZ-STU-${Math.floor(10000 + Math.random() * 90000)}`;

  state.studentProfile = {
    created: true,
    studentId: existingId,
    fullName,
    fatherName,
    gender,
    cnic,
    dob,
    city
  };
  state.playerName = fullName;

  $("prof-display-uid").textContent = existingId;
  $("prof-student-id-card").classList.remove("hidden");

  const result = await saveState();
  updateGlobalHUD();
  playTone(680, 0.22, "triangle");
  showToast(result && result.ok ? `Student Profile saved to Supabase! Roll ID: ${existingId}` : `Student Profile saved! Roll ID: ${existingId}`);

  if (redirectToCoursesAfterProfile) {
    redirectToCoursesAfterProfile = false;
    $("modal-profile").classList.add("hidden");
    openCourses();
  }
});

/* =========================================================
   PHASE 3: CERTIFICATES LOGIC
   ========================================================= */
let activeCertCourseId = "html5";
let isCertDemoMode = false;

function loadDemoCertificate(courseId) {
  const targetId = courseId || activeCertCourseId || "html5";
  activeCertCourseId = targetId;
  isCertDemoMode = true;
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const demoRecord = {
    courseId: targetId,
    fullName: (state.studentProfile && state.studentProfile.fullName) || state.playerName || "Test Student",
    fatherName: (state.studentProfile && state.studentProfile.fatherName) || "Test Father",
    gender: (state.studentProfile && state.studentProfile.gender) || "Male",
    cnic: (state.studentProfile && state.studentProfile.cnic) || "00000-0000000-0",
    issuedDate: today,
    certId: `UQZ-${targetId.toUpperCase()}-DEMO`,
    isDemo: true
  };
  state.certificates[targetId] = demoRecord;
  const courseObj = COURSES.find((c) => c.id === targetId);
  CERTS.renderCertificateView(demoRecord, courseObj, true, state.studentProfile.studentId);
}

function openCertificateModal(preferredCourseId) {
  const completedCourses = COURSES.filter((c) => Boolean(state.passedFinalExam[c.id]));
  const availableCourses = completedCourses.length > 0 ? completedCourses : COURSES;
  isCertDemoMode = completedCourses.length === 0;

  const selectEl = $("cert-select-course");
  selectEl.innerHTML = availableCourses
    .map(
      (c) =>
        `<option value="${c.id}">${escapeHtml(c.name)} (${escapeHtml(c.level)})${
          completedCourses.length === 0 ? " — Demo" : ""
        }</option>`
    )
    .join("");

  activeCertCourseId =
    preferredCourseId && availableCourses.some((c) => c.id === preferredCourseId)
      ? preferredCourseId
      : availableCourses[0].id;
  selectEl.value = activeCertCourseId;

  $("cert-input-fullname").value = state.studentProfile.fullName || state.playerName || "Test Student";
  $("cert-input-fathername").value = state.studentProfile.fatherName || "Test Father";
  $("cert-select-gender").value = state.studentProfile.gender || "Male";
  $("cert-input-cnic").value = state.studentProfile.cnic || "00000-0000000-0";
  $("cert-form-error").classList.add("hidden");

  const existingCert = state.certificates[activeCertCourseId];
  const course = COURSES.find((c) => c.id === activeCertCourseId);
  if (existingCert) {
    CERTS.renderCertificateView(existingCert, course, isCertDemoMode || existingCert.isDemo, state.studentProfile.studentId);
  } else if (isCertDemoMode) {
    loadDemoCertificate(activeCertCourseId);
  } else {
    $("cert-demo-notice").classList.add("hidden");
    $("cert-form-section").classList.remove("hidden");
    $("cert-display-section").classList.add("hidden");
  }

  $("modal-certificate").classList.remove("hidden");
}

$("btn-close-certificate").addEventListener("click", () => {
  $("modal-certificate").classList.add("hidden");
});
$("btn-load-cert-demo").addEventListener("click", () => {
  loadDemoCertificate($("cert-select-course").value);
});
$("cert-input-cnic").addEventListener("input", (e) => {
  e.target.value = formatCnicInput(e.target.value);
});

$("btn-generate-cert").addEventListener("click", async () => {
  const fullName = $("cert-input-fullname").value.trim();
  const fatherName = $("cert-input-fathername").value.trim();
  const gender = $("cert-select-gender").value || "Male";
  const cnic = $("cert-input-cnic").value.trim();
  const courseId = $("cert-select-course").value;
  const errBox = $("cert-form-error");

  if (fullName.length < 3 || fatherName.length < 3 || !/^\d{5}-\d{7}-\d{1}$/.test(cnic)) {
    errBox.textContent = "Please enter valid Full Name, Father's Name, and 13-digit CNIC (XXXXX-XXXXXXX-X).";
    errBox.classList.remove("hidden");
    return;
  }

  errBox.classList.add("hidden");
  activeCertCourseId = courseId;
  const isOfficial = Boolean(state.passedFinalExam[courseId]);
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const certId = isOfficial
    ? CERTS.generateCertificateID(courseId, state.studentProfile.studentId)
    : `UQZ-${courseId.toUpperCase()}-DEMO`;

  const certRecord = {
    courseId,
    fullName,
    fatherName,
    gender,
    cnic,
    issuedDate: today,
    certId,
    isDemo: !isOfficial
  };

  state.certificates[courseId] = certRecord;
  await Backend.saveCertificate(certRecord, state);
  const courseObj = COURSES.find((c) => c.id === courseId);
  CERTS.renderCertificateView(certRecord, courseObj, !isOfficial, state.studentProfile.studentId);
  showToast("Certificate saved to Supabase & rendered!");
});

$("btn-cert-edit").addEventListener("click", () => {
  $("cert-form-section").classList.remove("hidden");
  $("cert-display-section").classList.add("hidden");
});

$("btn-cert-print").addEventListener("click", () => window.print());

$("btn-cert-download-png").addEventListener("click", () => {
  const cert = state.certificates[activeCertCourseId];
  if (!cert) return;
  const course = COURSES.find((c) => c.id === cert.courseId) || COURSES[0];
  CERTS.exportCertificatePNG(cert, course, state.studentProfile.studentId);
  showToast("PNG downloaded! For vector PDF, click Print / Save PDF -> Save as PDF.");
});

/* =========================================================
   NAVIGATION & BUTTON WIRING
   ========================================================= */
$("btn-home-start").addEventListener("click", () => {
  if (!state.studentProfile || !state.studentProfile.created) {
    openProfileModal(true);
    return;
  }
  openCourses();
});
$("btn-home-profile").addEventListener("click", openAccountModal);
$("btn-home-continue").addEventListener("click", () => {
  if (!state.studentProfile || !state.studentProfile.created) {
    openProfileModal(true);
    return;
  }
  openClassroom();
});
$("btn-home-shop").addEventListener("click", openShopModal);
$("btn-home-certificates").addEventListener("click", () => openCertificateModal());
$("btn-home-settings").addEventListener("click", () => {
  $("set-sound").checked = state.soundEnabled;
  $("set-bilingual").checked = state.bilingual;
  $("modal-settings").classList.remove("hidden");
});

$("btn-courses-home").addEventListener("click", () => switchScreen("screen-home"));
$("btn-courses-shop").addEventListener("click", openShopModal);
$("btn-classroom-courses").addEventListener("click", () => {
  stopAnimLoop();
  openCourses();
});
$("btn-classroom-shop").addEventListener("click", openShopModal);
$("btn-toggle-lang").addEventListener("click", () => {
  state.bilingual = !state.bilingual;
  saveState();
  openClassroom();
});

$("btn-open-practice").addEventListener("click", openPracticeModal);
$("btn-close-practice").addEventListener("click", () => {
  $("modal-practice").classList.add("hidden");
});
$("btn-open-battle").addEventListener("click", () => openBattleScreen(false));
$("btn-battle-back").addEventListener("click", () => {
  stopBattleTimer();
  openClassroom();
});
$("btn-prev-class").addEventListener("click", () => {
  if (state.activeClassIdx > 0) {
    state.activeClassIdx -= 1;
    saveState();
    openClassroom();
  }
});
$("btn-next-class").addEventListener("click", () => {
  const course = getActiveCourse();
  const classes = getFlattenedClasses(course);
  const nextIdx = state.activeClassIdx + 1;
  if (nextIdx >= classes.length) {
    openNicheStudioModal();
    return;
  }
  if (!isClassUnlocked(course.id, nextIdx)) {
    showToast(`Pass Class ${state.activeClassIdx + 1}'s Monster Test first to unlock Class ${nextIdx + 1}!`, "warn");
    return;
  }
  state.activeClassIdx = nextIdx;
  saveState();
  openClassroom();
});
$("btn-open-niche-hub").addEventListener("click", openNicheStudioModal);
$("btn-sidebar-niches").addEventListener("click", openNicheStudioModal);
$("btn-sidebar-final-exam").addEventListener("click", () => openBattleScreen(true));
$("btn-sidebar-certificate").addEventListener("click", () => openCertificateModal(state.activeCourseId));
$("btn-close-project").addEventListener("click", () => {
  $("modal-project").classList.add("hidden");
});
$("btn-close-shop").addEventListener("click", () => {
  $("modal-shop").classList.add("hidden");
});
$("btn-close-settings").addEventListener("click", () => {
  $("modal-settings").classList.add("hidden");
});
$("set-sound").addEventListener("change", (e) => {
  state.soundEnabled = e.target.checked;
  saveState();
});
$("set-bilingual").addEventListener("change", (e) => {
  state.bilingual = e.target.checked;
  saveState();
});
$("btn-settings-profile").addEventListener("click", () => {
  $("modal-settings").classList.add("hidden");
  openProfileModal(false);
});

/* =========================================================
   STARTUP: Listen to Supabase Auth State
   ========================================================= */
async function startup() {
  await Backend.init(
    ({ user, data, error }) => {
      if (user) {
        if (data) {
          state = Object.assign(JSON.parse(JSON.stringify(defaultState)), data);
          state.studentProfile = Object.assign({}, defaultState.studentProfile, data.studentProfile || {});
        }
        updateGlobalHUD();
        const authEl = $("screen-auth");
        if (authEl && !authEl.classList.contains("hidden")) {
          switchScreen("screen-home");
        }
      } else {
        state = JSON.parse(JSON.stringify(defaultState));
        switchScreen("screen-auth");
        if (error) {
          const errBox = $("auth-error-box");
          if (errBox) {
            errBox.textContent = error;
            errBox.classList.remove("hidden");
          }
        }
      }
    },
    ({ text, ok }) => updateBackendBadge(text, ok)
  );
}

startup();
