/* =========================================================
   UQZERA CODE QUEST — Supabase backend adapter
   Exposes window.UqzeraBackend
   Auth: Supabase Anonymous Sign-In
   Data: PostgreSQL tables (see supabase/schema.sql)
   Fallback: localStorage when Supabase is unavailable
   ========================================================= */
(function () {
  "use strict";

  const LOCAL_KEY = "uqzera_code_quest_state_v1";
  const cfg = window.UQZERA_CONFIG || {};
  const isConfigured =
    typeof cfg.SUPABASE_URL === "string" &&
    cfg.SUPABASE_URL.startsWith("https://") &&
    !cfg.SUPABASE_URL.includes("YOUR-PROJECT-REF") &&
    typeof cfg.SUPABASE_ANON_KEY === "string" &&
    !cfg.SUPABASE_ANON_KEY.includes("YOUR-SUPABASE-ANON-KEY");

  let client = null;
  let user = null;
  let mode = "local"; // "cloud" | "local"
  let statusCallback = function () {};

  function setStatus(text, ok) {
    statusCallback({ text: text, ok: ok, mode: mode });
  }

  /* ---------- localStorage fallback ---------- */
  function readLocal() {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeLocal(snapshot) {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(snapshot));
    } catch (e) {
      console.warn("localStorage write failed:", e);
    }
  }

  /* ---------- mapping: app state <-> database rows ---------- */
  function profileToRow(state) {
    const p = state.studentProfile || {};
    return {
      id: user.id,
      student_code: p.studentId || null,
      full_name: p.fullName || "",
      father_name: p.fatherName || "",
      gender: p.gender || "Male",
      cnic: p.cnic || "",
      dob: p.dob || null,
      city: p.city || "",
      level: state.level,
      xp: state.xp,
      gold: state.gold,
      owned_items: state.ownedItems || ["theme_default"],
      equipped_theme: state.equippedTheme || "theme_default",
      equipped_gear: state.equippedGear || {},
      sound_enabled: !!state.soundEnabled,
      bilingual: !!state.bilingual,
      active_course_id: state.activeCourseId || "html5",
      active_class_idx: state.activeClassIdx || 0
    };
  }

  function rowToProfile(row) {
    return {
      created: !!row.student_code,
      studentId: row.student_code || "",
      fullName: row.full_name || "",
      fatherName: row.father_name || "",
      gender: row.gender || "Male",
      cnic: row.cnic || "",
      dob: row.dob || "",
      city: row.city || ""
    };
  }

  function rowToState(row) {
    return {
      playerName: row.full_name || "Student",
      level: row.level,
      xp: row.xp,
      gold: row.gold,
      bilingual: row.bilingual,
      soundEnabled: row.sound_enabled,
      activeCourseId: row.active_course_id,
      activeClassIdx: row.active_class_idx,
      ownedItems: row.owned_items || ["theme_default"],
      equippedTheme: row.equipped_theme || "theme_default",
      equippedGear: row.equipped_gear || {},
      studentProfile: rowToProfile(row)
    };
  }

  /* Progress maps use the same keys as the UI: "courseId_idx" / "courseId_nicheId" */
  function progressToMaps(progressRows, nicheRows, certRows) {
    const practiced = {};
    const passed = {};
    const passedFinalExam = {};
    const completedNicheProjects = {};
    const savedNicheCode = {};
    const certificates = {};

    progressRows.forEach((r) => {
      if (r.class_idx === -1) {
        if (r.passed) passedFinalExam[r.course_id] = true;
        return;
      }
      const key = `${r.course_id}_${r.class_idx}`;
      if (r.practiced) practiced[key] = true;
      if (r.passed) passed[key] = true;
    });

    nicheRows.forEach((r) => {
      const key = `${r.course_id}_${r.niche_id}`;
      savedNicheCode[key] = r.code || "";
      if (r.completed) completedNicheProjects[key] = true;
    });

    certRows.forEach((r) => {
      certificates[r.course_id] = {
        courseId: r.course_id,
        fullName: r.full_name,
        fatherName: r.father_name,
        gender: r.gender,
        cnic: r.cnic,
        issuedDate: r.issued_date,
        certId: r.cert_id,
        isDemo: r.is_demo
      };
    });

    return { practiced, passed, passedFinalExam, completedNicheProjects, savedNicheCode, certificates };
  }

  /* ---------- cloud sync ---------- */
  async function initCloud() {
    if (!isConfigured || !window.supabase) return false;
    try {
      client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
        auth: { persistSession: true, autoRefreshToken: true }
      });
      const sess = await client.auth.getSession();
      if (sess.data && sess.data.session) {
        user = sess.data.session.user;
      } else {
        const anon = await client.auth.signInAnonymously();
        if (anon.error) throw anon.error;
        user = anon.data.user;
      }
      mode = "cloud";
      return true;
    } catch (err) {
      console.warn("Supabase init failed, using local storage:", err);
      client = null;
      user = null;
      mode = "local";
      return false;
    }
  }

  /* Loads everything for the signed-in user. Returns null if no row exists yet. */
  async function loadCloud() {
    const studentRes = await client.from("students").select("*").eq("id", user.id).maybeSingle();
    if (studentRes.error) throw studentRes.error;
    if (!studentRes.data) return null;

    const [progRes, nicheRes, certRes] = await Promise.all([
      client.from("course_progress").select("*").eq("user_id", user.id),
      client.from("niche_websites").select("*").eq("user_id", user.id),
      client.from("certificates").select("*").eq("user_id", user.id)
    ]);
    if (progRes.error) throw progRes.error;
    if (nicheRes.error) throw nicheRes.error;
    if (certRes.error) throw certRes.error;

    return Object.assign(
      rowToState(studentRes.data),
      progressToMaps(progRes.data || [], nicheRes.data || [], certRes.data || [])
    );
  }

  /* Writes the student row. Progress rows are written by saveProgressDelta. */
  async function saveCloudStudent(state) {
    const { error } = await client.from("students").upsert(profileToRow(state), { onConflict: "id" });
    if (error) throw error;
  }

  /* ---------- public API ---------- */
  const UqzeraBackend = {
    /* Call once at startup. Resolves to the loaded state, or null for a brand-new player. */
    async init(onStatus) {
      if (typeof onStatus === "function") statusCallback = onStatus;

      const cloudOk = await initCloud();
      if (cloudOk) {
        setStatus("Backend: Cloud Connected", true);
        try {
          const cloudState = await loadCloud();
          if (cloudState) {
            writeLocal(cloudState);
            return cloudState;
          }
          return null;
        } catch (err) {
          console.warn("Cloud load failed, falling back to local:", err);
          mode = "local";
          setStatus("Backend: Offline (local save)", false);
        }
      } else {
        setStatus("Backend: Local Save (add Supabase keys to enable cloud)", false);
      }

      return readLocal();
    },

    getMode() {
      return mode;
    },

    getUserId() {
      return user ? user.id : null;
    },

    /* Save the full student record (profile, XP, gold, settings, active position). */
    async saveStudent(state) {
      writeLocal(state);
      if (mode !== "cloud") return { ok: true, mode: "local" };
      try {
        await saveCloudStudent(state);
        return { ok: true, mode: "cloud" };
      } catch (err) {
        console.warn("saveStudent cloud error:", err);
        setStatus("Backend: Sync pending (saved locally)", false);
        return { ok: false, mode: "local", error: err };
      }
    },

    /* Save one class result: practiced / passed flags. classIdx -1 = final exam. */
    async saveClassProgress(courseId, classIdx, flags, state) {
      writeLocal(state);
      if (mode !== "cloud") return { ok: true, mode: "local" };
      try {
        const { error } = await client.from("course_progress").upsert(
          {
            user_id: user.id,
            course_id: courseId,
            class_idx: classIdx,
            practiced: !!flags.practiced,
            passed: !!flags.passed
          },
          { onConflict: "user_id,course_id,class_idx" }
        );
        if (error) throw error;
        return { ok: true, mode: "cloud" };
      } catch (err) {
        console.warn("saveClassProgress cloud error:", err);
        return { ok: false, mode: "local", error: err };
      }
    },

    /* Save one niche website (code + completed flag). nicheId: niche1 | niche2 | niche3 */
    async saveNiche(courseId, nicheId, code, completed, state) {
      writeLocal(state);
      if (mode !== "cloud") return { ok: true, mode: "local" };
      try {
        const { error } = await client.from("niche_websites").upsert(
          {
            user_id: user.id,
            course_id: courseId,
            niche_id: nicheId,
            code: code || "",
            completed: !!completed,
            completed_at: completed ? new Date().toISOString() : null
          },
          { onConflict: "user_id,course_id,niche_id" }
        );
        if (error) throw error;
        return { ok: true, mode: "cloud" };
      } catch (err) {
        console.warn("saveNiche cloud error:", err);
        return { ok: false, mode: "local", error: err };
      }
    },

    /* Save an issued certificate. */
    async saveCertificate(cert, state) {
      writeLocal(state);
      if (mode !== "cloud") return { ok: true, mode: "local" };
      try {
        const { error } = await client.from("certificates").upsert(
          {
            cert_id: cert.certId,
            user_id: user.id,
            course_id: cert.courseId,
            full_name: cert.fullName,
            father_name: cert.fatherName,
            gender: cert.gender,
            cnic: cert.cnic,
            issued_date: cert.issuedDate,
            is_demo: !!cert.isDemo
          },
          { onConflict: "cert_id" }
        );
        if (error) throw error;
        return { ok: true, mode: "cloud" };
      } catch (err) {
        console.warn("saveCertificate cloud error:", err);
        return { ok: false, mode: "local", error: err };
      }
    },

    /* Public certificate verification (anonymous-safe RPC). */
    async verifyCertificate(certId) {
      if (mode !== "cloud") {
        const local = readLocal();
        const found = local && local.certificates
          ? Object.values(local.certificates).find((c) => c.certId === certId)
          : null;
        return found
          ? { found: true, certId: found.certId, fullName: found.fullName, courseId: found.courseId, issuedDate: found.issuedDate, isDemo: !!found.isDemo }
          : { found: false };
      }
      try {
        const { data, error } = await client.rpc("verify_certificate", { p_cert_id: certId });
        if (error) throw error;
        const row = Array.isArray(data) ? data[0] : data;
        if (!row) return { found: false };
        return {
          found: true,
          certId: row.cert_id,
          fullName: row.full_name,
          courseId: row.course_id,
          issuedDate: row.issued_date,
          isDemo: row.is_demo
        };
      } catch (err) {
        console.warn("verifyCertificate error:", err);
        return { found: false, error: err };
      }
    }
  };

  window.UqzeraBackend = UqzeraBackend;
})();
