# BOOKLY

**Har bir kitob — yangi bir olam.** O‘zbek kitobxonlari uchun adabiy platforma (HTML, CSS, Vanilla JS, Supabase, Groq).

## Ishga tushirish (demo rejim, sozlash shart emas)
1. ZIP faylni oching va `bookly` papkasini VS Code’da oching.
2. **Live Server** kengaytmasini o‘rnating.
3. `index.html` → o‘ng tugma → **Open with Live Server**.

| Demo hisob | Email | Parol |
|---|---|---|
| Kitobxon | talaba@bookly.uz | Talaba123! |
| Administrator | admin@bookly.uz | Admin123! |

Demo rejimda ma’lumotlar faqat shu brauzerda (localStorage) saqlanadi, administrator huquqi **faqat namoyish uchun**.
Boshlang‘ich holatga qaytarish: Sozlamalar → “Demo ma’lumotlarni tiklash”.
Internet bo‘lmasa sayt ishlaydi, faqat shriftlar zaxira shriftga almashadi.

## Taqdimot uchun ssenariy (taxminan 5 daqiqa)
1. Bosh sahifa: animatsiyalar, kitob oynasi, janrlar, mini test.
2. **Ro‘yxatdan o‘tish** → majburiy test → kitobxonlik qiyofasi va tavsiyalar.
3. Kabinet: kitobni “O‘qiyapman” deb belgilash → “+ Bugungi o‘qish” → grafik va yutuqlar.
4. Vaqtli viktorina va natija tahlili.
5. Bookly AI (demo javoblar).
6. Chiqib, administrator bilan kirish: kitob qo‘shish, sharhni tasdiqlash, e’lon chiqarish.

## Supabase’ni ulash
1. supabase.com’da loyiha yarating.
2. SQL Editor’da `supabase/schema.sql`, so‘ng `supabase/seed.sql` ni ishga tushiring.
3. Authentication → URL Configuration: Site URL va Redirect URL’ga sayt manzilini qo‘shing
   (masalan `http://127.0.0.1:5500/**`). Tez sinov uchun “Confirm email”ni vaqtincha o‘chirishingiz mumkin.
4. `js/config.js` ga `SUPABASE_URL` va **publishable** kalitni yozing (namuna: `js/config.example.js`).
5. Saytda ro‘yxatdan o‘ting, keyin SQL Editor’da o‘zingizni administrator qiling:
```sql
update public.user_roles set role = 'admin'
where user_id = (select id from public.profiles where email = 'sizning@email.uz');
```

## Groq (jonli AI)
```bash
npx supabase login
npx supabase link --project-ref LOYIHA-ID
npx supabase secrets set GROQ_API_KEY=gsk_...
npx supabase functions deploy bookly-ai --no-verify-jwt
```
`--no-verify-jwt` yangi publishable kalitlar uchun kerak; funksiya foydalanuvchini o‘zi tekshiradi.
So‘ng `js/config.js` da `AI_ENDPOINT: "https://LOYIHA-ID.supabase.co/functions/v1/bookly-ai"`.
Model nomini `GROQ_MODEL` siri orqali almashtirish mumkin (Groq modellari vaqti-vaqti bilan o‘zgaradi).

## Tuzilma
```
index, login, register, forgot, reset, onboarding, app, admin (.html)
css/   base (dizayn tizimi), landing, app
js/    config, data (namuna ma’lumot), store (demo/Supabase), ui (komponentlar),
       logic (statistika, tavsiya, reyting), landing, auth, onboarding,
       app, tests, ai, admin
supabase/  schema.sql, seed.sql, functions/bookly-ai
```

## Bilib qo‘ying (komissiya so‘rashi mumkin)
- Admin huquqi Supabase’da `user_roles` va Row Level Security orqali tekshiriladi.
- Test ballari, o‘qilgan sahifalar va yutuqlar brauzerda hisoblanadi, shuning uchun bilimdon foydalanuvchi o‘z natijasini
  soxtalashtirishi mumkin. Haqiqiy musobaqa uchun hisoblash server tomonga ko‘chirilishi kerak.
- AI so‘rovlariga chegara (rate limit) qo‘yilmagan; ommaga ochishdan oldin qo‘shing.
- Jonli rejimda hisobni to‘liq o‘chirish Supabase Dashboard’dan qilinadi; saytda bloklash mavjud.
- Reytinglar va bosh sahifadagi fikrlar namunaviy. Kitob matnlari joylanmagan; muqovalar CSS bilan chizilgan.
