// Supabase Edge Function "study": turns lesson text into a reviewer, summary, quiz and flashcards.
// Deploy: supabase functions deploy study
// Secret:  supabase secrets set ANTHROPIC_API_KEY=your-key   (never put the key in the website)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const MODEL = "claude-haiku-5-5";   // cheapest; change to "claude-sonnet-5-5" for better quality
const MONTHLY_LIMIT = 5;            // uploads per student per month
const MAX_CHARS = 40000;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const out = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const token = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    const { data: u } = await admin.auth.getUser(token);
    if (!u?.user) return out({ error: "Please sign in first." }, 401);
    if (!u.user.email_confirmed_at) return out({ error: "Please verify your email first." }, 403);
    const uid = u.user.id;

    const { data: ok } = await admin.rpc("owner_can_show", { p_owner: uid, p_type: "personal" });
    if (!ok) return out({ error: "The AI Reviewer needs an active Personal plan." }, 403);

    const start = new Date(); start.setUTCDate(1); start.setUTCHours(0, 0, 0, 0);
    const { count } = await admin.from("study_usage").select("id", { count: "exact", head: true })
      .eq("owner_id", uid).gte("created_at", start.toISOString());
    if ((count ?? 0) >= MONTHLY_LIMIT) return out({ error: `You used all ${MONTHLY_LIMIT} uploads this month.` }, 429);

    const body = await req.json();
    const text = String(body.text || "").slice(0, MAX_CHARS).trim();
    if (text.length < 200) return out({ error: "Not enough text found in that file." }, 400);

    const prompt = `You are a study assistant. From the lesson below, return ONLY valid JSON (no markdown) shaped exactly like:
{"summary":"short paragraph","reviewer":[{"topic":"...","points":["..."]}],
"quiz":[{"q":"...","choices":["A","B","C","D"],"answer":0,"why":"..."}],
"flashcards":[{"q":"...","a":"..."}]}
Make 6-10 reviewer topics, 8 quiz questions (answer = index of the right choice), and 12 flashcards. Use only the lesson's content, in the lesson's language.

LESSON:
${text}`;

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": Deno.env.get("ANTHROPIC_API_KEY")!, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: MODEL, max_tokens: 4000, messages: [{ role: "user", content: prompt }] }),
    });
    if (!r.ok) return out({ error: "The AI is busy. Try again in a minute." }, 502);
    const j = await r.json();
    const raw = (j.content?.[0]?.text || "").replace(/```json|```/g, "").trim();
    const result = JSON.parse(raw);

    await admin.from("study_usage").insert({ owner_id: uid, title: String(body.title || "").slice(0, 120) });
    return out({ ...result, left: MONTHLY_LIMIT - (count ?? 0) - 1 });
  } catch (_e) {
    return out({ error: "Something went wrong. Please try again." }, 500);
  }
});
