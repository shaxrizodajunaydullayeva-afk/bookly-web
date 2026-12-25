UI.boot(() => {
  const { $, esc, logo, run, toast } = UI;
  const page = document.body.className.replace("page-", "");
  const destination = () => (DB.isAdmin() ? "admin.html" : DB.user().onboarding_done ? "app.html" : "onboarding.html");
  if (DB.user() && (page === "login" || page === "register")) return location.replace(destination());

  const field = (name, label, type, extra = "") => `<label class="field">${label}<input name="${name}" type="${type}" required ${extra}><span class="field-error" data-err="${name}"></span></label>`;
  const passwords = field("password", "Parol", "password", 'autocomplete="new-password"') + field("confirm", "Parolni tasdiqlang", "password", 'autocomplete="new-password"');
  const demo = !DB.live;
  const views = {
    login: { title: "Xush kelibsiz", button: "Kirish", fields: field("email", "Email", "email", 'autocomplete="email"') + field("password", "Parol", "password", 'autocomplete="current-password"'),
      foot: `<p><a href="forgot.html">Parolni unutdingizmi?</a></p><p>Hisobingiz yo‘qmi? <a href="register.html">Ro‘yxatdan o‘ting</a></p>
      ${demo ? `<div class="note"><span class="demo-flag">DEMO REJIM</span><br>Ma’lumotlar faqat shu brauzerda saqlanadi.<div class="actions" style="margin-top:.6rem"><button type="button" class="btn sm ghost" data-demo="talaba@bookly.uz|Talaba123!">Demo foydalanuvchi</button><button type="button" class="btn sm ghost" data-demo="admin@bookly.uz|Admin123!">Demo administrator</button></div><p class="small" style="margin:.5rem 0 0">Demo administrator huquqlari faqat namoyish uchun; haqiqiy himoya Supabase rejimida ishlaydi.</p></div>` : ""}` },
    register: { title: "Hisob yarating", button: "Ro‘yxatdan o‘tish", fields: field("name", "To‘liq ism", "text", 'autocomplete="name"') + field("email", "Email", "email", 'autocomplete="email"') + passwords,
      foot: `<p>Hisobingiz bormi? <a href="login.html">Kiring</a></p>` },
    forgot: { title: "Parolni tiklash", button: demo ? "Parolni yangilash" : "Tiklash havolasini yuborish", fields: (demo ? `<div class="note"><span class="demo-flag">DEMO REJIM</span> Email yuborilmaydi. Emailni kiriting va yangi parolni shu yerda o‘rnating.</div>` : "") + field("email", "Email", "email") + (demo ? passwords : ""),
      foot: `<p><a href="login.html">← Kirish sahifasiga</a></p>` },
    reset: { title: "Yangi parol", button: "Saqlash", fields: passwords, foot: `<p><a href="login.html">← Kirish sahifasiga</a></p>` }
  };
  const v = views[page];
  $("#root").innerHTML = `<div class="auth"><aside>${logo()}<div><h2>Har bir kitob — yangi bir olam.</h2><p class="lead">O‘qing, kashf eting va o‘z adabiy yo‘lingizni yarating.</p></div><small>© ${new Date().getFullYear()} BOOKLY</small></aside>
    <main><div class="panel"><span class="eyebrow">BOOKLY</span><h1>${v.title}</h1><form novalidate>${v.fields}<button class="btn block" type="submit">${v.button}</button></form><div id="result"></div>${v.foot}</div></main></div>`;

  const form = $("form");
  function validate(data) {
    const errors = {};
    if ("name" in data && data.name.trim().length < 3) errors.name = "Ismingizni to‘liq kiriting (kamida 3 harf).";
    if ("email" in data && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) errors.email = "To‘g‘ri email manzil kiriting.";
    if ("password" in data) {
      if (!data.password) errors.password = "Parolni kiriting.";
      else if (page !== "login" && (data.password.length < 8 || !/\d/.test(data.password) || !/[a-zA-Z]/.test(data.password))) errors.password = "Kamida 8 belgi, harf va raqam bo‘lsin.";
    }
    if ("confirm" in data && data.confirm !== data.password) errors.confirm = "Parollar mos kelmadi.";
    form.querySelectorAll("[data-err]").forEach((el) => (el.textContent = errors[el.dataset.err] || ""));
    return !Object.keys(errors).length;
  }

  form.onsubmit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!validate(data)) return;
    run(async () => {
      if (page === "login") {
        await DB.signIn(data.email, data.password);
        const next = new URLSearchParams(location.search).get("next");
        location.href = next && /^(app|admin)\.html(#[\w/-]*)?$/.test(next) && DB.user().onboarding_done ? next : destination();
      } else if (page === "register") {
        const r = await DB.signUp(data.name.trim(), data.email, data.password);
        if (r.needsConfirm) $("#result").innerHTML = `<p class="note">${esc(data.email)} manziliga tasdiqlash havolasi yuborildi. Havolani bosib, testni boshlang.</p>`;
        else location.href = "onboarding.html";
      } else if (page === "forgot" && !demo) {
        await DB.requestReset(data.email.trim());
        $("#result").innerHTML = `<p class="note">Agar bu email ro‘yxatdan o‘tgan bo‘lsa, tiklash havolasi yuboriladi.</p>`;
      } else {
        if (page === "forgot") await DB.demoReset(data.email, data.password);
        else {
          if (!DB.user()) throw new Error("Havola eskirgan. Parolni tiklashni qaytadan so‘rang.");
          await DB.updatePassword(data.password);
        }
        toast("Parol yangilandi.");
        setTimeout(() => (location.href = "login.html"), 1200);
      }
    }, form.querySelector("[type=submit]"));
  };
  document.querySelectorAll("[data-demo]").forEach((b) => (b.onclick = () => {
    const [email, password] = b.dataset.demo.split("|");
    form.email.value = email; form.password.value = password;
    form.requestSubmit();
  }));
});
