// Qo'shimcha viktorinalar: daraja, bo'lim, tasodifiy tartib, taymer, tahlil, tarix.
(function () {
  const { $, $$, esc, date, bar, chart, empty, toast, run } = UI;
  const LEVELS = { beginner: "Boshlang‘ich", intermediate: "O‘rta", advanced: "Murakkab" };
  const filter = { level: "", category: "", timed: false };
  let timer = null;
  const view = () => $("#view");
  const stop = () => { clearInterval(timer); timer = null; };
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function list() {
    stop();
    const me = DB.user();
    const results = Logic.mine("quiz_results", me.id).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    const quizzes = DB.all("quizzes").filter((q) => (!filter.level || q.level === filter.level) && (!filter.category || q.category === filter.category));
    const cats = [...new Set(DB.all("quizzes").map((q) => q.category))];
    const opts = (items, cur) => items.map(([v, l]) => `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(l)}</option>`).join("");
    view().innerHTML = App.head("Bilim sinovi", "Kitobxonlik testlari") + `<div class="filters"><select id="level" aria-label="Daraja">${opts([["", "Barcha darajalar"], ...Object.entries(LEVELS)], filter.level)}</select>
      <select id="cat" aria-label="Bo‘lim">${opts([["", "Barcha bo‘limlar"], ...cats.map((c) => [c, c])], filter.category)}</select>
      <label style="align-self:center"><input type="checkbox" id="timed" ${filter.timed ? "checked" : ""}>⏱ Vaqtli rejim</label></div>
      <div class="grid">${quizzes.map((z) => {
        const count = DB.all("questions").filter((q) => q.quiz_id === z.id).length;
        const best = Math.max(-1, ...results.filter((r) => r.quiz_id === z.id).map((r) => Math.round((r.score / r.total) * 100)));
        return `<div class="card reveal"><span class="tag">${LEVELS[z.level]}</span> <span class="tag">${esc(z.category)}</span><h3 style="margin-top:.8rem">${esc(z.title)}</h3>
          <p class="small muted">${count} ta savol · vaqtli rejimda ${z.time_limit} soniya${best >= 0 ? ` · eng yaxshi: ${best}%` : ""}</p><button class="btn sm" data-start="${esc(z.id)}" ${count ? "" : "disabled"}>${count ? "Boshlash" : "Savollar yo‘q"}</button></div>`;
      }).join("") || empty("📝", "Bu filtr bo‘yicha viktorina yo‘q.")}</div>
      <div class="grid two" style="margin-top:1.5rem"><div class="card"><h3>Natijalar dinamikasi (%)</h3>${results.length ? chart(results.slice(0, 10).reverse().map((r) => ({ label: new Date(r.created_at).getDate() + "." + (new Date(r.created_at).getMonth() + 1), value: Math.round((r.score / r.total) * 100) })), "%") : empty("📈", "Hali urinish yo‘q.")}</div>
      <div class="card"><h3>Oldingi urinishlar</h3>${results.slice(0, 12).map((r) => `<div class="row"><div class="grow"><b>${esc((DB.get("quizzes", r.quiz_id) || {}).title || "Viktorina")}</b><br><small class="muted">${date(r.created_at)} · ${r.duration} s${r.timed ? " · vaqtli" : ""}</small></div><span class="tag">${r.score}/${r.total}</span></div>`).join("") || empty("🕰️", "Urinishlar tarixi bo‘sh.")}</div></div>`;
    $("#level").onchange = (e) => { filter.level = e.target.value; list(); UI.effects(view()); };
    $("#cat").onchange = (e) => { filter.category = e.target.value; list(); UI.effects(view()); };
    $("#timed").onchange = (e) => (filter.timed = e.target.checked);
    $$("[data-start]").forEach((b) => (b.onclick = () => start(b.dataset.start)));
  }

  function start(quizId) {
    const quiz = DB.get("quizzes", quizId);
    const questions = shuffle(DB.all("questions").filter((q) => q.quiz_id === quizId))
      .map((q) => ({ ...q, order: shuffle(q.options.map((_, i) => i)) }));
    const answers = {}, began = Date.now(), timed = filter.timed;
    let i = 0, finished = false;

    function render() {
      const q = questions[i];
      view().innerHTML = `<div class="card" style="max-width:760px;margin:auto"><div class="actions" style="justify-content:space-between"><span class="eyebrow" style="margin:0">${esc(quiz.title)}</span><span class="timer" id="clock"></span></div>
        <p class="small muted">${i + 1} / ${questions.length}</p>${bar(i + 1, questions.length)}<div class="slide"><h2 style="margin-top:1.2rem">${esc(q.text)}</h2>
        <div class="choices">${q.order.map((n) => `<button class="choice ${answers[q.id] === n ? "on" : ""}" aria-pressed="${answers[q.id] === n}" data-n="${n}">${esc(q.options[n])}</button>`).join("")}</div></div>
        <div class="actions" style="justify-content:space-between"><button class="btn ghost" id="prev" ${i ? "" : "disabled"}>← Oldingi</button><button class="link-btn" id="quit">Bekor qilish</button>
        <button class="btn" id="next" ${answers[q.id] === undefined ? "disabled" : ""}>${i === questions.length - 1 ? "Yakunlash" : "Keyingi →"}</button></div></div>`;
      $$("[data-n]").forEach((b) => (b.onclick = () => { answers[q.id] = Number(b.dataset.n); render(); }));
      $("#prev").onclick = () => { i--; render(); };
      $("#next").onclick = () => { if (i < questions.length - 1) { i++; render(); } else finish(); };
      $("#quit").onclick = () => { list(); UI.effects(view()); };
      tick();
    }
    function tick() {
      const clock = $("#clock");
      if (!clock || !timed) return;
      const left = Math.max(0, quiz.time_limit - Math.floor((Date.now() - began) / 1000));
      clock.textContent = `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
      if (!left) { toast("Vaqt tugadi!", "info"); finish(); }
    }
    function finish() {
      if (finished) return;
      finished = true; stop();
      const score = questions.filter((q) => answers[q.id] === q.correct).length;
      const duration = Math.round((Date.now() - began) / 1000);
      run(async () => {
        await DB.insert("quiz_results", { user_id: DB.user().id, quiz_id: quizId, score, total: questions.length, timed, duration });
        await Logic.syncAchievements();
        const pct = Math.round((score / questions.length) * 100);
        view().innerHTML = `<div class="card center" style="max-width:760px;margin:auto"><div class="seal">${pct >= 80 ? "🏆" : pct >= 50 ? "📚" : "🌱"}</div><h1>${score} / ${questions.length}</h1><p class="lead">${pct >= 80 ? "A’lo natija!" : pct >= 50 ? "Yaxshi harakat, yana biroz mutolaa!" : "Xatolar ham o‘rgatadi. Yana urinib ko‘ring."}</p>${bar(score, questions.length)}<p class="small muted">Sarflangan vaqt: ${duration} soniya</p>
          <div class="actions" style="justify-content:center"><button class="btn" id="again">Qayta urinish</button><button class="btn ghost" id="back">Testlar ro‘yxati</button></div></div>
          <div class="card" style="max-width:760px;margin:1.2rem auto"><h3>Natija tahlili</h3>${questions.map((q, k) => { const a = answers[q.id], ok = a === q.correct; return `<div class="review ${ok ? "" : "bad"}"><b>${k + 1}. ${esc(q.text)}</b><br>${ok ? "✓ To‘g‘ri" : a === undefined ? "— Javob berilmagan" : "✗ Sizning javobingiz: " + esc(q.options[a])}${ok ? "" : `<br>To‘g‘ri javob: <b>${esc(q.options[q.correct])}</b>`}<br><small class="muted">${esc(q.explanation)}</small></div>`; }).join("")}</div>`;
        $("#again").onclick = () => start(quizId);
        $("#back").onclick = () => { list(); UI.effects(view()); };
        window.scrollTo(0, 0);
      });
    }
    render();
    if (timed) timer = setInterval(tick, 500);
  }

  window.Tests = { stop, LEVELS };
  App.Views.tests = list;
})();
