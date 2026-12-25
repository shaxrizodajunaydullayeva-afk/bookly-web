// BOOKLY sozlamalari. Bo'sh qolsa, sayt avtomatik DEMO REJIMDA ishlaydi.
// Bu yerga FAQAT ommaviy (publishable) kalit yoziladi.
// "secret", "service_role" va Groq kalitlarini hech qachon shu faylga yozmang.
window.BOOKLY_CONFIG = {
  SUPABASE_URL: "",              // masalan: https://abcd.supabase.co
  SUPABASE_PUBLISHABLE_KEY: "",  // sb_publishable_...
  AI_ENDPOINT: "",               // masalan: https://abcd.supabase.co/functions/v1/bookly-ai
  CONTACT: { email: "info@bookly.example", phone: "+998 (__) ___-__-__", address: "Toshkent, O‘zbekiston" },
  SOCIAL: { telegram: "", instagram: "", youtube: "" }
};
