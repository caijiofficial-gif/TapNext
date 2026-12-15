const $ = s => document.querySelector(s);
const qs = new URLSearchParams(location.search);
// only simple relative pages, so this can't redirect to another site
const NEXT = /^[\w.\-?=&%]+$/.test(qs.get("next") || "") ? qs.get("next") : "";
const PLANS = { personal: "Personal", professional: "Professional" };
const DAYS = { personal: 30, professional: 15 };
const planQ = qs.get("plan") === "student" ? "personal" : qs.get("plan");   // old links still work
const P = PLANS[planQ] ? planQ : "";
const back = location.origin + location.pathname + location.search;
const say = (id, t, err) => { const m = $(id); m.textContent = t; m.className = "msg" + (err ? " err" : ""); };
const fmt = d => new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

// ---- the flow: 1 account, 2 card type, 3 link card ----
const ST = { signed: false, returning: false, hasCard: false, byPlan: {} };
let trial = "", step = 1, adding = false;   // adding = a returning customer who chose "Link another card"
const HEAD = {
  1: ["Create your account", "Sign in with Google or your email. It's free to start."],
  2: ["Choose your card type", "Pick the profile that fits you. You can add the other one later."],
  3: ["Link your NFC card", "Enter the code from your parcel to start your free trial."]
};
const trialTabs = document.querySelectorAll("[data-trial]");
trialTabs.forEach(b => { b.onclick = () => { trial = b.dataset.trial; draw(); }; });

function draw() {
  const home = ST.signed && ST.returning && !adding, s = ST.signed ? step : 1;
  $("#steps").hidden = home;
  $("#signin").hidden = ST.signed;
  $("#done").hidden = !ST.signed;
  $("#profilesBox").hidden = !home;
  $("#typeBox").hidden = !(ST.signed && !home && s === 2);
  $("#linkBox").hidden = !(ST.signed && !home && s === 3);
  $("#cancelAdd").hidden = !ST.returning;
  document.querySelectorAll("#steps li").forEach(li => { const n = +li.dataset.s; li.classList.toggle("now", n === s); li.classList.toggle("done", n < s); });
  const h = home ? ["My account", "Edit your profiles, renew a plan, or link another card."] : HEAD[s];
  document.body.classList.toggle("home", home);
  $("#toLogin").hidden = ST.signed;   // no "Log in" at the top once they are in
  $("#title").textContent = h[0]; $("#intro").textContent = h[1];
  trialTabs.forEach(b => { const p = b.dataset.trial; b.setAttribute("aria-checked", p === trial); $("#t-" + p).textContent = ST.byPlan[p] ? "Free trial already used" : DAYS[p] + " days free"; });
  $("#toStep3").disabled = !trial;
  $("#toStep3").textContent = trial ? "Continue with " + PLANS[trial] : "Choose a card type to continue";
  $("#chosen").textContent = trial ? PLANS[trial] + (ST.byPlan[trial] ? "" : " · " + DAYS[trial] + " days free") : "";
  drawPlans();
}
function drawPlans() {
  const now = new Date();
  $("#plans").innerHTML = Object.keys(PLANS).map(p => {
    const d = ST.byPlan[p], on = d && d > now, days = on ? Math.ceil((d - now) / 864e5) : 0;
    const status = on ? days + (days === 1 ? " day left" : " days left") : d ? "Expired" : "Not activated";
    const note = on ? "Active until " + fmt(d) : d ? "Ended " + fmt(d) : ST.hasCard ? DAYS[p] + " days free when you activate" : "Subscribe to unlock";
    const act = d ? `<a class="ghost-btn" href="subscribe.html?plan=${p}">Renew</a>`
      : ST.hasCard ? `<button type="button" class="primary-btn" data-start="${p}">Activate</button><a class="ghost-btn" href="subscribe.html?plan=${p}">Subscribe</a>`
      : `<a class="primary-btn" href="subscribe.html?plan=${p}">Subscribe</a>`;
    return `<li class="${p}${d ? "" : " locked"}"><div class="face"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 11a8 8 0 0 1 0 10M14 7a14 14 0 0 1 0 18M19 3a20 20 0 0 1 0 26"/></svg><strong>${PLANS[p]}</strong></div>
      <div class="info"><b class="${on ? "on" : ""}">${status}</b><small>${note}</small></div><div class="acts">${act}</div></li>`;
  }).join("");
}
const go = n => { step = n; draw(); window.scrollTo({ top: 0, behavior: "smooth" }); };
$("#toStep3").onclick = () => { if (trial) go(3); };
$("#changeType").onclick = () => go(2);
$("#addCard").onclick = () => { adding = true; go(2); };
$("#cancelAdd").onclick = () => { adding = false; draw(); };
$("#code").oninput = e => { const i = e.target.selectionStart; e.target.value = e.target.value.toUpperCase(); e.target.setSelectionRange(i, i); };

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
  ST.signed = !!session;
  if (!session) { step = 1; return draw(); }
  if (NEXT) return location.replace(NEXT);
  const [{ data: cards }, { data: subs }] = await Promise.all([
    sb.from("cards").select("public_id").limit(1),
    sb.from("subscriptions").select("plan,paid_until")
  ]);
  ST.hasCard = !!(cards && cards.length);
  ST.byPlan = Object.fromEntries((subs || []).filter(s => s.paid_until).map(s => [s.plan, new Date(s.paid_until)]));
  ST.returning = ST.hasCard || !!(subs && subs.length);
  if (step === 1) step = 2;
  if (!trial && P) trial = P;   // keep their own choice on later refreshes
  $("#who").textContent = "Signed in as " + (session.user.email || "your account");
  draw();
}

if (!window.sb) {
  ST.signed = false; draw();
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
    if (!trial) { go(2); return; }
    if (!code) return say("#msg2", "Enter your card code.", true);
    const password = $("#cardpw").value;
    if (password.length < 8) return say("#msg2", "Use at least 8 characters for your password.", true);
    $("#activate").disabled = true; say("#msg2", "Linking…");
    try {
      const p = await sb.auth.updateUser({ password });   // password first, so a linked card always has a login
      if (p.error && !/different from the old/i.test(p.error.message)) throw p.error;
      const { error } = await sb.rpc("activate_card", { p_code: code, p_plan: trial });
      if (error) throw error;
      say("#msg2", "Card linked! Your free trial has started. Opening your profile editor…"); $("#code").value = "";
      setTimeout(() => { location.href = "editor.html?type=" + trial; }, 1200);
    } catch (e) { console.error(e); say("#msg2", /invalid|already/i.test(e.message || "") ? "That code isn't valid or was already used." : "Something went wrong. Try again.", true); }
    finally { $("#activate").disabled = false; }
  };
  $("#signout").onclick = async () => { await sb.auth.signOut(); location.reload(); };
}

// Always show the login form, even if this browser is still signed in
$("#toLogin").onclick = async () => { if (window.sb) await sb.auth.signOut({ scope: "local" }); location.href = "login.html"; };

$("#chooseLogin").onclick = async () => { if (window.sb) await sb.auth.signOut({ scope: "local" }); location.href = "login.html?next=choose.html"; };

// Free days for a type start only when they tap the button (once per account per type)
$("#plans").onclick = async e => {
  const b = e.target.closest("[data-start]"); if (!b) return;
  b.disabled = true; b.textContent = "Activating…";
  const { error } = await sb.rpc("start_trial", { p_plan: b.dataset.start });
  if (error) { b.disabled = false; b.textContent = "Try again"; return say("#msg4", error.message, true); }
  location.reload();
};
