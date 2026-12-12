// Supabase Edge Function "paymongo-webhook": PayMongo calls this when a checkout is paid.
// Deploy WITHOUT JWT check:  supabase functions deploy paymongo-webhook --no-verify-jwt
// Secret: PAYMONGO_WEBHOOK_SECRET  (the whsk_... shown when you create the webhook)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function validSignature(raw: string, header: string, secret: string) {
  const p = Object.fromEntries(header.split(",").map((s) => { const i = s.indexOf("="); return [s.slice(0, i).trim(), s.slice(i + 1).trim()]; }));
  if (!p.t) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mine = hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${p.t}.${raw}`)));
  const theirs = (JSON.parse(raw)?.data?.attributes?.livemode ? p.li : p.te) || "";
  if (mine.length !== theirs.length) return false;
  let d = 0; for (let i = 0; i < mine.length; i++) d |= mine.charCodeAt(i) ^ theirs.charCodeAt(i);   // constant-time compare
  return d === 0;
}

Deno.serve(async (req) => {
  const raw = await req.text();
  try {
    if (!(await validSignature(raw, req.headers.get("Paymongo-Signature") || "", Deno.env.get("PAYMONGO_WEBHOOK_SECRET")!))) return new Response("bad signature", { status: 400 });
    const ev = JSON.parse(raw)?.data?.attributes;
    if (ev?.type !== "checkout_session.payment.paid") return new Response("ignored");   // other events: just say OK
    const checkoutId = ev.data?.id;
    if (!checkoutId) return new Response("no id", { status: 400 });

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: row } = await admin.from("payments").select("amount").eq("checkout_id", checkoutId).maybeSingle();
    if (!row) return new Response("unknown checkout", { status: 400 });
    // Safety: the amount PayMongo collected must cover the price we expected
    const paid = ev.data?.attributes?.payments?.[0]?.attributes?.amount;
    if (typeof paid === "number" && paid < row.amount * 100) return new Response("amount too low", { status: 400 });

    const { error } = await admin.rpc("apply_payment", { p_checkout: checkoutId });
    if (error) return new Response("db error", { status: 500 });   // PayMongo will retry
    return new Response("ok");
  } catch (_e) {
    return new Response("error", { status: 500 });
  }
});
