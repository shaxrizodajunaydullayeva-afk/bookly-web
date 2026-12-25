// Qayta ishlatiladigan interfeys komponentlari.
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s || "").toLowerCase().replace(/[‘’ʻʼ`´]/g, "'");
  const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
  const date = (iso) => { if (!iso) return "—"; const d = new Date(iso); return `${d.getDate()}-${MONTHS[d.getMonth()]}, ${d.getFullYear()}`; };
  const safeUrl = (u) => (/^(https?:\/\/|data:image\/)/i.test(u || "") ? u : "");

  const logo = (href = "index.html") => `<a class="logo" href="${href}"><span class="logo-mark">B</span><span>BOOKLY</span></a>`;

  const authorName = (b) => (DB.get("authors", b.author_id) || {}).name || "Noma’lum muallif";
  const genreName = (b) => (DB.get("categories", b.category_id) || {}).name || "Boshqa";

  function cover(b, size = "") {
    const url = safeUrl(b.cover_url);
    const color = /^#[0-9a-f]{3,8}$/i.test(b.color) ? b.color : "#30231F";
    return `<div class="cover ${size}" style="--c:${color}">
      <span class="cover-orn">❦</span><strong>${esc(b.title)}</strong><i></i><small>${esc(authorName(b))}</small>
      ${url ? `<img src="${esc(url)}" alt="${esc(b.title)} muqovasi" onerror="this.remove()">` : ""}</div>`;
  }
  const stars = (n) => `<span class="stars" title="${Number(n).toFixed(1)} / 5">${"★".repeat(Math.round(n))}<em>${"★".repeat(5 - Math.round(n))}</em></span>`;
  const bar = (value, max, label = "") => {
    const p = max ? Math.min(100, Math.round((value / max) * 100)) : 0;
    return `<div class="progress" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(label || "Jarayon")}"><span style="--w:${p}%"></span></div>`;
  };
  const chart = (items, unit = "") => {
    const max = Math.max(1, ...items.map((i) => i.value));
    return `<div class="chart">${items.map((i) => `<div class="col" title="${esc(i.label)}: ${i.value} ${unit}">
      <b>${i.value || ""}</b><span style="--h:${(i.value / max) * 100}%"></span><small>${esc(i.label)}</small></div>`).join("")}</div>`;
  };
  const empty = (icon, text, action = "") => `<div class="empty"><div>${icon}</div><p>${esc(text)}</p>${action}</div>`;
  const avatar = (p, cls = "") => {
    const url = safeUrl(p.avatar_url);
    const initials = (p.full_name || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
    return url ? `<img class="avatar ${cls}" src="${esc(url)}" alt="${esc(p.full_name)}">` : `<span class="avatar ${cls}">${esc(initials)}</span>`;
  };

  function toast(message, type = "ok") {
    let box = $("#toasts");
    if (!box) { box = document.createElement("div"); box.id = "toasts"; box.setAttribute("aria-live", "polite"); document.body.appendChild(box); }
    const t = document.createElement("div");
    t.className = "toast " + type;
    t.textContent = (type === "error" ? "⚠ " : type === "info" ? "ℹ " : "✓ ") + message;
    box.appendChild(t);
    setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 300); }, 3800);
  }

  function modal(title, html, { wide = false } = {}) {
    const d = document.createElement("dialog");
    d.className = "modal" + (wide ? " wide" : "");
    d.innerHTML = `<header><h3>${esc(title)}</h3><button class="icon-btn" data-close aria-label="Yopish">✕</button></header><div class="modal-body">${html}</div>`;
    document.body.appendChild(d);
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
    d.addEventListener("close", () => d.remove());
    d.showModal();
    return d;
  }
  function confirmBox(text, yes = "Ha, davom etish") {
    return new Promise((resolve) => {
      let ok = false;
      const d = modal("Tasdiqlang", `<p>${esc(text)}</p><div class="actions end"><button class="btn ghost" data-close>Bekor qilish</button><button class="btn danger" data-yes>${esc(yes)}</button></div>`);
      $("[data-yes]", d).onclick = () => { ok = true; d.close(); };
      d.addEventListener("close", () => resolve(ok));
    });
  }

  // Xatolarni ushlab, foydalanuvchiga o'zbekcha ko'rsatadi; tugmani vaqtincha bloklaydi.
  async function run(fn, button) {
    if (button) { button.disabled = true; button.classList.add("loading"); }
    try { return await fn(); }
    catch (e) { toast(e.message || "Kutilmagan xato yuz berdi.", "error"); }
    finally { if (button) { button.disabled = false; button.classList.remove("loading"); } }
  }

  function reveal(root = document) {
    const els = $$(".reveal:not(.in)", root);
    if (!("IntersectionObserver" in window)) return els.forEach((e) => e.classList.add("in"));
    const io = new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: 0.08 });
    els.forEach((e) => io.observe(e));
  }
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("calm");
  function counters(root = document) {
    $$("[data-count]", root).forEach((el) => {
      const target = Number(el.dataset.count);
      if (reduced()) return (el.textContent = target);
      const io = new IntersectionObserver(([x]) => {
        if (!x.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const step = (now) => { const k = Math.min(1, (now - start) / 1400); el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      });
      io.observe(el);
    });
  }
  function tilt(root = document) {
    if (reduced() || !matchMedia("(hover: hover)").matches) return;
    $$(".tilt", root).forEach((el) => {
      el.onmousemove = (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `perspective(800px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 9}deg) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 9}deg) translateY(-4px)`;
      };
      el.onmouseleave = () => (el.style.transform = "");
    });
  }
  const effects = (root) => { reveal(root); counters(root); tilt(root); };

  try { if (localStorage.getItem("bookly_calm") === "1") document.documentElement.classList.add("calm"); } catch { /* xotira yopiq */ }

  // Ma'lumot yuklanmasa, sahifa bo'sh qolmasin.
  async function boot(fn) {
    try { await DB.init(); await fn(); }
    catch (e) {
      console.warn(e);
      document.body.innerHTML = `<div class="empty fatal"><div>📕</div><h2>Sahifani yuklab bo‘lmadi</h2><p>${esc(e.message)}</p><button class="btn" onclick="location.reload()">Qayta urinish</button></div>`;
    }
  }

  window.UI = { $, $$, esc, norm, date, logo, cover, stars, bar, chart, empty, avatar, toast, modal, confirmBox, run, effects, boot, authorName, genreName, safeUrl };
})();
