const I = {
  phone:"M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
  mail:"M3 6h18v12H3zM3 7l9 6 9-6",
  ig:"M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17.5 6.5h.01",
  web:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  user:"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6",
  cap:"M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5",
  brief:"M3 7h18v13H3zM9 7V4h6v3M3 13h18",
  star:"M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  music:"M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z",
  wallet:"M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-3v3M16 14h2",
  ruler:"M3 16L16 3l5 5L8 21zM8 11l2 2M11 8l2 2",
  trophy:"M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3",
  chart:"M4 20V10M10 20V4M16 20v-7M22 20H2",
  grid:"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  game:"M6 9h12a4 4 0 0 1 4 4v2a3 3 0 0 1-5.2 2L15 15H9l-1.8 2A3 3 0 0 1 2 15v-2a4 4 0 0 1 4-4zM8 11v4M6 13h4M16 12h.01M18 14h.01",
  fb:"M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V9a1 1 0 0 1 1-1z",
  tt:"M14 3v11a4 4 0 1 1-4-4M14 3c0 3 2 5 5 5",
  yt:"M3 7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM10 9l5 3-5 3z",
  dc:"M6 9h12a4 4 0 0 1 4 4v2a3 3 0 0 1-5.2 2L15 15H9l-1.8 2A3 3 0 0 1 2 15v-2a4 4 0 0 1 4-4zM8 11v4M6 13h4M16 12h.01M18 14h.01",
  li:"M4 4h4v4H4zM4 10h4v10H4zM10 10h4v2a4 4 0 0 1 6 3v5h-4v-5a2 2 0 0 0-4 0v5h-4z",
  msg:"M4 5h16v11H9l-5 4z",
  video:"M3 6h13v12H3zM16 10l5-3v10l-5-3z",
  cal:"M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  file:"M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6"
};
const LBL = {phone:"Call",mail:"Email",msg:"Message",ig:"Instagram",fb:"Facebook",tt:"TikTok",yt:"YouTube",dc:"Discord",li:"LinkedIn",web:"Website"};
const CATL = {student:"Student", gamer:"Gamer", athlete:"Athlete"};
const CAT_OF = {"School":"student","School projects and creative work":"student","Certificates and achievements":"student","Talents and skills":"student",
  "Gaming profile":"gamer","Favorite games":"gamer","Gaming achievements":"gamer","Gaming profile links":"gamer",
  "Athlete profile":"athlete","Records and results":"athlete","Athletic interests":"athlete"};
const catOf = s => s[5] || CAT_OF[s[1]] || "";   // older saved profiles have no category on the row, so fall back to the title
let cat = "";
const svg = (n,c="") => `<svg class="${c}" viewBox="0 0 24 24"><path d="${I[n]}"/></svg>`;

const DATA = {
  personal:{name:"Alex Rivera",sub:"BS Information Technology",loc:"Cavite, PH",phone:"+639171234567",email:"alex@example.com",
    slides:["Student and weekend musician. I like building small things that people actually use.","Currently learning mobile design and playing in a campus band.","Tap a link below to message me or follow my projects."],
    quick:[["phone","tel:+639171234567"],["mail","mailto:alex@example.com"],["ig","#"],["web","#"]],
    sections:[
      ["user","About me","kv",[["Birthday","Mar 14"],["Hometown","Dasmariñas"],["Course","BSIT"],["Year","3rd"]]],
      ["star","Interests","chips",["Guitar","Photography","Road trips","Coffee","Gaming"]],
      
      ["grid","Gallery","gal",6],
      ["wallet","Payment accounts","copy",[["GCash","09171234567"],["GoTyme","014009757223"]]],
      ["brief","School projects and creative work","list",[["Campus app","Group project, 2026"]],0,"student"],
      ["trophy","Certificates and achievements","list",[["Dean's lister","CCS, 2025"]],0,"student"],
      ["game","Gaming profile","kv",[["Username","alexr"],["Main game","Valorant"],["Platform","PC"],["Rank","Diamond"]],0,"gamer"],
      ["game","Favorite games","chips",["Valorant","Minecraft","Mobile Legends"],0,"gamer"],
      ["user","Athlete profile","kv",[["Sport","Basketball"],["Team","CCS Warriors"],["Position","Guard"],["Level","Varsity"]],0,"athlete"],
      ["trophy","Records and results","list",[["Intramurals MVP","2025"]],0,"athlete"]]},
  professional:{name:"Maya Santos",sub:"Product Designer at Acme",loc:"Manila, PH",phone:"+639181234567",email:"maya@example.com",
    slides:["Product designer helping startups ship clear, usable apps.","6 years across fintech and e-commerce. Open to freelance projects.","Message me to talk about your next product."],
    quick:[["phone","tel:+639181234567"],["mail","mailto:maya@example.com"],["web","#"],["ig","#"]],
    sections:[
      ["user","About","kv",[["Company","Acme"],["Industry","Fintech"],["Experience","6 years"],["Availability","Freelance"]]],
      ["brief","Experience","list",[["Senior Designer, Acme","2023 to now"],["Designer, Kita Labs","2020 to 2023"]]],
      ["star","Skills","chips",["UX design","Branding","Figma","Research"]],
      ["cap","Education","list",[["BS Multimedia Arts, DLSU","2019"]]],
      ["chart","Services","list",[["Product design sprint","From ₱25,000"],["Brand identity","From ₱15,000"]]],
      ["grid","Portfolio","gal",6],
      ["cal","Appointment times","booking",[["Mon-Fri","9:00 AM, 11:00 AM, 2:00 PM, 4:00 PM"]]],
      ["wallet","Products","products",[["UI template kit","₱499, instant download"],["Portfolio review","₱800, 45 minutes"]]]]}
};

const $ = id => document.getElementById(id);
let type = new URLSearchParams(location.search).get("type") || sessionStorage.getItem("selectedProfile") || "personal";
if(type==="student") type="personal";
if(!DATA[type]) type = "personal";
let slideIdx = 0, cur = null;

function toast(m){const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),1800)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

// Load order: public link (?u=slug) > signed-in profile > saved on this device > sample
const U = new URLSearchParams(location.search).get("u");
async function getData(){
  if(window.sb){
    try{
      if(U){
        const {data} = await sb.from("profiles").select("type,data").eq("slug",U).eq("published",true).maybeSingle();
        if(data){ type = data.type==="student" ? "personal" : data.type; return {d:data.data, sample:false}; }
        return {d:{name:"Profile not found", sub:"This link isn't published or doesn't exist.", slides:[], quick:[], sections:[]}, sample:false};
      }
      const {data:{session}} = await sb.auth.getSession();
      if(session){
        const {data} = await sb.from("profiles").select("data").eq("owner_id",session.user.id).eq("type",type).maybeSingle();
        if(data && data.data && Array.isArray(data.data.sections)) return {d:data.data, sample:false};
      }
    }catch{}
  }
  try{
    const s = JSON.parse(localStorage.getItem("nfc_profile_"+type) || (type==="personal" ? localStorage.getItem("nfc_profile_student") : null));
    if(s && Array.isArray(s.sections)) return {d:s, sample:false};
  }catch{}
  return {d:DATA[type], sample:true};
}
async function load(){ cur = await getData(); cat = ""; render(); if(U) ownerLink(); }
// Tapped-card view: give the owner a way back to the editor
function ownerLink(){
  if(document.getElementById("ownerLink")) return;
  const p=document.createElement("p"); p.className="story-link"; p.id="ownerLink";
  p.innerHTML=`<a href="login.html?next=${encodeURIComponent("editor.html?type="+type)}">Is this your card? Sign in to edit</a>`;
  document.querySelector(".card-wrap").appendChild(p);
}
// Appointment schedule: each row is [days, times], e.g. ["Mon-Fri", "9:00 AM, 2:00 PM"]
const WEEK = ["sun","mon","tue","wed","thu","fri","sat"];
function dayNums(text){
  const out=new Set();
  String(text||"").toLowerCase().replace(/every ?day|daily/g,"sun-sat").replace(/weekdays?/g,"mon-fri").replace(/weekends?/g,"sat, sun").replace(/(sun|mon|tue|wed|thu|fri|sat)[a-z]*(?:\s*(?:-|–|to)\s*(sun|mon|tue|wed|thu|fri|sat)[a-z]*)?/g,(_,a,b)=>{
    let i=WEEK.indexOf(a); const end=b?WEEK.indexOf(b):i;
    out.add(i); while(i!==end){ i=(i+1)%7; out.add(i); }
    return "";
  });
  return out;
}
const times = t => String(t||"").split(",").map(x=>x.trim()).filter(Boolean);
function bookingHTML(rows){
  const days=[], now=new Date();
  for(let n=1; n<=30 && days.length<8; n++){   // starts tomorrow
    const day=new Date(now.getFullYear(),now.getMonth(),now.getDate()+n);
    const slots=[...new Set(rows.filter(r=>dayNums(r[0]).has(day.getDay())).flatMap(r=>times(r[1])))];
    if(slots.length) days.push({label:day.toLocaleDateString("en-PH",{weekday:"short",month:"short",day:"numeric"}), slots});
  }
  // anything that isn't a weekday (e.g. "Day 1" or "Dec 20") is shown exactly as the owner typed it
  rows.forEach(r=>{ const label=String(r[0]||"").trim(), slots=times(r[1]); if(label && slots.length && !dayNums(label).size) days.push({label, slots}); });
  const d=cur.d;
  return `<div class="book"><b>Pick a day</b><div class="slots">${days.map(x=>`<button type="button" class="slot day" aria-pressed="false" data-day="${esc(x.label)}" data-times="${esc(x.slots.join("|"))}">${esc(x.label)}</button>`).join("")}</div>
    <b>Pick a time</b><div class="slots times"><small>Choose a day first.</small></div>
    <input class="bk-name" aria-label="Your name" placeholder="Your name" maxlength="60">
    <input class="bk-note" aria-label="What is it about?" placeholder="What is it about? (optional)" maxlength="200">
    <div class="bk-send">${d.email?'<button type="button" data-send="mail">Request by email</button>':""}${d.phone?'<button type="button" data-send="sms">Request by text</button>':""}</div>
    <small>${d.email||d.phone?"Your booking is confirmed once you get a reply.":"Add a phone number or email to receive requests."}</small></div>`;
}
const slotBtn = t => `<button type="button" class="slot time" aria-pressed="false">${esc(t)}</button>`;
function sendRequest(msg, how){
  if(cur.sample){ toast("This is a sample profile"); return; }
  location.href = how==="mail"
    ? `mailto:${cur.d.email}?subject=${encodeURIComponent("Appointment request")}&body=${encodeURIComponent(msg)}`
    : `sms:${String(cur.d.phone).replace(/[^\d+]/g,"")}?body=${encodeURIComponent(msg)}`;
}
document.addEventListener("click",e=>{
  const box=e.target.closest(".book"), b=e.target.closest("button"); if(!box||!b) return;
  if(b.classList.contains("slot")){
    b.parentElement.querySelectorAll(".slot").forEach(x=>x.setAttribute("aria-pressed",x===b));
    if(b.classList.contains("day")) box.querySelector(".times").innerHTML=b.dataset.times.split("|").map(slotBtn).join("");
    return;
  }
  const day=box.querySelector('.day[aria-pressed="true"]'), time=box.querySelector('.time[aria-pressed="true"]'), name=box.querySelector(".bk-name").value.trim();
  if(!day||!time||!name){ toast("Choose a day, a time and add your name"); return; }
  const note=box.querySelector(".bk-note").value.trim();
  sendRequest(`Hi, this is ${name}. I'd like an appointment on ${day.dataset.day} at ${time.textContent}.${note?" About: "+note:""}`, b.dataset.send);
});

function hasData(kind,d){
  if(kind==="booking") return Array.isArray(d) && d.some(x=>String(x[0]||"").trim() && times(x[1]).length);
  if(kind==="spotify") return Array.isArray(d) && d.some(x=>spot(x));
  if(kind==="qr") return Array.isArray(d) && d.some(x=>okQr(x[1]));
  if(kind==="audio") return Array.isArray(d) && d.some(x=>audOk(x[1]));
  if(kind==="video"||kind==="cta") return Array.isArray(d) && d.some(x=>okUrl(x[1]));
  if(kind==="gal") return Array.isArray(d) ? d.length>0 : d>0;
  if(kind==="kv") return Array.isArray(d) && d.some(x=>x[1]);
  return Array.isArray(d) && d.length>0;
}

// Contact buttons may only open safe link types (blocks javascript: links)
const safeHref = h => { h=String(h||"").trim(); return /^(https?:\/\/|tel:\+?[\d\s\-().]+$|mailto:[^\s<>"]+$|#$)/i.test(h) ? h : "#"; };
const okUrl = u => /^https?:\/\//i.test(String(u||""));
const okQr = u => okUrl(u) || /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(String(u||""));   // a link, or an uploaded QR photo
const asUrl = u => { u=String(u||"").trim(); return okUrl(u) ? u : /^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(u) ? "https://"+u : ""; };
const audOk = u => typeof SUPABASE_URL==="string" && String(u||"").startsWith(SUPABASE_URL+"/storage/v1/object/public/audio/");
function ytId(u){
  try{
    const x=new URL(u), h=x.hostname.replace(/^www\.|^m\./,""); let id=null;
    if(h==="youtu.be") id=x.pathname.slice(1).split("/")[0];
    else if(h==="youtube.com"){ if(x.pathname==="/watch") id=x.searchParams.get("v"); else { const m=x.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/); id=m?m[1]:null; } }
    return id && /^[\w-]{6,15}$/.test(id) ? id : null;
  }catch{ return null; }
}
function openLb(src){
  const o=document.createElement("div"); o.className="lb";
  o.innerHTML=`<img src="${esc(src)}" alt=""><button type="button" aria-label="Close">×</button>`;
  o.onclick=()=>o.remove(); document.body.appendChild(o);
}
const SPOT_RE = /^https:\/\/open\.spotify\.com\/(?:intl-[a-z]{2,5}\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]{10,30})/;
function spot(u){ const m = SPOT_RE.exec(String(u||"").trim()); return m ? {t:m[1], id:m[2]} : null; }
let qrTried=false;
function needQr(){
  if(qrTried||document.querySelector('script[src*="qrcode"]')) return; qrTried=true;
  const sc=document.createElement("script"); sc.src="https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js";
  sc.onload=()=>{ if(cur) render(true); }; document.head.appendChild(sc);
}
function qrImg(u){
  try{ if(typeof qrcode!=="function"){ needQr(); return ""; } const q=qrcode(0,"M"); q.addData(String(u)); q.make(); return q.createDataURL(6,4); }catch{ return ""; }
}
const THEMES = ["light","dark","navy","pink","green"];
function ensureBgCss(){
  if(document.getElementById("tnBgCss")) return;
  const st=document.createElement("style"); st.id="tnBgCss";
  // The photo sits behind everything; it is tinted with the chosen theme's own page color, and the cards become see-through so it shows.
  st.textContent=[
    "body.has-bg{isolation:isolate}",
    "body.has-bg::before{content:'';position:fixed;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(color-mix(in srgb,var(--p) var(--bg-pct,45%),transparent),color-mix(in srgb,var(--p) var(--bg-pct,45%),transparent)),var(--user-bg) center/cover no-repeat}",
    "body.has-bg .item{background:color-mix(in srgb,var(--p2) 78%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}",
    "body.has-bg .item .row,body.has-bg .item .kv div,body.has-bg .item .chips span,body.has-bg .item .qr,body.has-bg .item .aud{background:color-mix(in srgb,var(--p) 55%,transparent)}",
    "body.has-bg .feat-i,body.has-bg .switcher,body.has-bg .home-link{background:color-mix(in srgb,var(--p2) 78%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}"
  ].join("\n");
  document.head.appendChild(st);
}
const bgOk=d=>/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(String(d.bg||""));
function applyBg(d){
  ensureBgCss();
  const b=document.body, s=b.style, ok=bgOk(d);
  b.classList.toggle("has-bg",ok);
  if(ok){
    const n=Number(d.bgDim), dim=d.bgDim==null||d.bgDim===""||!Number.isFinite(n)?45:Math.min(80,Math.max(0,Math.round(n)));
    s.setProperty("--user-bg",`url("${d.bg}")`); s.setProperty("--bg-pct",dim+"%");
  } else ["--user-bg","--bg-pct"].forEach(p=>s.removeProperty(p));
}
// profile.css already defines every theme, so the page uses its own colors; only the accent is set here.
function applyTheme(d){
  const b=document.body, s=b.style;
  if(THEMES.includes(d.theme)) b.dataset.theme=d.theme; else delete b.dataset.theme;
  const a=d.accent||"";
  if(/^#[0-9a-f]{6}$/i.test(a)){
    const n=parseInt(a.slice(1),16), lum=(0.299*(n>>16&255)+0.587*(n>>8&255)+0.114*(n&255))/255;
    s.setProperty("--ac",a); s.setProperty("--ac2","color-mix(in srgb,"+a+" 60%,#000)"); s.setProperty("--on",lum>.6?"#1C0A12":"#fff");
  } else ["--ac","--ac2","--on"].forEach(p=>s.removeProperty(p));
  applyBg(d);
}
async function showCommunity(d){
  const el=$("community"); el.hidden=true;
  if(!window.sb || !/^[a-z0-9-]{2,30}$/.test(d.course||"")) return;
  try{
    const {data}=await sb.from("communities").select("label,invite_url").eq("key",d.course).maybeSingle();
    if(cur && cur.d===d && data && /^https:\/\//i.test(data.invite_url)){ el.href=data.invite_url; el.textContent="Join the "+data.label+" community"; el.hidden=false; }
  }catch{}
}
function body(kind,d){
  if(kind==="booking") return bookingHTML(d);
  if(kind==="products") return `<div class="prods">${d.map(([n,p])=>`<div class="prod"><b>${esc(n)}</b>${p?`<small>${esc(p)}</small>`:""}</div>`).join("")}</div>`;
  if(kind==="audio") return d.filter(x=>audOk(x[1])).map(([t,u])=>`<div class="aud"><b>${esc(t)}</b><audio controls preload="none" src="${esc(u)}"></audio></div>`).join("");
  if(kind==="video") return d.filter(x=>okUrl(x[1])).slice(0,4).map(([t,u])=>{ const id=ytId(u);
    return id ? `<div class="vid"><b>${esc(t)}</b><div class="vframe"><iframe src="https://www.youtube-nocookie.com/embed/${id}" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="${esc(t)}"></iframe></div></div>`
              : `<a class="row" href="${esc(u)}" target="_blank" rel="noopener"><div><b>${esc(t)}</b><small>Watch video</small></div></a>`; }).join("");
  if(kind==="spotify") return d.slice(0,5).map(spot).filter(Boolean).map(m=>`<div class="spot"><iframe src="https://open.spotify.com/embed/${m.t}/${m.id}" height="${/^(track|episode)$/.test(m.t)?152:352}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="Spotify player"></iframe></div>`).join("");
  if(kind==="qr") return `<div class="qrs">${d.filter(x=>okQr(x[1])).slice(0,3).map(([l,u])=>{
    if(!okUrl(u)) return `<div class="qr"><img src="${esc(u)}" alt="QR code for ${esc(l)}" style="image-rendering:auto;max-width:240px"><span>${esc(l)}</span></div>`;
    const img=qrImg(u);return `<div class="qr">${img?`<img src="${img}" alt="QR code for ${esc(l)}">`:""}<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a></div>`}).join("")}</div>`;
  if(kind==="kv") return `<div class="kv">${d.filter(x=>x[1]).map(([l,v])=>`<div><small>${esc(l)}</small><b>${esc(v)}</b></div>`).join("")}</div>`;
  if(kind==="chips") return `<div class="chips">${d.map(x=>`<span>${esc(x)}</span>`).join("")}</div>`;
  if(kind==="gal") return `<div class="gal">${Array.isArray(d) ? d.map(src=>`<img src="${esc(src)}" alt="" loading="lazy" decoding="async">`).join("") : "<div></div>".repeat(d)}</div>`;
  if(kind==="skills") return d.map(([l,v])=>`<div class="bar-skill"><span>${esc(l)}</span><i><em style="width:${Math.min(100,Math.max(0,+v||0))}%"></em></i></div>`).join("");
  if(kind==="copy") return d.map(([l,v])=>`<div class="row"><div><b>${esc(l)}</b><small>${esc(v)}</small></div><button class="copy" data-v="${esc(v)}">Copy</button></div>`).join("");
  return d.map(([a,b])=>{ const u=asUrl(b); return `<div class="row"><div><b>${esc(a)}</b>${b?(u?`<small><a class="inl" href="${esc(u)}" target="_blank" rel="noopener">${esc(String(b).replace(/^https?:\/\//i,""))}</a></small>`:`<small>${esc(b)}</small>`):""}</div></div>`; }).join("");
}

function copyText(v){
  const ok=()=>toast("Copied "+v), no=()=>toast("Copy failed");
  const old=()=>{ try{ const t=document.createElement("textarea"); t.value=v; t.setAttribute("readonly",""); t.style.cssText="position:fixed;top:0;left:0;opacity:0"; document.body.appendChild(t); t.select(); t.setSelectionRange(0,v.length); const r=document.execCommand("copy"); t.remove(); r?ok():no(); }catch{ no(); } };
  if(navigator.clipboard&&window.isSecureContext) navigator.clipboard.writeText(v).then(ok,old); else old();
}
function setPhoto(src){const p=$("photo");if(src){p.src=src;p.hidden=false}else{p.removeAttribute("src");p.hidden=true}}

function render(keep){
  const d = cur.d;
  document.body.dataset.type = type;
  applyTheme(d);
  document.querySelectorAll(".switcher button").forEach(b=>b.setAttribute("aria-selected",b.dataset.t===type));
  $("editLink").href = $("sampleEdit").href = "editor.html?type=" + type;
  $("sampleNote").hidden = !cur.sample || !!U;
  $("editLink").hidden = !!U;
  document.title = (d.name||"Profile") + " | TapNext";
  const secs = d.sections.filter(s=>s[4]!==1 && s[1]!=="Favorite music" && hasData(s[2],s[3]));
  // Personal: Student, Gamer and Athlete tabs. The owner previewing sees all three; visitors only see tabs that have something in them.
  const personal = type==="personal";
  const shown = !personal ? [] : (U ? Object.keys(CATL).filter(c=>secs.some(s=>catOf(s)===c) || (d.tools && d.tools[c] && d.tools[c].show)) : Object.keys(CATL));
  if(personal && (!cat || !shown.includes(cat))) cat = shown.includes(d.category) ? d.category : (shown[0]||"");
  document.body.dataset.cat = personal ? cat : "";
  $("name").textContent = d.name; $("sub").textContent = [personal && cat ? CATL[cat] : "", d.sub||""].filter(Boolean).join(" · "); $("loc").textContent = d.loc||"";
  setPhoto(d.photo);
  const q = d.quick||[];
  $("quick").hidden = !q.length;
  $("quick").innerHTML = q.map(([i,h0])=>{const h=safeHref(h0);return `<a href="${esc(h)}" aria-label="${esc(LBL[i]||i)}" title="${esc(LBL[i]||i)}"${/^https?:/.test(h)?' target="_blank" rel="noopener"':""}>${svg(i)}</a>`}).join("");
  const feat = secs.find(s=>s[2]==="featured"), body0 = secs.filter(s=>s[2]!=="featured" && s[2]!=="cta");
  // the open category's own sections first, then the sections every category shares
  const own = personal ? body0.filter(s=>catOf(s)===cat) : [], common = personal ? body0.filter(s=>!catOf(s)) : body0;
  const rank = s => s[2]==="booking" ? 0 : s[2]==="products" ? 1 : 2;   // professional: booking and products come first
  const rest = personal ? own.concat(common).filter(s=>rank(s)===2) : [...body0].sort((a,b)=>rank(a)-rank(b));
  const tabsHTML = personal && shown.length>1 ? `<div class="cat-tabs" role="tablist" aria-label="Profile category">${shown.map(c=>`<button type="button" role="tab" class="cat-tab" data-cat="${c}" aria-selected="${c===cat}">${CATL[c]}</button>`).join("")}</div>${own.length||(d.tools&&d.tools[cat]&&d.tools[cat].show)?"":`<p class="cat-empty">No ${CATL[cat].toLowerCase()} details yet.</p>`}` : "";
  const ctaHTML = secs.filter(s=>s[2]==="cta").map(s=>s[3].filter(x=>okUrl(x[1])).map(([t,u],n)=>`<a class="cta-btn${s[0]==="file"?" alt":""}" href="${esc(u)}" target="_blank" rel="noopener">${svg(s[0])}<span>${esc(t)}</span></a>`).join("")).join("");
  const featHTML = feat ? `<div class="featured">${feat[3].slice(0,3).map(([t,dt])=>`<div class="feat-i"><span class="ico">${svg("star")}</span><div><b>${esc(t)}</b>${dt?`<small>${esc(dt)}</small>`:""}</div></div>`).join("")}</div>` : "";
  $("acc").innerHTML = featHTML + (ctaHTML ? `<div class="ctas">${ctaHTML}</div>` : "") + tabsHTML + rest.map(([ic,title,kind,data],n)=>`
    <div class="item${n===0?" open":""}">
      <button class="head" aria-expanded="${n===0}"><span class="ico">${svg(ic)}</span>${esc(title)}<svg class="chev" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>
      <div class="body"><div><div class="inner">${body(kind,data)}</div></div></div>
    </div>`).join("");
  $("toggleAll").hidden = !rest.length;
  if(personal && cat) addTools();
  $("editBar").hidden = !!U; $("editBar").href = "editor.html?type=" + type;
  const empty = !secs.length && !(d.slides||[]).length && !q.length;
  $("emptyNote").hidden = !(!U && !cur.sample && empty);
  $("emptyEdit").href = "editor.html?type=" + type;
  if(!keep) slideIdx = 0;
  showSlide(); syncToggle();
  if(!keep) showCommunity(d);
}
// Work tools. The owner gets the interactive tools plus a switch to share today's progress; visitors only see what the owner chose to share.
const norm=o=>JSON.stringify(o,(k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(x=>[x,v[x]])):v);
const isOn=c=>!!(cur.d.tools&&cur.d.tools[c]&&cur.d.tools[c].show);
let tTimer=0;
async function pushTools(c,say){
  try{
    if(!window.sb){ toast("Sign in to share publicly"); return false; }
    const {data:{session}}=await sb.auth.getSession(); if(!session){ toast("Sign in to share publicly"); return false; }
    const {data:row}=await sb.from("profiles").select("id,data").eq("owner_id",session.user.id).eq("type","personal").maybeSingle();
    if(!row){ toast("Save your profile in the editor first"); return false; }
    const d=row.data||{}; d.tools=d.tools||{}; const on=isOn(c);
    d.tools[c]=on?{show:true,...TNTools.snapshot(c)}:{...(d.tools[c]||{}),show:false};
    const {error}=await sb.from("profiles").update({data:d}).eq("id",row.id); if(error) throw error;
    cur.d.tools=d.tools; if(say) toast(on?"Shared on your public profile":"Hidden from your public profile"); return true;
  }catch(e){ toast("Couldn't update. Check your connection and plan."); return false; }
}
let toolsTried=false;
function loadTools(){
  if(toolsTried||document.querySelector('script[src*="tools-core"]')) return; toolsTried=true;
  if(!document.querySelector('link[href*="tools-core"]')){ const l=document.createElement("link"); l.rel="stylesheet"; l.href="tools-core.css"; document.head.appendChild(l); }
  const sc=document.createElement("script"); sc.src="tools-core.js"; sc.onload=()=>{ if(cur) render(true); }; document.head.appendChild(sc);
}
function addTools(){
  if(!window.TNTools){ loadTools(); return; }
  const d=cur.d, t=d.tools&&d.tools[cat];
  if(U && !(t&&t.show)) return;                       // visitors: only when the owner shares it
  const acc=$("acc"), it=document.createElement("div"); it.className="item open";
  it.innerHTML=`<button class="head" aria-expanded="true"><span class="ico">${svg("chart")}</span>Today<svg class="chev" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button><div class="body"><div><div class="inner"></div></div></div>`;
  const a=acc.querySelector(".cat-empty")||acc.querySelector(".cat-tabs");
  if(a) a.after(it); else acc.prepend(it);
  const inner=it.querySelector(".inner");
  if(U){ TNTools.view(inner,cat,t); return; }
  // Owner: same read-only card visitors get (no add-task, timers or buttons). Editing happens in My tools.
  const pv=document.createElement("div"); inner.appendChild(pv);
  TNTools.view(pv,cat,TNTools.snapshot(cat));
  const go=document.createElement("a"); go.className="tn-ghost"; go.href="tools.html#"+cat; go.textContent="Open my tools"; inner.appendChild(go);
  const extra={student:"your focus sessions",gamer:"your play log",athlete:"your workout log"}[cat], box=document.createElement("label");
  box.className="tn-share"; box.innerHTML=`<input type="checkbox" ${isOn(cat)?"checked":""}><span>Show on my public profile<small>Visitors see today's tasks and ${extra}. They never see your uploads or the AI Reviewer.</small></span>`;
  inner.appendChild(box);
  const mine=cat;
  box.querySelector("input").onchange=async e=>{
    d.tools=d.tools||{}; d.tools[mine]={...(d.tools[mine]||{}),show:e.target.checked};
    if(!(await pushTools(mine,true))){ d.tools[mine].show=!e.target.checked; e.target.checked=!e.target.checked; }
  };
  // keep the shared copy fresh while sharing is on (tools are edited in My tools, so refresh it whenever the owner opens their profile)
  if(isOn(mine)){ const {show,...old}=(cur.d.tools[mine]||{}); if(norm(old)!==norm(TNTools.snapshot(mine))){ clearTimeout(tTimer); tTimer=setTimeout(()=>pushTools(mine,false),800); } }
}
function showSlide(){
  const s = cur.d.slides||[];
  document.querySelector(".pager").hidden = s.length<2;
  $("slide").hidden = !s.length;
  $("slide").textContent = s[slideIdx]||"";
  $("pageNo").textContent = `${slideIdx+1} of ${s.length}`;
  $("bars").innerHTML = s.map((_,i)=>`<i class="${i===slideIdx?"on":""}"></i>`).join("");
}
function syncToggle(){
  const all = [...document.querySelectorAll(".item")];
  $("toggleAll").textContent = all.length && all.every(i=>i.classList.contains("open")) ? "Collapse all" : "Expand all";
}
function setOpen(item,open){item.classList.toggle("open",open);item.querySelector(".head").setAttribute("aria-expanded",open)}

document.addEventListener("click",e=>{
  const ct=e.target.closest(".cat-tab"); if(ct){cat=ct.dataset.cat;render(true);const a=document.querySelector('.cat-tab[aria-selected="true"]');if(a)a.focus();return}
  const h=e.target.closest(".head"); if(h){const it=h.parentElement;setOpen(it,!it.classList.contains("open"));syncToggle()}
  const c=e.target.closest(".copy"); if(c) copyText(c.dataset.v);
  const t=e.target.closest(".switcher button"); if(t){if(t.classList.contains("locked")){location.href="subscribe.html?plan="+t.dataset.t;return}type=t.dataset.t;sessionStorage.setItem("selectedProfile",type);history.replaceState(null,"","?type="+type);load()}
});
document.addEventListener("click",e=>{ const im=e.target.closest(".gal img"); if(im) openLb(im.currentSrc||im.src); });
document.addEventListener("keydown",e=>{ if(e.key==="Escape") document.querySelectorAll(".lb").forEach(o=>o.remove()); });
$("next").onclick = ()=>{const n=((cur&&cur.d.slides)||[]).length;if(n){slideIdx=(slideIdx+1)%n;showSlide()}};
$("toggleAll").onclick = ()=>{
  const all=[...document.querySelectorAll(".item")], open=!all.every(i=>i.classList.contains("open"));
  all.forEach(i=>setOpen(i,open)); syncToggle();
};
$("save").onclick = ()=>{
  if(!cur) return;
  const d=cur.d, line=x=>String(x||"").replace(/[\r\n]+/g," ").trim(), vc=x=>line(x).replace(/([\\;,])/g,"\\$1");
  const parts=line(d.name).split(/\s+/).filter(Boolean), last=parts.length>1?parts.pop():"", first=parts.join(" ");
  let v=`BEGIN:VCARD\r\nVERSION:3.0\r\nFN:${vc(d.name)}\r\nN:${vc(last)};${vc(first)};;;\r\n`;
  if(d.sub) v+=`TITLE:${vc(d.sub)}\r\n`;
  if(d.phone) v+=`TEL;TYPE=CELL:${line(d.phone)}\r\n`;
  if(d.email) v+=`EMAIL:${line(d.email)}\r\n`;
  if(d.loc) v+=`ADR;TYPE=HOME:;;${vc(d.loc)};;;;\r\n`;
  (d.quick||[]).forEach(([k,h])=>{ if(/^https?:\/\//i.test(h)) v+=`URL:${line(h)}\r\n`; });
  v+="END:VCARD\r\n";
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([v],{type:"text/vcard;charset=utf-8"}));
  a.download=(String(d.name||"contact").replace(/[^\w\-]+/g,"_")||"contact")+".vcf"; a.style.display="none";
  document.body.appendChild(a); a.click(); setTimeout(()=>{ a.remove(); URL.revokeObjectURL(a.href); },1500);
  toast("Contact saved");
};
// Lock a profile type when the signed-in owner has no active plan for it
async function lockTabs(){
  if(U || !window.sb) return;
  try{
    const {data:{session}} = await sb.auth.getSession();
    if(!session) return;   // visitors trying the sample can see both
    const {data,error} = await sb.from("subscriptions").select("plan,paid_until").eq("owner_id",session.user.id);
    if(error) return;
    const active = (data||[]).filter(x=>new Date(x.paid_until)>new Date()).map(x=>x.plan);
    document.querySelectorAll(".switcher button").forEach(b=>{
      const off = !active.includes(b.dataset.t);
      b.classList.toggle("locked",off);
      if(off) b.title = "Locked. Subscribe to unlock."; else b.removeAttribute("title");
    });
    if(!active.includes(type) && active.length) type = active[0];
  }catch{}
}
// Keep the photo and contact buttons together so they can stay on screen on computers
const side=document.createElement("div"); side.className="pf-side";
$("hero").before(side); ["hero","quick","community","emptyNote","sampleNote"].forEach(id=>side.appendChild($(id)));
lockTabs().then(load);

// National ID photos on the OWNER's own view, read from this device. Never shown on a public ?u= link.
(async () => {
  const acc = document.getElementById("acc");
  if (!acc || !window.indexedDB || new URLSearchParams(location.search).has("u")) return;
  let owner = "device";
  try { const s = (await window.sb.auth.getSession()).data.session; if (s) owner = s.user.id; } catch (e) {}
  let photos = [];
  try {
    const db = await new Promise((ok, no) => { const q = indexedDB.open("tn_private", 1); q.onupgradeneeded = () => q.result.createObjectStore("id"); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
    const get = side => new Promise(ok => { const q = db.transaction("id").objectStore("id").get(owner + ":" + side); q.onsuccess = () => ok(q.result); q.onerror = () => ok(""); });
    photos = [["Front", await get("front")], ["Back", await get("back")]].filter(p => p[1]);
  } catch (e) { return; }
  if (!photos.length) return;
  const box = document.createElement("details");
  box.open = true; box.style.cssText = "margin:14px 0;padding:16px;border:1px solid var(--line);border-radius:16px";
  box.innerHTML = `<summary style="cursor:pointer;font-weight:700">National ID · only you can see this</summary><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-top:12px"></div>`;
  photos.forEach(([label, src]) => {
    const im = document.createElement("img"); im.src = src; im.alt = "National ID, " + label.toLowerCase(); im.style.cssText = "width:100%;border-radius:12px;cursor:zoom-in";
    im.onclick = () => { const o = document.createElement("div"), big = im.cloneNode(); o.style.cssText = "position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:20px;background:rgba(5,5,6,.94);cursor:zoom-out"; big.style.cssText = "max-width:100%;max-height:90vh;border-radius:12px"; o.append(big); o.onclick = () => o.remove(); document.body.append(o); };
    box.lastElementChild.append(im);
  });
  const place = () => { if (box.parentElement !== acc) acc.append(box); };   // the page redraws this area, so put it back
  new MutationObserver(place).observe(acc, { childList: true });
  place();
})();
