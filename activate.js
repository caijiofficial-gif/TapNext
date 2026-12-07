const $ = s => document.querySelector(s);
const qs = new URLSearchParams(location.search);
// only allow simple relative pages so this can't redirect to another site
const NEXT = /^[\w.\-?=&%]+$/.test(qs.get("next") || "") ? qs.get("next") : "";
const P = ["student", "professional"].includes(qs.get("plan")) ? qs.get("plan") : "";
const PN = {student: "Student", professional: "Professional"};
const back = location.origin + location.pathname + location.search;

function say(id, text, err) { const m = $(id); m.textContent = text; m.className = "msg" + (err ? " err" : ""); }

async function render(session) {
  $("#signin").hidden = !!session;
  $("#paybox").hidden = !!session;
  $("#codebox").hidden = !session;
  $("#done").hidden = true;
  if (P) $("#signinTitle").textContent = "Step 2: Create your " + PN[P] + " account";
  if (qs.get("c") && !session) $("#intro").textContent = "This card isn't set up yet. Create your account with the Activation Code we sent you.";
  if (!session) return;
  const who = "Signed in as " + (session.user.email || "your account");
  $("#who").textContent = who; $("#who2").textContent = who;
  // already has an account with a paid card? show where to go next
  const { data: cards } = await sb.from("cards").select("plan,paid_until");
  if (cards && cards.length) {
    const plan = cards[0].plan || "student";
    let ends = null;
    if (plan === "professional") {
      const { data: sub } = await sb.from("subscriptions").select("paid_until").eq("plan", "professional").maybeSingle();
      ends = sub && sub.paid_until ? new Date(sub.paid_until) : null;
    } else {
      ends = cards.map(c => c.paid_until ? new Date(c.paid_until) : null).filter(Boolean).sort((a, b) => b - a)[0] || null;
    }
    $("#planline").textContent = ends && ends > new Date()
      ? "Your " + PN[plan] + " plan is active until " + ends.toLocaleDateString() + "."
      : "Your public link turns on once your monthly payment is confirmed (GCash or Maribank 09708131228).";
    $("#goEdit").href = "editor.html?type=" + plan; $("#goView").href = "profile.html?type=" + plan;
    $("#done").hidden = false;
    $("#codebox").hidden = true;
    $("#intro").textContent = "Your " + PN[plan] + " account is ready. Build your profile, then publish it.";
  }
}

// ---- Step 1: plan choice, copy buttons, payment details ----
let chosen = P || "student";
function setPlan(p) {
  chosen = p;
  document.querySelectorAll("[data-plan]").forEach(b => b.setAttribute("aria-checked", b.dataset.plan === p));
  $("#amt").textContent = p === "professional" ? "₱49" : "₱5";
}
document.querySelectorAll("[data-plan]").forEach(b => b.onclick = () => setPlan(b.dataset.plan));
setPlan(chosen);
document.querySelectorAll(".copy-pay").forEach(b => b.onclick = () => {
  const done = t => { b.textContent = t; setTimeout(() => b.textContent = "Copy", 1600); };
  if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(() => done("Copied!"), () => done("Copy failed")); else done("Copy failed");
});
if (window.sb) $("#sendpay").onclick = async () => {
  const full_name = $("#pname").value.trim(), contact = $("#pcontact").value.trim().toLowerCase(), reference_no = $("#pref").value.trim();
  if (full_name.length < 2) return say("#msg0", "Enter your full name.", true);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact)) return say("#msg0", "Enter your Gmail address so we can email your code.", true);
  if (reference_no.length < 4) return say("#msg0", "Enter the payment reference number from your GCash or MariBank receipt.", true);
  $("#sendpay").disabled = true; say("#msg0", "Sending…");
  try {
    const { error } = await sb.from("payment_requests").insert({ plan: chosen, full_name, contact, reference_no });
    if (error) {
      if (error.code === "23505") say("#msg0", "This reference number was already sent. We will contact you once it is confirmed.", true);
      else if (/fetch|network/i.test(error.message || "")) say("#msg0", "Can't reach the server. Check your internet and try again.", true);
      else say("#msg0", "Could not send your details. Please try again.", true);
      return;
    }
    say("#msg0", "Thank you! Once your payment is confirmed, we will email your Activation Code to " + contact + ". Then continue with Step 2 below.");
    $("#email").value = contact;
    ["#pname", "#pcontact", "#pref"].forEach(s => $(s).value = "");
  } finally { $("#sendpay").disabled = false; }
};

if (!window.sb) {
  say("#msg1", "Could not connect. Check your internet connection and reload.", true);
  $("#signin").hidden = false; $("#paybox").hidden = false;
} else {
  sb.auth.getSession().then(({ data }) => render(data.session));
  sb.auth.onAuthStateChange((_e, s) => { setTimeout(() => render(s), 0); });

  if ($("#google")) $("#google").onclick = async () => {
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: back } });
    if (error) say("#msg1", error.message, true);
  };
  const creds = () => {
    const email = $("#email").value.trim(), password = $("#pw").value;
    if (!email) { say("#msg1", "Enter your email first.", true); return null; }
    if (password.length < 6) { say("#msg1", "Password must be at least 6 characters.", true); return null; }
    return { email, password };
  };
  $("#signinpw").onclick = async () => {
    const c = creds(); if (!c) return;
    say("#msg1", "Signing in…");
    const { error } = await sb.auth.signInWithPassword(c);
    if (error) say("#msg1", /fetch|network/i.test(error.message) ? "Can't reach the server. Check your internet and try again." : /invalid login/i.test(error.message) ? "Wrong email or password. No account yet? Enter your Activation Code and tap Create account." : error.message, true);
  };
  $("#signup").onclick = async () => {
    const code = $("#code1").value.trim().toUpperCase();
    if (!code) return say("#msg1", "Enter your Activation Code first. You get it after your payment is confirmed.", true);
    const c = creds(); if (!c) return;
    $("#signup").disabled = true; say("#msg1", "Creating your account…");
    try {
      const { data, error } = await sb.auth.signUp({ ...c, options: { data: { activation_code: code, plan: P || undefined } } });
      if (error) {
        const m = error.message || "";
        if (/database error/i.test(m)) say("#msg1", "This code is not valid, not paid yet, already used, or was issued to a different email. Use the same email you paid with.", true);
        else if (/already/i.test(m)) say("#msg1", "This email already has an account. Tap Sign in.", true);
        else if (/fetch|network/i.test(m)) say("#msg1", "Can't reach the server. Check your internet and try again.", true);
        else say("#msg1", m, true);
        return;
      }
      if (!data.session) say("#msg1", "Almost done: check your email and tap the confirmation link, then sign in.");
    } finally { $("#signup").disabled = false; }
  };
  $("#magic").onclick = async () => {
    const email = $("#email").value.trim();
    if (!email) return say("#msg1", "Enter your email first.", true);
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: back, shouldCreateUser: false } });
    say("#msg1", error ? error.message : "Check your email for the sign-in link.", !!error);
  };
  $("#activate").onclick = async () => {
    const code = $("#code").value.trim();
    if (!code) return say("#msg2", "Enter your Activation Code.", true);
    $("#activate").disabled = true; say("#msg2", "Checking…");
    try {
      const wait = new Promise((_, rej) => setTimeout(() => rej(new Error("This is taking too long. Check your internet and try again.")), 15000));
      const { error } = await Promise.race([sb.rpc("activate_card", { p_code: code }), wait]);
      if (error) throw error;
      say("#msg2", "Card activated!");
      const { data: s } = await sb.auth.getSession(); await render(s.session);
      if (NEXT) setTimeout(() => location.href = NEXT, 900);
    } catch (e) {
      say("#msg2", e.message || "Something went wrong. Try again.", true);
    } finally {
      $("#activate").disabled = false;
    }
  };
  $("#another").onclick = () => { $("#codebox").hidden = false; $("#codebox").scrollIntoView({ behavior: "smooth" }); };
  $("#signout").onclick = async () => { await sb.auth.signOut(); location.reload(); };
}
