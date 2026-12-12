const $ = s => document.querySelector(s);
const qs = new URLSearchParams(location.search);
// only simple relative pages, so this can't redirect to another site
const NEXT = /^[\w.\-?=&%]+$/.test(qs.get("next") || "") ? qs.get("next") : "";
const PLANS = { personal: "Personal", professional: "Professional" };
const planQ = qs.get("plan") === "student" ? "personal" : qs.get("plan");   // old links still work
const P = PLANS[planQ] ? planQ : "";
const back = location.origin + location.pathname + location.search;
const say = (id, t, err) => { const m = $(id); m.textContent = t; m.className = "msg" + (err ? " err" : ""); };
const fmt = d => new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

function setMode(create) {
  $("#tabCreate").setAttribute("aria-selected", create);
  $("#tabSignin").setAttribute("aria-selected", !create);
  $("#signup").hidden = !create;
  $("#signinpw").hidden = create;
  $("#magic").hidden = create;
  $("#pw").autocomplete = create ? "new-password" : "current-password";
  say("#msg1", "");
}
$("#tabCreate").onclick = () => setMode(true);
$("#tabSignin").onclick = () => setMode(false);
setMode(true);

async function render(session) {
  $("#signin").hidden = !!session;
  $("#done").hidden = !session;
  if (!session) return;
  if (NEXT) return location.replace(NEXT);
  $("#title").textContent = "My account";
  $("#intro").textContent = "Build your profile any time. Subscribe when you want it public.";
  $("#who").textContent = "Signed in as " + (session.user.email || "your account");
  const { data: subs } = await sb.from("subscriptions").select("plan,paid_until");
  const now = new Date(), byPlan = Object.fromEntries((subs || []).map(s => [s.plan, new Date(s.paid_until)]));
  $("#plans").innerHTML = Object.keys(PLANS).map(p => {
    const on = byPlan[p] && byPlan[p] > now;
    return `<li><span>${PLANS[p]}</span><span class="${on ? "on" : "off"}">${on ? "Active until " + fmt(byPlan[p]) : "Not subscribed"}</span></li>`;
  }).join("");
  const first = P || (byPlan.professional && !byPlan.personal ? "professional" : "personal");
  $("#goEdit").href = "editor.html?type=" + first; $("#goView").href = "profile.html?type=" + first;
  $("#goSub").href = "subscribe.html?plan=" + first;
  $("#goSub").textContent = Object.values(byPlan).some(d => d > now) ? "Renew or add a plan" : "Subscribe";
}

if (!window.sb) {
  $("#signin").hidden = false;
  say("#msg1", "Could not connect. Check your internet connection and reload.", true);
} else {
  sb.auth.getSession().then(({ data }) => render(data.session));
  sb.auth.onAuthStateChange((_e, s) => setTimeout(() => render(s), 0));

  const creds = () => {
    const email = $("#email").value.trim(), password = $("#pw").value;
    if (!email) { say("#msg1", "Enter your email first.", true); return null; }
    if (password.length < 6) { say("#msg1", "Password must be at least 6 characters.", true); return null; }
    return { email, password };
  };
  const netErr = m => /fetch|network/i.test(m || "");
  $("#google").onclick = async () => {
    $("#google").disabled = true; say("#msg1", "Opening Google…");
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: back } });
    if (error) {
      $("#google").disabled = false;
      say("#msg1", netErr(error.message) ? "Can't reach the server. Check your internet and try again."
        : /provider|not enabled|unsupported/i.test(error.message) ? "Google sign-in isn't turned on yet. Use your email for now." : error.message, true);
    }
  };
  $("#signinpw").onclick = async () => {
    const c = creds(); if (!c) return;
    say("#msg1", "Signing in…");
    const { error } = await sb.auth.signInWithPassword(c);
    if (error) say("#msg1", netErr(error.message) ? "Can't reach the server. Check your internet and try again."
      : /invalid login/i.test(error.message) ? "Wrong email or password. No account yet? Switch to Create account." : error.message, true);
  };
  $("#signup").onclick = async () => {
    const c = creds(); if (!c) return;
    $("#signup").disabled = true; say("#msg1", "Creating your account…");
    try {
      const { data, error } = await sb.auth.signUp({ ...c, options: { emailRedirectTo: back } });
      if (error) return say("#msg1", /already/i.test(error.message) ? "This email already has an account. Switch to Sign in."
        : netErr(error.message) ? "Can't reach the server. Check your internet and try again." : error.message, true);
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
    if (!code) return say("#msg2", "Enter your card code.", true);
    $("#activate").disabled = true; say("#msg2", "Linking…");
    try {
      const { error } = await sb.rpc("activate_card", { p_code: code });
      if (error) throw error;
      say("#msg2", "Card linked! Tapping it now opens your profile."); $("#code").value = "";
    } catch (e) { say("#msg2", /invalid|already/i.test(e.message || "") ? "That code isn't valid or was already used." : "Something went wrong. Try again.", true); }
    finally { $("#activate").disabled = false; }
  };
  $("#signout").onclick = async () => { await sb.auth.signOut(); location.reload(); };
}
