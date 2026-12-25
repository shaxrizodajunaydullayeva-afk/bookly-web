// Boshqaruv paneli. Haqiqiy himoya Supabase RLS siyosatlarida (supabase/schema.sql).
(function () {
  const { $, $$, esc, date, chart, empty, toast, modal, confirmBox, run, norm } = UI;
  const view = () => $("#view");
  const head = (t, extra = "") => `<div class="page-head"><div><span class="eyebrow">Boshqaruv</span><h1>${t}</h1></div>${extra}</div>`;
  const NAV = [["overview", "📊", "Umumiy ko‘rinish"], ["users", "👥", "Foydalanuvchilar"], ["books", "📚", "Kitoblar"], ["authors", "✍️", "Mualliflar"], ["categories", "🏷️", "Janrlar"], ["quizzes", "📝", "Viktorinalar"], ["questions", "❓", "Savollar"],
    ["reading", "📈", "O‘qish statistikasi"], ["reviews", "💬", "Sharhlar"], ["announcements", "📣", "E’lonlar"], ["achievements", "🏆", "Yutuqlar"], ["leaderboard", "🥇", "Reyting"], ["reports", "🧾", "Hisobotlar"], ["settings", "⚙️", "Sozlamalar"]];
  const Views = {};
  const name = (t, id, key = "name") => (DB.get(t, id) || {})[key] || "—";
  const options = (t, key = "name") => () => DB.all(t).map((r) => [r.id, r[key]]);
  const LEVELS = [["beginner", "Boshlang‘ich"], ["intermediate", "O‘rta"], ["advanced", "Murakkab"]];

  // Umumiy jadval: qidiruv + filtr
  function table({ title, rows, cols, filter, actions, add, extra = "" }) {
    view().innerHTML = head(title, add ? `<button class="btn" id="add">+ ${add.label}</button>` : "") + extra +
      `<div class="filters"><input type="search" id="search" placeholder="Qidirish…" aria-label="Qidirish">${filter ? `<select id="filter" aria-label="Filtr"><option value="">Barchasi</option>${filter.options().map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select>` : ""}</div><div id="tbl"></div>`;
    const draw = () => {
      const q = norm($("#search").value), f = filter ? $("#filter").value : "";
      const list = rows().filter((r) => (!f || String(filter.value(r)) === f) && norm(cols.map((c) => c[1](r)).join(" ").replace(/<[^>]+>/g, "")).includes(q));
      $("#tbl").innerHTML = list.length ? `<div class="table-wrap"><table><thead><tr>${cols.map((c) => `<th>${c[0]}</th>`).join("")}<th>Amallar</th></tr></thead><tbody>
        ${list.map((r, i) => `<tr>${cols.map((c) => `<td>${c[1](r)}</td>`).join("")}<td><div class="actions">${actions(r).map(([label], k) => `<button class="btn sm ghost" data-i="${i}" data-k="${k}">${label}</button>`).join("")}</div></td></tr>`).join("")}</tbody></table></div><p class="small muted">${list.length} ta yozuv</p>` : empty("🗂️", "Yozuv topilmadi.");
      $$("#tbl [data-k]").forEach((b) => (b.onclick = () => actions(list[b.dataset.i])[b.dataset.k][1](list[b.dataset.i], b)));
    };
    $("#search").oninput = draw;
    if (filter) $("#filter").onchange = draw;
    if (add) $("#add").onclick = add.run;
    draw();
  }

  // Umumiy qo'shish / tahrirlash formasi
  function form(title, fields, row, save) {
    const input = (f) => {
      const v = row ? row[f.name] : f.value ?? "";
      const req = f.optional ? "" : "required";
      if (f.type === "select") return `<select name="${f.name}" ${req}>${(typeof f.options === "function" ? f.options() : f.options).map(([o, l]) => `<option value="${esc(o)}" ${String(o) === String(v) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
      if (f.type === "area") return `<textarea name="${f.name}" ${req}>${esc(v)}</textarea>`;
      if (f.type === "check") return `<input type="checkbox" name="${f.name}" ${v ? "checked" : ""}>`;
      return `<input name="${f.name}" type="${f.type || "text"}" value="${esc(v)}" ${req} ${f.attrs || ""}>`;
    };
    const d = modal(title, `<form>${fields.map((f) => `<label class="field">${f.label}${input(f)}</label>`).join("")}<div class="actions end"><button type="button" class="btn ghost" data-close>Bekor qilish</button><button class="btn">Saqlash</button></div></form>`, { wide: true });
    $("form", d).onsubmit = (e) => {
      e.preventDefault();
      const out = {};
      for (const f of fields) {
        const el = e.target.elements[f.name];
        out[f.name] = f.type === "check" ? el.checked : f.type === "number" ? Number(el.value) : el.value.trim();
        if (!f.optional && f.type !== "check" && el.value.trim() === "") return toast(`“${f.label}” maydonini to‘ldiring.`, "error");
      }
      run(async () => { await save(out); d.close(); toast("Saqlandi."); render(); }, $("button.btn:not(.ghost)", e.target));
    };
  }

  const del = (t, what, guard) => ["O‘chirish", async (r) => {
    if (guard && guard(r)) return toast(guard(r), "error");
    if (await confirmBox(`${what} butunlay o‘chirilsinmi?`, "O‘chirish")) run(async () => { await DB.remove(t, r.id); toast("O‘chirildi."); render(); });
  }];

  // Oddiy CRUD bo'limlari
  function crud({ t, title, one, fields, cols, filter, prepare = (x) => x }) {
    const open = (row) => form(row ? `${one}: tahrirlash` : `Yangi ${one.toLowerCase()}`, fields, row, async (v) => {
      v = prepare(v, row);
      if (row) await DB.update(t, row.id, v); else await DB.insert(t, v);
    });
    table({ title, rows: () => DB.all(t), cols, filter, add: { label: `${one} qo‘shish`, run: () => open() }, actions: () => [["Tahrirlash", open], del(t, "Bu yozuv")] });
  }

  Views.books = () => crud({
    t: "books", title: "Kitoblar", one: "Kitob",
    fields: [{ name: "title", label: "Nomi" }, { name: "author_id", label: "Muallif", type: "select", options: options("authors") }, { name: "category_id", label: "Janr", type: "select", options: options("categories") },
      { name: "origin", label: "Adabiyot", type: "select", options: [["uz", "O‘zbek"], ["world", "Jahon"]] }, { name: "description", label: "Tavsif", type: "area" }, { name: "translation", label: "Til / tarjima ma’lumoti", value: "O‘zbek tilidagi asar" },
      { name: "publication", label: "Nashr yili", optional: true }, { name: "rating", label: "Reyting (0–5)", type: "number", attrs: 'min="0" max="5" step="0.1"', value: 4.5 }, { name: "color", label: "Muqova rangi", type: "color", value: "#702F3D" },
      { name: "cover_url", label: "Muqova rasmi havolasi (ixtiyoriy, https://)", type: "url", optional: true }, { name: "featured", label: "Saralanganlarda ko‘rsatish ", type: "check" }],
    cols: [["Nomi", (r) => `<b>${esc(r.title)}</b>`], ["Muallif", (r) => esc(name("authors", r.author_id))], ["Janr", (r) => esc(name("categories", r.category_id))], ["Reyting", (r) => Number(r.rating).toFixed(1)], ["Saralangan", (r) => (r.featured ? "★" : "—")]],
    filter: { options: options("categories"), value: (r) => r.category_id },
    prepare: (v, row) => (row ? v : { ...v, tags: [], popularity: 0 })
  });
  Views.authors = () => crud({ t: "authors", title: "Mualliflar", one: "Muallif",
    fields: [{ name: "name", label: "Ism" }, { name: "country", label: "Mamlakat" }, { name: "bio", label: "Qisqa ma’lumot", type: "area", optional: true }],
    cols: [["Ism", (r) => `<b>${esc(r.name)}</b>`], ["Mamlakat", (r) => esc(r.country)], ["Kitoblar", (r) => DB.all("books").filter((b) => b.author_id === r.id).length]] });
  Views.categories = () => crud({ t: "categories", title: "Janrlar", one: "Janr",
    fields: [{ name: "name", label: "Nomi" }, { name: "description", label: "Tavsif" }, { name: "icon", label: "Belgi (emoji)", value: "📘" }],
    cols: [["Belgi", (r) => esc(r.icon)], ["Nomi", (r) => `<b>${esc(r.name)}</b>`], ["Tavsif", (r) => esc(r.description)], ["Kitoblar", (r) => DB.all("books").filter((b) => b.category_id === r.id).length]] });
  Views.quizzes = () => crud({ t: "quizzes", title: "Viktorinalar", one: "Viktorina",
    fields: [{ name: "title", label: "Nomi" }, { name: "level", label: "Daraja", type: "select", options: LEVELS }, { name: "category", label: "Bo‘lim" }, { name: "time_limit", label: "Vaqt chegarasi (soniya)", type: "number", attrs: 'min="30" max="3600"', value: 180 }],
    cols: [["Nomi", (r) => `<b>${esc(r.title)}</b>`], ["Daraja", (r) => Object.fromEntries(LEVELS)[r.level]], ["Bo‘lim", (r) => esc(r.category)], ["Savollar", (r) => DB.all("questions").filter((q) => q.quiz_id === r.id).length]],
    filter: { options: () => LEVELS, value: (r) => r.level } });

  Views.questions = () => {
    const open = (row) => {
      const where = row ? (row.quiz_id ? row.quiz_id : "assessment") : "";
      const values = row && { ...row, where, o0: row.options[0], o1: row.options[1], o2: row.options[2], o3: row.options[3] };
      const places = () => [["assessment", "Boshlang‘ich (majburiy) test"], ...DB.all("quizzes").map((z) => [z.id, z.title])];
      form(row ? "Savolni tahrirlash" : "Yangi savol", [{ name: "where", label: "Qaysi test", type: "select", options: row ? places().filter(([v]) => (where === "assessment") === (v === "assessment")) : places() },
        { name: "text", label: "Savol", type: "area" }, ...[0, 1, 2, 3].map((i) => ({ name: "o" + i, label: `${i + 1}-variant` })),
        { name: "correct", label: "To‘g‘ri variant", type: "select", options: [[0, "1"], [1, "2"], [2, "3"], [3, "4"]] }, { name: "explanation", label: "Izoh", type: "area" }], values, async (v) => {
        const opts = [v.o0, v.o1, v.o2, v.o3];
        if (new Set(opts.map(norm)).size < 4) throw new Error("Variantlar bir-biridan farq qilishi kerak.");
        const isA = v.where === "assessment", t = isA ? "assessment_questions" : "questions";
        const data = { text: v.text, options: opts, correct: Number(v.correct), explanation: v.explanation };
        if (isA && !row) data.sort = Math.max(0, ...DB.all(t).map((q) => q.sort)) + 1;
        if (!isA) data.quiz_id = v.where;
        if (row) await DB.update(t, row.id, data); else await DB.insert(t, data);
      });
    };
    const tableOf = (r) => (r.quiz_id ? "questions" : "assessment_questions");
    table({ title: "Savollar", rows: () => [...DB.all("assessment_questions"), ...DB.all("questions")],
      cols: [["Savol", (r) => esc(r.text)], ["Test", (r) => esc(r.quiz_id ? name("quizzes", r.quiz_id, "title") : "Boshlang‘ich test")], ["To‘g‘ri javob", (r) => esc(r.options[r.correct])]],
      filter: { options: () => [["assessment", "Boshlang‘ich test"], ...DB.all("quizzes").map((z) => [z.id, z.title])], value: (r) => r.quiz_id || "assessment" },
      add: { label: "Savol qo‘shish", run: () => open() },
      actions: (r) => [["Tahrirlash", open], del(tableOf(r), "Bu savol", () => (!r.quiz_id && DB.all("assessment_questions").length <= 10 ? "Boshlang‘ich testda kamida 10 ta savol qolishi kerak." : ""))] });
  };

  const roleOf = (id) => (DB.get("user_roles", id) || {}).role || "user";
  const self = (r) => r.id === DB.user().id;
  Views.users = () => table({
    title: "Foydalanuvchilar", rows: () => DB.all("profiles"),
    cols: [["Ism", (r) => `<b>${esc(r.full_name)}</b>`], ["Email", (r) => esc(r.email)], ["Rol", (r) => (roleOf(r.id) === "admin" ? "Administrator" : "Foydalanuvchi")], ["Holat", (r) => `<span class="tag ${r.blocked ? "bad" : "ok"}">${r.blocked ? "Bloklangan" : "Faol"}</span>`], ["Qo‘shilgan", (r) => date(r.created_at)]],
    filter: { options: () => [["admin", "Administratorlar"], ["user", "Foydalanuvchilar"]], value: (r) => roleOf(r.id) },
    actions: (r) => [
      ["Ko‘rish", () => { const s = Logic.stats(r.id); modal(r.full_name, `<p>${esc(r.email)}</p><p>${esc(r.bio || "Bio yo‘q")}</p><p><b>Qiyofa:</b> ${esc(r.reading_identity || "—")}<br><b>Tugatilgan:</b> ${s.completed} kitob<br><b>Sahifalar:</b> ${s.pages}<br><b>Viktorinalar:</b> ${s.quizzes} (o‘rtacha ${s.average}%)<br><b>Boshlang‘ich test:</b> ${r.onboarding_done ? "topshirilgan" : "topshirilmagan"}</p>`); }],
      ["Tahrirlash", () => form("Foydalanuvchini tahrirlash", [{ name: "full_name", label: "To‘liq ism" }, ...(self(r) ? [] : [{ name: "role", label: "Rol", type: "select", options: [["user", "Foydalanuvchi"], ["admin", "Administrator"]] }])], { ...r, role: roleOf(r.id) }, async (v) => {
        await DB.update("profiles", r.id, { full_name: v.full_name });
        if (v.role && v.role !== roleOf(r.id)) await DB.update("user_roles", r.id, { role: v.role });
      })],
      [r.blocked ? "Blokdan chiqarish" : "Bloklash", async () => {
        if (self(r)) return toast("O‘zingizni bloklay olmaysiz.", "error");
        if (await confirmBox(`${r.full_name} ${r.blocked ? "blokdan chiqarilsinmi" : "bloklansinmi"}?`)) run(async () => { await DB.update("profiles", r.id, { blocked: !r.blocked }); toast("Holat yangilandi."); render(); });
      }],
      // Supabase Auth hisobini o'chirish maxfiy kalit talab qiladi, shuning uchun jonli rejimda faqat bloklash mavjud.
      ...(DB.live ? [] : [del("profiles", "Bu hisob va uning barcha ma’lumotlari", () => (self(r) ? "O‘z hisobingizni o‘chira olmaysiz." : ""))])
    ]
  });

  const STATUS = { pending: "Kutilmoqda", approved: "Tasdiqlangan", rejected: "Rad etilgan" };
  const moderate = (status) => (r) => run(async () => { await DB.update("reviews", r.id, { status }); toast("Sharh holati yangilandi."); render(); });
  Views.reviews = () => table({
    title: "Sharhlar moderatsiyasi", rows: () => [...DB.all("reviews")].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    cols: [["Muallif", (r) => esc(r.user_name)], ["Kitob", (r) => esc(name("books", r.book_id, "title"))], ["Sharh", (r) => esc(r.body)], ["Baho", (r) => r.rating], ["Holat", (r) => `<span class="tag ${r.status === "approved" ? "ok" : r.status === "rejected" ? "bad" : "warn"}">${STATUS[r.status]}</span>`]],
    filter: { options: () => Object.entries(STATUS), value: (r) => r.status },
    actions: (r) => [...(r.status !== "approved" ? [["Tasdiqlash", moderate("approved")]] : []), ...(r.status !== "rejected" ? [["Rad etish", moderate("rejected")]] : []), del("reviews", "Bu sharh")]
  });

  Views.announcements = () => crud({ t: "announcements", title: "E’lonlar", one: "E’lon",
    fields: [{ name: "title", label: "Sarlavha" }, { name: "body", label: "Matn", type: "area" }, { name: "published", label: "Nashr qilish ", type: "check", value: true }],
    cols: [["Sarlavha", (r) => `<b>${esc(r.title)}</b>`], ["Matn", (r) => esc(r.body)], ["Holat", (r) => `<span class="tag ${r.published ? "ok" : "warn"}">${r.published ? "Nashrda" : "Qoralama"}</span>`], ["Sana", (r) => date(r.created_at)]],
    filter: { options: () => [["true", "Nashrda"], ["false", "Qoralama"]], value: (r) => r.published } });

  const METRICS = [["assessment", "Boshlang‘ich test"], ["completed", "Tugatilgan kitoblar"], ["favorites", "Sevimlilar"], ["notes", "Qaydlar"], ["quizzes", "Viktorinalar"], ["perfect", "Xatosiz viktorinalar"], ["streak", "Ketma-ket kunlar"], ["pages", "Sahifalar"]];
  Views.achievements = () => crud({ t: "achievements", title: "Yutuqlar", one: "Yutuq",
    fields: [{ name: "name", label: "Nomi" }, { name: "description", label: "Tavsif" }, { name: "icon", label: "Belgi (emoji)", value: "🏅" }, { name: "metric", label: "Mezon", type: "select", options: METRICS }, { name: "target", label: "Maqsad qiymati", type: "number", attrs: 'min="1"', value: 1 }],
    cols: [["Belgi", (r) => esc(r.icon)], ["Nomi", (r) => `<b>${esc(r.name)}</b>`], ["Mezon", (r) => `${Object.fromEntries(METRICS)[r.metric]} ≥ ${r.target}`], ["Olganlar", (r) => DB.all("user_achievements").filter((x) => x.achievement_id === r.id).length]],
    filter: { options: () => METRICS, value: (r) => r.metric } });

  const totals = () => {
    const done = DB.all("user_books").filter((x) => x.status === "completed");
    return [[DB.all("profiles").length, "Foydalanuvchi"], [DB.all("books").length, "Kitob"], [done.length, "Tugatilgan o‘qish"], [DB.all("reading_progress").reduce((s, x) => s + x.pages, 0), "Sahifa"], [DB.all("quiz_results").length, "Viktorina urinishi"], [DB.all("reviews").filter((r) => r.status === "pending").length, "Kutilayotgan sharh"]];
  };
  const kpis = () => `<div class="grid" style="margin-bottom:1.2rem">${totals().map(([n, l]) => `<div class="card kpi"><b>${n}</b>${l}</div>`).join("")}</div>`;
  const byGenre = () => chart(DB.all("categories").map((c) => ({ label: c.name.split(/[ -]/)[0], value: DB.all("books").filter((b) => b.category_id === c.id).length })), "kitob");
  const lastDays = () => chart([...Array(14)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (13 - i)); const k = DB.localDay(d); return { label: String(d.getDate()), value: DB.all("reading_progress").filter((x) => x.log_date === k).reduce((s, x) => s + x.pages, 0) }; }), "sahifa");
  const popular = () => DB.all("books").map((b) => ({ b, n: DB.all("user_books").filter((x) => x.book_id === b.id).length })).sort((a, b) => b.n - a.n).slice(0, 8);

  Views.overview = () => (view().innerHTML = head("Umumiy ko‘rinish") + kpis() + `<div class="grid two"><div class="card"><h3>Janrlar bo‘yicha kitoblar</h3>${byGenre()}</div><div class="card"><h3>So‘nggi 14 kunda o‘qilgan sahifalar</h3>${lastDays()}</div></div>`);
  Views.reading = () => (view().innerHTML = head("O‘qish statistikasi") + `<div class="grid two"><div class="card"><h3>Kunlik sahifalar</h3>${lastDays()}</div><div class="card"><h3>Eng ko‘p javonga qo‘shilgan</h3>${popular().map((x) => `<p style="margin:.4rem 0">${esc(x.b.title)} — ${x.n}</p>${UI.bar(x.n, popular()[0].n || 1)}`).join("")}</div>
    <div class="card"><h3>Holatlar</h3>${chart([["reading", "O‘qilmoqda"], ["completed", "Tugatilgan"], ["planned", "Rejada"]].map(([k, l]) => ({ label: l, value: DB.all("user_books").filter((x) => x.status === k).length })))}</div></div>`);

  Views.leaderboard = async () => {
    view().innerHTML = head("Reytingni boshqarish") + '<div class="skeleton"></div>';
    const rows = await Logic.leaderboard();
    if (location.hash !== "#leaderboard") return;
    const c = Logic.settings();
    const points = new Map(rows.map((r) => [r.user_id, r.points]));
    table({ title: "Reytingni boshqarish", rows: () => DB.all("profiles").slice().sort((a, b) => (points.get(b.id) || 0) - (points.get(a.id) || 0)),
      extra: `<p class="note">Ball qoidalari: kitob ×${c.points_book}, to‘g‘ri javob ×${c.points_quiz}, har ${c.pages_per_point} sahifa = 1 ball. <a href="#settings">O‘zgartirish</a></p>`,
      cols: [["Ism", (r) => esc(r.full_name)], ["Shu oy balli", (r) => points.get(r.id) || 0], ["Reytingda", (r) => `<span class="tag ${r.hidden || !r.show_in_rating ? "warn" : "ok"}">${r.hidden ? "Admin yashirgan" : r.show_in_rating ? "Ko‘rinadi" : "O‘zi yashirgan"}</span>`]],
      actions: (r) => [[r.hidden ? "Qaytarish" : "Yashirish", () => run(async () => { await DB.update("profiles", r.id, { hidden: !r.hidden }); toast("Reyting yangilandi."); render(); })]] });
  };

  function download(filename, rows) {
    // Excel formulaga aylantirmasligi uchun =+-@ bilan boshlanuvchi qiymatlar himoyalanadi.
    const cell = (v) => `"${String(v ?? "").replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv;charset=utf-8" }));
    a.download = filename; a.click(); URL.revokeObjectURL(a.href);
    toast(filename + " yuklab olindi.");
  }
  Views.reports = () => {
    const reports = {
      users: ["Foydalanuvchilar", () => [["Ism", "Email", "Tugatilgan", "Sahifa", "Qo‘shilgan"], ...DB.all("profiles").map((p) => { const s = Logic.stats(p.id); return [p.full_name, p.email, s.completed, s.pages, DB.localDay(p.created_at)]; })]],
      books: ["Kitoblar", () => [["Nomi", "Muallif", "Janr", "Reyting"], ...DB.all("books").map((b) => [b.title, name("authors", b.author_id), name("categories", b.category_id), b.rating])]],
      quizzes: ["Viktorina natijalari", () => [["Foydalanuvchi", "Viktorina", "Ball", "Jami", "Sana"], ...DB.all("quiz_results").map((r) => [name("profiles", r.user_id, "full_name"), name("quizzes", r.quiz_id, "title"), r.score, r.total, DB.localDay(r.created_at)])]]
    };
    view().innerHTML = head("Hisobotlar", '<button class="btn ghost" id="print">🖨 Chop etish</button>') + kpis() + `<div class="grid">${Object.entries(reports).map(([k, [l]]) => `<div class="card"><h3>${l}</h3><p class="small muted">Excelda ochiladigan CSV fayl</p><button class="btn sm" data-r="${k}">Yuklab olish</button></div>`).join("")}</div>`;
    $("#print").onclick = () => window.print();
    $$("[data-r]").forEach((b) => (b.onclick = () => download(`bookly-${b.dataset.r}.csv`, reports[b.dataset.r][1]())));
  };

  Views.settings = () => {
    const c = Logic.settings();
    view().innerHTML = head("Sozlamalar") + `<form class="card" style="max-width:560px">
      <label class="field">Bosh sahifadagi xabar (ixtiyoriy)<input name="site_notice" maxlength="200" value="${esc(c.site_notice)}"></label>
      ${[["default_goal", "Yangi foydalanuvchi uchun yillik maqsad"], ["points_book", "Har bir kitob uchun ball"], ["points_quiz", "Har bir to‘g‘ri javob uchun ball"], ["pages_per_point", "Necha sahifa = 1 ball"]].map(([k, l]) => `<label class="field">${l}<input name="${k}" type="number" min="1" max="1000" required value="${c[k]}"></label>`).join("")}
      <button class="btn">Saqlash</button></form>
      ${DB.live ? "" : '<p class="note" style="margin-top:1rem"><span class="demo-flag">DEMO REJIM</span> O‘zgarishlar faqat shu brauzerda saqlanadi, administrator huquqi ham faqat namoyish uchun.</p>'}`;
    $("#view form").onsubmit = (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(e.target));
      ["default_goal", "points_book", "points_quiz", "pages_per_point"].forEach((k) => (data[k] = Number(data[k])));
      run(async () => { await DB.update("app_settings", "main", { data }); toast("Sozlamalar saqlandi."); }, $("button", e.target));
    };
  };

  function render() {
    const key = Views[location.hash.slice(1)] ? location.hash.slice(1) : "overview";
    document.body.classList.remove("drawer");
    $$("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === key));
    const v = view();
    v.classList.remove("view-in"); void v.offsetWidth; v.classList.add("view-in");
    run(async () => Views[key]());
  }

  UI.boot(() => {
    if (!DB.user()) return location.replace("login.html?next=admin.html");
    if (!DB.isAdmin() || DB.user().blocked) {
      $("#root").innerHTML = `<div class="empty fatal"><div>🔒</div><h2>Ruxsat yo‘q</h2><p>Bu bo‘lim faqat administratorlar uchun.</p><a class="btn" href="app.html">Kabinetga qaytish</a></div>`;
      return;
    }
    $("#root").innerHTML = `<div class="shell"><aside class="side">${UI.logo("index.html")}${NAV.map(([id, i, l]) => `<a class="item" href="#${id}" data-nav="${id}"><span>${i}</span>${l}</a>`).join("")}<div class="sep"></div>
      <a class="item" href="app.html"><span>📖</span>Kitobxon kabineti</a><button class="item" id="logout"><span>🚪</span>Chiqish</button></aside><div class="scrim"></div>
      <div style="min-width:0"><header class="top"><button class="icon-btn menu-btn" aria-label="Menyu">☰</button><b>Boshqaruv paneli ${DB.live ? "" : '<span class="demo-flag">DEMO ADMIN — NAMOYISH HUQUQI</span>'}</b><span class="who">${UI.avatar(DB.user())}</span></header><main id="view"></main></div></div>`;
    $(".menu-btn").onclick = () => document.body.classList.toggle("drawer");
    $(".scrim").onclick = () => document.body.classList.remove("drawer");
    $("#logout").onclick = async () => { if (await confirmBox("Hisobdan chiqmoqchimisiz?", "Chiqish")) { await DB.signOut(); location.href = "index.html"; } };
    window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
    render();
  });
})();
