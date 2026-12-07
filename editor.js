const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const KEY = t => "nfc_profile_" + t;
const NAMES = {student:"Student", professional:"Professional"};
const LEGACY = {student:"personal"};

let type = new URLSearchParams(location.search).get("type") || sessionStorage.getItem("selectedProfile") || "student";
if (type === "personal") type = "student";
if (!NAMES[type]) type = "student";
sessionStorage.setItem("selectedProfile", type);

// What each profile type lets people fill in
const SCHEMA = {
  student: {
    headline: "e.g. BS Information Technology",
    community: true,
    slides: ["Who you are", "What you are up to now", "How people can reach you"],
    sections: [
      {i:"user",  t:"About me", k:"kv", labels:["Birthday","Hometown","Course","Year"]},
      {i:"star",  t:"Interests", k:"chips", hint:"Separate with commas, e.g. guitar, travel, coffee"},
      {i:"music", t:"Favorite music", k:"list", a:["Song","Artist"], add:"song"},
      {i:"grid",  t:"Gallery", k:"gal"},
      {i:"wallet",t:"Payment accounts", k:"copy", a:["Account, e.g. GCash","Number"], add:"account"},
      {i:"music", t:"Profile music", k:"spotify"},
      {i:"grid",  t:"QR codes", k:"qr", a:["Label, e.g. My portfolio","Link"], add:"QR code"}]},
  professional: {
    headline: "e.g. Product Designer at Acme",
    slides: ["What you do", "Who you help and how", "How to work with you"],
    sections: [
      {i:"user",  t:"About", k:"kv", labels:["Company","Industry","Years of experience","Availability"]},
      {i:"brief", t:"Experience", k:"list", a:["Role, Company","Years, e.g. 2023 to now"], add:"role"},
      {i:"star",  t:"Skills", k:"chips", hint:"Separate with commas, e.g. UX design, branding, Figma"},
      {i:"cap",   t:"Education", k:"list", a:["School and course","Year"], add:"school"},
      {i:"chart", t:"Services", k:"list", a:["Service","Rate or details"], add:"service"},
      {i:"grid",  t:"Portfolio", k:"gal"},
      {i:"wallet",t:"Payment accounts", k:"copy", a:["Account, e.g. GCash","Number"], add:"account"},
      {i:"grid",  t:"QR codes", k:"qr", a:["Label, e.g. Portfolio","Link"], add:"QR code"}]}
}[type];

let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY(type)) || localStorage.getItem("nfc_profile_" + (LEGACY[type] || type))) || {}; } catch {}
let photo = saved.photo || "";
let theme = saved.theme || "", accent = saved.accent || "", communities = [];
const GALMAX = type === "student" ? 5 : 6;
const SPOT = /^https:\/\/open\.spotify\.com\/(?:intl-[a-z]{2,5}\/)?(?:track|album|playlist|episode|show|artist)\/[A-Za-z0-9]{10,30}/;
const THEMES = [["","Default","#17171C","#F2A9BD"],["light","Light","#F8F3F4","#A94F68"],["dark","Dark","#0D0D10","#E4E4EC"],["navy","Navy","#122042","#8FB0FF"],["pink","Pink","#2A1019","#F2A9BD"],["green","Green","#11301E","#8FD4A6"]];
const ACCENTS = [["#E9B5C2","Pink"],["#B9A4FF","Violet"],["#F2A38C","Coral"],["#8FB0FF","Blue"],["#8FD4A6","Mint"],["#F5D067","Gold"],["#A94F68","Rose"]];
const remote = {signedIn:false, userId:null, email:"", profileId:null, slug:"", published:false, cards:[], pro:null};

const row = (k, a, v = []) => k === "skills"
  ? `<div class="erow"><input data-f aria-label="Skill" placeholder="Skill" value="${esc(v[0])}"><input data-f class="pct" type="number" min="0" max="100" aria-label="Skill level, 0 to 100" placeholder="Level 0-100" value="${esc(v[1])}"><button type="button" class="rm" aria-label="Remove row">×</button></div>`
  : `<div class="erow"><input data-f aria-label="${esc(a[0])}" placeholder="${esc(a[0])}" value="${esc(v[0])}"><input data-f aria-label="${esc(a[1])}" placeholder="${esc(a[1])}" value="${esc(v[1])}"><button type="button" class="rm" aria-label="Remove row">×</button></div>`;
const thumb = src => `<figure><img src="${esc(src)}" alt=""><button type="button" class="rm" aria-label="Remove photo">×</button></figure>`;

function sectionHTML(s, i) {
  const d = saved.sections && saved.sections[i] ? saved.sections[i][3] : null;
  let b = "";
  if (s.k === "kv") b = `<div class="two">${s.labels.map((l, j) => `<div class="form-group"><label for="s${i}k${j}">${esc(l)}</label><input id="s${i}k${j}" data-kv="${j}" value="${esc(d && d[j] ? d[j][1] : "")}"></div>`).join("")}</div>`;
  else if (s.k === "chips") b = `<div class="form-group"><input data-chips aria-label="${esc(s.t)}" value="${esc(Array.isArray(d) ? d.join(", ") : "")}"><p class="hint">${esc(s.hint)}</p></div>`;
  else if (s.k === "spotify") b = `<div class="form-group"><input data-spot type="url" aria-label="Spotify link" placeholder="https://open.spotify.com/track/..." value="${esc(Array.isArray(d) && d[0] ? d[0] : "")}"><p class="hint" data-spothint>Paste a Spotify song, album or playlist link. Visitors can play it right on your profile.</p></div>`;
  else if (s.k === "gal") b = `<div class="gal-edit" data-gal>${(Array.isArray(d) ? d : []).map(thumb).join("")}</div><label class="add-btn">Add photos (up to ${GALMAX})<input type="file" accept="image/*" multiple hidden data-galin></label>`;
  else {
    const rows = Array.isArray(d) && d.length ? d : [[]];
    b = `<div data-rows>${rows.map(r => row(s.k, s.a, r)).join("")}</div><button type="button" class="add-btn" data-add="${i}">Add ${esc(s.add)}</button>`;
  }
  return `<section class="form-section" data-sec="${i}"><h2>${esc(s.t)}</h2>${s.k === "qr" ? "<p>Add up to 3. Each link becomes a QR code on your profile.</p>" : ""}${b}</section>`;
}

const field = (id, label, v, extra = "") => `<div class="form-group"><label for="${id}">${label}</label><input id="${id}" value="${esc(v)}" ${extra}></div>`;
let L = saved.links || {};

function appearanceHTML() {
  return `<section class="form-section"><h2>Colors</h2><p>Choose a theme, then add an accent color to combine with it. Auto uses the theme's own color.</p>
    <div class="form-group"><span class="lbl">Theme</span><div class="pick" role="radiogroup" aria-label="Theme">${THEMES.map(([v, n, bg, ac]) => `<button type="button" class="pk" role="radio" aria-checked="false" data-th="${v}"><i style="background:linear-gradient(135deg,${bg} 50%,${ac} 50%)"></i>${n}</button>`).join("")}</div></div>
    <div class="form-group"><span class="lbl">Accent color</span><div class="pick" role="radiogroup" aria-label="Accent color"><button type="button" class="pk" role="radio" aria-checked="false" data-ac=""><i style="background:#ddd"></i>Auto</button>${ACCENTS.map(([c, n]) => `<button type="button" class="pk" role="radio" aria-checked="false" data-ac="${c}"><i style="background:${c}"></i>${n}</button>`).join("")}<span class="pk custom" aria-checked="false"><i style="background:conic-gradient(#f55,#fd5,#5d5,#5df,#55f,#f5f,#f55)"></i>Custom<input type="color" id="accCustom" aria-label="Custom accent color" value="#A94F68"></span></div></div></section>`;
}
function communityHTML() {
  if (!SCHEMA.community || !communities.length) return "";
  return `<section class="form-section"><h2>Course community</h2><p>Pick your course to show a join button for your classmates' group on your profile.</p>
    <div class="form-group"><label for="course">Course</label><select id="course"><option value="">None</option>${communities.map(c => `<option value="${esc(c.key)}" ${saved.course === c.key ? "selected" : ""}>${esc(c.label)}</option>`).join("")}</select></div></section>`;
}
function markPick() {
  $$("[data-th]").forEach(b => b.setAttribute("aria-checked", b.dataset.th === theme));
  const pre = ACCENTS.map(a => a[0].toLowerCase()), cur = (accent || "").toLowerCase();
  $$("[data-ac]").forEach(b => b.setAttribute("aria-checked", b.dataset.ac.toLowerCase() === cur));
  const c = $("#accCustom");
  if (c) { if (/^#[0-9a-f]{6}$/i.test(accent)) c.value = accent; c.parentElement.setAttribute("aria-checked", !!cur && !pre.includes(cur)); }
}
function spotHint() {
  const i = $("[data-spot]"), h = $("[data-spothint]"); if (!i || !h) return;
  const v = i.value.trim();
  if (!v || SPOT.test(v)) { h.textContent = "Paste a Spotify song, album or playlist link. Visitors can play it right on your profile."; h.style.color = ""; }
  else { h.textContent = "This doesn't look like a Spotify link. It should start with https://open.spotify.com/"; h.style.color = "#B3261E"; }
}
async function loadCommunities() {
  if (!window.sb || !SCHEMA.community) return;
  const { data } = await sb.from("communities").select("key,label").order("label");
  communities = data || [];
}
function build() {
  $("#title").textContent = `Build your ${NAMES[type].toLowerCase()} profile`;
  $("#tabs").innerHTML = Object.keys(NAMES).map(t => `<a href="editor.html?type=${t}" ${t === type ? 'aria-current="page"' : ""}>${NAMES[t]}</a>`).join("");
  $("#form").innerHTML = `
  <section class="form-section"><h2>Photo</h2><p>Shown at the top of your profile. It is resized to fit and saved on this device.</p>
    <div class="photo-edit"><img id="pPrev" alt="Profile photo preview" ${photo ? `src="${esc(photo)}"` : "hidden"}><div class="ph" id="pPh" ${photo ? "hidden" : ""}>?</div>
      <div class="photo-actions"><label class="btn-sm" style="cursor:pointer">Choose photo<input type="file" id="pIn" accept="image/*" hidden></label><button type="button" class="btn-sm" id="pRm">Remove</button></div></div></section>
  ${appearanceHTML()}
  <section class="form-section"><h2>Basics</h2><p>Your name and how people can contact you.</p>
    ${field("name", "Full name", saved.name)}${field("sub", "Headline", saved.sub, `placeholder="${esc(SCHEMA.headline)}"`)}${field("loc", "Location", saved.loc, 'placeholder="City, Country"')}
    <div class="two">${field("phone", "Phone", saved.phone, 'type="tel" placeholder="+63 917 123 4567"')}${field("email", "Email", saved.email, 'type="email"')}</div></section>
  <section class="form-section"><h2>Intro slides</h2><p>Short text on your profile cover, shown one slide at a time. Leave a slide empty to skip it.</p>
    ${SCHEMA.slides.map((l, i) => `<div class="form-group"><label for="sl${i}">Slide ${i + 1}: ${esc(l)}</label><textarea id="sl${i}" rows="2" maxlength="180">${esc((saved.slides || [])[i])}</textarea></div>`).join("")}</section>
  <section class="form-section"><h2>Links</h2><p>Handles or full links. Only filled ones show on your profile.</p>
    <div class="two">${field("ig", "Instagram", L.ig, 'placeholder="@username"')}${field("fb", "Facebook", L.fb, 'placeholder="username or link"')}${field("tt", "TikTok", L.tt, 'placeholder="@username"')}${field("web", "Website", L.web, 'placeholder="yoursite.com"')}</div></section>
  ${communityHTML()}${SCHEMA.sections.map(sectionHTML).join("")}${publishHTML()}`;
}

function resize(file, max, q) {
  return new Promise(res => {
    const im = new Image();
    im.onload = () => {
      const s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = im.width * s; c.height = im.height * s;
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(im.src); res(c.toDataURL("image/jpeg", q));
    };
    im.onerror = () => res(null);
    im.src = URL.createObjectURL(file);
  });
}

const link = (v, base) => /^https?:\/\//i.test(v) ? v : base + v.replace(/^@/, "");
function collect() {
  const g = id => $("#" + id).value.trim();
  const links = {ig:g("ig"), fb:g("fb"), tt:g("tt"), web:g("web")}, phone = g("phone"), email = g("email");
  const quick = [];
  if (phone) quick.push(["phone", "tel:" + phone.replace(/\s+/g, "")]);
  if (email) quick.push(["mail", "mailto:" + email]);
  if (links.ig) quick.push(["ig", link(links.ig, "https://instagram.com/")]);
  if (links.fb) quick.push(["fb", link(links.fb, "https://facebook.com/")]);
  if (links.tt) quick.push(["tt", link(links.tt, "https://tiktok.com/@")]);
  if (links.web) quick.push(["web", /^https?:\/\//i.test(links.web) ? links.web : "https://" + links.web]);
  const sections = SCHEMA.sections.map((s, i) => {
    const el = $(`[data-sec="${i}"]`); let d;
    if (s.k === "kv") d = s.labels.map((l, j) => [l, $(`[data-kv="${j}"]`, el).value.trim()]);
    else if (s.k === "chips") d = $("[data-chips]", el).value.split(",").map(x => x.trim()).filter(Boolean);
    else if (s.k === "gal") d = $$("img", el).map(x => x.src);
    else if (s.k === "spotify") { const v = $("[data-spot]", el).value.trim(); d = SPOT.test(v) ? [v] : []; }
    else if (s.k === "qr") d = $$(".erow", el).map(r => $$("[data-f]", r).map(x => x.value.trim())).filter(f => f[1]).slice(0, 3).map(f => [f[0] || "QR code", /^https?:\/\//i.test(f[1]) ? f[1] : "https://" + f[1]]);
    else d = $$(".erow", el).map(r => {
      const f = $$("[data-f]", r).map(x => x.value.trim());
      return s.k === "skills" ? [f[0], Math.min(100, Math.max(0, +f[1] || 0))] : f;
    }).filter(f => f[0]);
    return [s.i, s.t, s.k, d];
  });
  return {name:g("name") || "Your name", sub:g("sub"), loc:g("loc"), phone, email, links, quick, photo,
          slides:SCHEMA.slides.map((_, i) => g("sl" + i)).filter(Boolean), sections, theme, accent, course: $("#course") ? $("#course").value : (saved.course || "")};
}


// ---- Online account (Supabase) ----
const nextUrl = () => encodeURIComponent("editor.html?type=" + type);
async function loadRemote() {
  if (!window.sb) return;
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return;
  remote.signedIn = true; remote.userId = session.user.id; remote.email = session.user.email || "";
  const { data } = await sb.from("profiles").select("id,slug,published,data").eq("owner_id", remote.userId).eq("type", type).maybeSingle();
  if (data) {
    saved = data.data || {}; photo = saved.photo || ""; L = saved.links || {}; theme = saved.theme || ""; accent = saved.accent || "";
    remote.profileId = data.id; remote.slug = data.slug || ""; remote.published = data.published;
  }
  const c = await sb.from("cards").select("public_id,profile_id,paid_until,plan");
  remote.cards = c.data || [];
  const sub = await sb.from("subscriptions").select("paid_until").eq("plan", "professional").maybeSingle();
  remote.pro = sub.data && sub.data.paid_until ? new Date(sub.data.paid_until) : null;
}
function publishHTML() {
  if (!remote.signedIn) return `<section class="form-section"><h2>Publish</h2><p>Sign in to save your profile online and get a link you can share. <a class="inline-link" href="activate.html?next=${nextUrl()}">Sign in or activate your card</a></p></section>`;
  const assignOn = !remote.cards.some(c => c.profile_id) || remote.cards.some(c => c.profile_id && c.profile_id === remote.profileId);
  const assign = remote.cards.length ? `<div class="form-group"><label class="check"><input type="checkbox" id="assign" ${assignOn ? "checked" : ""}> Open this profile when my card is tapped</label></div>` : "";
  const isPro = type === "professional";
  const ends = isPro ? remote.pro : remote.cards.map(c => c.paid_until ? new Date(c.paid_until) : null).filter(Boolean).sort((x, y) => y - x)[0];
  const active = !!ends && ends > new Date();
  const plan = (!isPro && !remote.cards.length) ? "" : active
    ? `<p class="hint">Your ${isPro ? "Professional" : "Student"} plan is active until ${esc(ends.toLocaleDateString())}.</p>`
    : `<p class="hint" style="color:#B3261E;font-weight:600">${isPro ? "Professional is a separate monthly plan." : "Your ₱5 monthly plan is not active."} Your public link stays hidden until it is. Pay by GCash or Maribank to 09708131228 and send your receipt. <a class="inline-link" href="index.html#pricing">Payment details</a></p>`;
  return `<section class="form-section"><h2>Publish</h2><p>Pick a link name, then turn on Public so people can open your profile.</p>
    <div class="form-group"><label for="slug">Link name</label><input id="slug" value="${esc(remote.slug)}" placeholder="e.g. alex-rivera" maxlength="30" autocapitalize="off" autocomplete="off"><p class="hint" id="pubLink"></p></div>
    <div class="form-group"><label class="check"><input type="checkbox" id="pub" ${remote.published ? "checked" : ""}> Make my profile public</label></div>${plan}${assign}</section>`;
}
function showLink() {
  const el = $("#pubLink"), s = $("#slug"); if (!el || !s) return;
  const v = s.value.trim().toLowerCase();
  el.textContent = /^[a-z0-9][a-z0-9-]{2,29}$/.test(v) ? "Your link: " + new URL("profile.html?u=" + v, location.href).href : "3 to 30 letters, numbers or dashes.";
}
function showAcct() {
  const a = $("#acct"); if (!a) return;
  if (remote.signedIn) {
    a.innerHTML = `<span class="acct-mail">${esc(remote.email)}</span><button type="button" class="link-sm" id="signout">Sign out</button>`;
    $("#signout").onclick = async () => { await sb.auth.signOut(); location.reload(); };
  } else a.innerHTML = `<a class="back-link" href="activate.html?next=${nextUrl()}">Sign in</a>`;
}
async function boot() {
  try { await loadRemote(); } catch (e) { console.error(e); }
  try { await loadCommunities(); } catch (e) { console.error(e); }
  if (window.sb && !remote.signedIn) { location.replace("activate.html?plan=" + type + "&next=" + nextUrl()); return; }
  if (remote.signedIn && !remote.cards.some(c => c.plan === type)) {
    const other = remote.cards[0] && remote.cards[0].plan;
    $(".editor-container").innerHTML = `<div class="form-section"><h2>${other ? "This is a " + esc(NAMES[other]) + " account" : "Activate your card first"}</h2><p>${other ? "Your account uses the " + esc(NAMES[other]) + " plan, so you can only build a " + esc(NAMES[other]) + " profile. " : "Enter the Activation Code you received after paying to build your profile. "}</p><a class="primary-btn btn-link" href="${other ? "editor.html?type=" + other : "activate.html?plan=" + type}">${other ? "Open my " + esc(NAMES[other]) + " profile" : "Enter my code"}</a></div>`;
    return;
  }
  build(); markPick(); showLink(); showAcct();
}

function status(m, err) { const s = $("#status"); s.textContent = m; s.className = err ? "err" : ""; }
async function save() {
  const data = collect();
  let localOk = true;
  try { localStorage.setItem(KEY(type), JSON.stringify(data)); } catch { localOk = false; }
  if (!remote.signedIn) {
    if (localOk) { status("Saved on this device. Sign in to save online."); return true; }
    status("Storage is full. Remove a few photos and try again.", true); return false;
  }
  const slug = ($("#slug") ? $("#slug").value.trim().toLowerCase() : "");
  const published = !!($("#pub") && $("#pub").checked);
  if (slug && !/^[a-z0-9][a-z0-9-]{2,29}$/.test(slug)) { status("Link name: 3 to 30 letters, numbers or dashes.", true); return false; }
  if (published && !slug) { status("Choose a link name to make your profile public.", true); return false; }
  const { data: row, error } = await sb.from("profiles")
    .upsert({ owner_id: remote.userId, type, slug: slug || null, published, data }, { onConflict: "owner_id,type" })
    .select("id").single();
  if (error) {
    status(error.code === "23505" ? "That link name is taken. Try another." : error.code === "23514" ? "Profile is too large. Remove a few photos." : "Could not save online: " + error.message, true);
    return false;
  }
  remote.profileId = row.id;
  if ($("#assign") && $("#assign").checked && remote.cards.length) {
    const r = await sb.from("cards").update({ profile_id: row.id }).eq("owner_id", remote.userId);
    if (!r.error) remote.cards = remote.cards.map(c => ({ ...c, profile_id: row.id }));
  }
  status("All changes saved online"); return true;
}
let timer;
const queue = () => { status("Saving…"); clearTimeout(timer); timer = setTimeout(save, 400); };

const form = $("#form");
boot();
form.addEventListener("input", e => {
  if (e.target.id === "slug") showLink();
  if (e.target.id === "accCustom") { accent = e.target.value; markPick(); }
  if (e.target.matches("[data-spot]")) spotHint();
  queue();
});
form.addEventListener("click", e => {
  const add = e.target.closest("[data-add]"), rm = e.target.closest(".rm");
  const th = e.target.closest("[data-th]"), ac = e.target.closest("[data-ac]");
  if (th) { theme = th.dataset.th; markPick(); queue(); }
  if (ac) { accent = ac.dataset.ac; markPick(); queue(); }
  if (add && SCHEMA.sections[add.dataset.add].k === "qr" && $$(".erow", add.closest("section")).length >= 3) { status("You can add up to 3 QR codes.", true); return; }
  if (add) { const s = SCHEMA.sections[add.dataset.add]; $("[data-rows]", add.closest("section")).insertAdjacentHTML("beforeend", row(s.k, s.a)); $("[data-rows] .erow:last-child input", add.closest("section")).focus(); }
  if (rm) { const r = rm.closest(".erow, figure"); r.remove(); queue(); }
  if (e.target.id === "pRm") { photo = ""; $("#pPrev").hidden = true; $("#pPh").hidden = false; queue(); }
});
form.addEventListener("change", async e => {
  if (e.target.id === "pIn" && e.target.files[0]) {
    const url = await resize(e.target.files[0], 800, .8);
    if (url) { photo = url; $("#pPrev").src = url; $("#pPrev").hidden = false; $("#pPh").hidden = true; queue(); }
  }
  if (e.target.matches("[data-galin]")) {
    const box = $("[data-gal]", e.target.closest("section"));
    for (const f of [...e.target.files]) {
      if ($$("figure", box).length >= GALMAX) { status("You can add up to " + GALMAX + " photos.", true); break; }
      const url = await resize(f, 500, .75);
      if (url) box.insertAdjacentHTML("beforeend", thumb(url));
    }
    e.target.value = ""; queue();
  }
});
$("#view").onclick = async () => { if (await save()) location.href = "profile.html?type=" + type; };
$("#clear").onclick = async () => {
  if (confirm("Clear everything in this " + type + " profile?")) {
    localStorage.removeItem(KEY(type));
    if (remote.signedIn) await sb.from("profiles").delete().eq("owner_id", remote.userId).eq("type", type);
    location.reload();
  }
};
