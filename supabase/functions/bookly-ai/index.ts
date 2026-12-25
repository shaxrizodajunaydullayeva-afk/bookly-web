// Bookly AI: Groq kaliti faqat shu yerda (server tomonda) turadi.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") ?? "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const keys = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
const publicKey = keys ? JSON.parse(keys).default : Deno.env.get("SUPABASE_ANON_KEY");

const SYSTEM = `Sen "Bookly AI" — adabiyot bo'yicha yordamchisan. Faqat o'zbek tilida (lotin yozuvida) javob ber.
Kitoblar, mualliflar, janrlar va adabiy tushunchalar haqida qisqa va aniq gapir.
Ishonchsiz bo'lsang, buni ochiq ayt. Mualliflik huquqi bilan himoyalangan asarlar matnini ko'chirib berma.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Faqat POST" }, 405);

  // Faqat tizimga kirgan foydalanuvchilar
  const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, publicKey!);
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return json({ error: "Avval tizimga kiring" }, 401);

  const apiKey = Deno.env.get("GROQ_API_KEY");
  if (!apiKey) return json({ error: "GROQ_API_KEY sozlanmagan" }, 503);

  const body = await req.json().catch(() => null);
  if (!Array.isArray(body?.messages)) return json({ error: "Noto'g'ri so'rov" }, 400);
  const messages = body.messages.slice(-10).map((m: { role?: string; content?: unknown }) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: String(m.content ?? "").slice(0, 1000),
  }));

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: Deno.env.get("GROQ_MODEL") ?? "openai/gpt-oss-120b",
      messages: [{ role: "system", content: SYSTEM }, ...messages],
      max_completion_tokens: 1500,
    }),
  });
  if (!res.ok) return json({ error: "AI xizmati vaqtincha ishlamayapti" }, 502);
  const out = await res.json();
  return json({ reply: out.choices?.[0]?.message?.content ?? "Javob olinmadi." });
});
