// Ma'lumotlar qatlami: bitta interfeys, ikki rejim (Supabase yoki localStorage).
(function () {
  const cfg = window.BOOKLY_CONFIG || {};
  const live = !!(cfg.SUPABASE_URL && cfg.SUPABASE_PUBLISHABLE_KEY);
  const KEY = "bookly_db_v1", SESSION = "bookly_session";
  const PUBLIC = ["categories", "authors", "books", "achievements", "announcements", "app_settings", "reviews"];
  const PRIVATE = ["profiles", "user_roles", "user_interests", "reading_assessments", "assessment_answers",
    "assessment_questions", "quizzes", "questions", "user_books", "reading_progress", "quiz_results", "user_achievements"];
  const TABLES = [...PUBLIC, ...PRIVATE];
  const pk = (t) => (t === "user_roles" || t === "user_interests" ? "user_id" : "id");
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : "id" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));

  let cache = {}, sb = null, me = null;

  async function hash(text) {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    let h = 5381;
    for (const ch of text) h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0;
    return "x" + h.toString(16);
  }

  /* ---------- DEMO ---------- */
  const daysAgo = (n) => new Date(Date.now() - n * 864e5).toISOString();
  const localDay = (iso) => { const d = iso ? new Date(iso) : new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

  async function buildDemo() {
    const db = JSON.parse(JSON.stringify(window.BOOKLY_SEED));
    TABLES.forEach((t) => (db[t] = db[t] || []));
    db.credentials = {};
    const addUser = async (id, full_name, email, password, extra = {}) => {
      db.profiles.push({ id, full_name, email, bio: "", avatar_url: "", reading_identity: "", goal_books: 12, goal_pages: 20,
        onboarding_done: true, blocked: false, hidden: false, show_in_rating: true, created_at: daysAgo(60), ...extra });
      db.user_roles.push({ user_id: id, role: id === "demo-admin" ? "admin" : "user" });
      db.credentials[email] = { id, hash: await hash(password) };
    };
    await addUser("demo-admin", "Demo Administrator", "admin@bookly.uz", "Admin123!", { show_in_rating: false });
    await addUser("demo-user", "Aziza Karimova", "talaba@bookly.uz", "Talaba123!", { bio: "Tarixiy romanlarni yaxshi ko‘raman.", reading_identity: "Klassik adabiyot ixlosmandi" });
    const others = [["Jasur (namuna)", 3], ["Malika (namuna)", 4], ["Sardor (namuna)", 1], ["Nilufar (namuna)", 2]];
    for (const [i, [name, n]] of others.entries()) {
      const id = "sample" + i;
      await addUser(id, name, `namuna${i}@bookly.uz`, uid(), { reading_identity: "Zamonaviy adabiyot kashfiyotchisi" });
      for (let k = 0; k < n; k++) db.user_books.push({ id: uid(), user_id: id, book_id: "b0" + (k + 1), status: "completed", favorite: false, rating: 5, note: "", finished_at: daysAgo(0), updated_at: daysAgo(0) });
      db.quiz_results.push({ id: uid(), user_id: id, quiz_id: "z1", score: 3 + i % 3, total: 6, timed: false, duration: 90, created_at: daysAgo(0) });
    }
    const ub = (book_id, status, extra = {}) => db.user_books.push({ id: uid(), user_id: "demo-user", book_id, status, favorite: false, rating: null, note: "", finished_at: null, updated_at: daysAgo(1), ...extra });
    ub("b01", "completed", { favorite: true, rating: 5, note: "Kumush obrazi juda ta’sirli.", finished_at: daysAgo(40) });
    ub("b05", "completed", { rating: 5, finished_at: daysAgo(20) });
    ub("b14", "completed", { favorite: true, rating: 5, finished_at: daysAgo(0) });
    ub("b06", "reading");
    ub("b13", "reading");
    ub("b11", "planned", { favorite: true });
    [[0, 25], [1, 30], [2, 18], [3, 40], [4, 22], [7, 35]].forEach(([d, pages]) =>
      db.reading_progress.push({ id: uid(), user_id: "demo-user", book_id: "b06", pages, log_date: localDay(daysAgo(d)), created_at: daysAgo(d) }));
    db.quiz_results.push({ id: uid(), user_id: "demo-user", quiz_id: "z1", score: 5, total: 6, timed: true, duration: 74, created_at: daysAgo(5) });
    db.user_interests.push({ user_id: "demo-user", data: { genres: ["c1", "c3"], uzbek: ["Juda qiziqaman"], themes: ["tarix", "vatan"] } });
    db.reading_assessments.push({ id: uid(), user_id: "demo-user", score: 9, total: 12, identity: "Klassik adabiyot ixlosmandi", interests: db.user_interests[0].data, recommendations: ["b02", "b09", "b12"], created_at: daysAgo(55) });
    ["h1", "h2", "h5", "h9"].forEach((a) => db.user_achievements.push({ id: uid(), user_id: "demo-user", achievement_id: a, earned_at: daysAgo(3) }));
    db.reviews.push({ id: uid(), user_id: "sample0", user_name: "Jasur (namuna)", book_id: "b01", rating: 5, body: "Qayta-qayta o‘qiladigan roman.", status: "approved", created_at: daysAgo(10) },
      { id: uid(), user_id: "sample1", user_name: "Malika (namuna)", book_id: "b14", rating: 5, body: "Kattalar uchun ham ertak.", status: "pending", created_at: daysAgo(1) });
    return db;
  }

  function readDemo() {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
  }
  function writeDemo() {
    try { localStorage.setItem(KEY, JSON.stringify(cache)); }
    catch { throw new Error("Brauzer xotirasi to‘ldi yoki bloklangan. Kichikroq rasm tanlang."); }
  }
  const CASCADE = {
    books: [["user_books", "book_id"], ["reviews", "book_id"], ["reading_progress", "book_id"]],
    quizzes: [["questions", "quiz_id"], ["quiz_results", "quiz_id"]],
    achievements: [["user_achievements", "achievement_id"]],
    profiles: ["user_roles", "user_interests", "reading_assessments", "assessment_answers", "user_books", "reading_progress", "quiz_results", "reviews", "user_achievements"].map((t) => [t, "user_id"])
  };
  const RESTRICT = { authors: ["books", "author_id"], categories: ["books", "category_id"] };

  /* ---------- SUPABASE ---------- */
  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src; s.onload = res; s.onerror = () => rej(new Error("Supabase kutubxonasi yuklanmadi. Internetni tekshiring."));
      document.head.appendChild(s);
    });
  }
  const uzError = (e) => {
    const m = (e && e.message) || "";
    if (/invalid login/i.test(m)) return new Error("Email yoki parol noto‘g‘ri.");
    if (/already registered/i.test(m)) return new Error("Bu email allaqachon ro‘yxatdan o‘tgan.");
    if (/not confirmed/i.test(m)) return new Error("Email hali tasdiqlanmagan. Pochtangizni tekshiring.");
    if (/rate limit/i.test(m)) return new Error("Juda ko‘p urinish. Birozdan so‘ng qayta urinib ko‘ring.");
    if (/row-level security|permission/i.test(m)) return new Error("Bu amal uchun ruxsatingiz yo‘q.");
    if (/foreign key/i.test(m)) return new Error("Bu yozuv boshqa ma’lumotlarga bog‘langan, uni o‘chirib bo‘lmaydi.");
    return new Error("Server xatosi: " + m);
  };
  const check = ({ data, error }) => { if (error) throw uzError(error); return data; };

  const DB = {
    live, uid, localDay,
    mode: live ? "supabase" : "demo",

    async init() {
      if (!live) {
        cache = readDemo();
        if (!cache) { cache = await buildDemo(); writeDemo(); }
        const id = localStorage.getItem(SESSION);
        me = cache.profiles.find((p) => p.id === id) || null;
        return;
      }
      if (!sb) {
        await loadScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js");
        sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_PUBLISHABLE_KEY);
      }
      await this.refresh();
    },

    async refresh() {
      if (!live) { cache = readDemo() || cache; me = cache.profiles.find((p) => p.id === localStorage.getItem(SESSION)) || null; return; }
      const { data } = await sb.auth.getSession();
      const userId = data.session && data.session.user.id;
      const tables = userId ? TABLES : PUBLIC;
      cache = Object.fromEntries(TABLES.map((t) => [t, []]));
      await Promise.all(tables.map(async (t) => { cache[t] = check(await sb.from(t).select("*")); }));
      me = userId ? cache.profiles.find((p) => p.id === userId) || null : null;
    },

    all: (t) => cache[t] || [],
    get(t, id) { return this.all(t).find((r) => r[pk(t)] === id); },

    async insert(t, row) {
      const full = { ...row };
      if (pk(t) === "id" && !full.id) full.id = uid();
      if (["books", "quizzes", "reviews", "announcements", "reading_assessments", "quiz_results", "reading_progress", "profiles"].includes(t) && !full.created_at) full.created_at = new Date().toISOString();
      if (live) {
        const saved = check(await sb.from(t).insert(full).select().single());
        cache[t].push(saved);
        return saved;
      }
      cache = readDemo(); cache[t].push(full); writeDemo();
      return full;
    },

    async update(t, id, patch) {
      if (live) {
        const saved = check(await sb.from(t).update(patch).eq(pk(t), id).select().single());
        Object.assign(this.get(t, id) || {}, saved);
        if (me && t === "profiles" && id === me.id) me = this.get(t, id);
        return saved;
      }
      cache = readDemo();
      const row = this.get(t, id);
      if (!row) throw new Error("Yozuv topilmadi.");
      Object.assign(row, patch); writeDemo();
      if (me && t === "profiles" && id === me.id) me = row;
      return row;
    },

    async remove(t, id) {
      if (live) {
        check(await sb.from(t).delete().eq(pk(t), id).select().single());
        await this.refresh();
        return;
      }
      cache = readDemo();
      const r = RESTRICT[t];
      if (r && cache[r[0]].some((x) => x[r[1]] === id)) throw new Error("Bu yozuvga kitoblar bog‘langan. Avval ularni o‘zgartiring.");
      const row = this.get(t, id);
      (CASCADE[t] || []).forEach(([child, col]) => (cache[child] = cache[child].filter((x) => x[col] !== id)));
      if (t === "profiles" && row) delete cache.credentials[row.email];
      cache[t] = cache[t].filter((x) => x[pk(t)] !== id);
      writeDemo();
    },

    /* ---------- AUTH ---------- */
    user: () => me,
    isAdmin: () => !!me && (cache.user_roles || []).some((r) => r.user_id === me.id && r.role === "admin"),

    async signUp(full_name, email, password) {
      email = email.trim().toLowerCase();
      if (live) {
        const data = check(await sb.auth.signUp({ email, password, options: { data: { full_name }, emailRedirectTo: new URL("onboarding.html", location.href).href } }));
        if (!data.session) return { needsConfirm: true };
        await this.refresh();
        return {};
      }
      cache = readDemo();
      if (cache.credentials[email]) throw new Error("Bu email allaqachon ro‘yxatdan o‘tgan.");
      const id = uid();
      const def = (this.get("app_settings", "main") || { data: {} }).data.default_goal || 12;
      cache.profiles.push({ id, full_name, email, bio: "", avatar_url: "", reading_identity: "", goal_books: def, goal_pages: 20, onboarding_done: false, blocked: false, hidden: false, show_in_rating: true, created_at: new Date().toISOString() });
      cache.user_roles.push({ user_id: id, role: "user" });
      cache.credentials[email] = { id, hash: await hash(password) };
      writeDemo();
      localStorage.setItem(SESSION, id);
      me = this.get("profiles", id);
      return {};
    },

    async signIn(email, password) {
      email = email.trim().toLowerCase();
      if (live) {
        check(await sb.auth.signInWithPassword({ email, password }));
        await this.refresh();
      } else {
        cache = readDemo();
        const c = cache.credentials[email];
        if (!c || c.hash !== (await hash(password))) throw new Error("Email yoki parol noto‘g‘ri.");
        me = this.get("profiles", c.id);
        localStorage.setItem(SESSION, c.id);
      }
      if (me && me.blocked) { await this.signOut(); throw new Error("Hisobingiz administrator tomonidan bloklangan."); }
    },

    async signOut() {
      if (live) await sb.auth.signOut(); else localStorage.removeItem(SESSION);
      me = null;
    },

    async requestReset(email) {
      check(await sb.auth.resetPasswordForEmail(email, { redirectTo: new URL("reset.html", location.href).href }));
    },
    // Demo rejimda email yuborilmaydi, parol to'g'ridan-to'g'ri yangilanadi.
    async demoReset(email, password) {
      cache = readDemo();
      const c = cache.credentials[email.trim().toLowerCase()];
      if (!c) throw new Error("Bunday email topilmadi.");
      c.hash = await hash(password); writeDemo();
    },
    async updatePassword(password) {
      if (live) return check(await sb.auth.updateUser({ password }));
      await this.demoReset(me.email, password);
    },

    async leaderboardRows() {
      return live ? check(await sb.rpc("monthly_leaderboard")) : null;
    },
    async accessToken() {
      if (!live) return null;
      const { data } = await sb.auth.getSession();
      return data.session && data.session.access_token;
    },
    resetDemo() { localStorage.removeItem(KEY); localStorage.removeItem(SESSION); }
  };
  window.DB = DB;
})();
