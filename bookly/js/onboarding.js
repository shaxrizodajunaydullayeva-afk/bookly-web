UI.boot(() => {
  const { $, esc, logo, cover, run } = UI;
  const u = DB.user();
  if (!u) return location.replace("login.html");
  const retake = u.onboarding_done;
  const questions = [...DB.all("assessment_questions")].sort((a, b) => a.sort - b.sort);
  if (!questions.length) throw new Error("Test savollari topilmadi. supabase/seed.sql faylini ishga tushiring.");
  const same = (list) => list.map((x) => [x, x]);
  const steps = [
    ["genres", "Qaysi janrlar sizga yoqadi?", DB.all("categories").map((c) => [c.id, c.icon + " " + c.name])],
    ["uzbek", "O‘zbek adabiyotiga qiziqishingiz qanday?", same(["Juda qiziqaman", "Mumtoz asarlarga", "Zamonaviy asarlarga", "Unchalik emas"])],
    ["world", "Jahon adabiyotiga qiziqishingiz qanday?", same(["Juda qiziqaman", "Rus adabiyotiga", "Yevropa va Amerikaga", "Unchalik emas"])],
    ["themes", "Qaysi mavzular sizni o‘ziga tortadi?", same(["muhabbat", "tarix", "vatan", "oila", "adolat", "sarguzasht", "hikmat", "o‘zlikni anglash", "jamiyat", "safar", "hazil", "iroda", "vijdon", "erkinlik"])],
    ["authors", "Sevimli yoki qiziqtirgan mualliflar?", DB.all("authors").slice(0, 16).map((a) => [a.id, a.name])],
    ["styles", "Qaysi uslub sizga yaqin?", same(["Mumtoz uslub", "Tarixiy tasvir", "Psixologik tahlil", "Sodda va zamonaviy", "Ramziy va falsafiy", "Hazil va yengil ohang"])],
    ["habits", "Kitob o‘qish odatlaringiz?", same(["Har kuni o‘qiyman", "Haftada bir necha marta", "Dam olish kunlari", "Endi boshlayapman", "Kechqurun o‘qiyman", "Yo‘lda o‘qiyman"])],
    ["types", "Qanday kitob turlarini afzal ko‘rasiz?", same(["Qog‘oz kitob", "Elektron kitob", "Audiokitob", "Qisqa hikoyalar", "Yirik romanlar", "She’riy to‘plamlar"])]
  ];
  let step = -1, q = 0;
  const interests = {}, answers = {};
  const total = steps.length + questions.length;

  $("#root").innerHTML = `<div class="sheet"><div class="actions" style="justify-content:space-between">${logo()}
    ${retake ? '<a href="app.html">← Kabinetga qaytish</a>' : '<button class="link-btn" id="exit">Chiqish</button>'}</div><div id="stage"></div></div>`;
  const stage = $("#stage");
  const exit = $("#exit");
  if (exit) exit.onclick = async () => { await DB.signOut(); location.href = "index.html"; };
  const progress = (n) => `<p class="small muted" style="margin:1.5rem 0 .4rem">${n + 1} / ${total} qadam</p>${UI.bar(n + 1, total, "Test jarayoni")}`;

  function intro() {
    stage.innerHTML = `<div class="slide center"><div class="seal">📖</div><h1>${retake ? "Testni qayta topshirish" : `Salom, ${esc(u.full_name.split(" ")[0])}!`}</h1>
      <p class="lead">Kabinetga kirishdan oldin ikki qismli qisqa testdan o‘ting:<br><b>A.</b> qiziqishlaringiz (${steps.length} savol) · <b>B.</b> adabiy bilim (${questions.length} savol).</p>
      <p class="small muted">Natija — o‘yin tarzidagi kitobxonlik tavsifi. U ilmiy yoki psixologik tashxis ham, aql darajasi o‘lchovi ham emas.</p>
      <button class="btn" id="go">Testni boshlash →</button></div>`;
    $("#go").onclick = () => { step = 0; render(); };
  }

  function render() {
    const isInterest = step < steps.length;
    q = step - steps.length;
    const [key, title, options] = isInterest ? steps[step] : [null, questions[q].text, questions[q].options.map((o, i) => [i, o])];
    const chosen = isInterest ? interests[key] || [] : [answers[questions[q].id]];
    stage.innerHTML = `${progress(step)}<div class="slide"><span class="eyebrow" style="margin-top:1.5rem">${isInterest ? "A qism · Qiziqishlar · bir nechtasini tanlash mumkin" : "B qism · Adabiy bilim · bitta javob"}</span>
      <h2>${esc(title)}</h2><div class="choices">${options.map(([v, label]) => `<button class="choice ${chosen.includes(v) ? "on" : ""}" aria-pressed="${chosen.includes(v)}" data-v="${esc(v)}">${esc(label)}</button>`).join("")}</div></div>
      <div class="actions" style="justify-content:space-between"><button class="btn ghost" id="prev">← Oldingi</button><button class="btn" id="next" ${chosen.length && chosen[0] !== undefined ? "" : "disabled"}>${step === total - 1 ? "Natijani ko‘rish" : "Keyingi →"}</button></div>`;
    stage.querySelectorAll(".choice").forEach((b) => (b.onclick = () => {
      if (isInterest) {
        const set = new Set(interests[key] || []);
        set.has(b.dataset.v) ? set.delete(b.dataset.v) : set.add(b.dataset.v);
        interests[key] = [...set];
        b.classList.toggle("on", set.has(b.dataset.v));
        b.setAttribute("aria-pressed", set.has(b.dataset.v));
        $("#next").disabled = !set.size;
      } else {
        answers[questions[q].id] = Number(b.dataset.v);
        stage.querySelectorAll(".choice").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
        $("#next").disabled = false;
      }
    }));
    $("#prev").onclick = () => { step--; step < 0 ? intro() : render(); };
    $("#next").onclick = (e) => { if (step < total - 1) { step++; render(); } else finish(e.target); };
  }

  function finish(button) {
    run(async () => {
      const score = questions.filter((x) => answers[x.id] === x.correct).length;
      const identity = Logic.identity(interests);
      const recs = Logic.recommend(u.id, interests, 4);
      if (DB.get("user_interests", u.id)) await DB.update("user_interests", u.id, { data: interests });
      else await DB.insert("user_interests", { user_id: u.id, data: interests });
      const a = await DB.insert("reading_assessments", { user_id: u.id, score, total: questions.length, identity: identity.name, interests, recommendations: recs.map((b) => b.id) });
      for (const x of questions) await DB.insert("assessment_answers", { assessment_id: a.id, user_id: u.id, question_id: x.id, selected: answers[x.id], is_correct: answers[x.id] === x.correct });
      await DB.update("profiles", u.id, { onboarding_done: true, reading_identity: identity.name });
      await Logic.syncAchievements();
      result(score, identity, recs);
    }, button);
  }

  function result(score, identity, recs) {
    const level = score / questions.length >= 0.75 ? "Adabiy bilimingiz mustahkam — murakkab viktorinalarni sinab ko‘ring." : score / questions.length >= 0.45 ? "Yaxshi asos bor — o‘rta darajadagi viktorinalar sizga mos." : "Ajoyib boshlanish — boshlang‘ich viktorinalardan yo‘lga chiqing.";
    stage.innerHTML = `<div class="slide"><div class="center" style="margin-top:2rem"><div class="seal">${identity.icon}</div><span class="eyebrow">Sizning kitobxonlik qiyofangiz</span><h1>${esc(identity.name)}</h1><p class="lead">${esc(identity.text)}</p>
      <h2>Bilim natijasi: ${score} / ${questions.length}</h2>${UI.bar(score, questions.length, "Bilim natijasi")}<p style="margin-top:.8rem">${level}</p><p class="small muted">Bu natija ko‘ngilochar tavsiya bo‘lib, ilmiy baholash emas.</p></div>
      <h3>Sizga tavsiya etamiz</h3><div class="books">${recs.map((b) => `<a class="book" href="app.html#book/${esc(b.id)}">${cover(b)}<h4>${esc(b.title)}</h4><small>${esc(UI.authorName(b))}</small></a>`).join("")}</div>
      <h3 style="margin-top:2rem">Javoblar tahlili</h3>${questions.map((x, i) => { const ok = answers[x.id] === x.correct; return `<div class="review ${ok ? "" : "bad"}"><b>${i + 1}. ${esc(x.text)}</b><br>${ok ? "✓ To‘g‘ri" : "✗ Noto‘g‘ri"} — sizning javobingiz: ${esc(x.options[answers[x.id]])}${ok ? "" : `<br>To‘g‘ri javob: <b>${esc(x.options[x.correct])}</b>`}<br><span class="small muted">${esc(x.explanation)}</span></div>`; }).join("")}
      <div class="center"><a class="btn" href="app.html">Kabinetga o‘tish →</a></div></div>`;
    window.scrollTo({ top: 0 });
  }
  intro();
});
