// Supabase Edge Function: send-verify
// Emails a 6-digit code so a buyer can prove their Gmail address is theirs.
// Called from the browser (activate.html) with the normal public key.
// Secrets needed (you already set these for send-code): GMAIL_USER, GMAIL_APP_PASSWORD
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const GMAIL = /^[a-z0-9._%+\-]+@(gmail|googlemail)\.com$/;
const COOLDOWN_S = 60;          // one code per address per minute
const HOURLY_CAP = 150;         // protects your Gmail sending limit
const EXPIRES_MIN = 10;

async function sha256Hex(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);

  let email = "";
  try { email = String((await req.json()).email || "").trim().toLowerCase(); } catch { /* fall through */ }
  if (!GMAIL.test(email)) return json({ error: "bad_email" }, 400);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // per-address cooldown
  const { data: prev } = await db.from("email_verifications").select("created_at").eq("email", email).maybeSingle();
  if (prev) {
    const age = (Date.now() - new Date(prev.created_at).getTime()) / 1000;
    if (age < COOLDOWN_S) return json({ error: "wait", retry: Math.ceil(COOLDOWN_S - age) }, 429);
  }
  // overall hourly cap
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { count } = await db.from("email_verifications").select("email", { count: "exact", head: true }).gte("created_at", since);
  if ((count ?? 0) >= HOURLY_CAP) return json({ error: "busy" }, 429);

  // 6-digit code
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000;
  const code = String(n).padStart(6, "0");

  const { error: dbErr } = await db.from("email_verifications").upsert({
    email,
    code_hash: await sha256Hex(`${email}:${code}`),
    attempts: 0,
    verified_at: null,
    created_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + EXPIRES_MIN * 60_000).toISOString(),
  });
  if (dbErr) return json({ error: "db" }, 500);

  const user = Deno.env.get("GMAIL_USER")!;
  const text =
`Your TapNext verification code is ${code}

It expires in ${EXPIRES_MIN} minutes. If you didn't ask for this, you can ignore this email.

TapNext`;
  const html =
`<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#141416">
<h2 style="margin:0 0 12px">Verify your email</h2>
<p>Enter this code on the TapNext page:</p>
<p style="font-size:30px;font-weight:700;letter-spacing:8px;background:#F7F7F8;border-radius:12px;padding:16px;text-align:center">${code}</p>
<p style="color:#6B6B73;font-size:12px">It expires in ${EXPIRES_MIN} minutes. If you didn't ask for this, you can ignore this email.</p></div>`;

  const client = new SMTPClient({
    connection: { hostname: "smtp.gmail.com", port: 465, tls: true,
      auth: { username: user, password: Deno.env.get("GMAIL_APP_PASSWORD")! } },
  });
  try {
    await client.send({ from: `TapNext <${user}>`, to: email, subject: `${code} is your TapNext verification code`, content: text, html });
  } catch {
    await db.from("email_verifications").delete().eq("email", email);   // let them retry right away
    return json({ error: "send_failed" }, 500);
  } finally {
    try { await client.close(); } catch { /* ignore */ }
  }
  return json({ ok: true });
});
