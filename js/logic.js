// Statistika, tavsiyalar, yutuqlar va reyting hisoblari.
(function () {
  const mine = (t, userId) => DB.all(t).filter((r) => r.user_id === userId);
  const settings = () => (DB.get("app_settings", "main") || { data: {} }).data;

  function streak(logs) {
    const days = new Set(logs.map((l) => l.log_date));
    const d = new Date();
    if (!days.has(DB.localDay(d))) d.setDate(d.getDate() - 1); // bugun hali o'qilmagan bo'lsa
    let n = 0;
    while (days.has(DB.localDay(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function stats(userId) {
    const ub = mine("user_books", userId), logs = mine("reading_progress", userId), res = mine("quiz_results", userId);
    const done = ub.filter((x) => x.status === "completed");
    const year = String(new Date().getFullYear());
    return {
      completed: done.length,
      completedYear: done.filter((x) => x.finished_at && DB.localDay(x.finished_at).startsWith(year)).length,
      reading: ub.filter((x) => x.status === "reading").length,
      planned: ub.filter((x) => x.status === "planned").length,
      favorites: ub.filter((x) => x.favorite).length,
      notes: ub.filter((x) => x.note).length,
      pages: logs.reduce((s, l) => s + l.pages, 0),
      today: logs.filter((l) => l.log_date === DB.localDay()).reduce((s, l) => s + l.pages, 0),
      streak: streak(logs),
      quizzes: res.length,
      perfect: res.filter((r) => r.score === r.total).length,
      average: res.length ? Math.round((res.reduce((s, r) => s + r.score / r.total, 0) / res.length) * 100) : 0,
      assessment: mine("reading_assessments", userId).length
    };
  }

  async function syncAchievements() {
    const u = DB.user();
    const s = stats(u.id), have = new Set(mine("user_achievements", u.id).map((a) => a.achievement_id));
    for (const a of DB.all("achievements")) {
      if (!have.has(a.id) && (s[a.metric] || 0) >= a.target) {
        await DB.insert("user_achievements", { user_id: u.id, achievement_id: a.id, earned_at: new Date().toISOString() });
        UI.toast(`Yangi yutuq: ${a.icon} ${a.name}`, "info");
      }
    }
  }

  const IDENTITIES = {
    classic: { name: "Klassik adabiyot ixlosmandi", icon: "📜", text: "Siz vaqt sinovidan o‘tgan asarlar, boy til va tarix ruhini qadrlaysiz.", genres: ["c1", "c3"], themes: ["tarix", "vatan"], styles: ["Mumtoz uslub", "Tarixiy tasvir"] },
    modern: { name: "Zamonaviy adabiyot kashfiyotchisi", icon: "🔭", text: "Siz yangi ovozlar, dolzarb mavzular va kutilmagan g‘oyalarga ochiqsiz.", genres: ["c8", "c2"], themes: ["jamiyat", "erkinlik", "oila"], styles: ["Sodda va zamonaviy", "Psixologik tahlil"] },
    thinker: { name: "Falsafa va tafakkur izlanuvchisi", icon: "🦉", text: "Siz uchun kitob — savol berish va o‘zlikni anglash yo‘li.", genres: ["c5", "c7"], themes: ["o‘zlikni anglash", "hikmat", "vijdon", "adolat"], styles: ["Ramziy va falsafiy"] },
    explorer: { name: "Sarguzashtlar ishqibozi", icon: "🧭", text: "Siz shiddatli voqealar, safarlar va jasur qahramonlarni yaxshi ko‘rasiz.", genres: ["c4", "c6"], themes: ["sarguzasht", "safar", "hazil", "iroda"], styles: ["Hazil va yengil ohang"] }
  };

  function identity(interests) {
    const scored = Object.values(IDENTITIES).map((id) => ({
      id,
      n: (interests.genres || []).filter((g) => id.genres.includes(g)).length * 2 +
         (interests.themes || []).filter((t) => id.themes.includes(t)).length +
         (interests.styles || []).filter((t) => id.styles.includes(t)).length
    }));
    return scored.sort((a, b) => b.n - a.n)[0].id;
  }

  function recommend(userId, interests, limit = 4) {
    const i = interests || (DB.get("user_interests", userId) || {}).data || {};
    const skip = new Set(mine("user_books", userId).filter((x) => x.status === "completed" || x.status === "reading").map((x) => x.book_id));
    const low = (arr) => (arr || []).some((v) => v === "Unchalik emas");
    return DB.all("books").filter((b) => !skip.has(b.id)).map((b) => {
      let score = Number(b.rating);
      if ((i.genres || []).includes(b.category_id)) score += 4;
      score += (b.tags || []).filter((t) => (i.themes || []).includes(t)).length * 2;
      if ((i.authors || []).includes(b.author_id)) score += 3;
      if (b.origin === "uz" && low(i.uzbek)) score -= 3;
      if (b.origin === "world" && low(i.world)) score -= 3;
      return { b, score };
    }).sort((a, b) => b.score - a.score).slice(0, limit).map((x) => x.b);
  }

  async function leaderboard() {
    const server = await DB.leaderboardRows();
    if (server) return server;
    const s = settings(), month = DB.localDay().slice(0, 7);
    const inMonth = (iso) => iso && DB.localDay(iso).startsWith(month);
    return DB.all("profiles").filter((p) => !p.blocked && !p.hidden && p.show_in_rating).map((p) => {
      const books = mine("user_books", p.id).filter((x) => x.status === "completed" && inMonth(x.finished_at)).length;
      const pages = mine("reading_progress", p.id).filter((x) => x.log_date.startsWith(month)).reduce((n, x) => n + x.pages, 0);
      const best = {};
      mine("quiz_results", p.id).filter((r) => inMonth(r.created_at)).forEach((r) => (best[r.quiz_id] = Math.max(best[r.quiz_id] || 0, r.score)));
      const correct = Object.values(best).reduce((a, b) => a + b, 0);
      const points = books * s.points_book + correct * s.points_quiz + Math.floor(pages / s.pages_per_point);
      return { user_id: p.id, full_name: p.full_name, avatar_url: p.avatar_url, books, pages, correct, points };
    }).filter((r) => r.points > 0).sort((a, b) => b.points - a.points);
  }

  window.Logic = { mine, stats, syncAchievements, identity, recommend, leaderboard, settings, IDENTITIES };
})();
