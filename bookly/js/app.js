// Shaxsiy kabinet: yo'naltirish va asosiy bo'limlar.
(function () {
  const { $, $$, esc, date, cover, stars, bar, chart, empty, avatar, toast, modal, confirmBox, run, norm } = UI;
  const Views = {};
  const NAV = [["overview", "🏠", "Umumiy ko‘rinish"], ["library", "📚", "Kutubxona"], ["tests", "📝", "Kitobxonlik testlari"], ["mybooks", "🔖", "Mening kitoblarim"], ["favorites", "❤️", "Sevimlilar"],
    ["stats", "📊", "Kitobxonlik statistikasi"], ["achievements", "🏆", "Yutuqlar"], ["rating", "🥇", "Reyting"], ["ai", "✨", "AI kitob yordamchisi"], ["settings", "⚙️", "Sozlamalar"], ["profile", "👤", "Profil"]];
  const STATUS = { reading: "O‘qiyapman", completed: "O‘qib bo‘ldim", planned: "O‘qimoqchiman" };
  const me = () => DB.user();
  const view = () => $("#view");
  const my = (bookId) => Logic.mine("user_books", me().id).find((x) => x.book_id === bookId);

  const bookCard = (b) => {
    const s = my(b.id) || {};
    return `<a class="book tilt" href="#book/${esc(b.id)}">${cover(b)}<h4>${esc(b.title)}</h4><small>${esc(UI.authorName(b))}</small>${stars(b.rating)}
      ${s.status ? `<br><span class="tag">${STATUS[s.status]}</span>` : ""}${s.favorite ? " ❤️" : ""}</a>`;
  };
  const head = (eyebrow, title, extra = "") => `<div class="page-head"><div><span class="eyebrow">${eyebrow}</span><h1>${title}</h1></div>${extra}</div>`;

  async function setBook(bookId, patch) {
    const cur = my(bookId);
    if (patch.status === "completed") patch.finished_at = (cur && cur.finished_at) || new Date().toISOString();
    else if ("status" in patch) patch.finished_at = null;
    patch.updated_at = new Date().toISOString();
    if (cur) await DB.update("user_books", cur.id, patch);
    else await DB.insert("user_books", { user_id: me().id, book_id: bookId, status: null, favorite: false, rating: null, note: "", finished_at: null, ...patch });
    await Logic.syncAchievements();
  }

  function logPages() {
    const reading = Logic.mine("user_books", me().id).filter((x) => x.status === "reading").map((x) => DB.get("books", x.book_id)).filter(Boolean);
    if (!reading.length) return toast("Avval biror kitobni “O‘qiyapman” deb belgilang.", "info");
    const d = modal("Bugungi o‘qishni belgilash", `<form><label class="field">Kitob<select name="book">${reading.map((b) => `<option value="${esc(b.id)}">${esc(b.title)}</option>`).join("")}</select></label>
      <label class="field">O‘qilgan sahifalar<input name="pages" type="number" min="1" max="1000" required></label><button class="btn block">Saqlash</button></form>`);
    $("form", d).onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(e.target), pages = Number(f.get("pages"));
      run(async () => {
        await DB.insert("reading_progress", { user_id: me().id, book_id: f.get("book"), pages, log_date: DB.localDay() });
        d.close(); toast(`${pages} sahifa qo‘shildi.`);
        await Logic.syncAchievements(); render();
      }, $("button", e.target));
    };
  }

  const pagesChart = (n = 14) => {
    const logs = Logic.mine("reading_progress", me().id);
    return chart([...Array(n)].map((_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (n - 1 - i));
      const key = DB.localDay(d);
      return { label: String(d.getDate()), value: logs.filter((l) => l.log_date === key).reduce((s, l) => s + l.pages, 0) };
    }), "sahifa");
  };

  function activity() {
    const uid = me().id, title = (id) => (DB.get("books", id) || {}).title || "Kitob";
    return [
      ...Logic.mine("user_books", uid).filter((x) => x.status).map((x) => ({ t: x.updated_at, icon: "📖", text: `“${title(x.book_id)}” — ${STATUS[x.status]}` })),
      ...Logic.mine("reading_progress", uid).map((x) => ({ t: x.created_at, icon: "✒️", text: `${x.pages} sahifa: “${title(x.book_id)}”` })),
      ...Logic.mine("quiz_results", uid).map((x) => ({ t: x.created_at, icon: "📝", text: `${(DB.get("quizzes", x.quiz_id) || {}).title || "Viktorina"}: ${x.score}/${x.total}` }))
    ].sort((a, b) => new Date(b.t) - new Date(a.t)).slice(0, 6);
  }

  const badges = () => Logic.mine("user_achievements", me().id).sort((a, b) => new Date(b.earned_at) - new Date(a.earned_at)).map((x) => DB.get("achievements", x.achievement_id)).filter(Boolean);

  Views.overview = () => {
    const u = me(), s = Logic.stats(u.id);
    const reading = Logic.mine("user_books", u.id).filter((x) => x.status === "reading").map((x) => DB.get("books", x.book_id)).filter(Boolean);
    const news = DB.all("announcements").filter((a) => a.published).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 2);
    const act = activity(), ach = badges().slice(0, 4);
    view().innerHTML = `<div class="hello">${avatar(u, "lg")}<div style="flex:1;min-width:220px"><span class="eyebrow" style="color:var(--gold)">${date(new Date().toISOString())}</span><h1>Xush kelibsiz, ${esc(u.full_name.split(" ")[0])}!</h1>
      <p style="margin:.3rem 0">Kitobxonlik qiyofangiz: <b style="color:var(--gold)">${esc(u.reading_identity || "hali aniqlanmagan")}</b></p></div><button class="btn gold" id="log">+ Bugungi o‘qish</button></div>
    ${news.map((n) => `<p class="note">📣 <b>${esc(n.title)}</b> — ${esc(n.body)}</p>`).join("")}
    <div class="grid" style="margin-bottom:1.2rem">${[[s.completed, "Jami o‘qilgan kitoblar", "mybooks"], [s.reading, "Hozir o‘qilayotgan", "mybooks"], [s.streak, "Ketma-ket kunlar 🔥", "stats"], [s.pages, "Jami sahifalar", "stats"]].map(([n, l, to]) => `<a class="card kpi" style="text-decoration:none;color:inherit" href="#${to}"><b data-count="${n}">0</b>${l}</a>`).join("")}</div>
    <div class="grid two">
      <div class="card"><h3>Kitobxonlik maqsadlari</h3><p>Yillik: <b>${s.completedYear} / ${u.goal_books}</b> kitob</p>${bar(s.completedYear, u.goal_books)}<p style="margin-top:1rem">Bugun: <b>${s.today} / ${u.goal_pages}</b> sahifa</p>${bar(s.today, u.goal_pages)}<p class="small" style="margin-top:.8rem"><a href="#settings">Maqsadni o‘zgartirish</a></p></div>
      <div class="card"><h3>O‘qish jarayoni (14 kun)</h3>${pagesChart()}</div>
      <div class="card"><h3>Hozir o‘qiyapman</h3>${reading.map((b) => `<div class="row">${cover(b, "mini")}<div class="grow"><a href="#book/${esc(b.id)}"><b>${esc(b.title)}</b></a><br><small class="muted">${esc(UI.authorName(b))}</small></div></div>`).join("") || empty("📖", "Hozircha o‘qilayotgan kitob yo‘q.", '<a class="btn sm" href="#library">Kitob tanlash</a>')}</div>
      <div class="card"><h3>So‘nggi faoliyat</h3>${act.map((a) => `<div class="row"><span>${a.icon}</span><div class="grow">${esc(a.text)}<br><small class="muted">${date(a.t)}</small></div></div>`).join("") || empty("🕰️", "Hali faoliyat yo‘q.")}</div>
    </div>
    <div class="card" style="margin-top:1.2rem"><h3>So‘nggi yutuqlar</h3><div class="actions">${ach.map((a) => `<span class="tag">${a.icon} ${esc(a.name)}</span>`).join("") || "<span class='muted'>Birinchi yutuqni qo‘lga kiritish uchun kitob tugating.</span>"}<a href="#achievements">Barchasi →</a></div></div>
    <h2 style="margin-top:2rem">Sizga tavsiya</h2><div class="books">${Logic.recommend(u.id, null, 5).map(bookCard).join("")}</div>`;
    $("#log").onclick = logPages;
  };

  const lib = { q: "", genre: "", origin: "", sort: "popular", tab: "all" };
  Views.library = () => {
    const opt = (list, cur) => list.map(([v, l]) => `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(l)}</option>`).join("");
    view().innerHTML = head("Katalog", "Kutubxona") + `<div class="chips">${[["all", "Barcha kitoblar"], ["featured", "Saralanganlar"], ["popular", "Ommabop"], ["new", "Yangi qo‘shilganlar"]].map(([v, l]) => `<button class="btn sm ghost ${lib.tab === v ? "on" : ""}" data-tab="${v}">${l}</button>`).join("")}</div>
      <div class="filters"><input id="q" type="search" placeholder="Kitob yoki muallif qidiring…" aria-label="Qidirish" value="${esc(lib.q)}">
      <select id="genre" aria-label="Janr">${opt([["", "Barcha janrlar"], ...DB.all("categories").map((c) => [c.id, c.name])], lib.genre)}</select>
      <select id="origin" aria-label="Adabiyot">${opt([["", "Barcha adabiyot"], ["uz", "O‘zbek adabiyoti"], ["world", "Jahon adabiyoti"]], lib.origin)}</select>
      <select id="sort" aria-label="Saralash">${opt([["popular", "Ommabopligi"], ["rating", "Reytingi"], ["title", "Nomi (A–Z)"], ["new", "Yangiligi"]], lib.sort)}</select></div>
      <p class="small muted" id="count"></p><div class="books" id="list"></div><p class="small muted">Reytinglar va ommaboplik tartibi namunaviy ma’lumotdir.</p>`;
    const list = () => {
      let books = DB.all("books").filter((b) => norm(b.title + " " + UI.authorName(b)).includes(norm(lib.q)) && (!lib.genre || b.category_id === lib.genre) && (!lib.origin || b.origin === lib.origin));
      const by = { popular: (a, b) => b.popularity - a.popularity, rating: (a, b) => b.rating - a.rating, title: (a, b) => a.title.localeCompare(b.title), new: (a, b) => new Date(b.created_at) - new Date(a.created_at) };
      if (lib.tab === "featured") books = books.filter((b) => b.featured);
      books.sort(by[lib.sort]);
      if (lib.tab === "popular") books = [...books].sort(by.popular).slice(0, 8);
      if (lib.tab === "new") books = [...books].sort(by.new).slice(0, 8);
      $("#count").textContent = books.length + " ta kitob topildi";
      $("#list").innerHTML = books.map(bookCard).join("") || empty("🔍", "Hech narsa topilmadi. Qidiruv yoki filtrni o‘zgartiring.");
      UI.effects($("#list"));
    };
    ["q", "genre", "origin", "sort"].forEach((id) => ($("#" + id).oninput = (e) => { lib[id] = e.target.value; list(); }));
    $$("[data-tab]").forEach((b) => (b.onclick = () => { lib.tab = b.dataset.tab; Views.library(); }));
    list();
  };

  Views.book = (id) => {
    const b = DB.get("books", id);
    if (!b) return (view().innerHTML = empty("📕", "Kitob topilmadi.", '<a class="btn sm" href="#library">Kutubxonaga qaytish</a>'));
    const s = my(id) || {};
    const reviews = DB.all("reviews").filter((r) => r.book_id === id && (r.status === "approved" || r.user_id === me().id));
    view().innerHTML = `<p><a href="#library">← Kutubxona</a></p><div class="detail">${cover(b)}<div>
      <span class="eyebrow">${esc(UI.genreName(b))}</span><h1>${esc(b.title)}</h1><p class="lead">${esc(UI.authorName(b))}</p>
      <p>${stars(b.rating)} <small class="muted">${Number(b.rating).toFixed(1)} · namunaviy reyting</small></p><p>${esc(b.description)}</p>
      <p class="small"><b>Til va tarjima:</b> ${esc(b.translation)}<br><b>Birinchi nashr:</b> ${esc(b.publication || "ma’lumot yo‘q")}<br><b>Muallif haqida:</b> ${esc((DB.get("authors", b.author_id) || {}).bio || "")}</p>
      <div class="actions">${Object.entries(STATUS).map(([k, l]) => `<button class="btn sm ghost ${s.status === k ? "on" : ""}" data-status="${k}" aria-pressed="${s.status === k}">${l}</button>`).join("")}
        <button class="btn sm ${s.favorite ? "" : "ghost"}" id="fav" aria-pressed="${!!s.favorite}">${s.favorite ? "❤️ Sevimlilarda" : "♡ Sevimlilarga"}</button></div>
      <p style="margin:1.2rem 0 0"><b>Sizning bahoyingiz</b></p><div class="rate">${[1, 2, 3, 4, 5].map((n) => `<button data-rate="${n}" class="${n <= (s.rating || 0) ? "on" : ""}" aria-label="${n} yulduz">★</button>`).join("")}</div>
    </div></div>
    <div class="grid two" style="margin-top:2rem">
      <form class="card" id="note"><h3>Shaxsiy qaydlar</h3><textarea name="note" maxlength="2000" aria-label="Qayd" placeholder="Faqat sizga ko‘rinadigan fikrlar…">${esc(s.note || "")}</textarea><button class="btn sm">Qaydni saqlash</button></form>
      <form class="card" id="review"><h3>Sharh qoldirish</h3><textarea name="body" maxlength="800" aria-label="Sharh" placeholder="Kitob haqida fikringiz (kamida 10 belgi)"></textarea><button class="btn sm">Moderatsiyaga yuborish</button></form>
    </div>
    <div class="card" style="margin-top:1.2rem"><h3>Sharhlar</h3>${reviews.map((r) => `<div class="row"><div class="grow"><b>${esc(r.user_name)}</b> ${stars(r.rating)}<br>${esc(r.body)}<br><small class="muted">${date(r.created_at)}</small></div>${r.status !== "approved" ? `<span class="tag warn">${r.status === "pending" ? "Tekshiruvda" : "Rad etilgan"}</span>` : ""}</div>`).join("") || empty("💬", "Hali sharh yo‘q. Birinchi bo‘ling!")}</div>`;
    const act = (patch, msg, btn) => run(async () => { await setBook(id, patch); toast(msg); Views.book(id); }, btn);
    $$("[data-status]").forEach((btn) => (btn.onclick = () => {
      const v = s.status === btn.dataset.status ? null : btn.dataset.status;
      act({ status: v }, v ? `Holat: ${STATUS[v]}` : "Kitob ro‘yxatdan olindi.", btn);
    }));
    $("#fav").onclick = (e) => act({ favorite: !s.favorite }, s.favorite ? "Sevimlilardan olindi." : "Sevimlilarga qo‘shildi.", e.target);
    $$("[data-rate]").forEach((btn) => (btn.onclick = () => act({ rating: Number(btn.dataset.rate) }, "Bahoyingiz saqlandi.", btn)));
    $("#note").onsubmit = (e) => { e.preventDefault(); act({ note: e.target.note.value.trim() }, "Qayd saqlandi.", $("button", e.target)); };
    $("#review").onsubmit = (e) => {
      e.preventDefault();
      const body = e.target.body.value.trim();
      if (body.length < 10) return toast("Sharh kamida 10 ta belgidan iborat bo‘lsin.", "error");
      if (!s.rating) return toast("Avval yulduzcha bilan baholang.", "error");
      run(async () => {
        await DB.insert("reviews", { user_id: me().id, user_name: me().full_name, book_id: id, rating: s.rating, body, status: "pending" });
        toast("Sharh moderatsiyaga yuborildi."); Views.book(id);
      }, $("button", e.target));
    };
  };

  let shelf = "reading";
  Views.mybooks = () => {
    const items = Logic.mine("user_books", me().id);
    const books = items.filter((x) => x.status === shelf).map((x) => DB.get("books", x.book_id)).filter(Boolean);
    view().innerHTML = head("Shaxsiy javon", "Mening kitoblarim", '<button class="btn" id="log">+ Bugungi o‘qish</button>') +
      `<div class="chips">${Object.entries(STATUS).map(([k, l]) => `<button class="btn sm ghost ${shelf === k ? "on" : ""}" data-shelf="${k}">${l} (${items.filter((x) => x.status === k).length})</button>`).join("")}</div>
      <div class="books">${books.map(bookCard).join("") || empty("📭", "Bu javon bo‘sh.", '<a class="btn sm" href="#library">Kutubxonadan tanlash</a>')}</div>`;
    $("#log").onclick = logPages;
    $$("[data-shelf]").forEach((b) => (b.onclick = () => { shelf = b.dataset.shelf; Views.mybooks(); }));
  };

  Views.favorites = () => {
    const books = Logic.mine("user_books", me().id).filter((x) => x.favorite).map((x) => DB.get("books", x.book_id)).filter(Boolean);
    view().innerHTML = head("Yurakka yaqin", "Sevimlilar") + `<div class="books">${books.map(bookCard).join("") || empty("♡", "Sevimli kitoblar hali yo‘q.", '<a class="btn sm" href="#library">Kutubxonaga o‘tish</a>')}</div>`;
  };

  Views.stats = () => {
    const uid = me().id, s = Logic.stats(uid);
    const genres = DB.all("categories").map((c) => ({ c, n: Logic.mine("user_books", uid).filter((x) => x.status === "completed" && (DB.get("books", x.book_id) || {}).category_id === c.id).length })).filter((x) => x.n);
    const months = [...Array(6)].map((_, i) => {
      const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (5 - i));
      const key = DB.localDay(d).slice(0, 7);
      return { label: ["Yan", "Fev", "Mar", "Apr", "May", "Iyn", "Iyl", "Avg", "Sen", "Okt", "Noy", "Dek"][d.getMonth()], value: Logic.mine("user_books", uid).filter((x) => x.finished_at && DB.localDay(x.finished_at).startsWith(key)).length };
    });
    view().innerHTML = head("Raqamlarda", "Kitobxonlik statistikasi", '<button class="btn" id="log">+ Bugungi o‘qish</button>') +
      `<div class="grid" style="margin-bottom:1.2rem">${[[s.completed, "Tugatilgan kitob"], [s.pages, "O‘qilgan sahifa"], [s.streak, "Ketma-ket kun"], [s.quizzes, "Viktorina"], [s.average + "%", "O‘rtacha natija"]].map(([n, l]) => `<div class="card kpi"><b>${n}</b>${l}</div>`).join("")}</div>
      <div class="grid two"><div class="card"><h3>Kunlik sahifalar</h3>${pagesChart()}</div><div class="card"><h3>Oylar bo‘yicha tugatilgan kitoblar</h3>${chart(months, "kitob")}</div>
      <div class="card"><h3>Janrlar ulushi</h3>${genres.map((x) => `<p style="margin-bottom:.3rem">${esc(x.c.name)} — ${x.n}</p>${bar(x.n, s.completed)}`).join("") || empty("📊", "Kitob tugatsangiz, shu yerda ko‘rinadi.")}</div></div>`;
    $("#log").onclick = logPages;
  };

  Views.achievements = () => {
    const s = Logic.stats(me().id), earned = new Map(Logic.mine("user_achievements", me().id).map((x) => [x.achievement_id, x.earned_at]));
    view().innerHTML = head("Mukofotlar", "Yutuqlar", `<span class="tag">${earned.size} / ${DB.all("achievements").length} qo‘lga kiritildi · 🔥 ${s.streak} kun</span>`) +
      `<div class="grid">${DB.all("achievements").map((a) => { const got = earned.has(a.id); return `<div class="card badge ${got ? "" : "locked"}"><div class="ico">${esc(a.icon)}</div><h3>${esc(a.name)}</h3><p class="small">${esc(a.description)}</p>${bar(got ? a.target : s[a.metric] || 0, a.target)}<small class="muted">${got ? "Olingan: " + date(earned.get(a.id)) : `${Math.min(s[a.metric] || 0, a.target)} / ${a.target}`}</small></div>`; }).join("")}</div>`;
  };

  Views.rating = async () => {
    view().innerHTML = head("Shu oy", "Reyting") + '<div class="skeleton"></div>';
    const rows = await Logic.leaderboard();
    if (location.hash !== "#rating") return;
    const c = Logic.settings();
    view().innerHTML = head("Shu oy", "Oylik reyting") + `<p class="note">Ball: tugatilgan kitob ×${c.points_book}, viktorinadagi eng yaxshi to‘g‘ri javoblar ×${c.points_quiz}, har ${c.pages_per_point} sahifa = 1 ball.${DB.live ? "" : " “(namuna)” belgili ishtirokchilar — demo ma’lumot."}</p>
      ${rows.length ? `<div class="table-wrap"><table><thead><tr><th>O‘rin</th><th>Kitobxon</th><th>Kitob</th><th>Sahifa</th><th>Ball</th></tr></thead><tbody>${rows.map((r, i) => `<tr class="${r.user_id === me().id ? "me" : ""}"><td>${["🥇", "🥈", "🥉"][i] || i + 1}</td><td><div class="actions">${avatar(r)}<span>${esc(r.full_name)}</span></div></td><td>${r.books}</td><td>${r.pages}</td><td><b>${r.points}</b></td></tr>`).join("")}</tbody></table></div>` : empty("🥇", "Bu oy hali ball to‘plagan kitobxon yo‘q.")}`;
  };

  Views.settings = () => {
    const u = me();
    view().innerHTML = head("Moslashtirish", "Sozlamalar") + `<div class="grid two">
      <form class="card" id="goals"><h3>Maqsadlar va maxfiylik</h3><label class="field">Yillik kitob maqsadi<input name="goal_books" type="number" min="1" max="365" required value="${u.goal_books}"></label>
        <label class="field">Kunlik sahifa maqsadi<input name="goal_pages" type="number" min="1" max="500" required value="${u.goal_pages}"></label>
        <p><label><input type="checkbox" name="show" ${u.show_in_rating ? "checked" : ""}>Reytingda ko‘rinish</label></p>
        <p><label><input type="checkbox" name="calm" ${document.documentElement.classList.contains("calm") ? "checked" : ""}>Animatsiyalarni o‘chirish</label></p><button class="btn">Saqlash</button></form>
      <form class="card" id="pass"><h3>Parolni o‘zgartirish</h3><label class="field">Yangi parol<input name="p1" type="password" autocomplete="new-password" required></label><label class="field">Takrorlang<input name="p2" type="password" autocomplete="new-password" required></label><button class="btn">Parolni yangilash</button></form>
      <div class="card"><h3>Ma’lumotlar</h3><div class="actions"><a class="btn ghost" href="onboarding.html">Testni qayta topshirish</a><button class="btn ghost" id="export">Ma’lumotlarimni yuklab olish</button>${DB.live ? "" : '<button class="btn danger" id="reset">Demo ma’lumotlarni tiklash</button>'}</div></div></div>`;
    $("#goals").onsubmit = (e) => {
      e.preventDefault();
      const f = e.target;
      run(async () => {
        await DB.update("profiles", u.id, { goal_books: Number(f.goal_books.value), goal_pages: Number(f.goal_pages.value), show_in_rating: f.show.checked });
        document.documentElement.classList.toggle("calm", f.calm.checked);
        localStorage.setItem("bookly_calm", f.calm.checked ? "1" : "0");
        toast("Sozlamalar saqlandi.");
      }, $("button", f));
    };
    $("#pass").onsubmit = (e) => {
      e.preventDefault();
      const f = e.target, p = f.p1.value;
      if (p.length < 8 || !/\d/.test(p) || !/[a-zA-Z]/.test(p)) return toast("Parol kamida 8 belgi, harf va raqamdan iborat bo‘lsin.", "error");
      if (p !== f.p2.value) return toast("Parollar mos kelmadi.", "error");
      run(async () => { await DB.updatePassword(p); f.reset(); toast("Parol yangilandi."); }, $("button", f));
    };
    $("#export").onclick = () => {
      const data = { profile: u };
      ["user_books", "reading_progress", "quiz_results", "reading_assessments", "user_achievements", "reviews"].forEach((t) => (data[t] = Logic.mine(t, u.id)));
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
      a.download = "bookly-malumotlarim.json"; a.click(); URL.revokeObjectURL(a.href);
      toast("Fayl yuklab olindi.");
    };
    const reset = $("#reset");
    if (reset) reset.onclick = async () => { if (await confirmBox("Barcha demo ma’lumotlar va yaratilgan hisoblar o‘chadi.")) { DB.resetDemo(); location.href = "index.html"; } };
  };

  function resizeImage(file, size = 256) {
    return new Promise((resolve, reject) => {
      if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) return reject(new Error("Faqat PNG, JPG, WEBP yoki GIF rasm yuklang."));
      if (file.size > 5 * 1024 * 1024) return reject(new Error("Rasm 5 MB dan katta bo‘lmasin."));
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const c = document.createElement("canvas"), m = Math.min(img.width, img.height);
        c.width = c.height = size;
        c.getContext("2d").drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, size, size);
        URL.revokeObjectURL(url); resolve(c.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => reject(new Error("Rasmni o‘qib bo‘lmadi."));
      img.src = url;
    });
  }

  Views.profile = () => {
    const u = me(), s = Logic.stats(u.id), interests = (DB.get("user_interests", u.id) || { data: {} }).data;
    const tests = Logic.mine("reading_assessments", u.id).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    const books = Logic.mine("user_books", u.id).filter((x) => x.status || x.favorite).map((x) => DB.get("books", x.book_id)).filter(Boolean);
    view().innerHTML = head("Shaxsiy sahifa", "Profil") + `<div class="grid two">
      <div class="card center">${avatar(u, "lg")}<h2 style="margin-top:.8rem">${esc(u.full_name)}</h2><p>${esc(u.bio || "Hali bio yozilmagan.")}</p><p class="small muted">${esc(u.email)}<br>Ro‘yxatdan o‘tgan: ${date(u.created_at)}</p>
        <p><span class="tag">${esc(u.reading_identity || "Qiyofa aniqlanmagan")}</span></p>
        <label class="btn sm ghost">📷 Rasm yuklash<input id="photo" type="file" accept="image/*" hidden></label> ${u.avatar_url ? '<button class="btn sm ghost" id="nophoto">Rasmni o‘chirish</button>' : ""}</div>
      <form class="card" id="edit"><h3>Ma’lumotlarni tahrirlash</h3><label class="field">To‘liq ism<input name="full_name" required minlength="3" maxlength="80" value="${esc(u.full_name)}"></label>
        <label class="field">Qisqa bio<textarea name="bio" maxlength="300">${esc(u.bio)}</textarea></label><label class="field">Email (o‘zgartirilmaydi)<input value="${esc(u.email)}" readonly></label><button class="btn">Saqlash</button></form>
      <div class="card"><h3>Sevimli janrlar</h3><div class="actions">${(interests.genres || []).map((g) => `<span class="tag">${esc((DB.get("categories", g) || {}).name || g)}</span>`).join("") || "Tanlanmagan"}</div>
        <h3 style="margin-top:1.2rem">Statistika</h3><p>${s.completed} ta kitob tugatilgan · ${s.pages} sahifa · ${s.quizzes} viktorina · ${s.streak} kunlik ketma-ketlik</p>
        <h3>Yutuqlar</h3><div class="actions">${badges().map((a) => `<span class="tag">${a.icon} ${esc(a.name)}</span>`).join("") || "Hali yo‘q"}</div></div>
      <div class="card"><h3>Topshirilgan testlar</h3>${tests.map((t) => `<div class="row"><div class="grow"><b>${esc(t.identity)}</b><br><small class="muted">${date(t.created_at)}</small></div><span class="tag">${t.score}/${t.total}</span></div>`).join("") || "Test topshirilmagan."}<p style="margin-top:.8rem"><a href="onboarding.html">Qayta topshirish →</a></p></div></div>
      <h2 style="margin-top:2rem">Shaxsiy to‘plam</h2><div class="books">${books.map(bookCard).join("") || empty("📚", "To‘plamingiz hozircha bo‘sh.", '<a class="btn sm" href="#library">Kitob qo‘shish</a>')}</div>`;
    const save = (patch, msg, btn) => run(async () => { await DB.update("profiles", u.id, patch); toast(msg); shell(); render(); }, btn);
    $("#edit").onsubmit = (e) => {
      e.preventDefault();
      const name = e.target.full_name.value.trim();
      if (name.length < 3) return toast("Ism kamida 3 harfdan iborat bo‘lsin.", "error");
      save({ full_name: name, bio: e.target.bio.value.trim() }, "Profil saqlandi.", $("button", e.target));
    };
    $("#photo").onchange = (e) => { const f = e.target.files[0]; if (f) run(async () => save({ avatar_url: await resizeImage(f) }, "Rasm yangilandi.")); };
    const np = $("#nophoto");
    if (np) np.onclick = () => save({ avatar_url: "" }, "Rasm o‘chirildi.", np);
  };

  function shell() {
    const u = me();
    $("#root").innerHTML = `<div class="shell"><aside class="side" id="side">${UI.logo("index.html")}
      ${NAV.map(([id, i, l]) => `<a class="item" href="#${id}" data-nav="${id}"><span>${i}</span>${l}</a>`).join("")}<div class="sep"></div>
      ${DB.isAdmin() ? '<a class="item" href="admin.html"><span>🛡️</span>Boshqaruv paneli</a>' : ""}<button class="item" id="logout"><span>🚪</span>Chiqish</button></aside>
      <div class="scrim"></div><div style="min-width:0"><header class="top"><button class="icon-btn menu-btn" aria-label="Menyu">☰</button><span>${DB.live ? "" : '<span class="demo-flag">DEMO REJIM</span>'}</span>
      <a class="who" href="#profile"><span>${esc(u.full_name)}</span>${avatar(u)}</a></header><main id="view"></main></div></div>`;
    $(".menu-btn").onclick = () => document.body.classList.toggle("drawer");
    $(".scrim").onclick = () => document.body.classList.remove("drawer");
    $("#logout").onclick = async () => { if (await confirmBox("Hisobdan chiqmoqchimisiz?", "Chiqish")) { await DB.signOut(); location.href = "index.html"; } };
  }

  function render() {
    const [name, arg] = (location.hash.slice(1) || "overview").split("/");
    const key = Views[name] ? name : "overview";
    document.body.classList.remove("drawer");
    $$("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === (key === "book" ? "library" : key)));
    if (window.Tests) Tests.stop();
    const v = view();
    v.classList.remove("view-in"); void v.offsetWidth; v.classList.add("view-in");
    run(async () => { await Views[key](arg && decodeURIComponent(arg)); UI.effects(view()); });
  }

  window.App = { Views, head };
  document.addEventListener("DOMContentLoaded", () => UI.boot(() => {
    const u = DB.user();
    if (!u) return location.replace("login.html?next=" + encodeURIComponent("app.html" + location.hash));
    if (u.blocked) return DB.signOut().then(() => location.replace("login.html"));
    if (!u.onboarding_done && !DB.isAdmin()) return location.replace("onboarding.html");
    shell(); render();
    window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
  }));
})();
