const $ = s => document.querySelector(s);
const qs = new URLSearchParams(location.search);
// One place to change prices. base = price for 1 month; promo prices are what people pay for longer terms.
const PLANS = {
  personal:     { name: "Personal",     note: "Your story, interests and socials. Edit anytime.", base: 19,
                  terms: [{ id: "1m", label: "1 month", months: 1, price: 19 }, { id: "3m", label: "3 months", months: 3, price: 45 }, { id: "12m", label: "1 year", months: 12, price: 169 }] },
  professional: { name: "Professional", note: "Experience, skills, services and portfolio, built for work and events.", base: 29,
                  terms: [{ id: "1m", label: "1 month", months: 1, price: 29 }, { id: "3m", label: "3 months", months: 3, price: 75 }, { id: "12m", label: "1 year", months: 12, price: 265 }] }
};
const qPlan = qs.get("plan") === "student" ? "personal" : qs.get("plan");   // old links still work
let plan = PLANS[qPlan] ? qPlan : "personal", term = "3m", session = null;
const cur = () => PLANS[plan].terms.find(t => t.id === term);
const say = (t, err) => { const m = $("#msg"); m.textContent = t; m.className = "msg" + (err ? " err" : ""); };
const fmt = d => new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
const peso = n => "₱" + n.toLocaleString("en-PH");

function drawTerms() {
  const p = PLANS[plan];
  $("#planNote").textContent = p.note;
  $("#terms").innerHTML = p.terms.map(t => {
    const full = p.base * t.months, save = full - t.price;
    return `<button type="button" class="term" role="radio" aria-checked="${t.id === term}" data-term="${t.id}">
      <b>${t.label}</b>
      ${save > 0 ? `<span class="badge">Save ${peso(save)}</span><span class="was">${peso(full)}</span>` : ""}
      <span class="tp">${peso(t.price)}</span>
      <span class="tm">${t.months > 1 ? peso(Math.round(t.price / t.months * 10) / 10) + " / month" : "Pay as you go"}</span></button>`;
  }).join("");
  $("#amt").textContent = peso(cur().price);
  document.querySelectorAll("[data-plan]").forEach(b => b.setAttribute("aria-selected", b.dataset.plan === plan));
}
document.querySelectorAll("[data-plan]").forEach(b => b.onclick = () => { plan = b.dataset.plan; drawTerms(); });
$("#terms").onclick = e => { const b = e.target.closest("[data-term]"); if (b) { term = b.dataset.term; drawTerms(); } };
drawTerms();

async function refresh(s) {
  session = s;
  $("#gate").hidden = !!s; $("#payBox").hidden = !s;
  $("#gateLink").href = "activate.html?next=" + encodeURIComponent("subscribe.html?plan=" + plan);
  if (!s) { $("#status").hidden = $("#pending").hidden = true; return; }
  const [{ data: subs }, { data: pend }] = await Promise.all([
    sb.from("subscriptions").select("plan,paid_until"),
    sb.from("payments").select("plan,term,created_at").eq("status", "pending").gte("created_at", new Date(Date.now() - 864e5).toISOString()).order("created_at", { ascending: false })
  ]);
  const now = new Date(), label = r => (PLANS[r.plan].terms.find(t => t.id === r.term) || { label: "" }).label;
  $("#status").hidden = !(subs && subs.length);
  $("#statusList").innerHTML = (subs || []).filter(x => PLANS[x.plan]).map(x => { const on = new Date(x.paid_until) > now;
    return `<li><span>${PLANS[x.plan].name}</span><span class="${on ? "on" : "off"}">${on ? "Active until " + fmt(x.paid_until) : "Expired " + fmt(x.paid_until)}</span></li>`; }).join("");
  $("#pending").hidden = !(pend && pend.length);
  $("#pendingList").innerHTML = (pend || []).map(r => `<li><span>${PLANS[r.plan].name} · ${label(r)}</span><span class="off">Started ${fmt(r.created_at)}</span></li>`).join("");
  return subs;
}

// Back from PayMongo: wait a few seconds for the plan to switch on
async function waitForPlan() {
  say("Payment received. Turning on your plan…");
  const before = qs.get("plan") === "professional" ? "professional" : "personal";
  for (let i = 0; i < 15; i++) {
    const { data } = await sb.auth.getSession(); const subs = await refresh(data.session);
    const s = (subs || []).find(x => x.plan === before);
    if (s && new Date(s.paid_until) > new Date()) return say(`Done! Your ${PLANS[before].name} plan is active until ${fmt(s.paid_until)}.`);
    await new Promise(r => setTimeout(r, 2000));
  }
  say("Your payment is being confirmed. Your plan will turn on shortly. Refresh this page in a minute.");
}

if (!window.sb) { $("#gate").hidden = false; $("#payBox").hidden = true; say("Could not connect. Check your internet connection and reload.", true); }
else {
  sb.auth.getSession().then(({ data }) => qs.get("paid") ? waitForPlan() : refresh(data.session));
  sb.auth.onAuthStateChange((_e, s) => setTimeout(() => refresh(s), 0));
  $("#pay").onclick = async () => {
    $("#pay").disabled = true; say("Opening secure payment page…");
    try {
      const { data, error } = await sb.functions.invoke("create-checkout", { body: { plan, term } });
      if (error || !data?.url) {
        let m = "Could not start the payment. Please try again.";
        try { m = (await error.context.json()).error || m; } catch (_) {}
        return say(m, true);
      }
      location.href = data.url;
    } catch (_) { say("Can't reach the server. Check your internet and try again.", true); }
    finally { $("#pay").disabled = false; }
  };
}
