// Supabase Edge Function "create-checkout": makes a PayMongo checkout page for the signed-in customer.
// Secrets: PAYMONGO_SECRET_KEY, SITE_URL (e.g. https://tapnext-sigma.vercel.app)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

// Prices live here (the server decides the amount, never the browser). Keep in sync with subscribe.js.
const PRICES: Record<string, Record<string, number>> = {
  personal: { "1m": 19, "3m": 45, "12m": 169 },
  professional: { "1m": 29, "3m": 75, "12m": 265 },
};
const NAMES: Record<string, string> = { personal: "Personal", professional: "Professional" };
const TERMS: Record<string, string> = { "1m": "1 month", "3m": "3 months", "12m": "1 year" };
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const token = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    const { data: u } = await admin.auth.getUser(token);
    if (!u?.user) return out({ error: "Please sign in first." }, 401);

    const { plan, term } = await req.json();
    const price = PRICES[plan]?.[term];
    if (!price) return out({ error: "Invalid plan." }, 400);

    const site = (Deno.env.get("SITE_URL") || "").replace(/\/$/, "");
    const r = await fetch("https://api.paymongo.com/v1/checkout_sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Basic " + btoa(Deno.env.get("PAYMONGO_SECRET_KEY")! + ":") },
      body: JSON.stringify({ data: { attributes: {
        line_items: [{ currency: "PHP", amount: price * 100, name: `TapNext ${NAMES[plan]} (${TERMS[term]})`, quantity: 1 }],
        payment_method_types: ["gcash", "paymaya", "qrph"],   // cards left off: their fixed fee is too high for small amounts
        description: `TapNext ${NAMES[plan]} ${TERMS[term]}`,
        success_url: `${site}/subscribe.html?paid=1&plan=${plan}`,
        cancel_url: `${site}/subscribe.html?plan=${plan}`,
        metadata: { owner_id: u.user.id, plan, term },
      } } }),
    });
    const j = await r.json();
    const id = j?.data?.id, url = j?.data?.attributes?.checkout_url;
    if (!r.ok || !id || !url) return out({ error: "Could not start the payment. Please try again." }, 502);

    await admin.from("payments").insert({ owner_id: u.user.id, plan, term, amount: price, checkout_id: id });
    return out({ url });
  } catch (_e) {
    return out({ error: "Something went wrong. Please try again." }, 500);
  }
});
