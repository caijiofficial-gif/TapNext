// Supabase Edge Function: send-code
// Emails the Activation Code to the customer from YOUR Gmail.
// Secrets needed: SEND_SECRET, GMAIL_USER, GMAIL_APP_PASSWORD   (optional: SITE_URL)
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const esc = (s: string) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

Deno.serve(async (req) => {
  if (req.headers.get("x-send-secret") !== Deno.env.get("SEND_SECRET") || !Deno.env.get("SEND_SECRET")) {
    return new Response("forbidden", { status: 403 });
  }
  const { email, code, plan, name } = await req.json();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email || "") || !code) return new Response("bad request", { status: 400 });

  const user = Deno.env.get("GMAIL_USER")!;
  const site = (Deno.env.get("SITE_URL") || "").replace(/\/$/, "");
  const planName = plan === "professional" ? "Professional" : "Personal";
  const link = site ? `${site}/activate.html?plan=${plan}` : "";

  const text =
`Hi ${name || "there"},

Your TapNext payment is confirmed.

Your ${planName} Activation Code: ${code}

Create your account with this code, using this same email (${email}).${link ? "\n" + link : ""}

Thank you,
TapNext`;
  const html =
`<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#141416">
<h2 style="margin:0 0 12px">Your payment is confirmed</h2>
<p>Hi ${esc(name || "there")}, here is your ${planName} Activation Code:</p>
<p style="font-size:24px;font-weight:700;letter-spacing:1px;background:#F7F7F8;border-radius:12px;padding:16px;text-align:center">${esc(code)}</p>
<p>Create your account with this code, using this same email (<b>${esc(email)}</b>).</p>
${link ? `<p><a href="${esc(link)}" style="display:inline-block;background:#0E0E10;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px">Create my account</a></p>` : ""}
<p style="color:#6B6B73;font-size:12px">TapNext</p></div>`;

  const client = new SMTPClient({
    connection: { hostname: "smtp.gmail.com", port: 465, tls: true,
      auth: { username: user, password: Deno.env.get("GMAIL_APP_PASSWORD")! } },
  });
  try {
    await client.send({ from: `TapNext <${user}>`, to: email, subject: "Your TapNext Activation Code", content: text, html });
  } catch (e) {
    return new Response("send failed: " + String(e), { status: 500 });
  } finally {
    try { await client.close(); } catch { /* ignore */ }
  }
  return new Response("sent");
});
