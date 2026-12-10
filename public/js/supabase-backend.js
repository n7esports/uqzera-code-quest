/* =========================================================
   UQZERA CODE QUEST — Supabase Backend (ES6 Module)
   Auth: Email / Password via Supabase Auth
   Data: public.profiles & public.game_state
   ========================================================= */

const cfg = window.UQZERA_CONFIG || {};
const isConfigured =
  typeof cfg.SUPABASE_URL === "string" &&
  cfg.SUPABASE_URL.startsWith("https://") &&
  !cfg.SUPABASE_URL.includes("YOUR-PROJECT-REF") &&
  typeof cfg.SUPABASE_ANON_KEY === "string" &&
  !cfg.SUPABASE_ANON_KEY.includes("YOUR-SUPABASE-ANON-KEY");

let client = null;
let currentUser = null;
let mode = "offline"; // "cloud" | "offline"
let statusCallback = () => {};
let authStateSubscription = null;

function setStatus(text, ok) {
  statusCallback({ text, ok, mode });
}

function getClient() {
  if (client) return client;
  if (!isConfigured || !window.supabase) return null;
  client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });
  return client;
}

function mapRowsToAppState(profileRow, gameRow) {
  const p = profileRow || {};
  const g = gameRow || {};

  return {
    email: p.email || (currentUser ? currentUser.email : ""),
    playerName: p.full_name || "Student",
    level: typeof g.level === "number" ? g.level : 1,
    xp: typeof g.xp === "number" ? g.xp : 0,
    gold: typeof g.gold === "number" ? g.gold : 250,
    activeCourseId: g.active_course_id || "html5",
    activeClassIdx: typeof g.active_class_idx === "number" ? g.active_class_idx : 0,
    practicedClasses: g.practiced_classes || {},
    passedClasses: g.passed_classes || {},
    completedNicheProjects: g.completed_niche_projects || {},
    savedNicheCode: g.saved_niche_code || {},
    passedFinalExam: g.passed_final_exam || {},
    certificates: g.certificates || {},
    ownedItems: Array.isArray(g.owned_items) ? g.owned_items : ["theme_default"],
    equippedTheme: g.equipped_theme || "theme_default",
    equippedGear: g.equipped_gear || {},
    soundEnabled: typeof g.sound_enabled === "boolean" ? g.sound_enabled : true,
    bilingual: typeof g.bilingual === "boolean" ? g.bilingual : true,
    studentProfile: {
      created: Boolean(p.full_name && p.father_name && p.cnic),
      studentId: p.student_id || "",
      fullName: p.full_name || "",
      fatherName: p.father_name || "",
      gender: p.gender || "Male",
      cnic: p.cnic || "",
      dob: p.dob || "",
      city: p.city || "",
      avatarUrl: p.avatar_url || ""
    }
  };
}

function buildProfilePayload(state) {
  const prof = state.studentProfile || {};
  return {
    id: currentUser.id,
    email: currentUser.email || state.email || "",
    full_name: prof.fullName || state.playerName || "",
    father_name: prof.fatherName || "",
    gender: prof.gender || "Male",
    cnic: prof.cnic || "",
    dob: prof.dob || "",
    city: prof.city || "",
    student_id: prof.studentId || `UQZ-STU-${Math.floor(10000 + Math.random() * 90000)}`,
    avatar_url: prof.avatarUrl || ""
  };
}

function buildGameStatePayload(state) {
  return {
    user_id: currentUser.id,
    level: state.level || 1,
    xp: state.xp || 0,
    gold: state.gold ?? 250,
    active_course_id: state.activeCourseId || "html5",
    active_class_idx: state.activeClassIdx || 0,
    practiced_classes: state.practicedClasses || {},
    passed_classes: state.passedClasses || {},
    completed_niche_projects: state.completedNicheProjects || {},
    saved_niche_code: state.savedNicheCode || {},
    passed_final_exam: state.passedFinalExam || {},
    certificates: state.certificates || {},
    owned_items: state.ownedItems || ["theme_default"],
    equipped_theme: state.equippedTheme || "theme_default",
    equipped_gear: state.equippedGear || {},
    sound_enabled: Boolean(state.soundEnabled),
    bilingual: Boolean(state.bilingual),
    updated_at: new Date().toISOString()
  };
}

export async function loadUserData() {
  if (!client || !currentUser) return null;

  const [profRes, gameRes] = await Promise.all([
    client.from("profiles").select("*").eq("id", currentUser.id).maybeSingle(),
    client.from("game_state").select("*").eq("user_id", currentUser.id).maybeSingle()
  ]);

  if (profRes.error) throw profRes.error;
  if (gameRes.error) throw gameRes.error;

  let profileRow = profRes.data;
  let gameRow = gameRes.data;

  if (!profileRow) {
    const newProfile = {
      id: currentUser.id,
      email: currentUser.email || "",
      full_name: (currentUser.user_metadata && currentUser.user_metadata.full_name) || "",
      student_id: `UQZ-STU-${Math.floor(10000 + Math.random() * 90000)}`
    };
    const { data, error } = await client.from("profiles").upsert(newProfile, { onConflict: "id" }).select().single();
    if (error) throw error;
    profileRow = data;
  }

  if (!gameRow) {
    const newGame = { user_id: currentUser.id };
    const { data, error } = await client.from("game_state").upsert(newGame, { onConflict: "user_id" }).select().single();
    if (error) throw error;
    gameRow = data;
  }

  return mapRowsToAppState(profileRow, gameRow);
}

export async function init(onAuthChanged, onStatus) {
  if (typeof onStatus === "function") statusCallback = onStatus;

  const sb = getClient();
  if (!sb) {
    mode = "offline";
    setStatus("Backend: Supabase Not Configured", false);
    if (typeof onAuthChanged === "function") {
      onAuthChanged({ user: null, data: null, error: "Supabase keys missing in config.js" });
    }
    return null;
  }

  mode = "cloud";
  setStatus("Backend: Cloud Connected", true);

  if (authStateSubscription) {
    authStateSubscription.unsubscribe();
  }

  const { data: authListener } = sb.auth.onAuthStateChange(async (event, session) => {
    currentUser = session ? session.user : null;

    if (currentUser) {
      setStatus("Backend: Cloud Connected", true);
      try {
        const userData = await loadUserData();
        if (typeof onAuthChanged === "function") {
          onAuthChanged({ event, user: currentUser, data: userData });
        }
      } catch (err) {
        console.error("Failed loading user data:", err);
        setStatus("Backend: Sync Error", false);
        if (typeof onAuthChanged === "function") {
          onAuthChanged({ event, user: currentUser, data: null, error: err.message });
        }
      }
    } else {
      if (typeof onAuthChanged === "function") {
        onAuthChanged({ event, user: null, data: null });
      }
    }
  });

  authStateSubscription = authListener ? authListener.subscription : null;

  const { data: sessionData, error: sessionErr } = await sb.auth.getSession();
  if (sessionErr) {
    console.warn("getSession error:", sessionErr);
    if (typeof onAuthChanged === "function") {
      onAuthChanged({ user: null, data: null, error: sessionErr.message });
    }
    return null;
  }

  currentUser = sessionData && sessionData.session ? sessionData.session.user : null;
  if (currentUser) {
    const userData = await loadUserData();
    if (typeof onAuthChanged === "function") {
      onAuthChanged({ event: "INITIAL_SESSION", user: currentUser, data: userData });
    }
    return userData;
  }

  if (typeof onAuthChanged === "function") {
    onAuthChanged({ event: "SIGNED_OUT", user: null, data: null });
  }
  return null;
}

export async function signUp(email, password, fullName = "") {
  const sb = getClient();
  if (!sb) throw new Error("Supabase is not configured. Add SUPABASE_URL and SUPABASE_ANON_KEY to public/js/config.js.");

  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName }
    }
  });

  if (error) throw error;

  if (data.user && data.session) {
    currentUser = data.user;
    await sb.from("profiles").upsert(
      {
        id: data.user.id,
        email,
        full_name: fullName,
        student_id: `UQZ-STU-${Math.floor(10000 + Math.random() * 90000)}`
      },
      { onConflict: "id" }
    );
    await sb.from("game_state").upsert({ user_id: data.user.id }, { onConflict: "user_id" });
  }

  return data;
}

export async function signIn(email, password) {
  const sb = getClient();
  if (!sb) throw new Error("Supabase is not configured. Add SUPABASE_URL and SUPABASE_ANON_KEY to public/js/config.js.");

  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
  currentUser = data.user;
  return data;
}

export async function signOut() {
  const sb = getClient();
  if (!sb) return;
  const { error } = await sb.auth.signOut();
  if (error) throw error;
  currentUser = null;
}

export async function updatePassword(newPassword) {
  const sb = getClient();
  if (!sb || !currentUser) throw new Error("Not authenticated.");
  const { data, error } = await sb.auth.updateUser({ password: newPassword });
  if (error) throw error;
  return data;
}

export function getUser() {
  return currentUser;
}

export function getUserId() {
  return currentUser ? currentUser.id : null;
}

export function getMode() {
  return mode;
}

export async function saveStudent(state) {
  if (!client || !currentUser) return { ok: false, mode: "offline" };
  try {
    const [profRes, gameRes] = await Promise.all([
      client.from("profiles").upsert(buildProfilePayload(state), { onConflict: "id" }),
      client.from("game_state").upsert(buildGameStatePayload(state), { onConflict: "user_id" })
    ]);
    if (profRes.error) throw profRes.error;
    if (gameRes.error) throw gameRes.error;
    setStatus("Backend: Cloud Synced", true);
    return { ok: true, mode: "cloud" };
  } catch (err) {
    console.warn("saveStudent cloud error:", err);
    setStatus("Backend: Sync Error", false);
    return { ok: false, mode: "cloud", error: err };
  }
}

export async function saveClassProgress(courseId, classIdx, flags, state) {
  if (!client || !currentUser) return { ok: false, mode: "offline" };
  const key = `${courseId}_${classIdx}`;
  if (classIdx === -1) {
    if (flags.passed) state.passedFinalExam[courseId] = true;
  } else {
    if (flags.practiced) state.practicedClasses[key] = true;
    if (flags.passed) state.passedClasses[key] = true;
  }
  return saveStudent(state);
}

export async function saveNiche(courseId, nicheId, code, completed, state) {
  if (!client || !currentUser) return { ok: false, mode: "offline" };
  const nKey = `${courseId}_${nicheId}`;
  state.savedNicheCode[nKey] = code || "";
  if (completed) state.completedNicheProjects[nKey] = true;
  return saveStudent(state);
}

export async function saveCertificate(cert, state) {
  if (!client || !currentUser) return { ok: false, mode: "offline" };
  state.certificates[cert.courseId] = cert;
  return saveStudent(state);
}

export const UqzeraBackend = {
  init,
  signUp,
  signIn,
  signOut,
  updatePassword,
  loadUserData,
  getUser,
  getUserId,
  getMode,
  saveStudent,
  saveClassProgress,
  saveNiche,
  saveCertificate
};

export default UqzeraBackend;
