// Supabase Edge Function "card-login": log in with card code + password.
// Deploy with "Verify JWT" OFF. The owner's email is never sent to the browser.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const out = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });
const opts = { auth: { persistSession: false } };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const wrong = () => out({ error: "wrong" }, 401);   // same answer for a bad code or a bad password
  try {
    const { code, password } = await req.json();
    const url = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, opts);
    const { data: card } = await admin.from("cards").select("owner_id")
      .eq("activation_code", String(code || "").trim().toUpperCase()).maybeSingle();
    if (!card?.owner_id) return wrong();
    const { data: u } = await admin.auth.admin.getUserById(card.owner_id);
    if (!u?.user?.email) return wrong();
    const anon = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, opts);
    const { data, error } = await anon.auth.signInWithPassword({ email: u.user.email, password: String(password || "") });
    if (error || !data.session) return wrong();
    return out({ access_token: data.session.access_token, refresh_token: data.session.refresh_token });
  } catch (_e) {
    return out({ error: "server" }, 500);
  }
});
