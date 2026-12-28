const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const KEY = t => "nfc_profile_" + t;
const NAMES = {personal:"Personal", professional:"Professional"};
const LEGACY = {personal:"student"};   // old saved drafts used the key "student"

let type = new URLSearchParams(location.search).get("type") || sessionStorage.getItem("selectedProfile") || "personal";
if (type === "student") type = "personal";
if (!NAMES[type]) type = "personal";
sessionStorage.setItem("selectedProfile", type);

// What each profile type lets people fill in
const SCHEMA = {
  personal: {
    headline: "e.g. BS Information Technology",
    community: true,
    slides: ["Who you are", "What you are up to now", "How people can reach you"],
    sections: [
      {i:"user",  t:"About me", k:"kv", labels:["Birthday","Hometown"]},
      {i:"star",  t:"Hobbies and interests", k:"chips", hint:"What you love doing, separated with commas, e.g. guitar, basketball, cooking, travel"},
      {i:"grid",  t:"Gallery", k:"gal"},
      {i:"wallet",t:"Payment accounts", k:"copy", a:["Account, e.g. GCash","Number"], add:"account"},
      {i:"music", t:"Music", k:"spotify"},
      {i:"grid",  t:"QR codes", k:"qr", a:["Label, e.g. My portfolio","Link"], add:"QR code"},
      {i:"music", t:"Voice or song", k:"audio", d:"Upload a short voice intro of yourself, or a song you sing or made. Visitors choose whether to press play."},
      {i:"video", t:"Videos", k:"video", d:"Add up to 4 videos from YouTube, TikTok or Facebook. YouTube videos play right on your profile.", a:["Title, e.g. School recital","Video link"], add:"video"},
      {i:"brief", t:"School projects and creative work", k:"list", cat:"student", d:"School projects, creative work and performances. Add clips in Videos.", a:["Project name","Link or short details"], add:"project"},
      {i:"trophy",t:"Certificates and achievements", k:"list", cat:"student", a:["Certificate or achievement","Issuer and year"], add:"award"},
      {i:"star",  t:"Talents and skills", k:"chips", cat:"student", hint:"Separate with commas, e.g. singing, chess, basketball"},
      {i:"star",  t:"Featured highlights", k:"featured", d:"Up to 3 things you want visitors to notice first. They appear at the top of your profile.", a:["Highlight, e.g. Regional MVP 2026","Short detail"], add:"highlight"},
      {i:"game",  t:"Gaming profile", k:"kv", cat:"gamer", labels:["Username","Main game","Platform","Rank","Team or clan","Online status","Recently played"]},
      {i:"game",  t:"Favorite games", k:"chips", cat:"gamer", hint:"Separate with commas, e.g. Valorant, Mobile Legends, Minecraft"},
      {i:"trophy",t:"Gaming achievements", k:"list", cat:"gamer", d:"Rankings, tournament results and milestones. Add your clips in Gaming highlights.", a:["Achievement or rank","Game and season"], add:"achievement"},
      {i:"video", t:"Gaming highlights", k:"video", cat:"gamer", d:"Add up to 4 highlight clips from YouTube, TikTok or Facebook. YouTube clips play right on your profile.", a:["Title, e.g. Ace clutch in Valorant","Video link"], add:"highlight clip"},
      {i:"user",  t:"Athlete profile", k:"kv", cat:"athlete", labels:["Sport","Team","Position","Level"]},
      {i:"trophy",t:"Records and results", k:"list", cat:"athlete", d:"Awards, records and competition results. Add training or game highlights in Videos and Gallery.", a:["Result, award or record","Event and year"], add:"result"},
      {i:"cap",   t:"School", k:"kv", cat:"student", labels:["School","Course","Grade or year level"]},
      {i:"game",  t:"Gaming profile links", k:"list", cat:"gamer", d:"Your Steam, Discord, Twitch or in-game profile links.", a:["Platform, e.g. Steam","Profile link"], add:"gaming link"},
      {i:"star",  t:"Athletic interests", k:"chips", cat:"athlete", hint:"Separate with commas, e.g. running, weight training, volleyball"},
      {i:"user", t:"Emergency info", k:"kv", off:1, d:"Hidden until you turn it on. Anyone who opens your profile can read this, so add only what a helper needs. Never add ID numbers or ID photos.", labels:["Emergency contact name","Relationship","Contact number","Blood type","Allergies","Medical conditions or notes"]}]},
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
      {i:"grid",  t:"QR codes", k:"qr", a:["Label, e.g. Portfolio","Link"], add:"QR code"},
      {i:"music", t:"Voice intro or audio", k:"audio", d:"Add a short voice intro, voice-over, podcast clip or original audio. Visitors choose whether to press play."},
      {i:"video", t:"Videos", k:"video", d:"Add up to 4 videos from YouTube, TikTok or Facebook. YouTube videos play right on your profile.", a:["Title, e.g. Product demo","Video link"], add:"video"},
      {i:"brief", t:"Projects", k:"list", d:"Case studies and work you want to show.", a:["Project name","Link or short details"], add:"project"},
      {i:"trophy",t:"Awards and certificates", k:"list", a:["Award or certificate","Issuer and year"], add:"award"},
      {i:"star",  t:"Featured highlights", k:"featured", d:"Up to 3 things you want visitors to notice first. They appear at the top of your profile.", a:["Highlight, e.g. 10 years in fintech","Short detail"], add:"highlight"},
      {i:"cal",   t:"Book an appointment", k:"cta", d:"Add a booking link so clients can schedule a call or meeting. It shows as a button at the top of your profile.", a:["Button text, e.g. Book a free call","Booking link"], add:"booking link"},
      {i:"file",  t:"Resume", k:"cta", d:"Link to your resume (Google Drive, Dropbox or a PDF link). Visitors can view or download it.", a:["Button text, e.g. Download my resume","Resume link"], add:"resume link"},
      {i:"user", t:"Emergency info", k:"kv", off:1, d:"Hidden until you turn it on. Anyone who opens your profile can read this, so add only what a helper needs. Never add ID numbers or ID photos.", labels:["Emergency contact name","Relationship","Contact number","Blood type","Allergies","Medical conditions or notes"]},
      {i:"cal",    t:"Appointment times", k:"booking", d:"Set your fixed schedule. Visitors pick a day and time, then send you the request by email or text. Booked times are not blocked automatically.", a:["Days, e.g. Mon-Fri","Times, e.g. 9:00 AM, 2:00 PM"], add:"schedule"},
      {i:"wallet", t:"Products", k:"products", d:"Show what you sell.", a:["Product name","Price and short details"], add:"product"},
      {i:"brief", t:"Featured work", k:"work", d:"Up to 6 items with a picture. They appear first in Featured Work on your profile."},
      {i:"user", t:"Testimonials", k:"list", d:"What clients or colleagues said. Only add real quotes you have permission to share.", a:["Name and role","What they said"], add:"testimonial"},
      {i:"chart", t:"Numbers", k:"list", d:"Up to 4 figures shown under your photo. Use only real ones.", a:["Number, e.g. 25+","What it counts"], add:"number"},
      {i:"brief", t:"How I work", k:"list", d:"The steps a client goes through with you.", a:["Step","What happens"], add:"step"},
      {i:"user", t:"FAQ", k:"list", d:"Questions people often ask you.", a:["Question","Answer"], add:"question"}]}
}[type];

// Cards at the top of each category on the profile. Added at the end so older saved data still lines up.
if (type === "personal") ["student","gamer","athlete"].forEach(c => {
  const n = c[0].toUpperCase() + c.slice(1);
  const eg = {student:["3rd, e.g.","Year level"], gamer:["1.84","K/D"], athlete:["24+","Games"]}[c];
  SCHEMA.sections.push(
    {i:"star", t:n + " motto", k:"kv", cat:c, d:"A short quote and your current goal.", labels:["Quote","My goal"]},
    {i:"chart", t:n + " stats", k:"list", cat:c, d:"Up to 3 numbers shown big on your profile.", a:["Number, e.g. " + eg[0].replace(", e.g.",""),"Label, e.g. " + eg[1]], add:"stat"});
});

let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY(type)) || localStorage.getItem("nfc_profile_" + (LEGACY[type] || type))) || {}; } catch {}
let photo = saved.photo || "";
const CATS = [["student","Student"],["gamer","Gamer"],["athlete","Athlete"]];
let category = saved.category || "student";
let theme = saved.theme || "", accent = saved.accent || "", communities = [];
const dimOf = v => { const n = Number(v); return v == null || v === "" || !Number.isFinite(n) ? 45 : Math.min(80, Math.max(0, Math.round(n))); };
let bg = typeof saved.bg === "string" ? saved.bg : "", bgDim = dimOf(saved.bgDim);
const GALMAX = type === "personal" ? 5 : 6;
const SPOTMAX = 5;
const spotRow = u => `<div class="audrow"><input data-spot type="url" aria-label="Spotify link" placeholder="https://open.spotify.com/track/..." value="${esc(u || "")}"><button type="button" class="rm" aria-label="Remove link">×</button></div>`;
const SPOT = /^https:\/\/open\.spotify\.com\/(?:intl-[a-z]{2,5}\/)?(?:track|album|playlist|episode|show|artist)\/[A-Za-z0-9]{10,30}/;
// Same colors as profile.css: [page background, accent, text, card]
const PAL = {"":["#0B0B0D","#CDCFD6","#F2F1EC","#141417"],light:["#F8F3F4","#A94F68","#29151B","#FFFFFF"],dark:["#0D0D10","#E4E4EC","#F2F2F5","#17171C"],navy:["#0B1630","#8FB0FF","#EAF0FF","#122042"],pink:["#0D0D10","#E9B5C2","#F7ECEF","#2A1019"],green:["#0B1F14","#8FD4A6","#EAF8EF","#11301E"]};
const THEMES = [["","Default","#141417","#CDCFD6"],["light","Light","#F8F3F4","#A94F68"],["dark","Dark","#0D0D10","#E4E4EC"],["navy","Navy","#122042","#8FB0FF"],["pink","Pink","#2A1019","#F2A9BD"],["green","Green","#11301E","#8FD4A6"]];
const ACCENTS = [["#E9B5C2","Pink"],["#B9A4FF","Violet"],["#F2A38C","Coral"],["#8FB0FF","Blue"],["#8FD4A6","Mint"],["#F5D067","Gold"],["#A94F68","Rose"]];
const TITLES = new Set(SCHEMA.sections.map(s => s.t));
const savedSec = (s, i) => {
  const a = saved.sections || [];
  const r = a.find(x => x && (x[1] === s.t || (s.t === "Music" && x[1] === "Profile music")) && x[2] === s.k) || (a[i] && a[i][2] === s.k && !TITLES.has(a[i][1]) ? a[i] : null);
  if (s.t === "School" && s.k === "kv") {   // Course and Grade moved here from About me
    const ab = a.find(x => x && x[1] === "About me" && x[2] === "kv"), old = ab && Array.isArray(ab[3]) ? ab[3] : [];
    const d = [0, 1, 2].map(j => (r && r[3] && r[3][j] && r[3][j][1]) || (j ? (old[j + 1] && old[j + 1][1]) || "" : ""));
    return d.some(Boolean) ? [s.i, s.t, s.k, d.map((v, j) => [s.labels[j], v]), r ? r[4] : 0, s.cat || ""] : r;
  }
  return r;
};
const remote = {signedIn:false, userId:null, email:"", profileId:null, slug:"", published:false, cards:[], pro:null, subs:{}};

const row = (k, a, v = []) => k === "skills"
  ? `<div class="erow"><input data-f aria-label="Skill" placeholder="Skill" value="${esc(v[0])}"><input data-f class="pct" type="number" min="0" max="100" aria-label="Skill level, 0 to 100" placeholder="Level 0-100" value="${esc(v[1])}"><button type="button" class="mv" aria-label="Move up">↑</button><button type="button" class="rm" aria-label="Remove row">×</button></div>`
  : `<div class="erow"><input data-f aria-label="${esc(a[0])}" placeholder="${esc(a[0])}" value="${esc(v[0])}"><input data-f aria-label="${esc(a[1])}" placeholder="${esc(a[1])}" value="${esc(v[1])}"><button type="button" class="mv" aria-label="Move up">↑</button><button type="button" class="rm" aria-label="Remove row">×</button></div>`;
const thumb = src => `<figure><img src="${esc(src)}" alt=""><button type="button" class="rm" aria-label="Remove photo">×</button></figure>`;

const audRow = (t, u) => `<div class="audrow" data-url="${esc(u)}"><input data-t aria-label="Audio title" placeholder="Title, e.g. Hi, I'm Jay, or My cover of ..." maxlength="60" value="${esc(t)}"><button type="button" class="rm" aria-label="Remove audio">×</button><audio controls preload="none" src="${esc(u)}"></audio></div>`;

const WORKMAX = 6, WORKCATS = ["Projects", "Services", "Portfolio"];
const workRow = (v = []) => `<div class="workrow">
  <div class="workpic">${v[2] ? `<img src="${esc(v[2])}" alt="">` : "<span>No picture</span>"}</div>
  <label class="btn-sm">Choose picture<input type="file" accept="image/*" hidden data-workin></label>
  <input data-w="0" aria-label="Title" placeholder="Title" maxlength="60" value="${esc(v[0])}">
  <select data-w="1" aria-label="Category">${WORKCATS.map(c => `<option ${v[1] === c ? "selected" : ""}>${c}</option>`).join("")}</select>
  <textarea data-w="3" rows="3" aria-label="Description" placeholder="Short description" maxlength="240">${esc(v[3])}</textarea>
  <input data-w="4" aria-label="Price or label" placeholder="Price or label (optional)" maxlength="40" value="${esc(v[4])}">
  <input data-w="5" type="url" aria-label="Project link" placeholder="Link (optional)" value="${esc(v[5])}">
  <button type="button" class="btn-sm" data-workrm>Remove item</button></div>`;

function sectionHTML(s, i) {
  const sv = savedSec(s, i), d = sv ? sv[3] : null;
  const off = sv ? sv[4] === 1 : !!s.off;   // new private sections start hidden
  let b = "";
  if (s.k === "kv") b = `<div class="two">${s.labels.map((l, j) => `<div class="form-group"><label for="s${i}k${j}">${esc(l)}</label><input id="s${i}k${j}" data-kv="${j}" value="${esc(d && d[j] ? d[j][1] : "")}"></div>`).join("")}</div>`;
  else if (s.k === "chips") b = `<div class="form-group"><input data-chips aria-label="${esc(s.t)}" value="${esc(Array.isArray(d) ? d.join(", ") : "")}"><p class="hint">${esc(s.hint)}</p></div>`;
  else if (s.k === "spotify") b = `<div data-spotbox>${(Array.isArray(d) && d.length ? d : [""]).slice(0, SPOTMAX).map(spotRow).join("")}</div><button type="button" class="add-btn" data-addspot>Add Spotify link</button><p class="hint" data-spothint>Paste Spotify links to songs, albums, playlists or an artist. For a top 5, add 5 song links or one playlist. Visitors can play them right on your profile.</p>`;
  else if (s.k === "audio") b = `<div data-aud>${(Array.isArray(d) ? d : []).filter(x => x && x[1]).map(x => audRow(x[0], x[1])).join("")}</div><label class="add-btn">Upload a voice or song (mp3 or m4a, up to 5 MB)<input type="file" accept="audio/*" hidden data-audin></label><p class="hint">Up to 2 clips. Keep each one short, about 30 to 60 seconds.</p>`;
  else if (s.k === "work") b = `<div data-work>${(Array.isArray(d) ? d : []).map(workRow).join("")}</div><button type="button" class="add-btn" data-addwork>Add work item</button>`;
  else if (s.k === "gal") b = `<div class="gal-edit" data-gal>${(Array.isArray(d) ? d : []).map(thumb).join("")}</div><label class="add-btn">Add photos (up to ${GALMAX})<input type="file" accept="image/*" multiple hidden data-galin></label>`;
  else {
    const rows = Array.isArray(d) && d.length ? d : [[]];
    b = `<div data-rows>${rows.map(r => row(s.k, s.a, r)).join("")}</div><button type="button" class="add-btn" data-add="${i}">Add ${esc(s.add)}</button>`;
  }
  return `<section class="form-section" data-sec="${i}"${s.cat ? ` data-cat="${s.cat}"` : ""}${s.cat && s.cat !== category ? " hidden" : ""}><h2>${esc(s.t)}</h2><label class="check showrow"><input type="checkbox" data-show ${off ? "" : "checked"}> Show on my profile</label>${s.k === "qr" ? "<p>Add up to 3. Each link becomes a QR code on your profile.</p>" : s.d ? `<p>${esc(s.d)}</p>` : ""}${b}</section>`;
}

const field = (id, label, v, extra = "") => `<div class="form-group"><label for="${id}">${label}</label><input id="${id}" value="${esc(v)}" ${extra}></div>`;
let L = saved.links || {};

function appearanceHTML() {
  const open = colorsOpen();
  const grp = (k, n, t, d, body) => `<div class="cgrp"><div class="chead"><span class="cnum">${n}</span><div><span class="lbl">${t}</span><p class="hint">${d}</p></div><span class="ccur" data-cur="${k}"></span></div>${body}</div>`;
  return `<section class="form-section" id="colorsSec"><div class="chdr"><h2>Colors</h2><button type="button" class="btn-sm" id="colorsToggle" aria-expanded="${open}" aria-controls="colorsBody">${open ? "Minimize" : "Expand"}</button></div>
    <p class="csum" id="colorsSum" ${open ? "hidden" : ""}></p>
    <div id="colorsBody" ${open ? "" : "hidden"}>
    <p class="hint" style="margin:10px 0 0">Colors change how your public profile looks to everyone who opens your card. The preview below shows it live.</p>
    <div class="cprev" id="cprev" aria-label="Profile color preview"><div class="cp-in"><div class="cp-av" id="cpAv">A</div><b class="cp-n" id="cpName">Your name</b><small class="cp-s" id="cpSub">Your headline</small>
      <div class="cp-row"><span class="cp-btn">Save contact</span><span class="cp-chip">Interest</span><span class="cp-chip">Skill</span></div>
      <div class="cp-card"><span>GCash<small>0917 000 0000</small></span><span class="cp-btn sm">Copy</span></div></div></div>
    ${grp("theme", 1, "Theme", "Used for your profile's page background, cards and text colors. Pick one.",
      `<div class="pick" role="radiogroup" aria-label="Theme">${THEMES.map(([v, n, bg, ac]) => `<button type="button" class="pk" role="radio" aria-checked="false" data-th="${v}"><i style="background:linear-gradient(135deg,${bg} 50%,${ac} 50%)"></i>${n}</button>`).join("")}</div>`)}
    ${grp("accent", 2, "Accent color", "Used for buttons, tabs, icons, progress bars and links. Auto uses the theme's own color. Custom lets you pick any color.",
      `<div class="pick" role="radiogroup" aria-label="Accent color"><button type="button" class="pk" role="radio" aria-checked="false" data-ac=""><i style="background:#ddd"></i>Auto</button>${ACCENTS.map(([c, n]) => `<button type="button" class="pk" role="radio" aria-checked="false" data-ac="${c}"><i style="background:${c}"></i>${n}</button>`).join("")}<span class="pk custom" aria-checked="false"><i style="background:conic-gradient(#f55,#fd5,#5d5,#5df,#55f,#f5f,#f55)"></i>Custom<input type="color" id="accCustom" aria-label="Custom accent color" value="#A94F68"></span></div>`)}
    ${grp("bg", 3, "Background photo", "Optional. Shown behind your whole profile, with your cards on top. This page changes right away so you can see it.",
      `<div class="photo-edit"><img id="bgPrev" alt="Background preview" style="width:132px;height:88px;border-radius:14px" ${bg ? `src="${esc(bg)}"` : "hidden"}>
        <div class="photo-actions"><label class="btn-sm" style="cursor:pointer">Choose background<input type="file" id="bgIn" accept="image/*" hidden></label><button type="button" class="btn-sm" id="bgRm" ${bg ? "" : "hidden"}>Remove</button></div></div>
      <label class="lbl" for="bgDim" style="margin-top:16px">Darken photo: <span id="bgDimV">${bgDim}</span>%</label>
      <input id="bgDim" type="range" min="0" max="80" step="5" value="${bgDim}" style="padding:0;min-height:28px;border:0;background:none;accent-color:#CDCFD6">`)}
    </div></section>`;
}
const colorsOpen = () => { try { return localStorage.tn_colors_open !== "0"; } catch { return true; } };
function colorSum() {
  const th = THEMES.find(t => t[0] === theme) || THEMES[0], pre = ACCENTS.find(a => a[0].toLowerCase() === (accent || "").toLowerCase());
  const t = th[1], a = !accent ? "Auto" : pre ? pre[1] : "Custom " + accent.toUpperCase(), g = /^data:image/.test(bg) ? "Photo, " + bgDim + "% dark" : "None";
  const set = (k, v) => { const el = $(`[data-cur="${k}"]`); if (el) el.textContent = v; };
  set("theme", t); set("accent", a); set("bg", g);
  colorPrev();
  const sm = $("#colorsSum"); if (sm) sm.textContent = `Theme: ${t} · Accent: ${a} · Background: ${g}`;
}
function colorPrev() {
  const pv = $("#cprev"); if (!pv) return;
  const th = THEMES.find(t => t[0] === theme) ? theme : "", [pb, pa0, pt, pc] = PAL[th], pa = th === "" && type === "professional" ? "#E4E4EC" : pa0, hex = /^#[0-9a-f]{6}$/i.test(accent || ""), ac = hex ? accent : pa;
  const n = parseInt(ac.slice(1), 16), lum = (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255;
  pv.style.setProperty("--cp-ink", pt); pv.style.setProperty("--cp-card", pc); pv.style.setProperty("--cp-ac", ac); pv.style.setProperty("--cp-on", lum > .6 ? "#1C0A12" : "#fff");
  const photo = /^data:image\/(?:jpeg|png|webp);base64,/.test(bg), dm = bgDim + "%";
  pv.style.background = photo ? `linear-gradient(color-mix(in srgb, ${pb} ${dm}, transparent), color-mix(in srgb, ${pb} ${dm}, transparent)), url("${bg}") center/cover no-repeat, ${pb}` : `radial-gradient(circle at 50% -10%, color-mix(in srgb, ${ac} 26%, transparent), transparent 62%), ${pb}`;
  const nm = $("#name") ? $("#name").value.trim() : "", sb = $("#sub") ? $("#sub").value.trim() : "";
  $("#cpName").textContent = nm || "Your name"; $("#cpSub").textContent = sb || "Your headline";
  $("#cpAv").textContent = (nm[0] || "A").toUpperCase();
}
function setColorsOpen(open) {
  const body = $("#colorsBody"), btn = $("#colorsToggle"), sm = $("#colorsSum"); if (!body || !btn) return;
  body.hidden = !open; if (sm) sm.hidden = open;
  btn.setAttribute("aria-expanded", open); btn.textContent = open ? "Minimize" : "Expand";
  try { localStorage.tn_colors_open = open ? "1" : "0"; } catch {}
}
function communityHTML() {
  if (!SCHEMA.community || !communities.length) return "";
  return `<section class="form-section"><h2>Course community</h2><p>Pick your course to show a join button for your classmates' group on your profile.</p>
    <div class="form-group"><label for="course">Course</label><select id="course"><option value="">None</option>${communities.map(c => `<option value="${esc(c.key)}" ${saved.course === c.key ? "selected" : ""}>${esc(c.label)}</option>`).join("")}</select></div></section>`;
}
function categoryHTML() {
  if (type !== "personal") return "";
  return `<section class="form-section"><h2>Categories</h2><p>Tap a category to fill in its details. Visitors can switch between Student, Gamer and Athlete on your profile. The one you tap last opens first.</p>
    <div class="pick" role="radiogroup" aria-label="Profile category">${CATS.map(([v, n]) => `<button type="button" class="pk" role="radio" aria-checked="${v === category}" data-cat-pick="${v}">${n}</button>`).join("")}</div></section>`;
}
function ensureBgCss() {
  if (document.getElementById("tnBgCss")) return;
  const st = document.createElement("style"); st.id = "tnBgCss";
  st.textContent = "body.has-bg{isolation:isolate}body.has-bg::before{content:'';position:fixed;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(rgba(var(--bg-ov,0,0,0),var(--bg-dim,.45)),rgba(var(--bg-ov,0,0,0),var(--bg-dim,.45))),var(--user-bg) center/cover no-repeat}"
    + "body.has-bg .form-section{background:rgba(14,14,17,.82)!important;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}body.has-bg .editor-heading,body.has-bg .pv-meter,body.has-bg .jump{background:rgba(12,12,15,.62);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}body.has-bg .editor-heading{padding:18px 22px;border-radius:22px}"
    + ".chdr{display:flex;align-items:center;justify-content:space-between;gap:12px}.chdr h2{margin:0}.csum{margin:10px 0 0;font-size:13px}.cgrp{margin-top:22px;padding-top:20px;border-top:1px solid var(--line)}.chead{display:flex;align-items:flex-start;gap:12px;margin-bottom:12px}.chead>div{flex:1;min-width:0}.chead .lbl{margin:0}.chead .hint{margin:2px 0 0}.cnum{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--ink);color:#070708;font:800 13px Figtree,sans-serif}.cprev{margin:14px 0 0;border-radius:20px;overflow:hidden;border:1px solid var(--line)}.cp-in{padding:22px;color:var(--cp-ink)}.cp-av{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:var(--cp-ac);color:var(--cp-on);font:800 20px Figtree,sans-serif;margin-bottom:10px}.cp-n{display:block;font:800 22px Figtree,sans-serif;letter-spacing:-.03em;color:var(--cp-ink)}.cp-s{display:block;margin-top:2px;font-size:13px;color:color-mix(in srgb,var(--cp-ink) 64%,transparent)}.cp-row{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}.cp-btn{display:inline-flex;align-items:center;min-height:36px;padding:0 16px;border-radius:50px;background:var(--cp-ac);color:var(--cp-on);font:700 13px Figtree,sans-serif}.cp-btn.sm{min-height:30px;padding:0 12px;font-size:12px}.cp-chip{display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border-radius:50px;border:1px solid color-mix(in srgb,var(--cp-ink) 22%,transparent);color:var(--cp-ink);font-size:13px}.cp-card{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:14px;border:1px solid color-mix(in srgb,var(--cp-ink) 18%,transparent);background:color-mix(in srgb,var(--cp-card) 80%,transparent);font:700 14px Figtree,sans-serif;color:var(--cp-ink)}.cp-card small{display:block;font-weight:400;font-size:12px;color:color-mix(in srgb,var(--cp-ink) 64%,transparent)}.ccur{flex:none;max-width:45%;padding:4px 12px;border-radius:50px;border:1px solid var(--line);font-size:12px;font-weight:600;color:var(--silver);text-align:right;overflow-wrap:anywhere}";
  document.head.appendChild(st);
}
function applyBg() {
  ensureBgCss();
  const ok = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(bg), b = document.body;
  b.classList.toggle("has-bg", ok);
  if (ok) { b.style.setProperty("--user-bg", `url("${bg}")`); b.style.setProperty("--bg-dim", (bgDim / 100).toFixed(2)); }
  else { b.style.removeProperty("--user-bg"); b.style.removeProperty("--bg-dim"); }
  const p = $("#bgPrev"), r = $("#bgRm"), v = $("#bgDimV");
  if (p) { p.hidden = !ok; if (ok) p.src = bg; }
  if (r) r.hidden = !ok;
  if (v) v.textContent = bgDim;
  colorSum();
}
function markCat() {
  $$("[data-cat-pick]").forEach(b => b.setAttribute("aria-checked", b.dataset.catPick === category));
  $$("[data-sec][data-cat]").forEach(s => { s.hidden = s.dataset.cat !== category; });
}
function markPick() {
  $$("[data-th]").forEach(b => b.setAttribute("aria-checked", b.dataset.th === theme));
  const pre = ACCENTS.map(a => a[0].toLowerCase()), cur = (accent || "").toLowerCase();
  $$("[data-ac]").forEach(b => b.setAttribute("aria-checked", b.dataset.ac.toLowerCase() === cur));
  const c = $("#accCustom");
  if (c) { if (/^#[0-9a-f]{6}$/i.test(accent)) c.value = accent; c.parentElement.setAttribute("aria-checked", !!cur && !pre.includes(cur)); }
  colorSum();
}
function spotHint() {
  const h = $("[data-spothint]"); if (!h) return;
  const bad = $$("[data-spot]").some(i => i.value.trim() && !SPOT.test(i.value.trim()));
  h.textContent = bad ? "One link doesn't look like Spotify. It should start with https://open.spotify.com/" : "Paste Spotify links to songs, albums, playlists or an artist. For a top 5, add 5 song links or one playlist. Visitors can play them right on your profile."; h.style.color = bad ? "#B3261E" : "";
}
async function loadCommunities() {
  if (!window.sb || !SCHEMA.community) return;
  const { data } = await sb.from("communities").select("key,label").order("label");
  communities = data || [];
}
function build() {
  $("#title").textContent = `Build your ${NAMES[type].toLowerCase()} profile`;
  $("#tabs").style.display = "none";   // each editor sticks to one profile type; switch from My account
  $("#form").innerHTML = `
  <section class="form-section"><h2>Photo</h2><p>Shown at the top of your profile. It is resized to fit and saved on this device.</p>
    <div class="photo-edit"><img id="pPrev" alt="Profile photo preview" ${photo ? `src="${esc(photo)}"` : "hidden"}><div class="ph" id="pPh" ${photo ? "hidden" : ""}>?</div>
      <div class="photo-actions"><label class="btn-sm" style="cursor:pointer">Choose photo<input type="file" id="pIn" accept="image/*" hidden></label><button type="button" class="btn-sm" id="pRm">Remove</button></div></div></section>
  ${appearanceHTML()}
  ${categoryHTML()}<section class="form-section"><h2>Basics</h2><p>Your name and how people can contact you.</p>
    ${field("name", "Full name", saved.name)}${field("sub", "Headline", saved.sub, `placeholder="${esc(SCHEMA.headline)}"`)}${field("loc", "Location", saved.loc, 'placeholder="City, Country"')}
    <div class="two">${field("phone", "Phone", saved.phone, 'type="tel" placeholder="+63 917 123 4567"')}${field("email", "Email", saved.email, 'type="email"')}</div></section>
  <section class="form-section"><h2>Intro slides</h2><p>Short text on your profile cover, shown one slide at a time. Leave a slide empty to skip it.</p>
    ${SCHEMA.slides.map((l, i) => `<div class="form-group"><label for="sl${i}">Slide ${i + 1}: ${esc(l)}</label><textarea id="sl${i}" rows="2" maxlength="180">${esc((saved.slides || [])[i])}</textarea></div>`).join("")}</section>
  <section class="form-section"><h2>Links</h2><p>Handles or full links. Only filled ones show on your profile.</p>
    <div class="two">${field("ig", "Instagram", L.ig, 'placeholder="@username"')}${field("fb", "Facebook", L.fb, 'placeholder="username or link"')}${field("tt", "TikTok", L.tt, 'placeholder="@username"')}${field("yt", "YouTube", L.yt, 'placeholder="@channel or link"')}${field("dc", "Discord", L.dc, 'placeholder="invite code or link"')}${field("li", "LinkedIn", L.li, 'placeholder="username or link"')}${field("ms", "Messenger or WhatsApp", L.ms, 'placeholder="username or +63 number"')}${field("web", "Website", L.web, 'placeholder="yoursite.com"')}${type === "professional" ? field("x", "X", L.x, 'placeholder="@username"') + field("gh", "GitHub", L.gh, 'placeholder="username"') + field("tg", "Telegram", L.tg, 'placeholder="@username"') : ""}</div></section>
  ${SCHEMA.sections.map((s, i) => s.cat ? sectionHTML(s, i) : "").join("")}${communityHTML()}${SCHEMA.sections.map((s, i) => s.cat ? "" : sectionHTML(s, i)).join("")}${publishHTML()}`;
}

// One picture per section (Professional). Stored in Supabase Storage; kept inside the profile if that isn't available.
const PIC_SECTIONS = ["About", "Services", "Projects", "Products", "How I work"];   // one picture each, so 5 at most
function countPictures() {
  const n = $$("[data-secpic] img").length;
  $$("[data-piccount]").forEach(p => p.textContent = n + " of " + PIC_SECTIONS.length + " section pictures used");
}
function addSectionPictures() {
  if (type !== "professional") return;
  $$("#form .form-section").forEach(sec => {
    const title = $("h2", sec).textContent.trim();
    if (!PIC_SECTIONS.includes(title)) return;
    const src = (saved.pics || {})[title] || "";
    sec.insertAdjacentHTML("beforeend", `<div class="secpic" data-secpic="${esc(title)}">${src ? `<img src="${esc(src)}" alt="">` : ""}
      <label class="btn-sm">${src ? "Change picture" : "Add picture"}<input type="file" accept="image/*" hidden data-secin></label>
      <button type="button" class="btn-sm" data-secrm ${src ? "" : "hidden"}>Remove picture</button><p class="hint" data-piccount style="flex-basis:100%"></p></div>`);
  });
  countPictures();
}
// Starts from what was already saved, so pictures of sections without a button are kept, not deleted
const collectPictures = () => {
  const out = { ...(saved.pics || {}) };
  $$("[data-secpic]").forEach(b => {
    const src = $("img", b)?.getAttribute("src");
    if (src) out[b.dataset.secpic] = src; else delete out[b.dataset.secpic];
  });
  return out;
};
async function storePicture(dataUrl) {
  if (!window.sb || !remote.signedIn) return dataUrl;
  try {
    const bytes = Uint8Array.from(atob(dataUrl.split(",")[1]), c => c.charCodeAt(0));
    const path = remote.userId + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";
    const up = await sb.storage.from("pictures").upload(path, new Blob([bytes], { type: "image/jpeg" }), { contentType: "image/jpeg" });
    return up.error ? dataUrl : sb.storage.from("pictures").getPublicUrl(path).data.publicUrl;
  } catch { return dataUrl; }
}
function dropPicture(url) {
  const i = (url || "").indexOf("/pictures/"), path = i >= 0 ? url.slice(i + 10) : "";
  if (window.sb && path.startsWith(remote.userId + "/")) sb.storage.from("pictures").remove([path]).catch(() => {});
}
function setPicture(box, src) {
  $("img", box)?.remove();
  if (src) box.insertAdjacentHTML("afterbegin", `<img src="${esc(src)}" alt="">`);
  $("label", box).firstChild.textContent = src ? "Change picture" : "Add picture";
  $("[data-secrm]", box).hidden = !src;
  countPictures();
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
const msgUrl = v => /^https?:\/\//i.test(v) ? v : /^\+?\d[\d\s-]{6,}$/.test(v) ? "https://wa.me/" + v.replace(/\D/g, "") : "https://m.me/" + v.replace(/^@/, "");
const dcUrl = v => /^https?:\/\//i.test(v) ? v : "https://discord.gg/" + v.replace(/^@/, "");
function collect() {
  const g = id => $("#" + id).value.trim();
  const links = {ig:g("ig"), fb:g("fb"), tt:g("tt"), yt:g("yt"), dc:g("dc"), li:g("li"), ms:g("ms"), web:g("web"), ...(type === "professional" ? {x:g("x"), gh:g("gh"), tg:g("tg")} : {})}, phone = g("phone"), email = g("email");
  const quick = [];
  if (phone) quick.push(["phone", "tel:" + phone.replace(/\s+/g, "")]);
  if (email) quick.push(["mail", "mailto:" + email]);
  if (links.ms) quick.push(["msg", msgUrl(links.ms)]);
  if (links.ig) quick.push(["ig", link(links.ig, "https://instagram.com/")]);
  if (links.fb) quick.push(["fb", link(links.fb, "https://facebook.com/")]);
  if (links.tt) quick.push(["tt", link(links.tt, "https://tiktok.com/@")]);
  if (links.yt) quick.push(["yt", link(links.yt, "https://youtube.com/@")]);
  if (links.dc) quick.push(["dc", dcUrl(links.dc)]);
  if (links.li) quick.push(["li", link(links.li, "https://linkedin.com/in/")]);
  if (links.web) quick.push(["web", /^https?:\/\//i.test(links.web) ? links.web : "https://" + links.web]);
  if (links.x) quick.push(["x", link(links.x, "https://x.com/")]);
  if (links.gh) quick.push(["gh", link(links.gh, "https://github.com/")]);
  if (links.tg) quick.push(["tg", link(links.tg, "https://t.me/")]);
  const sections = SCHEMA.sections.map((s, i) => {
    const el = $(`[data-sec="${i}"]`); let d;
    if (s.k === "kv") d = s.labels.map((l, j) => [l, $(`[data-kv="${j}"]`, el).value.trim()]);
    else if (s.k === "chips") d = $("[data-chips]", el).value.split(",").map(x => x.trim()).filter(Boolean);
    else if (s.k === "gal") d = $$("img", el).map(x => x.src);
    else if (s.k === "work") d = $$(".workrow", el).map(r => {
      const v = n => $(`[data-w="${n}"]`, r).value.trim(), img = $(".workpic img", r), url = v(5);
      return [v(0), v(1), img ? img.getAttribute("src") : "", v(3), v(4), url && !/^https?:\/\//i.test(url) ? "https://" + url : url];
    }).filter(f => f[0] || f[2]).slice(0, WORKMAX).map(f => [f[0] || "Untitled work", ...f.slice(1)]);
    else if (s.k === "spotify") d = $$("[data-spot]", el).map(i => i.value.trim()).filter(v => SPOT.test(v)).slice(0, SPOTMAX);
    else if (s.k === "qr") d = $$(".erow", el).map(r => $$("[data-f]", r).map(x => x.value.trim())).filter(f => f[1]).slice(0, 3).map(f => [f[0] || "QR code", /^(https?:\/\/|data:image\/jpeg;base64,)/i.test(f[1]) ? f[1] : "https://" + f[1]]);
    else if (s.k === "audio") d = $$(".audrow", el).slice(0, 2).map(r => [$("[data-t]", r).value.trim() || "Audio", r.dataset.url]);
    else if (s.k === "video" || s.k === "cta") d = $$(".erow", el).map(r => $$("[data-f]", r).map(x => x.value.trim())).filter(f => f[1]).slice(0, s.k === "cta" ? 1 : 4).map(f => [f[0] || (s.k === "cta" ? "Open link" : "Video"), /^https?:\/\//i.test(f[1]) ? f[1] : "https://" + f[1]]);
    else d = $$(".erow", el).map(r => {
      const f = $$("[data-f]", r).map(x => x.value.trim());
      return s.k === "skills" ? [f[0], Math.min(100, Math.max(0, +f[1] || 0))] : f;
    }).filter(f => f[0]);
    if (s.k === "featured") d = d.slice(0, 3);
    return [s.i, s.t, s.k, d, !$("[data-show]", el).checked ? 1 : 0, s.cat || ""];
  });
  return {name:g("name") || "Your name", sub:g("sub"), loc:g("loc"), phone, email, links, quick, photo,
          slides:SCHEMA.slides.map((_, i) => g("sl" + i)).filter(Boolean), sections, theme, accent, bg, bgDim, category: type === "personal" ? category : "", course: $("#course") ? $("#course").value : (saved.course || ""), tools: saved.tools || {}, design: $("#pDesign") ? $("#pDesign").value : (saved.design || ""), pics: collectPictures(), order: $("#pOrder") ? $("#pOrder").value.split(",").filter(Boolean) : (saved.order || [])};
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
    saved = data.data || {}; photo = saved.photo || ""; L = saved.links || {}; theme = saved.theme || ""; accent = saved.accent || ""; category = saved.category || "student"; bg = typeof saved.bg === "string" ? saved.bg : ""; bgDim = dimOf(saved.bgDim);
    remote.profileId = data.id; remote.slug = data.slug || ""; remote.published = data.published;
  }
  const c = await sb.from("cards").select("public_id,profile_id,paid_until,plan,card_type");
  remote.cards = (c.data || []).filter(x => !x.card_type || x.card_type === type);   // only cards of this type
  const sub = await sb.from("subscriptions").select("plan,paid_until");
  remote.subs = {};
  (sub.data || []).forEach(x => { if (x.paid_until) remote.subs[x.plan] = new Date(x.paid_until); });
  remote.pro = remote.subs.professional || null;
}
function publishHTML() {
  if (!remote.signedIn) return `<section class="form-section"><h2>Publish</h2><p>Sign in to save your profile online and get a link you can share. <a class="inline-link" href="login.html?next=${nextUrl()}">Sign in or create a free account</a></p></section>`;
  const assignOn = !remote.cards.some(c => c.profile_id) || remote.cards.some(c => c.profile_id && c.profile_id === remote.profileId);
  const assign = remote.cards.length ? `<div class="form-group"><label class="check"><input type="checkbox" id="assign" ${assignOn ? "checked" : ""}> Open this profile when my card is tapped</label></div>` : "";
  const isPro = type === "professional";
  const ends = remote.subs[type];
  const active = !!ends && ends > new Date();
  const name = isPro ? "Professional" : "Personal";
  const plan = active
    ? `<p class="hint">Your ${name} plan is active until ${esc(ends.toLocaleDateString())}. <a class="inline-link" href="subscribe.html?plan=${type}">Renew</a></p>`
    : `<p class="hint" style="color:#B3261E;font-weight:600">You can build your profile for free. To make it public, you need an active ${name} plan. <a class="inline-link" href="subscribe.html?plan=${type}">See subscription promos</a></p>`;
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
  } else a.innerHTML = `<a class="back-link" href="login.html?next=${nextUrl()}">Sign in</a>`;
}
let owned = null;   // plans this account has activated
async function boot() {
  try { await loadRemote(); } catch (e) { console.error(e); }
  try { await loadCommunities(); } catch (e) { console.error(e); }
  if (window.sb && !remote.signedIn) { location.replace("login.html?next=" + nextUrl()); return; }
  if (window.sb) {
    const { data, error } = await sb.from("subscriptions").select("plan");
    if (!error) {
      owned = data.map(s => s.plan);
      if (!owned.includes(type)) { location.replace(owned.length ? "editor.html?type=" + owned[0] : "activate.html"); return; }
    }
  }
  build(); addSectionPictures(); markPick(); markCat(); applyBg(); showLink(); showAcct();
}

function status(m, err) { const s = $("#status"); s.textContent = m; s.className = err ? "err" : ""; }
let dirty = false;
async function save() {
  dirty = false;
  const data = collect();
  let localOk = true;
  try { localStorage.setItem(KEY(type), JSON.stringify(data)); } catch { localOk = false; }
  if (!remote.signedIn) {
    if (localOk) { status("Saved on this device. Sign in to save online."); return true; }
    status("Storage is full. Remove a few photos and try again.", true); return false;
  }
  const slug = ($("#slug") ? $("#slug").value.trim().toLowerCase() : "");
  let published = !!($("#pub") && $("#pub").checked), planOff = false;
  const ends = remote.subs[type];
  if (published && !(ends && ends > new Date())) { published = false; planOff = true; if ($("#pub")) $("#pub").checked = false; }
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
  if ($("#assign") && remote.cards.length) {
    if ($("#assign").checked) {
      const r = await sb.from("cards").update({ profile_id: row.id }).eq("owner_id", remote.userId).or("card_type.is.null,card_type.eq." + type);
      if (!r.error) remote.cards = remote.cards.map(c => ({ ...c, profile_id: row.id }));
    } else if (remote.cards.some(c => c.profile_id === row.id)) {
      const r = await sb.from("cards").update({ profile_id: null }).eq("owner_id", remote.userId).eq("profile_id", row.id);
      if (!r.error) remote.cards = remote.cards.map(c => c.profile_id === row.id ? { ...c, profile_id: null } : c);
    }
  }
  remote.published = published;
  if (planOff) { status("Saved, but still private. Renew your plan to make it public.", true); return true; }
  status("All changes saved online"); return true;
}
let timer;
const queue = () => { dirty = true; status("Saving…"); clearTimeout(timer); timer = setTimeout(save, 400); };

const form = $("#form");
document.body.classList.toggle("tnpe", type === "professional");
boot();
form.addEventListener("input", e => {
  if (e.target.id === "slug") showLink();
  if (e.target.id === "accCustom") { accent = e.target.value; markPick(); }
  if (e.target.id === "name" || e.target.id === "sub") colorPrev();
  if (e.target.id === "bgDim") { bgDim = dimOf(e.target.value); applyBg(); }
  if (e.target.matches("[data-spot]")) spotHint();
  queue();
});
form.addEventListener("click", e => {
  const add = e.target.closest("[data-add]"), rm = e.target.closest(".rm");
  if (e.target.closest("#colorsToggle")) setColorsOpen($("#colorsBody").hidden);
  const th = e.target.closest("[data-th]"), ac = e.target.closest("[data-ac]");
  const cp = e.target.closest("[data-cat-pick]");
  if (cp) { category = cp.dataset.catPick; markCat(); queue(); }
  if (th) { theme = th.dataset.th; markPick(); queue(); }
  if (ac) { accent = ac.dataset.ac; markPick(); queue(); }
  const LIM = {qr:3, featured:3, video:4, cta:1, booking:3, products:12}, addK = add ? SCHEMA.sections[add.dataset.add].k : "";
  if (add && LIM[addK] && $$(".erow", add.closest("section")).length >= LIM[addK]) { status("You can add up to " + LIM[addK] + " here.", true); return; }
  const sa = e.target.closest("[data-addspot]");
  if (sa) {
    const box = $("[data-spotbox]", sa.closest("section"));
    if ($$("[data-spot]", box).length >= SPOTMAX) { status("You can add up to " + SPOTMAX + " Spotify links.", true); return; }
    box.insertAdjacentHTML("beforeend", spotRow("")); $$("[data-spot]", box).pop().focus();
  }
  const sr = e.target.closest("[data-secrm]");
  if (sr) { const box = sr.closest("[data-secpic]"); dropPicture($("img", box)?.getAttribute("src")); setPicture(box, ""); queue(); }
  if (e.target.closest("[data-addwork]")) {
    const box = $("[data-work]", e.target.closest("section"));
    if ($$(".workrow", box).length >= WORKMAX) { status("You can add up to " + WORKMAX + " work items.", true); return; }
    box.insertAdjacentHTML("beforeend", workRow());
  }
  if (e.target.closest("[data-workrm]")) { e.target.closest(".workrow").remove(); queue(); }
  const mv = e.target.closest(".mv");
  if (mv) { const r = mv.closest(".erow"), p = r.previousElementSibling; if (p) { r.parentElement.insertBefore(r, p); queue(); } }
  if (add) { const s = SCHEMA.sections[add.dataset.add]; $("[data-rows]", add.closest("section")).insertAdjacentHTML("beforeend", row(s.k, s.a)); $("[data-rows] .erow:last-child input", add.closest("section")).focus(); }
  if (rm) {
    const r = rm.closest(".erow, figure, .audrow");
    if (r.matches(".audrow") && remote.signedIn) {
      const i = (r.dataset.url || "").indexOf("/audio/"), path = i >= 0 ? r.dataset.url.slice(i + 7) : "";
      if (path.startsWith(remote.userId + "/")) sb.storage.from("audio").remove([path]).catch(() => {});
    }
    r.remove(); queue();
  }
  if (e.target.id === "bgRm") { bg = ""; applyBg(); queue(); }
  if (e.target.id === "pRm") { photo = ""; $("#pPrev").hidden = true; $("#pPh").hidden = false; queue(); }
});
form.addEventListener("change", async e => {
  if (e.target.matches("[data-secin]")) {
    const f = e.target.files[0], box = e.target.closest("[data-secpic]"); e.target.value = "";
    if (!f) return;
    status("Adding picture…");
    const small = await resize(f, 900, .7);
    if (!small) return status("Couldn't read that photo. Try a JPG or PNG.", true);
    const old = $("img", box)?.getAttribute("src");
    setPicture(box, await storePicture(small)); dropPicture(old); queue();
    return;
  }
  if (e.target.matches("[data-workin]")) {
    const f = e.target.files[0], pic = $(".workpic", e.target.closest(".workrow")); e.target.value = "";
    if (!f) return;
    const url = await resize(f, 640, .72);
    if (url) { pic.innerHTML = `<img src="${url}" alt="">`; queue(); }
    else status("Couldn't read that photo. Try a JPG or PNG.", true);
    return;
  }
  if (e.target.matches("[data-audin]")) {
    const f = e.target.files[0], box = $("[data-aud]", e.target.closest("section")); e.target.value = "";
    if (!f) return;
    if (!remote.signedIn) return status("Sign in to upload audio.", true);
    if ($$(".audrow", box).length >= 2) return status("You can add up to 2 audio clips.", true);
    if (f.size > 5 * 1024 * 1024) return status("That file is over 5 MB. Choose a shorter clip.", true);
    const ext = ((f.name.split(".").pop() || "mp3").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5)) || "mp3";
    const MIME = {mp3:"audio/mpeg", m4a:"audio/mp4", aac:"audio/aac", wav:"audio/wav", ogg:"audio/ogg", webm:"audio/webm"};
    const ct = MIME[ext] || f.type;
    if (!/^audio\//.test(ct || "")) return status("Choose an audio file, like mp3 or m4a.", true);
    status("Uploading audio…");
    const path = remote.userId + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
    const up = await sb.storage.from("audio").upload(path, f, { contentType: ct, cacheControl: "3600" });
    if (up.error) return status("Could not upload audio: " + up.error.message, true);
    const url = sb.storage.from("audio").getPublicUrl(path).data.publicUrl;
    box.insertAdjacentHTML("beforeend", audRow(f.name.replace(/\.[^.]+$/, "").slice(0, 60), url)); queue();
    return;
  }
  if (e.target.id === "pIn" && e.target.files[0]) {
    const url = await resize(e.target.files[0], 800, .8);
    if (url) { photo = url; $("#pPrev").src = url; $("#pPrev").hidden = false; $("#pPh").hidden = true; queue(); }
    else status("Couldn't read that photo. Try a JPG or PNG.", true);
    e.target.value = "";
  }
  if (e.target.id === "bgIn" && e.target.files[0]) {
    const url = await resize(e.target.files[0], 900, .55);
    if (url) { bg = url; applyBg(); queue(); }
    else status("Couldn't read that photo. Try a JPG or PNG.", true);
    e.target.value = "";
  }
  if (e.target.matches("[data-galin]")) {
    const box = $("[data-gal]", e.target.closest("section"));
    for (const f of [...e.target.files]) {
      if ($$("figure", box).length >= GALMAX) { status("You can add up to " + GALMAX + " photos.", true); break; }
      const url = await resize(f, 500, .75);
      if (url) box.insertAdjacentHTML("beforeend", thumb(url)); else status("One photo couldn't be read. Try a JPG or PNG.", true);
    }
    e.target.value = ""; queue();
  }
});
$("#view").textContent = "Save and go live";
$("#view").onclick = async () => {
  if (remote.signedIn && $("#pub")) {
    const s = $("#slug");
    if (!s.value.trim()) {   // make a link name from their name, so they don't have to think of one
      const name = $("#name") ? $("#name").value : "";
      s.value = ((name || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 20).replace(/-+$/, "") || "card") + "-" + Math.random().toString(36).slice(2, 6);
      showLink();
    }
    $("#pub").checked = true;
    if ($("#assign")) $("#assign").checked = true;
  }
  clearTimeout(timer);
  if (!(await save())) return;
  if (remote.signedIn && !remote.published) return;   // no active plan: stay here so they can read why
  const mine = remote.cards.filter(c => c.profile_id === remote.profileId).map(c => c.public_id);
  if (mine.length && window.tnWriteCard) await tnWriteCard(mine);
  location.href = "profile.html?type=" + type;
};
$("#clear").onclick = async () => {
  if (confirm("Clear everything in this " + type + " profile?")) {
    localStorage.removeItem(KEY(type));
    if (remote.signedIn) await sb.from("profiles").delete().eq("owner_id", remote.userId).eq("type", type);
    location.reload();
  }
};

addEventListener("pagehide", () => { if (dirty && $("#name")) save(); });
