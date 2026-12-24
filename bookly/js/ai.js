// Bookly AI: endpoint bo'lsa — Groq (server orqali), bo'lmasa — tayyor demo javoblar.
(function () {
  const { $, $$, esc, norm } = UI;
  const endpoint = () => (window.BOOKLY_CONFIG.AI_ENDPOINT || "").trim();
  const isLive = () => !!endpoint() && DB.live;
  let history = [];

  const CONCEPTS = {
    "roman": "Roman — ko‘p qahramonli, keng voqealar va inson taqdirini chuqur yorituvchi yirik nasriy janr. Misol: “O‘tkan kunlar”.",
    "qissa": "Qissa — hajm va qamrov jihatidan hikoya bilan roman orasidagi nasriy janr. Misol: “Oq kema”.",
    "hikoya": "Hikoya — odatda bitta voqea atrofida qurilgan kichik nasriy asar.",
    "g'azal": "G‘azal — baytlardan tuzilgan lirik she’r janri. Birinchi bayt matla, oxirgisi maqta deyiladi.",
    "ruboiy": "Ruboiy — to‘rt misrali, odatda falsafiy fikrni ixcham ifodalovchi she’r.",
    "doston": "Doston — voqeabandlikka ega yirik she’riy yoki aralash asar. “Xamsa” beshta dostondan iborat.",
    "metafora": "Metafora — o‘xshashlikka asoslanib, bir narsaning nomi yoki belgisini boshqasiga ko‘chirish.",
    "tashbeh": "Tashbeh — o‘xshatish san’ati.",
    "syujet": "Syujet — asardagi voqealar rivoji: ekspozitsiya, tugun, rivoj, kulminatsiya va yechim.",
    "distopiya": "Distopiya — erkinlik bo‘g‘ilgan, qo‘rqinchli kelajak jamiyatini tasvirlovchi asar. Misol: “1984”."
  };

  function demoReply(text) {
    const t = norm(text), books = DB.all("books");
    const line = (b) => `• ${b.title} — ${UI.authorName(b)}`;
    const book = books.find((b) => t.includes(norm(b.title)));
    if (book) return `“${book.title}” (${UI.authorName(book)}, ${book.publication}).\n${book.description}\nJanr: ${UI.genreName(book)}.`;
    const author = DB.all("authors").find((a) => norm(a.name).split(" ").some((w) => w.length > 4 && t.includes(w)));
    if (author) { const own = books.filter((b) => b.author_id === author.id); return `${author.name}. ${author.bio}\n${own.length ? "Kutubxonadagi asarlari:\n" + own.map(line).join("\n") : ""}`; }
    const genre = DB.all("categories").find((c) => norm(c.name).split(/[ -]/).some((w) => w.length > 4 && t.includes(w.slice(0, 6))));
    if (genre) return `${genre.name}: ${genre.description}.\n${books.filter((b) => b.category_id === genre.id).map(line).join("\n") || "Hozircha bu janrda kitob yo‘q."}`;
    const concept = Object.keys(CONCEPTS).find((k) => t.includes(k));
    if (concept) return CONCEPTS[concept];
    if (/tavsiya|nima o'qi|maslahat|kitob ber|taklif/.test(t)) return "Qiziqishlaringizga qarab:\n" + Logic.recommend(DB.user().id, null, 4).map(line).join("\n");
    if (/salom|assalom/.test(t)) return "Assalomu alaykum! Kitob tavsiyasi, janr, muallif yoki adabiy atama haqida so‘rang.";
    return "Demo rejimda men faqat tayyor javoblarni bera olaman. Sinab ko‘ring: “Kitob tavsiya qil”, “Sarguzasht kitoblari”, “Navoiy haqida”, “Metafora nima?”.";
  }

  async function liveReply() {
    const res = await fetch(endpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: window.BOOKLY_CONFIG.SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + (await DB.accessToken()) },
      body: JSON.stringify({ messages: history.slice(-10).map(({ role, content }) => ({ role, content })) })
    });
    if (!res.ok) throw new Error("AI xizmati javob bermadi (" + res.status + ").");
    return (await res.json()).reply;
  }

  function draw(typing) {
    const box = $("#msgs");
    if (!box) return;
    box.innerHTML = `<div class="msg"><small>Bookly AI ${isLive() ? "" : "· demo"}</small>Salom! Adabiyot haqida nimani bilmoqchisiz?</div>` +
      history.map((m) => `<div class="msg ${m.role === "user" ? "user" : ""}">${m.role === "user" ? "" : `<small>${esc(m.label)}</small>`}${esc(m.content)}</div>`).join("") +
      (typing ? '<div class="msg"><small>Bookly AI</small>Yozmoqda…</div>' : "");
    box.scrollTop = box.scrollHeight;
  }

  let busy = false;
  async function ask(text) {
    if (busy || !text.trim()) return;
    busy = true;
    history.push({ role: "user", content: text.trim() });
    draw(true);
    try {
      if (isLive()) history.push({ role: "assistant", content: await liveReply(), label: "Bookly AI · jonli javob (xato qilishi mumkin)" });
      else {
        await new Promise((r) => setTimeout(r, 450));
        history.push({ role: "assistant", content: demoReply(text), label: "Demo javob — jonli AI emas" });
      }
    } catch (e) {
      history.push({ role: "assistant", content: demoReply(text), label: "AI bilan aloqa yo‘q. Quyidagisi tayyor demo javob." });
      UI.toast(e.message, "error");
    }
    busy = false;
    draw();
  }

  App.Views.ai = () => {
    $("#view").innerHTML = App.head("Adabiy suhbatdosh", "Bookly AI", isLive() ? '<span class="tag ok">Groq orqali ulangan</span>' : '<span class="demo-flag">DEMO: TAYYOR JAVOBLAR</span>') +
      `<div class="card chat"><div class="msgs" id="msgs" aria-live="polite"></div>
      <div class="suggest">${["Kitob tavsiya qil", "Sarguzasht kitoblari", "Navoiy haqida", "Metafora nima?", "“O‘tkan kunlar” haqida"].map((s) => `<button class="btn sm ghost">${s}</button>`).join("")}<button class="btn sm ghost" id="clear">🗑 Tozalash</button></div>
      <form><input name="q" maxlength="500" placeholder="Savolingizni yozing…" aria-label="Savol" autocomplete="off"><button class="btn">Yuborish</button></form></div>`;
    $$(".suggest button:not(#clear)").forEach((b) => (b.onclick = () => ask(b.textContent)));
    $("#clear").onclick = () => { history = []; draw(); UI.toast("Suhbat tozalandi."); };
    $(".chat form").onsubmit = (e) => { e.preventDefault(); const v = e.target.q.value; if (!v.trim()) return UI.toast("Avval savol yozing.", "info"); e.target.reset(); ask(v); };
    draw();
  };
})();
