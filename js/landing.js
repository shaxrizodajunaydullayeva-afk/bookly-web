UI.boot(() => {
  const { $, $$, esc, cover, logo } = UI;
  const u = DB.user(), cfg = window.BOOKLY_CONFIG;
  const books = DB.all("books"), cats = DB.all("categories");
  const home = !u ? "" : DB.isAdmin() ? "admin.html" : "app.html";
  const start = u ? home : "register.html";
  const feat = books.filter((b) => b.featured).slice(0, 6);
  const card = (b) => `<button class="book tilt" data-book="${esc(b.id)}">${cover(b)}<h4>${esc(b.title)}</h4><small>${esc(UI.authorName(b))}</small>${UI.stars(b.rating)}</button>`;
  const notice = (Logic.settings().site_notice || "").trim();
  const icons = {
    telegram: '<path d="M21.9 4.3 18.6 20c-.2 1.1-.9 1.3-1.800.8l-5-3.7-2.400 2.300c-.3.3-.5.5-1 .5l.4-5.100 9.300-8.400c.4-.4-.1-.6-.6-.2L6 13.400l-4.900-1.5c-1.1-.3-1.1-1.1.2-1.600L20.500 2.900c.9-.3 1.700.2 1.4 1.4z"/>',
    instagram: '<path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.500a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zm0 2a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zm5-3.300a1.200 1.200 0 1 1 0 2.4 1.200 1.200 0 0 1 0-2.400z"/>',
    youtube: '<path d="M23 12s0-3.700-.5-5.400a2.800 2.800 0 0 0-2-2C18.800 4 12 4 12 4s-6.800 0-8.500.6a2.800 2.800 0 0 0-2 2C1 8.300 1 12 1 12s0 3.700.5 5.400a2.800 2.800 0 0 0 2 2C5.200 20 12 20 12 20s6.800 0 8.500-.6a2.800 2.800 0 0 0 2-2c.5-1.700.5-5.400.5-5.400zM9.800 15.500v-7l5.700 3.500-5.700 3.500z"/>'
  };
  const q = DB.live ? window.BOOKLY_SEED.assessment_questions[0] : DB.all("assessment_questions")[0];

  $("#root").innerHTML = `
  <header class="nav"><div class="wrap">${logo()}
    <button class="icon-btn burger" aria-label="Menyuni ochish" aria-expanded="false">☰</button>
    <nav><a href="#kitoblar">Kitoblar</a><a href="#janrlar">Janrlar</a><a href="#qanday">Qanday ishlaydi</a><a href="#test">Test</a>
      ${u ? `<a class="btn gold sm" href="${home}">Kabinetim</a>` : `<a href="login.html">Kirish</a><a class="btn gold sm" href="register.html">Boshlash</a>`}</nav>
  </div></header>
  ${notice ? `<p class="note center">${esc(notice)}</p>` : ""}
  <section class="hero"><div class="wrap">
    <div><span class="eyebrow">Har bir kitob — yangi bir olam.</span>
      <h1>Kitoblar olamiga <em>xush kelibsiz.</em></h1>
      <p class="lead">BOOKLY — o‘zbek adabiyoti va o‘zbek tiliga tarjima qilingan jahon asarlarini kashf etish, o‘qish yo‘lingizni kuzatish va bilimingizni sinash maskani.</p>
      <div class="actions"><a class="btn gold" href="#kitoblar">Kitoblarni kashf etish</a><a class="btn ghost" href="${start}">Boshlash →</a></div></div>
    <div class="hero-art" aria-hidden="true">${["b06", "b01", "b14"].map((id) => `<div class="float">${cover(DB.get("books", id) || books[0])}</div>`).join("")}</div>
  </div></section>
  <div class="stats"><div class="wrap">
    ${[[books.length, "ta kitob"], [DB.all("authors").length, "nafar muallif"], [cats.length, "ta janr"], [DB.all("achievements").length, "ta yutuq"]].map(([n, l]) => `<div><b data-count="${n}">0</b>${l}</div>`).join("")}
  </div></div>
  <section class="block" id="kitoblar"><div class="wrap reveal">
    <div class="head"><div><span class="eyebrow">Saralangan asarlar</span><h2>Javondagi durdonalar</h2></div><a class="btn ghost" href="app.html#library">Butun kutubxona →</a></div>
    <div class="books">${feat.map(card).join("")}</div></div></section>
  <section class="block dark" id="janrlar"><div class="wrap reveal"><span class="eyebrow">Mashhur yo‘nalishlar</span><h2>O‘zingizga yaqin janrni tanlang</h2>
    <div class="grid">${cats.map((c) => `<button class="card genre" data-genre="${esc(c.id)}"><span>${esc(c.icon)}</span><h3>${esc(c.name)}</h3><p class="small">${esc(c.description)}</p><small>${books.filter((b) => b.category_id === c.id).length} ta kitob →</small></button>`).join("")}</div></div></section>
  <section class="block" id="qanday"><div class="wrap reveal center"><span class="eyebrow">Uch qadam</span><h2>BOOKLY qanday ishlaydi?</h2>
    <div class="grid">${[["I", "Ro‘yxatdan o‘ting", "Qiziqishlaringiz va adabiy bilimingiz bo‘yicha qisqa testdan o‘ting."], ["II", "O‘z profilingizni oling", "Kitobxonlik qiyofangiz va sizga mos asarlar ro‘yxati tayyorlanadi."], ["III", "O‘qing va o‘sing", "Kitoblarni belgilang, qayd yozing, viktorinalarda qatnashing va yutuqlar yig‘ing."]].map(([n, t, d]) => `<div class="card step"><b>${n}</b><h3>${t}</h3><p>${d}</p></div>`).join("")}</div></div></section>
  <section class="block dark" id="test"><div class="wrap promo reveal">
    <div><span class="eyebrow">Kitobxonlik testi</span><h2>Adabiyotni qanchalik bilasiz?</h2>
      <p class="lead">Boshlang‘ich, o‘rta va murakkab darajadagi viktorinalar, vaqtli rejim va natijalar tahlili.</p><a class="btn gold" href="app.html#tests">Testlarni ochish</a></div>
    <div class="card quiz-demo" style="color:var(--ink);background:var(--card)"><small>Sinab ko‘ring</small><h3 style="color:var(--brown)">${esc(q.text)}</h3>
      ${q.options.map((o, i) => `<button data-opt="${i}">${esc(o)}</button>`).join("")}<p class="small" id="demo-answer" aria-live="polite"></p></div></div></section>
  <section class="block"><div class="wrap reveal center"><span class="eyebrow">Kitobxonlar fikri</span><h2>O‘quvchi ko‘zi bilan</h2>
    <p class="small muted">Bu namoyish uchun yozilgan namunaviy fikrlar, haqiqiy foydalanuvchilar sharhi emas.</p>
    <div class="grid">${[["O‘qiyotgan kitoblarimni bir joyda kuzatish juda qulay.", "Namuna: talaba"], ["Viktorinalar darsda o‘tilgan asarlarni takrorlashga yordam beradi.", "Namuna: o‘quvchi"], ["O‘quvchilarga kitob tavsiya qilishda janrlar bo‘yicha saralash asqatadi.", "Namuna: o‘qituvchi"]].map(([t, n]) => `<div class="card"><blockquote>“${t}”</blockquote><p>— ${n}</p></div>`).join("")}</div></div></section>
  <section class="cta"><div class="wrap reveal"><h2>Keyingi sevimli kitobingiz sizni kutmoqda</h2><p class="lead">Bugun boshlang — bir sahifa ham katta yo‘lning boshlanishi.</p><a class="btn gold" href="${start}">Sayohatni boshlash</a></div></section>
  <footer><div class="wrap"><div class="foot">
    <div>${logo()}<p>Har bir kitob — yangi bir olam. O‘zbek kitobxonlari uchun adabiy kashfiyot va mutolaa platformasi.</p>
      <div class="social">${Object.keys(icons).map((k) => `<button data-social="${k}" aria-label="${k}"><svg viewBox="0 0 24 24">${icons[k]}</svg></button>`).join("")}</div></div>
    <div><h4>Sahifa</h4><a href="#kitoblar">Kitoblar</a><a href="#janrlar">Janrlar</a><a href="#qanday">Qanday ishlaydi</a><a href="#test">Test</a></div>
    <div><h4>Platforma</h4><a href="app.html#library">Kutubxona</a><a href="app.html#tests">Viktorinalar</a><a href="app.html#rating">Reyting</a><a href="app.html#ai">Bookly AI</a></div>
    <div><h4>Aloqa</h4><a href="mailto:${esc(cfg.CONTACT.email)}">${esc(cfg.CONTACT.email)}</a><p>${esc(cfg.CONTACT.phone)}<br>${esc(cfg.CONTACT.address)}</p></div>
  </div><div class="copy">© ${new Date().getFullYear()} BOOKLY. Barcha huquqlar himoyalangan.</div></div></footer>`;

  const nav = $(".nav nav"), burger = $(".burger");
  burger.onclick = () => burger.setAttribute("aria-expanded", nav.classList.toggle("open"));
  nav.onclick = () => nav.classList.remove("open");

  const openBook = (b) => UI.modal(b.title, `<div style="display:flex;gap:1.2rem;flex-wrap:wrap"><div style="width:150px">${cover(b)}</div><div style="flex:1;min-width:200px">
    <p class="muted">${esc(UI.authorName(b))} · ${esc(UI.genreName(b))} · ${esc(b.publication)}</p><p>${esc(b.description)}</p><p class="small">${esc(b.translation)}</p>
    <a class="btn" href="${u ? "app.html#book/" + encodeURIComponent(b.id) : "register.html"}">${u ? "Batafsil ochish" : "Javonga qo‘shish uchun ro‘yxatdan o‘ting"}</a></div></div>`, { wide: true });

  document.addEventListener("click", (e) => {
    const bk = e.target.closest("[data-book]"), gn = e.target.closest("[data-genre]"), so = e.target.closest("[data-social]"), op = e.target.closest("[data-opt]");
    if (bk) openBook(DB.get("books", bk.dataset.book));
    if (gn) {
      const list = books.filter((b) => b.category_id === gn.dataset.genre);
      const d = UI.modal(DB.get("categories", gn.dataset.genre).name, list.length ? `<div class="books">${list.map(card).join("")}</div>` : UI.empty("📭", "Bu janrda hozircha kitob yo‘q."), { wide: true });
      d.addEventListener("click", (ev) => { if (ev.target.closest("[data-book]")) d.close(); });
    }
    if (so) {
      const url = UI.safeUrl(cfg.SOCIAL[so.dataset.social]);
      if (url) window.open(url, "_blank", "noopener");
      else UI.toast("Namoyish loyihasi: ijtimoiy tarmoq sahifasi hali ulanmagan.", "info");
    }
    if (op) {
      const ok = Number(op.dataset.opt) === q.correct;
      $$("[data-opt]").forEach((b, i) => { b.classList.toggle("right", i === q.correct); b.classList.remove("wrong"); });
      if (!ok) op.classList.add("wrong");
      $("#demo-answer").textContent = (ok ? "To‘g‘ri! " : "Noto‘g‘ri. ") + q.explanation;
    }
  });
  UI.effects();
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
});
