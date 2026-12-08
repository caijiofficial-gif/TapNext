const $ = s => document.querySelector(s);
const qs = new URLSearchParams(location.search);
// One place to change prices. base = price for 1 month; promo prices are what people pay for longer terms.
const PLANS = {
  student:      { name: "Student",      note: "Student profile, course community button, edit anytime.", base: 5,
                  terms: [{ id: "1m", label: "1 month", months: 1, price: 5 }, { id: "3m", label: "3 months", months: 3, price: 12 }, { id: "12m", label: "1 year", months: 12, price: 45 }] },
  professional: { name: "Professional", note: "Experience, skills, services and portfolio, built for work and events.", base: 49,
                  terms: [{ id: "1m", label: "1 month", months: 1, price: 49 }, { id: "3m", label: "3 months", months: 3, price: 129 }, { id: "12m", label: "1 year", months: 12, price: 449 }] }
};
let plan = PLANS[qs.get("plan")] ? qs.get("plan") : "student", term = "3m", session = null;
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

document.querySelectorAll("[data-m]").forEach(b => b.onclick = () => {
  document.querySelectorAll("[data-m]").forEach(x => x.setAttribute("aria-selected", x === b));
  document.querySelectorAll("[data-pane]").forEach(p => p.hidden = p.dataset.pane !== b.dataset.m);
});
document.querySelectorAll(".copy-pay").forEach(b => b.onclick = () => {
  const done = t => { b.textContent = t; setTimeout(() => b.textContent = "Copy", 1600); };
  if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(() => done("Copied!"), () => done("Copy failed"));
  else done("Copy failed");
});

async function refresh(s) {
  session = s;
  $("#gate").hidden = !!s; $("#sendBox").hidden = !s;
  $("#gateLink").href = "activate.html?next=" + encodeURIComponent("subscribe.html?plan=" + plan);
  if (!s) { $("#status").hidden = $("#pending").hidden = true; return; }
  const [{ data: subs }, { data: reqs }] = await Promise.all([
    sb.from("subscriptions").select("plan,paid_until"),
    sb.from("subscription_requests").select("plan,term,reference_no,created_at").eq("status", "pending").order("created_at", { ascending: false })
  ]);
  const now = new Date(), label = r => (PLANS[r.plan].terms.find(t => t.id === r.term) || { label: "" }).label;
  $("#status").hidden = !(subs && subs.length);
  $("#statusList").innerHTML = (subs || []).map(x => { const on = new Date(x.paid_until) > now;
    return `<li><span>${PLANS[x.plan].name}</span><span class="${on ? "on" : "off"}">${on ? "Active until " + fmt(x.paid_until) : "Expired " + fmt(x.paid_until)}</span></li>`; }).join("");
  $("#pending").hidden = !(reqs && reqs.length);
  $("#pendingList").innerHTML = (reqs || []).map(r =>
    `<li><span>${PLANS[r.plan].name} · ${label(r)} · ref ${r.reference_no.replace(/[<>&"]/g, "")}</span><span class="off">Sent ${fmt(r.created_at)}</span></li>`).join("");
}

if (!window.sb) { $("#gate").hidden = false; $("#sendBox").hidden = true; say("Could not connect. Check your internet connection and reload.", true); }
else {
  sb.auth.getSession().then(({ data }) => refresh(data.session));
  sb.auth.onAuthStateChange((_e, s) => setTimeout(() => refresh(s), 0));
  $("#send").onclick = async () => {
    const payer_name = $("#pname").value.trim() || null, reference_no = $("#pref").value.trim();
    if (reference_no.length < 4) return say("Enter the reference number from your receipt.", true);
    if (payer_name && payer_name.length < 2) return say("Name must be at least 2 characters, or leave it empty.", true);
    $("#send").disabled = true; say("Sending…");
    try {
      const { error } = await sb.from("subscription_requests").insert({ plan, term, amount: cur().price, payer_name, reference_no });
      if (error) return say(error.code === "23505" ? "This reference number was already sent. We'll activate your plan once it's confirmed."
        : /fetch|network/i.test(error.message || "") ? "Can't reach the server. Check your internet and try again." : "Could not send your details. Please try again.", true);
      say(`Thank you! Once we confirm your payment, your ${PLANS[plan].name} plan (${cur().label}) turns on. You can check its status on this page.`);
      $("#pname").value = $("#pref").value = "";
      const { data } = await sb.auth.getSession(); refresh(data.session);
    } finally { $("#send").disabled = false; }
  };
}
